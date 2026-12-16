import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createEngine, describeParams } from "../src/engine.ts";

const png = Buffer.from(
	"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWpMIQAAAABJRU5ErkJggg==",
	"base64",
);
const target = "image.gpt-image-2-6-flare#generate";
const llm = async (prompt: string) =>
	prompt.includes("能力路由器")
		? JSON.stringify({ primary: target, fallbacks: [], reason: "匹配" })
		: JSON.stringify({ status: "ready", input: { prompt: "一只猫", size: "1024x1536" }, summary: "2:3 竖图" });

type Call = { url: string; method: string; headers: Record<string, string> };
function setup(reply?: () => Response) {
	const calls: Call[] = [];
	const dataDir = mkdtempSync(join(tmpdir(), "wx-"));
	const send = (async (url: any, init: any) => {
		calls.push({ url: String(url), method: init?.method ?? "GET", headers: init?.headers ?? {} });
		if (reply && init?.method === "POST") return reply();
		return Response.json(
			init?.method === "POST"
				? { data: [{ b64_json: png.toString("base64") }] }
				: { data: [{ id: "gpt-image-2.6-flare" }] },
		);
	}) as typeof fetch;
	const engine = createEngine({ dataDir, llm, fetch: send });
	const call = (method: string, params: object = {}) => engine.call(method, params) as Promise<any>;
	return { engine, call, calls, dataDir };
}
const who = { umo: "qq:FriendMessage:u1", userId: "u1", userName: "甲" };
const addConnection = (call: ReturnType<typeof setup>["call"], extra: object = {}) =>
	call("connection.add", {
		provider: "OPENAI_API_KEY",
		name: "我的 OpenAI",
		baseUrl: "https://api.example.com/v1",
		apiKey: "sk-test-secret-1234",
		...extra,
	});
async function settle(call: ReturnType<typeof setup>["call"]) {
	for (let i = 0; i < 100; i++) {
		const state = await call("job.sync");
		if (state.ready.length) return state.ready;
		await new Promise((r) => setTimeout(r, 50));
	}
	throw Error("任务没有结束");
}

test("密钥加密落库，页面状态不带密文", async () => {
	const s = setup();
	await addConnection(s.call);
	const state = await s.call("state");
	assert.equal(state.connections[0].hint, "1234");
	assert.ok(!JSON.stringify(state).includes("sk-test-secret"));
	assert.ok(!("sealed" in state.connections[0]));
	assert.ok(!readFileSync(join(s.dataDir, "wanxiang.sqlite")).includes("sk-test-secret"));
	await s.engine.close();
});

test("拒绝非 HTTPS、重名和缺密钥", async () => {
	const s = setup();
	await assert.rejects(addConnection(s.call, { baseUrl: "http://api.example.com" }), /HTTPS/);
	await assert.rejects(addConnection(s.call, { apiKey: "" }), /API Key/);
	await addConnection(s.call);
	await assert.rejects(addConnection(s.call), /同名/);
	const [c] = (await s.call("state")).connections;
	await assert.rejects(s.call("connection.update", { id: c.id, baseUrl: "https://other.example.com" }), /重新填写/);
	assert.equal((await s.call("connection.verify", { id: c.id })).listed, 1);
	await s.engine.close();
});

test("确认前不调用生成接口；确认后生成、落盘、通知一次", async () => {
	const s = setup();
	await addConnection(s.call);
	const job = await s.call("job.plan", { prompt: "画一只猫，2:3 竖图", ...who });
	assert.equal(job.status, "waiting");
	assert.equal(job.label, "GPT Image 2.6 Flare");
	assert.deepEqual(job.details, [["尺寸", "1024x1536"]]);
	assert.equal(job.sentPrompt, "一只猫");
	assert.equal(s.calls.length, 0);

	await assert.rejects(s.call("job.confirm", { id: job.id, umo: who.umo, userId: "u2" }), /没有找到/);
	await assert.rejects(s.call("job.confirm", { id: job.id, umo: "other", userId: "u1" }), /发起任务的会话/);
	await s.call("job.confirm", { umo: who.umo, userId: "u1" });
	await assert.rejects(s.call("job.confirm", { id: job.id, umo: who.umo, userId: "u1" }), /不在待确认/);

	const [done] = await settle(s.call);
	assert.equal(done.status, "succeeded", done.reason);
	assert.ok(existsSync(done.files[0].path));
	assert.equal(done.files[0].mime, "image/png");
	const posts = s.calls.filter((c) => c.method === "POST");
	assert.equal(posts.length, 1);
	assert.equal(posts[0].url, "https://api.example.com/v1/images/generations");
	assert.equal(posts[0].headers.Authorization ?? posts[0].headers.authorization, "Bearer sk-test-secret-1234");

	await s.call("job.notified", { id: done.id });
	assert.equal((await s.call("job.sync")).ready.length, 0);
	assert.equal((await s.call("job.list", { userId: "u2" })).length, 0);
	await s.call("job.delete", { id: done.id });
	assert.ok(!existsSync(done.files[0].path));
	await s.engine.close();
});

test("自定义认证头生效", async () => {
	const s = setup();
	await addConnection(s.call, { auth: "api-key" });
	await s.call("job.plan", { prompt: "画一只猫", ...who });
	await s.call("job.confirm", { umo: who.umo, userId: "u1" });
	await settle(s.call);
	const post = s.calls.find((c) => c.method === "POST")!;
	assert.equal(post.headers["api-key"], "sk-test-secret-1234");
	assert.equal(post.headers.Authorization ?? post.headers.authorization, undefined);
	await s.engine.close();
});

test("密钥被拒时任务失败并停用该能力，不重试", async () => {
	const s = setup(() => Response.json({ error: { message: "bad key" } }, { status: 401 }));
	await addConnection(s.call);
	await s.call("job.plan", { prompt: "画一只猫", ...who });
	await s.call("job.confirm", { umo: who.umo, userId: "u1" });
	const [done] = await settle(s.call);
	assert.equal(done.status, "failed");
	assert.equal(s.calls.filter((c) => c.method === "POST").length, 1);
	assert.deepEqual((await s.call("state")).connections[0].unavailable, ["image.gpt-image-2-6-flare"]);
	await s.engine.close();
});

test("取消、重启后记录仍在、没有连接时给出提示", async () => {
	const s = setup();
	await assert.rejects(s.call("job.plan", { prompt: "画一只猫", ...who }), /还没有供应商连接/);
	await addConnection(s.call);
	const job = await s.call("job.plan", { prompt: "画一只猫", ...who });
	assert.equal((await s.call("job.cancel", { umo: who.umo, userId: "u1" })).status, "cancelled");
	await s.engine.close();
	const again = createEngine({ dataDir: s.dataDir, llm });
	assert.equal(((await again.call("job.get", { id: job.id.toLowerCase(), userId: "u1" })) as any).status, "cancelled");
	await again.close();
});

test("参考图只接受数据目录内的文件，规划失败后清掉", async () => {
	const s = setup();
	await addConnection(s.call);
	const outside = join(s.dataDir, "master.key");
	await assert.rejects(s.call("job.plan", { prompt: "改图", files: [{ path: outside, mime: "image/png" }], ...who }));
	assert.ok(existsSync(outside));
	const inside = join(s.dataDir, "references", "a.png");
	writeFileSync(inside, png);
	// 假模型没把参考图编进参数，应当拒绝而不是静默丢图。
	await assert.rejects(s.call("job.plan", { prompt: "改图", files: [{ path: inside, mime: "image/png" }], ...who }));
	assert.ok(!existsSync(inside));
	await s.engine.close();
});

const vendorId = "openai/gpt-image-2.6-flare";
const mapped = { mappingEnabled: true, mappings: [{ model: "gpt-image-2.6-flare", id: vendorId }] };

test("模型映射：按连接识别目录、点名选择、发送完整 ID，持久化且不影响其他连接", async () => {
	const dataDir = mkdtempSync(join(tmpdir(), "wx-"));
	const sent: { url: string; model: string }[] = [];
	const send = (async (url: any, init: any) => {
		if (init?.method !== "POST") return Response.json({ data: [{ id: vendorId }] });
		sent.push({ url: String(url), model: JSON.parse(init.body).model });
		return Response.json({ data: [{ b64_json: png.toString("base64") }] });
	}) as typeof fetch;
	let engine = createEngine({ dataDir, llm, fetch: send });
	const call = (method: string, params: object = {}) => engine.call(method, params) as Promise<any>;
	const connection = async (name: string) => (await call("state")).connections.find((c: any) => c.name === name);

	await addConnection(call, { name: "直连" });
	await addConnection(call, { name: "中转", baseUrl: "https://relay.example.com/v1" });
	const relay = (await connection("中转")).id;
	assert.equal((await connection("中转")).mappingEnabled, false);
	assert.equal((await call("connection.verify", { id: relay })).listed, 0);

	await call("connection.update", { id: relay, ...mapped });
	assert.equal((await connection("中转")).checkedAt, undefined);
	assert.equal((await call("connection.verify", { id: relay })).listed, 1);
	assert.deepEqual((await connection("中转")).listed, ["image.gpt-image-2-6-flare"]);

	await engine.close();
	engine = createEngine({ dataDir, llm, fetch: send });
	assert.deepEqual((await connection("中转")).mappings, mapped.mappings);

	// 点名供应商 ID 会选中配了它的连接，即使它排在后面。
	const job = await call("job.plan", { prompt: "用 " + vendorId + " 画一只猫", ...who });
	assert.equal(job.connection, "中转");
	assert.equal(job.label, "GPT Image 2.6 Flare");
	await call("job.confirm", { id: job.id, umo: who.umo, userId: "u1" });
	await settle(call);
	await call("job.notified", { id: job.id });
	const other = await call("job.plan", { prompt: "画一只猫", ...who });
	assert.equal(other.connection, "直连");
	await call("job.confirm", { id: other.id, umo: who.umo, userId: "u1" });
	await settle(call);
	assert.deepEqual(sent, [
		{ url: "https://relay.example.com/v1/images/generations", model: vendorId },
		{ url: "https://api.example.com/v1/images/generations", model: "gpt-image-2.6-flare" },
	]);

	// 出单后改了映射，旧确认单作废；关闭映射保留行，但按内置名走。
	const stale = await call("job.plan", { prompt: "用中转连接画一只猫", ...who });
	await call("connection.update", { id: relay, mappingEnabled: false });
	assert.equal((await call("job.confirm", { id: stale.id, umo: who.umo, userId: "u1" })).status, "failed");
	assert.deepEqual((await connection("中转")).mappings, mapped.mappings);
	assert.equal((await call("connection.verify", { id: relay })).listed, 0);
	await engine.close();
});

test("模型映射：Gemini 路径里的模型名替换为完整 ID", async () => {
	const urls: string[] = [];
	const engine = createEngine({
		dataDir: mkdtempSync(join(tmpdir(), "wx-")),
		llm: async (prompt) =>
			prompt.includes("能力路由器")
				? JSON.stringify({ primary: "image.gemini-3-pro-image", reason: "匹配" })
				: JSON.stringify({ status: "ready", input: { contents: [{ parts: [{ text: "一只猫" }] }] }, summary: "图" }),
		fetch: (async (url: any) => {
			urls.push(String(url));
			return Response.json({ candidates: [{ content: { parts: [{ inlineData: { mimeType: "image/png", data: png.toString("base64") } }] } }] });
		}) as typeof fetch,
	});
	const call = (method: string, params: object = {}) => engine.call(method, params) as Promise<any>;
	await call("connection.add", {
		provider: "GEMINI_API_KEY",
		apiKey: "test-key-000000",
		baseUrl: "https://g.example.com/v1beta",
		mappingEnabled: true,
		mappings: [{ model: "gemini-3-pro-image", id: "google/gemini-3-pro-image" }],
	});
	await call("job.plan", { prompt: "画一只猫", ...who });
	await call("job.confirm", { umo: who.umo, userId: "u1" });
	await settle(call);
	assert.equal(urls[0], "https://g.example.com/v1beta/models/google/gemini-3-pro-image:generateContent");
	await engine.close();
});

test("模型映射严格一对一", async () => {
	const s = setup();
	const pair = (model: string, id: string) => ({ model, id });
	const add = (mappings: object[]) => addConnection(s.call, { mappingEnabled: true, mappings });
	const flare = "gpt-image-2.6-flare";
	const sunburst = "gpt-image-2.6-sunburst";
	await assert.rejects(add([pair(flare, "a/x"), pair(flare, "a/y")]), /只能映射一次/);
	await assert.rejects(add([pair(flare, "a/x"), pair(sunburst, "a/x")]), /只能使用一次/);
	await assert.rejects(add([pair("not-a-model", "a/x")]), /没有内置模型/);
	await assert.rejects(add([pair(flare, "")]), /都要选/);
	await assert.rejects(add([pair(flare, "../x")]), /格式不正确/);
	assert.equal((await s.call("state")).connections.length, 0);
	await s.engine.close();
});

test("新确认单顶掉同一会话里的旧单，不影响别的会话", async () => {
	const s = setup();
	await addConnection(s.call);
	const first = await s.call("job.plan", { prompt: "画一只猫", ...who });
	const elsewhere = await s.call("job.plan", { prompt: "画一只猫", ...who, umo: "qq:GroupMessage:g1" });
	const second = await s.call("job.plan", { prompt: "画一只狗", ...who });
	assert.equal((await s.call("job.get", { id: first.id, userId: "u1" })).status, "cancelled");
	assert.equal((await s.call("job.get", { id: elsewhere.id, userId: "u1" })).status, "waiting");
	assert.equal((await s.call("job.confirm", { umo: who.umo, userId: "u1" })).id, second.id);
	await settle(s.call);
	await s.engine.close();
});

test("参数摘要能读到嵌套字段", () => {
	assert.deepEqual(describeParams({ generationConfig: { imageConfig: { aspectRatio: "2:3", imageSize: "1K" } } }), [
		["画幅", "2:3"],
		["尺寸", "1K"],
	]);
});

test("参考图改图：确认单只存占位符，提交时才内联图片，之后清掉暂存", async () => {
	const dataDir = mkdtempSync(join(tmpdir(), "wx-"));
	const bodies: any[] = [];
	const engine = createEngine({
		dataDir,
		llm: async (prompt) =>
			prompt.includes("能力路由器")
				? JSON.stringify({ primary: "image.gpt-image-2-6-flare#edit", reason: "改图" })
				: JSON.stringify({ status: "ready", input: { prompt: "改成水彩", images: [{ image_url: "$IMG_1" }] }, summary: "改图" }),
		fetch: (async (url: any, init: any) => {
			bodies.push({ url: String(url), body: JSON.parse(init.body) });
			return Response.json({ data: [{ b64_json: png.toString("base64") }] });
		}) as typeof fetch,
	});
	const call = (method: string, params: object = {}) => engine.call(method, params) as Promise<any>;
	await addConnection(call);
	const file = join(dataDir, "references", "a.png");
	writeFileSync(file, png);
	const job = await call("job.plan", { prompt: "把这张改成水彩", files: [{ path: file, mime: "image/png" }], ...who });
	assert.equal(job.referenceCount, 1);
	assert.ok(!readFileSync(join(dataDir, "wanxiang.sqlite")).includes(png.toString("base64")));
	await call("job.confirm", { umo: who.umo, userId: "u1" });
	assert.ok(!existsSync(file));
	const [done] = await settle(call);
	assert.equal(done.status, "succeeded", done.reason);
	assert.equal(bodies[0].url, "https://api.example.com/v1/images/edits");
	assert.equal(bodies[0].body.images[0].image_url, "data:image/png;base64," + png.toString("base64"));
	await engine.close();
});
