"""把任务结果组装成消息链。一条消息只放一个媒体，兼容 QQ 官方机器人。"""

from __future__ import annotations

from pathlib import Path

from PIL import Image as PILImage

from astrbot.api import logger
from astrbot.api.event import MessageChain
from astrbot.api.message_components import File, Image, Plain, Record, Video

from . import text

MAX_INLINE_TEXT = 1500
# 大图上传常在平台的超时时间内传不完。
COMPRESS_ABOVE = 1024 * 1024


def sendable_image(path: str) -> str:
    """大图另存一份同尺寸的 JPEG 用于发送，原图保留；带透明或处理失败时发原图。"""
    source = Path(path)
    try:
        if source.stat().st_size <= COMPRESS_ABOVE:
            return path
        target = source.with_name(f"{source.stem}.send.jpg")
        if not target.is_file():
            with PILImage.open(source) as image:
                if getattr(image, "is_animated", False):
                    return path
                if image.has_transparency_data and image.convert("RGBA").getchannel("A").getextrema()[0] < 255:
                    return path
                partial = target.with_suffix(".part")
                image.convert("RGB").save(partial, "JPEG", quality=90)
                partial.replace(target)
        return str(target) if target.stat().st_size < source.stat().st_size else path
    except (OSError, ValueError, PILImage.DecompressionBombError) as error:
        logger.warning(f"[万象工坊] 图片压缩失败，发送原图: {error}")
        return path


def chain(*components) -> MessageChain:
    message = MessageChain(chain=list(components))
    message.use_markdown(False)
    return message


def media_component(job: dict, index: int, file: dict):
    path, mime = file["path"], file.get("mime", "")
    name = f"wanxiang-{job['id']}-{index + 1}{Path(path).suffix}"
    if mime.startswith("image/"):
        return Image.fromFileSystem(sendable_image(path))
    if mime.startswith("video/"):
        return Video.fromFileSystem(path)
    # 配乐作为文件发送，避免被平台压成语音条。
    if mime.startswith("audio/") and not str(job.get("capability", "")).startswith("audio.suno"):
        return Record.fromFileSystem(path)
    return File(name=name, file=path)


def result_messages(job: dict) -> list[MessageChain]:
    messages = [chain(Plain(text.result_header(job)))]
    if job["status"] != "succeeded":
        return messages
    missing = 0
    for index, file in enumerate(job.get("files", [])):
        if not Path(file["path"]).is_file():
            missing += 1
        elif file.get("mime") == "text/plain":
            content = Path(file["path"]).read_text(encoding="utf-8", errors="replace")
            messages.append(chain(Plain(content[:MAX_INLINE_TEXT])))
        else:
            messages.append(chain(media_component(job, index, file)))
    if missing:
        messages.append(chain(Plain(f"有 {missing} 个结果文件已被清理。")))
    return messages
