/** 可以原样展示给使用者的错误。其他异常一律替换为通用提示，避免带出请求内容或密钥。 */
export class UserError extends Error {}

export function publicMessage(error: unknown) {
	if (error instanceof UserError) return error.message;
	const message = error instanceof Error ? error.message : "";
	return /^[一-鿿]/.test(message) && !/(?:https?:|bearer|data:|sk-|[a-z0-9_-]{40,})/i.test(message)
		? message.slice(0, 250)
		: "请求未完成，请检查连接、模型和参数";
}
