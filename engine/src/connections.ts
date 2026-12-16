import { randomUUID } from "node:crypto";
import { capabilities } from "@miragari/aigc-capabilities";
import { UserError } from "./errors.ts";
import { providerLabels } from "./labels.ts";
import type { TaskStore } from "./store.ts";
import type { createVault } from "./vault.ts";

export const authModes = ["default", "bearer", "x-api-key", "api-key", "x-goog-api-key", "xi-api-key"];

export type Connection = {
	id: string;
	name: string;
	provider: string;
	baseUrl: string;
	auth: string;
	disabled: string[];
	/** 生成时发现当前账号用不了的能力，重新检测后清空 */
	unavailable: string[];
	listed: string[];
	verified: string[];
	checkedAt?: number;
	/** 密钥末 4 位，仅用于让使用者辨认 */
	hint: string;
	sealed: string;
	/** 模型名映射：内置模型名 → 供应商那边的完整模型 ID。默认关闭。 */
	mappingEnabled?: boolean;
	mappings?: Mapping[];
};

export type Mapping = { model: string; id: string };

export const providers = [
	...new Map(
		capabilities.map((c) => {
			const provider = Object.keys(c.secrets ?? {})[0];
			return [
				provider,
				{ provider, label: providerLabels[provider] ?? provider, baseUrl: String(c.config?.BASE_URL?.default ?? "") },
			];
		}),
	).values(),
];

const aad = (c: Pick<Connection, "id" | "provider" | "baseUrl" | "auth">) =>
	JSON.stringify([c.id, c.provider, c.baseUrl, c.auth]);

export function authHeaders(c: Pick<Connection, "auth" | "provider">, secret: string): Record<string, string> {
	const field =
		c.auth === "default"
			? (({ GEMINI_API_KEY: "x-goog-api-key", ELEVENLABS_API_KEY: "xi-api-key" } as Record<string, string>)[
					c.provider
				] ?? "bearer")
			: c.auth;
	return field === "bearer" ? { Authorization: "Bearer " + secret } : { [field]: secret };
}

/** 能力请求里写死的上游模型名；写不出来时退回能力 id。 */
export function modelName(def: (typeof capabilities)[number]): string {
	const request = (def.execution as any)?.submit;
	const body = request?.body;
	const model =
		body?.model ?? body?.model_name ?? body?.model_id ?? request?.url?.match(/\/models\/([^:]+):generateContent/)?.[1];
	return typeof model === "string" && !model.includes("{{") ? model : def.id;
}

/** 这条连接调用该能力时实际使用的模型 ID；没开映射或没配置时就是内置模型名。 */
export function modelFor(c: Pick<Connection, "mappingEnabled" | "mappings">, def: (typeof capabilities)[number]) {
	const standard = modelName(def);
	return (c.mappingEnabled && c.mappings?.find((m) => m.model === standard)?.id) || standard;
}

/** 严格一对一：左边只能是该协议的内置模型名，两边都不能重复。 */
function checkMappings(raw: unknown, provider: string): Mapping[] {
	if (!Array.isArray(raw)) throw new UserError("映射格式不正确");
	const models = new Set(capabilities.filter((d) => Object.keys(d.secrets ?? {})[0] === provider).map(modelName));
	const rows: Mapping[] = [];
	for (const item of raw) {
		const model = String(item?.model ?? "");
		const id = String(item?.id ?? "").trim();
		if (!model || !id) throw new UserError("每条映射都要选内置模型并填写供应商模型 ID");
		if (!models.has(model)) throw new UserError("这个协议没有内置模型 " + model.slice(0, 80));
		if (id.length > 200 || /[\s\p{Cc}?#%\\]/u.test(id) || id.split("/").some((part) => part === "" || part === "." || part === ".."))
			throw new UserError("供应商模型 ID 格式不正确");
		if (rows.some((r) => r.model === model)) throw new UserError("内置模型 " + model + " 只能映射一次");
		if (rows.some((r) => r.id === id)) throw new UserError("供应商模型 ID " + id + " 只能使用一次");
		rows.push({ model, id });
	}
	return rows;
}
const effective = (c: Connection) =>
	JSON.stringify(c.mappingEnabled ? [...(c.mappings ?? [])].sort((a, b) => a.model.localeCompare(b.model)) : []);

export function createConnections(store: TaskStore, vault: ReturnType<typeof createVault>, send: typeof fetch) {
	const all = (): Connection[] => store.read("connections") ?? [];
	const save = (rows: Connection[]) => store.save("connections", rows);
	const get = (id: unknown) => {
		const found = all().find((c) => c.id === id);
		if (!found) throw new UserError("连接已被移除");
		return found;
	};
	const patch = (id: string, change: Partial<Connection>) =>
		save(all().map((c) => (c.id === id ? { ...c, ...change } : c)));
	const secret = (c: Connection) => vault.open(c.sealed, aad(c));
	const hintOf = (key: string) => (key.length > 8 ? key.slice(-4) : "");

	function checkUrl(raw: unknown) {
		let url: URL;
		try {
			url = new URL(String(raw ?? "").trim());
		} catch {
			throw new UserError("接口地址格式不正确");
		}
		if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash)
			throw new UserError("请使用不含账号、密钥或查询参数的 HTTPS 地址");
		return url.href.replace(/\/+$/, "");
	}
	function checkKey(raw: unknown) {
		const key = String(raw ?? "").trim();
		if (!key) throw new UserError("请填写 API Key");
		if (key.length > 4096 || /[\r\n]/.test(key)) throw new UserError("API Key 格式不正确");
		return key;
	}
	function checkName(raw: unknown, except?: string) {
		const name = String(raw ?? "").trim();
		if (!name || name.length > 40) throw new UserError("连接名称需为 1–40 个字");
		if (all().some((c) => c.id !== except && c.name === name)) throw new UserError("已有同名连接");
		return name;
	}
	function checkAuth(auth: string) {
		if (!authModes.includes(auth)) throw new UserError("不支持的认证方式");
		return auth;
	}

	type Input = {
		name?: string;
		baseUrl?: string;
		auth?: string;
		apiKey?: string;
		mappingEnabled?: boolean;
		mappings?: unknown;
	};
	function add(p: Input & { provider?: string }) {
		const provider = providers.find((x) => x.provider === p.provider);
		if (!provider) throw new UserError("请选择接口协议");
		const key = checkKey(p.apiKey);
		const row = {
			id: randomUUID(),
			name: checkName(String(p.name ?? "").trim() || provider.label),
			provider: provider.provider,
			baseUrl: checkUrl(p.baseUrl || provider.baseUrl),
			auth: checkAuth(p.auth || "default"),
			disabled: [],
			unavailable: [],
			listed: [],
			verified: [],
			hint: hintOf(key),
			mappingEnabled: p.mappingEnabled === true,
			mappings: checkMappings(p.mappings ?? [], provider.provider),
		};
		save([...all(), { ...row, sealed: vault.seal(key, aad(row)) }]);
		return row.id;
	}
	/** 改名、换密钥或改地址。改地址时必须重填密钥，避免旧密钥被发往新地址。 */
	function update(p: Input & { id?: string }) {
		const c = get(p.id);
		const next = { ...c };
		if (p.name !== undefined) next.name = checkName(p.name, c.id);
		if (p.auth) next.auth = checkAuth(p.auth);
		if (p.baseUrl) next.baseUrl = checkUrl(p.baseUrl);
		if ((next.baseUrl !== c.baseUrl || next.auth !== c.auth) && !p.apiKey)
			throw new UserError("修改地址或认证方式时请重新填写 API Key");
		if (p.apiKey) {
			const key = checkKey(p.apiKey);
			next.sealed = vault.seal(key, aad(next));
			next.hint = hintOf(key);
		}
		if (p.mappingEnabled !== undefined) next.mappingEnabled = p.mappingEnabled === true;
		if (p.mappings !== undefined) next.mappings = checkMappings(p.mappings, c.provider);
		// 换密钥或换了实际模型 ID 后，之前的检测结论不再作数。
		if (p.apiKey || effective(next) !== effective(c))
			Object.assign(next, { unavailable: [], listed: [], verified: [], checkedAt: undefined });
		save(all().map((x) => (x.id === c.id ? next : x)));
	}
	/** 只读查询模型目录，不产生费用。 */
	async function verify(id: string) {
		const c = get(id);
		const headers = authHeaders(c, secret(c));
		const path = c.provider === "ELEVENLABS_API_KEY" ? "/v1/models" : "/models";
		let response: Response;
		try {
			response = await send(c.baseUrl + path, { headers, redirect: "error", signal: AbortSignal.timeout(10000) });
		} catch {
			throw new UserError("连接不上该地址，请核对接口地址和服务器网络");
		}
		if (response.status === 401 || response.status === 403)
			throw new UserError("密钥被拒绝（HTTP " + response.status + "）");
		if (!response.ok) throw new UserError("模型查询返回 HTTP " + response.status + "，部分供应商没有这个接口");
		const data: any = await response.json().catch(() => null);
		const rows = data?.models ?? data?.data ?? data;
		if (!Array.isArray(rows)) throw new UserError("该地址没有返回模型目录，请核对接口路径");
		// 目录可能分页或不完整，只做正向匹配。
		const names = new Set(
			rows.flatMap((r: any) => {
				const name = String(r?.id ?? r?.model_id ?? r?.name ?? r);
				return [name, name.replace(/^models\//, "")];
			}),
		);
		const listed = capabilities
			.filter((d) => Object.keys(d.secrets ?? {})[0] === c.provider && names.has(modelFor(c, d)))
			.map((d) => d.id);
		patch(c.id, { checkedAt: Date.now(), listed, unavailable: [] });
		return { listed: listed.length };
	}
	return {
		all,
		get,
		add,
		update,
		verify,
		secret,
		patch,
		remove: (id: string) => save(all().filter((c) => c.id !== id)),
	};
}
