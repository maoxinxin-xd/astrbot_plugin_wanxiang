import { randomInt } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import { capabilities } from "@miragari/aigc-capabilities";
import { createLlmClient, createRouter, parseAddress, validateScenarioInput } from "@miragari/aigc-router";
import { createExecutor, type Executor, type Task } from "@miragari/async-exec";
import { outputs, saveSource } from "./artifacts.ts";
import { candidates, catalog, type Defaults, kindOf } from "./catalog.ts";
import { authHeaders, authModes, type Connection, createConnections, modelFor, modelName, providers } from "./connections.ts";
import { publicMessage, UserError } from "./errors.ts";
import { label } from "./labels.ts";
import { TaskStore } from "./store.ts";
import { createVault } from "./vault.ts";

export type JobStatus =
	| "waiting"
	| "submitting"
	| "running"
	| "succeeded"
	| "failed"
	| "unknown"
	| "delivery"
	| "cancelled"
	| "expired";

export type Job = {
	id: string;
	status: JobStatus;
	created: number;
	updated: number;
	umo: string;
	userId: string;
	userName: string;
	prompt: string;
	address: string;
	capability: string;
	label: string;
	kind: string;
	connectionId: string;
	connection: string;
	baseUrl: string;
	version: string;
	/** 确认单生成时这条连接实际使用的模型 ID */
	model?: string;
	params: Record<string, unknown>;
	summary: string;
	details: [string, string][];
	/** 实际发给供应商的提示词，与使用者原话不同时展示在确认单上 */
	sentPrompt?: string;
	references: { path: string; mime: string }[];
	taskId?: string;
	files: { path: string; mime: string; bytes: number }[];
	reason?: string;
	notified?: boolean;
};

export type Llm = (prompt: string, providerId?: string) => Promise<string>;
export type EngineOptions = { dataDir: string; llm: Llm; fetch?: typeof fetch };

export const draftTtl = 30 * 60 * 1000;
const retention = 30 * 24 * 60 * 60 * 1000;
const maxReferenceBytes = 40 * 1024 * 1024;
const maxReferences = 8;
const finished: JobStatus[] = ["succeeded", "failed", "unknown", "delivery"];

function substitute(value: any, fn: (s: string) => any): any {
	if (typeof value === "string") return fn(value);
	if (Array.isArray(value)) return value.map((x) => substitute(x, fn));
	if (value && typeof value === "object")
		return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, substitute(v, fn)]));
	return value;
}

const detailLabels: Record<string, string> = {
	size: "尺寸",
	imageSize: "尺寸",
	resolution: "清晰度",
	ratio: "画幅",
	aspectRatio: "画幅",
	aspect_ratio: "画幅",
	duration: "时长(秒)",
	n: "张数",
	quality: "质量",
	voice_id: "音色",
	instrumental: "纯音乐",
};
/** 确认卡里影响效果和费用的参数。 */
export function describeParams(params: unknown) {
	const found = new Map<string, string>();
	const walk = (value: unknown) => {
		if (!value || typeof value !== "object") return;
		for (const [key, v] of Object.entries(value)) {
			if (Object.hasOwn(detailLabels, key) && ["string", "number", "boolean"].includes(typeof v))
				found.set(detailLabels[key], v === true ? "是" : v === false ? "否" : String(v).slice(0, 40));
			else walk(v);
		}
	};
	walk(params);
	return [...found];
}

export function findPrompt(params: unknown): string | undefined {
	if (!params || typeof params !== "object") return;
	for (const [key, v] of Object.entries(params)) {
		if ((key === "prompt" || key === "text") && typeof v === "string" && !v.startsWith("$")) return v;
		const nested = findPrompt(v);
		if (nested) return nested;
	}
}

/** 把请求里的内置模型名换成连接映射的供应商 ID；只改模型字段和路径中的模型段。 */
function remapModel<T extends { url: string; body?: string }>(request: T, c: Connection, capability: string): T {
	const def = capabilities.find((d) => d.id === capability);
	if (!def) return request;
	const standard = modelName(def);
	const model = modelFor(c, def);
	if (model === standard) return request;
	const path = model.split("/").map(encodeURIComponent).join("/").replaceAll("%3A", ":");
	const url = request.url.replace("/models/" + standard + ":", () => "/models/" + path + ":");
	let body = request.body;
	if (body) {
		const parsed = JSON.parse(body);
		for (const key of ["model", "model_name", "model_id"]) if (parsed[key] === standard) parsed[key] = model;
		body = JSON.stringify(parsed);
	}
	return { ...request, url, body };
}

export function createEngine(options: EngineOptions) {
	const send = options.fetch ?? fetch;
	const dir = resolve(options.dataDir);
	const referenceDir = join(dir, "references");
	const resultDir = join(dir, "results");
	for (const path of [dir, referenceDir, resultDir]) mkdirSync(path, { recursive: true, mode: 0o700 });
	const store = new TaskStore(join(dir, "wanxiang.sqlite"));
	store.db.exec(
		"CREATE TABLE IF NOT EXISTS jobs (id TEXT PRIMARY KEY, created INTEGER, status TEXT, user TEXT, data TEXT)",
	);
	const connections = createConnections(store, createVault(dir), send);
	const defaults = (): Defaults => store.read("defaults") ?? {};

	let engine: Promise<Executor> | undefined;
	function executor() {
		engine ??= createExecutor(
			{
				store,
				secrets: (name, ctx) => {
					const c = connections.get(ctx?.scope?.connectionId);
					if (name !== c.provider) throw new UserError("连接与模型不匹配");
					return connections.secret(c);
				},
				configProvider: (name, ctx) =>
					name === "BASE_URL" ? connections.get(ctx?.scope?.connectionId).baseUrl : undefined,
				fetch: (url, init) => send(url, { ...init, redirect: "error" }),
				validateUrl: (url, ctx) => {
					const c = connections.get(ctx.scope?.connectionId);
					if (url.origin !== new URL(c.baseUrl).origin) throw new UserError("请求地址与连接不一致");
				},
				transformRequest: (built, ctx) => {
					const c = connections.get(ctx.scope?.connectionId);
					const request = remapModel(built, c, ctx.capabilityId);
					if (c.auth === "default") return request;
					const credential = /^(authorization|x-goog-api-key|xi-api-key|x-api-key|api-key)$/i;
					const token = Object.entries(request.headers)
						.find(([k]) => credential.test(k))?.[1]
						?.replace(/^Bearer /i, "");
					if (!token) throw new UserError("该能力不支持更换认证方式");
					const headers = Object.fromEntries(Object.entries(request.headers).filter(([k]) => !credential.test(k)));
					return { ...request, headers: { ...headers, ...authHeaders(c, token) } };
				},
				logger: () => {},
			},
			[...capabilities],
		).catch((error) => {
			engine = undefined;
			throw error;
		});
		return engine;
	}

	// ---- 任务记录 ----
	const parse = (row?: Record<string, unknown>) => (row ? (JSON.parse(String(row.data)) as Job) : undefined);
	const lookup = (id: string) => parse(store.db.prepare("SELECT data FROM jobs WHERE id=?").get(id));
	const rows = (where = "", ...args: (string | number)[]) =>
		store.db
			.prepare("SELECT data FROM jobs " + where + " ORDER BY created DESC, rowid DESC")
			.all(...args)
			.map((row) => parse(row) as Job);
	function record(job: Job) {
		job.updated = Date.now();
		store.db
			.prepare(
				"INSERT INTO jobs VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data,status=excluded.status",
			)
			.run(job.id, job.created, job.status, job.userId, JSON.stringify(job));
		return job;
	}
	function newId() {
		const alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
		let id = "";
		do id = Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join("");
		while (lookup(id));
		return id;
	}
	function inside(path: string, root: string) {
		return resolve(path).startsWith(root + sep);
	}
	function dropReferences(files: { path: string }[]) {
		for (const file of files) if (inside(file.path, referenceDir)) rmSync(file.path, { force: true });
	}
	function close(job: Job, status: JobStatus, reason?: string) {
		job.status = status;
		job.reason = reason;
		dropReferences(job.references);
		job.references = [];
		job.params = {};
		return record(job);
	}
	function sweep() {
		const now = Date.now();
		for (const job of rows("WHERE status='waiting' AND created<=?", now - draftTtl))
			close(job, "expired", "超过 30 分钟未确认");
		for (const job of rows("WHERE created<=?", now - retention))
			if (!["running", "submitting", "unknown"].includes(job.status)) remove(job.id);
		for (const name of readdirSync(referenceDir)) {
			const path = join(referenceDir, name);
			if (now - statSync(path).mtimeMs > 24 * 60 * 60 * 1000) rmSync(path, { force: true });
		}
	}
	function remove(id: string) {
		const job = lookup(id);
		if (!job) return;
		if (job.status === "running" || job.status === "submitting") throw new UserError("任务还在进行中，不能删除");
		dropReferences(job.references);
		if (/^[A-Z0-9]{6}$/.test(job.id)) rmSync(join(resultDir, job.id), { recursive: true, force: true });
		store.db.prepare("DELETE FROM jobs WHERE id=?").run(job.id);
	}

	/** 发给聊天或页面的视图，不含完整参数。 */
	function view(job: Job) {
		const { params, references, baseUrl, version, model, ...rest } = job;
		return { ...rest, referenceCount: references.length };
	}
	function owned(p: { id?: string; userId?: string; admin?: boolean }) {
		const job = lookup(String(p.id ?? "").toUpperCase());
		if (!job || (!p.admin && job.userId !== p.userId)) throw new UserError("没有找到这个任务编号");
		return job;
	}
	function waitingJob(p: { id?: string; umo?: string; userId?: string }) {
		sweep();
		if (p.id) {
			const job = owned(p);
			if (job.umo !== p.umo) throw new UserError("请在发起任务的会话里操作");
			if (job.status !== "waiting") throw new UserError("任务 " + job.id + " 不在待确认状态");
			return job;
		}
		const list = rows("WHERE status='waiting' AND user=?", String(p.userId)).filter((j) => j.umo === p.umo);
		if (!list.length) throw new UserError("当前没有待确认的任务");
		if (list.length > 1) throw new UserError("有多个待确认任务，请带上编号：" + list.map((j) => j.id).join("、"));
		return list[0];
	}

	// ---- 规划 ----
	function loadAssets(files: { path: string; mime: string }[]) {
		if (files.length > maxReferences) throw new UserError("参考素材最多 " + maxReferences + " 个");
		let bytes = 0;
		const counts: Record<string, number> = {};
		return files.map((file) => {
			const kind = file.mime.split("/")[0] as "image" | "audio" | "video";
			const prefix = { image: "IMG", audio: "AUD", video: "VID" }[kind];
			if (!prefix || !inside(file.path, referenceDir)) throw new UserError("不支持的参考素材");
			bytes += statSync(file.path).size;
			if (bytes > maxReferenceBytes) throw new UserError("参考素材合计超过 40 MB");
			counts[kind] = (counts[kind] ?? 0) + 1;
			return {
				ref: "$" + prefix + "_" + counts[kind],
				kind,
				mimeType: file.mime,
				url: "data:" + file.mime + ";base64," + readFileSync(file.path).toString("base64"),
			};
		});
	}
	const expand = (params: any, assets: ReturnType<typeof loadAssets>) =>
		substitute(params, (s) => {
			const a = assets.find((x) => s === x.ref || s === x.ref + ":base64");
			return a ? (s.endsWith(":base64") ? a.url.split(",")[1] : a.url) : s;
		});

	async function plan(p: {
		prompt: string;
		files?: { path: string; mime: string }[];
		umo: string;
		userId: string;
		userName?: string;
		providerId?: string;
	}) {
		const files = p.files ?? [];
		try {
			sweep();
			const prompt = String(p.prompt ?? "").trim();
			if (!prompt) throw new UserError("请描述想要生成的内容");
			if (prompt.length > 8000) throw new UserError("描述超过 8000 字");
			const { defs, selected, routeHints } = candidates(prompt, files, connections.all(), defaults());
			const assets = loadAssets(files);
			let llmFailure: string | undefined;
			const llm = createLlmClient("AstrBot", async ({ prompt }) => {
				try {
					return await options.llm(prompt, p.providerId);
				} catch (error) {
					llmFailure = publicMessage(error);
					throw error;
				}
			});
			const router = createRouter({ executor: await executor(), capabilities: defs, llm });
			const result = await router.plan({ intent: prompt, assets, routeHints, allowFallback: false });
			if (result.status === "need_input") throw new UserError("还缺少信息：" + result.summary);
			if (result.status !== "ready")
				throw new UserError(llmFailure ? "规划模型调用失败：" + llmFailure : "没能为这个需求配好参数，请换个说法或指定模型");

			const input = substitute(result.input, (s) => {
				for (const a of assets) {
					if (s === a.url) return a.ref;
					if (s === a.url.split(",")[1]) return a.ref + ":base64";
				}
				return s;
			});
			const { id, scenario } = parseAddress(result.address);
			const def = defs.find((x) => x.id === id);
			const connection = selected.get(id);
			if (!def || !connection) throw new UserError("没有可用的能力，请检查工作台");
			const { callBackUrl, ...rest } = input;
			if (callBackUrl !== undefined && !prompt.includes(String(callBackUrl)))
				throw new UserError("Suno 需要回调地址，请在描述里写明一个 https 回调地址");
			const compact = JSON.stringify(rest);
			if (/"\$(IMG|VID|AUD)_\d+(:base64)?"/.test(JSON.stringify(expand(rest, assets))))
				throw new UserError("参数引用了不存在的素材");
			if (compact.length > 24000) throw new UserError("生成参数过长，请缩短描述");
			if (/data:|https?:\/\/|file:\/\//i.test(compact)) throw new UserError("请直接发送素材，不要在描述里放链接");
			for (const a of assets)
				if (!compact.includes(a.ref + '"') && !compact.includes(a.ref + ':base64"'))
					throw new UserError("选中的模型用不上参考素材，请换一个说法或指定支持参考图的模型");
			const checked = validateScenarioInput(def, scenario, expand(input, assets));
			if (!checked.ok) throw new UserError("参数没有通过模型校验：" + checked.issues.join(" ").slice(0, 200));

			const now = Date.now();
			// 聊天里不显示编号，“可以”必须只有一个指向：新单顶掉同一会话里自己的旧单。
			for (const old of rows("WHERE status='waiting' AND user=?", p.userId))
				if (old.umo === p.umo) close(old, "cancelled", "已被新的确认单取代");
			const job = record({
				id: newId(),
				status: "waiting",
				created: now,
				updated: now,
				umo: p.umo,
				userId: p.userId,
				userName: String(p.userName ?? "").slice(0, 40),
				prompt,
				address: result.address as string,
				capability: id,
				label: label(id),
				kind: kindOf(id),
				connectionId: connection.id,
				connection: connection.name,
				baseUrl: connection.baseUrl,
				version: String(def.version),
				model: modelFor(connection, def),
				params: input,
				summary: String(result.summary ?? "").slice(0, 200),
				details: describeParams(input),
				sentPrompt: findPrompt(input)?.slice(0, 1000),
				references: files,
				files: [],
			});
			return view(job);
		} catch (error) {
			dropReferences(files);
			throw error;
		}
	}

	// ---- 提交 ----
	async function confirm(p: { id?: string; umo: string; userId: string }) {
		const job = waitingJob(p);
		const claimed = store.db.prepare("UPDATE jobs SET status='submitting' WHERE id=? AND status='waiting'").run(job.id);
		if (!claimed.changes) throw new UserError("任务 " + job.id + " 已经在处理");
		job.status = "submitting";
		record(job);
		const fail = (reason: string) => view(close(job, "failed", reason));
		let ex: Executor;
		let params: Record<string, unknown>;
		try {
			const c = connections.get(job.connectionId);
			const def = capabilities.find((d) => d.id === job.capability);
			if (
				!def ||
				String(def.version) !== job.version ||
				c.baseUrl !== job.baseUrl ||
				c.disabled.includes(job.capability) ||
				(job.model ?? modelName(def)) !== modelFor(c, def)
			)
				return fail("连接或能力设置已变化，请重新发起");
			connections.secret(c);
			params = expand(job.params, loadAssets(job.references));
			if (!validateScenarioInput(def, parseAddress(job.address).scenario, params).ok)
				return fail("参数没有通过模型校验，请重新发起");
			ex = await executor();
		} catch (error) {
			return fail(publicMessage(error));
		}
		try {
			const { taskId } = await ex.submit(job.address, params, {
				clientRequestId: job.id,
				scope: { connectionId: job.connectionId },
			});
			job.taskId = taskId;
		} catch (error) {
			// 执行器先写任务再入队。已写入时只接管原任务，绝不重投。
			const saved = store.findByClientRequestId(job.capability, job.id, parseAddress(job.address).scenario);
			if (!saved) return fail("没有提交成功：" + publicMessage(error));
			job.taskId = saved.id;
		}
		job.status = "running";
		job.params = {};
		dropReferences(job.references);
		job.references = [];
		return view(record(job));
	}

	// ---- 跟进与交付 ----
	/** 进程在提交途中退出时，以执行器落库的任务为准，查不到即视为未提交。 */
	function recover() {
		for (const job of rows("WHERE status='submitting'")) {
			const saved = store.findByClientRequestId(job.capability, job.id, parseAddress(job.address).scenario);
			if (saved) {
				job.taskId = saved.id;
				job.status = "running";
				record(job);
			} else close(job, "failed", "提交中断，没有发出生成请求");
		}
	}
	function explain(job: Job, task: Task) {
		const code = task.error?.code ?? "";
		const message = String(task.error?.message ?? "")
			.replace(/(?:https?:\/\/|data:|Bearer\s+|sk-)\S+/gi, "[已隐藏]")
			.replace(/[A-Za-z0-9_-]{40,}/g, "[已隐藏]")
			.replace(/\s+/g, " ")
			.slice(0, 200);
		const missing = /\b(MODEL_NOT_FOUND|MODEL_DISABLED|MODEL_RETIRED|PERMISSION_DENIED)\b/i.test(message);
		if (code === "AUTH" || missing) {
			const c = connections.all().find((x) => x.id === job.connectionId);
			if (c && !c.unavailable.includes(job.capability))
				connections.patch(c.id, { unavailable: [...c.unavailable, job.capability] });
		}
		if (code === "AUTH") return "密钥无效或无权限，请检查供应商连接";
		return [code, message].filter(Boolean).join(" · ") || "生成失败";
	}
	async function deliver(job: Job, task: Task) {
		const items = outputs(task.result);
		try {
			if (!items.length) throw new UserError("供应商没有返回可下载的素材");
			const root = join(resultDir, job.id);
			mkdirSync(root, { recursive: true, mode: 0o700 });
			for (let index = job.files.length; index < items.length; index++) {
				job.files.push(await saveSource(items[index], join(root, String(index + 1)), send));
				record(job);
			}
			job.status = "succeeded";
			delete job.reason;
			record(job);
			store.update(task.id, { input: {}, result: {}, debug: undefined }, { onlyIfStatusIn: ["succeeded"] });
			const c = connections.all().find((x) => x.id === job.connectionId);
			if (c && !c.verified.includes(job.capability))
				connections.patch(c.id, { verified: [...c.verified, job.capability] });
		} catch (error) {
			job.status = "delivery";
			job.reason = "已生成，但结果没保存下来：" + publicMessage(error);
			record(job);
		}
	}
	const delivering = new Set<string>();
	async function advance(job: Job) {
		if (delivering.has(job.id)) return;
		delivering.add(job.id);
		try {
			const task = job.taskId ? await (await executor()).get(job.taskId) : undefined;
			if (!task) close(job, "unknown", "执行记录丢失，请到供应商后台核对，不要直接重试");
			else if (task.status === "succeeded") await deliver(job, task);
			else if (task.error?.code === "OUTCOME_UNKNOWN" || task.status === "unknown")
				close(job, "unknown", "没有拿到确定的回执，请到供应商后台核对，避免重复扣费");
			else if (task.status === "failed") close(job, "failed", explain(job, task));
			else if (task.status === "cancelled") close(job, "cancelled", "已取消");
		} finally {
			delivering.delete(job.id);
		}
	}
	/** 推进进行中的任务，返回已结束但还没通知到发起人的任务。 */
	async function sync() {
		sweep();
		await Promise.all(rows("WHERE status='running'").map(advance));
		return {
			running: rows("WHERE status='running' OR status='submitting'").length,
			ready: rows("WHERE status IN ('succeeded','failed','unknown','delivery')")
				.filter((j) => !j.notified && !delivering.has(j.id))
				.map(view),
		};
	}

	const methods: Record<string, (p: any) => unknown> = {
		state: () => {
			sweep();
			return {
				providers,
				authModes,
				defaults: defaults(),
				capabilities: catalog,
				connections: connections.all().map(({ sealed, ...c }: Connection) => c),
				jobs: rows().slice(0, 100).map(view),
			};
		},
		"connection.add": (p) => ({ id: connections.add(p) }),
		"connection.update": (p) => connections.update(p),
		"connection.verify": (p) => connections.verify(p.id),
		"connection.remove": (p) => {
			connections.get(p.id);
			if (rows("WHERE status IN ('running','submitting')").some((j) => j.connectionId === p.id))
				throw new UserError("这个连接还有进行中的任务");
			connections.remove(p.id);
			store.save("defaults", Object.fromEntries(Object.entries(defaults()).filter(([, v]) => v.connectionId !== p.id)));
		},
		"capability.toggle": (p) => {
			const c = connections.get(p.connectionId);
			if (!catalog.some((d) => d.id === p.capability && d.provider === c.provider))
				throw new UserError("这个连接没有该能力");
			const rest = c.disabled.filter((id) => id !== p.capability);
			connections.patch(c.id, {
				disabled: p.enabled ? rest : [...rest, p.capability],
				unavailable: p.enabled ? c.unavailable.filter((id) => id !== p.capability) : c.unavailable,
			});
		},
		"default.set": (p) => {
			const c = connections.get(p.connectionId);
			const cap = catalog.find((d) => d.id === p.capability && d.provider === c.provider);
			if (!cap) throw new UserError("这个连接没有该能力");
			const next = { ...defaults() };
			if (p.selected) next[cap.kind] = { connectionId: c.id, capability: cap.id };
			else delete next[cap.kind];
			store.save("defaults", next);
		},
		"job.plan": plan,
		"job.confirm": confirm,
		"job.cancel": (p) => view(close(waitingJob(p), "cancelled", "已取消")),
		"job.get": (p) => view(owned(p)),
		"job.list": (p) => {
			sweep();
			return rows("WHERE user=?", String(p.userId))
				.slice(0, Math.min(Number(p.limit) || 5, 20))
				.map(view);
		},
		"job.sync": sync,
		"job.notified": (p) => {
			const job = lookup(p.id);
			if (job && finished.includes(job.status)) record({ ...job, notified: true });
		},
		"job.retry": async (p) => {
			const job = owned(p);
			if (job.status !== "delivery") throw new UserError("只有结果没保存成功的任务可以重新下载");
			job.status = "running";
			job.notified = false;
			record(job);
			await advance(job);
			return view(lookup(job.id) as Job);
		},
		"job.delete": (p) => remove(String(p.id)),
	};

	recover();
	return {
		call: async (method: string, params: unknown) => {
			if (!Object.hasOwn(methods, method)) throw new UserError("未知操作");
			return (await methods[method](params ?? {})) ?? true;
		},
		/** 启动执行器，让上次未结束的任务继续跟进。 */
		start: async () => void (await executor()),
		close: async () => {
			(await engine)?.stop();
			store.close();
		},
	};
}
