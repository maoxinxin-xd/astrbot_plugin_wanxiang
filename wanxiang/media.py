"""把聊天消息里的素材收进引擎目录。"""

from __future__ import annotations

import shutil
import uuid
from pathlib import Path

from astrbot.api.message_components import Image, Record, Reply, Video

MAX_BYTES = 20 * 1024 * 1024


def media_components(chain) -> list:
    found = []
    for component in chain or []:
        if isinstance(component, (Image, Video, Record)):
            found.append(component)
        elif isinstance(component, Reply):
            found.extend(media_components(component.chain))
    return found


def sniff(path: Path) -> tuple[str, str] | None:
    with path.open("rb") as handle:
        head = handle.read(16)
    if head.startswith(b"\x89PNG"):
        return "image/png", "png"
    if head.startswith(b"\xff\xd8"):
        return "image/jpeg", "jpg"
    if head[:4] == b"RIFF" and head[8:12] == b"WEBP":
        return "image/webp", "webp"
    if head.startswith((b"GIF87a", b"GIF89a")):
        return "image/gif", "gif"
    if head[4:8] == b"ftyp":
        return "video/mp4", "mp4"
    if head[:4] == b"RIFF" and head[8:12] == b"WAVE":
        return "audio/wav", "wav"
    if head.startswith(b"ID3") or head[:2] in (b"\xff\xfb", b"\xff\xf3"):
        return "audio/mpeg", "mp3"
    return None


async def collect(components: list, folder: Path, error: type[Exception]) -> list[dict]:
    files: list[dict] = []
    try:
        folder.mkdir(parents=True, exist_ok=True)
        for component in components[:8]:
            try:
                source = Path(await component.convert_to_file_path())
            except Exception as exc:
                raise error("素材下载失败，请重新发送一次") from exc
            if source.stat().st_size > MAX_BYTES:
                raise error("单个素材不能超过 20 MB")
            kind = sniff(source)
            if not kind:
                raise error("暂不支持这种素材格式（支持 PNG、JPEG、WebP、GIF、MP4、WAV、MP3）")
            target = folder / f"{uuid.uuid4().hex}.{kind[1]}"
            shutil.copyfile(source, target)
            files.append({"path": str(target), "mime": kind[0]})
    except Exception:
        for file in files:
            Path(file["path"]).unlink(missing_ok=True)
        raise
    return files
