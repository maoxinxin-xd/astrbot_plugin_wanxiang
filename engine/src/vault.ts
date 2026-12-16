import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { UserError } from "./errors.ts";

/**
 * 供应商密钥以 AES-256-GCM 落库，主密钥单独存放在数据目录（0600）。
 * 防的是数据库单独外泄；能读整个数据目录的人仍可解密。
 */
export function createVault(dir: string) {
	const file = join(dir, "master.key");
	if (!existsSync(file)) writeFileSync(file, randomBytes(32), { mode: 0o600, flag: "wx" });
	const key = readFileSync(file);
	if (key.length !== 32) throw new UserError("主密钥文件损坏");
	return {
		seal(secret: string, aad: string) {
			const iv = randomBytes(12);
			const cipher = createCipheriv("aes-256-gcm", key, iv);
			cipher.setAAD(Buffer.from(aad));
			const body = Buffer.concat([cipher.update(secret), cipher.final()]);
			return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64");
		},
		open(sealed: string, aad: string) {
			try {
				const bytes = Buffer.from(sealed, "base64");
				const cipher = createDecipheriv("aes-256-gcm", key, bytes.subarray(0, 12));
				cipher.setAAD(Buffer.from(aad));
				cipher.setAuthTag(bytes.subarray(12, 28));
				return Buffer.concat([cipher.update(bytes.subarray(28)), cipher.final()]).toString();
			} catch {
				throw new UserError("连接密钥无法解密，请删除后重新添加该连接");
			}
		},
	};
}
