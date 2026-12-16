/**
 * 随插件分发的 Node 引擎入口。stdin / stdout 每行一个 JSON：
 *   插件 → 引擎  {"id":1,"method":"state","params":{}}
 *   引擎 → 插件  {"id":1,"result":…} 或 {"id":1,"error":"…"}
 *   引擎 → 插件  {"llm":7,"prompt":"…","providerId":"…"}   需要规划模型时
 *   插件 → 引擎  {"llm":7,"text":"…"} 或 {"llm":7,"error":"…"}
 */
import { createInterface } from "node:readline";
import { createEngine } from "./engine.ts";
import { publicMessage, UserError } from "./errors.ts";

const write = (value: unknown) => process.stdout.write(JSON.stringify(value) + "\n");
// stdout 只走协议，依赖里的日志改到 stderr。
console.log = console.info = console.debug = console.error;

const pending = new Map<number, { resolve: (t: string) => void; reject: (e: Error) => void }>();
let sequence = 0;
const llm = (prompt: string, providerId?: string) =>
	new Promise<string>((resolve, reject) => {
		const id = ++sequence;
		const timer = setTimeout(() => {
			pending.delete(id);
			reject(new UserError("规划模型超时"));
		}, 120000);
		pending.set(id, {
			resolve: (text) => (clearTimeout(timer), resolve(text)),
			reject: (error) => (clearTimeout(timer), reject(error)),
		});
		write({ llm: id, prompt, providerId });
	});

const dataDir = process.env.WANXIANG_DATA_DIR;
if (!dataDir) throw new Error("WANXIANG_DATA_DIR is required");
const engine = createEngine({ dataDir, llm });

const lines = createInterface({ input: process.stdin, crlfDelay: Number.POSITIVE_INFINITY });
lines.on("line", (line) => {
	let message: any;
	try {
		message = JSON.parse(line);
	} catch {
		return;
	}
	if (message.llm !== undefined) {
		const waiter = pending.get(message.llm);
		pending.delete(message.llm);
		if (message.error) waiter?.reject(new UserError(String(message.error).slice(0, 200)));
		else waiter?.resolve(String(message.text ?? ""));
		return;
	}
	void engine.call(message.method, message.params).then(
		(result) => write({ id: message.id, result }),
		(error) => {
			if (!(error instanceof UserError)) console.error("[wanxiang]", message.method, error?.name);
			write({ id: message.id, error: publicMessage(error) });
		},
	);
});
lines.on("close", () => {
	void engine.close().finally(() => process.exit(0));
});

engine.start().then(
	() => write({ ready: true, node: process.version }),
	(error) => {
		write({ ready: false, error: publicMessage(error) });
		process.exit(1);
	},
);
