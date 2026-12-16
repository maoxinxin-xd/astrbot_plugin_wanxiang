/** 供应商协议与能力的展示名。未收录的能力直接显示 id，避免猜错版本。 */
export const providerLabels: Record<string, string> = {
	ARK_API_KEY: "火山方舟",
	OPENAI_API_KEY: "OpenAI",
	GEMINI_API_KEY: "Google Gemini",
	DASHSCOPE_API_KEY: "阿里云百炼",
	KLING_TOKEN: "可灵",
	MINIMAX_API_KEY: "MiniMax",
	ELEVENLABS_API_KEY: "ElevenLabs",
	TRIPO_API_KEY: "Tripo3D",
	SUNO_API_KEY: "Suno",
};

const capabilityLabels: Record<string, string> = {
	"image.seedream-5-pro": "Seedream 5 Pro",
	"image.seedream-5-5": "Seedream 5.5",
	"video.seedance-2-5": "Seedance 2.5",
	"video.seedance-2-5-flash": "Seedance 2.5 Flash",
	"image.gpt-image-2-6-sunburst": "GPT Image 2.6 Sunburst",
	"image.gpt-image-2-6-flare": "GPT Image 2.6 Flare",
	"image.gemini-3-pro-image": "Gemini 3 Pro Image",
	"image.gemini-3-1-flash-image": "Gemini 3.1 Flash Image",
	"image.gemini-nano-banana-2-1": "Nano Banana 2.1",
	"image.qwen-image-3-pro": "Qwen Image 3 Pro",
	"image.wan-2-7-image-pro": "万相 2.7 Image Pro",
	"video.wan-2-7-t2v": "万相 2.7 文生视频",
	"video.wan-2-7-i2v": "万相 2.7 图生视频",
	"video.kling-v3": "可灵 V3",
	"video.minimax-h3": "MiniMax H3",
	"audio.elevenlabs-v4": "ElevenLabs V4",
	"audio.suno-v6": "Suno V6",
	"model3d.tripo-v3-5": "Tripo 3.5",
};

export const label = (id: string) => capabilityLabels[id.split("#")[0]] ?? id.split("#")[0];
