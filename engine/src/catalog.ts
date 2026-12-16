import { capabilities } from "@miragari/aigc-capabilities";
import { listAddresses } from "@miragari/aigc-router";
import type { CapabilityDef } from "@miragari/async-exec";
import { type Connection, modelName } from "./connections.ts";
import { UserError } from "./errors.ts";
import { label } from "./labels.ts";

export type Defaults = Record<string, { connectionId: string; capability: string }>;
export const kindOf = (id: string) => id.split(".")[0];

export const catalog = capabilities.map((def) => ({
	id: def.id,
	kind: kindOf(def.id),
	label: label(def.id),
	model: modelName(def),
	provider: Object.keys(def.secrets ?? {})[0],
	addresses: listAddresses(def),
	description: String(def.description).slice(0, 160),
}));

export const usable = (c: Connection, capability: string) =>
	!c.disabled.includes(capability) && !c.unavailable.includes(capability);

function mentions(text: string, value: string) {
	if (!value) return false;
	const literal = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	return new RegExp("(?:^|[^a-z0-9._/-])" + literal + "(?![a-z0-9_-]|\\.[a-z0-9])", "i").test(text);
}

/**
 * 规划前的硬约束与偏好：点名的连接 / 模型必须遵守，不静默换成别的；
 * 其余按默认设置和连接顺序挑选承载每个能力的连接。
 */
export function candidates(prompt: string, files: { mime: string }[], rows: Connection[], defaults: Defaults) {
	if (!rows.length) throw new UserError("还没有供应商连接，请管理员先在 AstrBot 插件页面的「工作台」里添加");
	const named = rows.filter((c) =>
		[c.name + "连接", c.name + " 连接", "连接 " + c.name, "连接「" + c.name + "」", "用" + c.name, "用 " + c.name].some(
			(v) => mentions(prompt, v),
		),
	);
	const only = named.length === 1 ? named[0] : undefined;
	const exact = catalog.filter((d) => mentions(prompt, d.id) || mentions(prompt, d.label));
	// 写了某条连接映射的供应商 ID，就是点名对应的内置模型，并限定在配了它的连接上。
	const owners = new Map<string, Set<string>>();
	for (const c of exact.length ? [] : only ? [only] : rows) {
		if (!c.mappingEnabled) continue;
		for (const { model, id } of c.mappings ?? []) {
			if (!mentions(prompt, id)) continue;
			for (const d of catalog) {
				if (d.provider !== c.provider || d.model !== model) continue;
				owners.set(d.id, (owners.get(d.id) ?? new Set()).add(c.id));
			}
		}
	}
	const byModel = exact.length
		? exact
		: owners.size
			? catalog.filter((d) => owners.has(d.id))
			: catalog.filter((d) => mentions(prompt, d.model) || mentions(prompt, d.model.split("/").at(-1)!));
	const wanted = byModel.length ? new Set(byModel.map((d) => d.id)) : undefined;

	const hasImage = files.some((f) => f.mime.startsWith("image/"));
	const selected = new Map<string, Connection>();
	const preferred: string[] = [];
	const defs: CapabilityDef[] = [];
	for (const def of capabilities) {
		if (wanted && !wanted.has(def.id)) continue;
		if (!hasImage && def.id.endsWith("-i2v")) continue;
		if (hasImage && (def.id.startsWith("audio.") || def.id.endsWith("-t2v"))) continue;
		const provider = Object.keys(def.secrets ?? {})[0];
		const allowed = rows.filter(
			(c) =>
				c.provider === provider &&
				(!only || c.id === only.id) &&
				(owners.get(def.id)?.has(c.id) ?? true) &&
				usable(c, def.id),
		);
		if (!allowed.length) continue;
		const chosen = defaults[kindOf(def.id)];
		const star = chosen?.capability === def.id ? allowed.find((c) => c.id === chosen.connectionId) : undefined;
		if (star) preferred.push(def.id);
		selected.set(def.id, star ?? allowed[0]);
		defs.push(def);
	}
	if (!defs.length)
		throw new UserError(
			wanted || only
				? "点名的连接或模型当前不可用，请检查工作台里的连接和能力开关"
				: hasImage
					? "现有连接里没有支持参考图的能力"
					: "现有连接里没有可用的能力，请检查工作台里的能力开关",
		);
	defs.sort((a, b) => Number(preferred.includes(b.id)) - Number(preferred.includes(a.id)));
	const routeHints = preferred.length
		? "用户设置的默认能力：" +
			preferred.join("、") +
			"。先满足用户明确指定的模型、任务类型、参考素材和参数要求；仅在同类且适用时优先默认能力。明确指定但不可用时返回需要补充信息，不得自行替换。"
		: undefined;
	return { defs, selected, routeHints };
}
