"""插件页面「工作台」的后端接口。AstrBot 面板登录后才能访问。"""

from __future__ import annotations

import asyncio
import base64
from pathlib import Path

from astrbot.api.web import error_response, file_response, json_response, request

from .bridge import EngineError

ACTIONS = {
    "connection/add": "connection.add",
    "connection/update": "connection.update",
    "connection/verify": "connection.verify",
    "connection/remove": "connection.remove",
    "capability/toggle": "capability.toggle",
    "default/set": "default.set",
    "job/delete": "job.delete",
    "job/retry": "job.retry",
}
ADMIN_METHODS = {"job.retry"}
THUMB_LIMIT = 12 * 1024 * 1024


def ok(data):
    return json_response({"status": "ok", "data": data})


def register(context, name: str, bridge, settings) -> None:
    async def run(operation):
        try:
            return ok(await operation())
        except EngineError as error:
            return error_response(str(error))

    async def state():
        base = {"node": bridge.node_version, **settings()}
        try:
            data = await bridge.call("state")
        except EngineError as error:
            return ok({**base, "node": bridge.node_version, "engineError": str(error)})
        return ok({**data, **base, "node": bridge.node_version, "engineError": ""})

    def action(method: str):
        async def handler():
            body = await request.json(default={}) or {}
            if not isinstance(body, dict):
                return error_response("请求格式不正确")
            if method in ADMIN_METHODS:
                body["admin"] = True
            timeout = 400 if method == "job.retry" else 30
            return await run(lambda: bridge.call(method, body, timeout))

        return handler

    async def result_file() -> tuple[Path, dict]:
        job = await bridge.call("job.get", {"id": request.query.get("id", ""), "admin": True})
        files = job.get("files", [])
        index = request.query.get("index", 0, type=int)
        if not 0 <= index < len(files) or not Path(files[index]["path"]).is_file():
            raise EngineError("结果文件不存在")
        return Path(files[index]["path"]), files[index]

    async def preview():
        async def read():
            path, file = await result_file()
            if not file.get("mime", "").startswith(("image/", "video/", "audio/")) or path.stat().st_size > THUMB_LIMIT:
                raise EngineError("这个结果请下载后查看")
            data = await asyncio.to_thread(path.read_bytes)
            return {"url": f"data:{file['mime']};base64,{base64.b64encode(data).decode()}", "mime": file["mime"]}

        return await run(read)

    async def download():
        try:
            path, _ = await result_file()
        except EngineError as error:
            return error_response(str(error), status_code=404)
        return file_response(path, filename=f"wanxiang-{path.parent.name}-{path.name}")

    context.register_web_api(f"/{name}/state", state, ["GET"], "万象工坊状态")
    context.register_web_api(f"/{name}/job/preview", preview, ["GET"], "万象工坊结果预览")
    context.register_web_api(f"/{name}/job/file", download, ["GET"], "万象工坊结果下载")
    for route, method in ACTIONS.items():
        context.register_web_api(f"/{name}/{route}", action(method), ["POST"], f"万象工坊 {method}")
