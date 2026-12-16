import { lookup } from "node:dns/promises";
import { createWriteStream } from "node:fs";
import { open, rename, rm, writeFile } from "node:fs/promises";
import { isIP } from "node:net";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { UserError } from "./errors.ts";

export type Source = { data?: string; url?: string; mime: string };
export const maxResultBytes = 300 * 1024 * 1024;

/** 从各家能力的结果里提取可交付素材。 */
export function outputs(result: any): Source[] {
	const items: Source[] = [];
	const url = (value: any, mime: string) => {
		if (typeof value === "string" && value.startsWith("https://")) items.push({ url: value, mime });
	};
	const data = (value: any, mime: string) => {
		if (typeof value === "string" && value) items.push({ data: value.replace(/^data:[^,]+,/, ""), mime });
	};
	// 一批响应中可能夹有空条目或单项错误，逐项提取其余素材。
	const list = (v: unknown) => (Array.isArray(v) ? v : []);
	for (const part of list(result?.data)) {
		if (typeof part?.b64_json === "string" && part.b64_json.trim()) data(part.b64_json, "image/png");
		else url(part?.url, "image/png");
	}
	for (const c of list(result?.candidates))
		for (const part of list(c?.content?.parts)) {
			const file = part?.inlineData ?? part?.inline_data;
			const mime = file?.mimeType ?? file?.mime_type;
			if (file) data(file.data, typeof mime === "string" && mime.startsWith("image/") ? mime : "image/png");
		}
	for (const c of list(result?.output?.choices))
		for (const part of list(c?.message?.content)) url(part?.image, "image/png");
	url(result?.video_url, "video/mp4");
	for (const video of list(result?.videos)) url(video?.url, "video/mp4");
	url(result?.model_url, "model/gltf-binary");
	for (const track of list(result?.tracks)) url(track?.audioUrl || track?.audio_url, "audio/mpeg");
	data(result?.audio_base64, "audio/mpeg");
	if (typeof result?.text === "string") data(Buffer.from(result.text).toString("base64"), "text/plain");
	return items;
}

const privateAddress = /^(0\.|10\.|127\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.|::|f[cd]|fe80:)/i;
const extensions: Record<string, string> = {
	"image/png": "png",
	"image/jpeg": "jpg",
	"image/webp": "webp",
	"video/mp4": "mp4",
	"audio/mpeg": "mp3",
	"audio/wav": "wav",
	"model/gltf-binary": "glb",
	"text/plain": "txt",
};

/** 保存一项结果到 `<base>.<ext>`。远程素材流式写盘，避免在小内存机器上整份缓冲。 */
export async function saveSource(source: Source, base: string, send: typeof fetch) {
	const temp = base + ".part";
	let mime = source.mime;
	let size = 0;
	try {
		if (source.data) {
			const bytes = Buffer.from(source.data, "base64");
			size = bytes.length;
			await writeFile(temp, bytes, { mode: 0o600 });
		} else {
			const target = new URL(source.url!);
			if (
				target.protocol !== "https:" ||
				target.username ||
				target.password ||
				isIP(target.hostname) ||
				target.hostname.includes(":")
			)
				throw new UserError("结果链接无效");
			const hosts = await lookup(target.hostname, { all: true });
			if (hosts.some(({ address }) => privateAddress.test(address))) throw new UserError("结果地址不是公网地址");
			const response = await send(target, { redirect: "error", signal: AbortSignal.timeout(300000) });
			if (!response.ok || !response.body) throw new UserError("下载结果失败 HTTP " + response.status);
			const limit = new Transform({
				transform(chunk, _, done) {
					size += chunk.length;
					done(size > maxResultBytes ? new UserError("结果超过 300 MiB，未下载") : null, chunk);
				},
			});
			await pipeline(Readable.fromWeb(response.body as any), limit, createWriteStream(temp, { mode: 0o600 }));
			const type = response.headers.get("content-type")?.split(";")[0];
			if (type?.startsWith(mime.split("/")[0] + "/")) mime = type;
		}
		if (!size) throw new UserError("生成结果为空");
		const head = Buffer.alloc(12);
		const handle = await open(temp, "r");
		await handle.read(head, 0, 12, 0);
		await handle.close();
		if (head[0] === 255 && head[1] === 216) mime = "image/jpeg";
		if (head.toString("ascii", 8, 12) === "WEBP") mime = "image/webp";
		const path = base + "." + (extensions[mime] ?? "bin");
		await rename(temp, path);
		return { path, mime, bytes: size };
	} finally {
		await rm(temp, { force: true });
	}
}
