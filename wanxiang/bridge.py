"""Node 引擎子进程的生命周期与按行 JSON 通信。"""

from __future__ import annotations

import asyncio
import json
import os
import re
import shutil
from collections.abc import Awaitable, Callable
from pathlib import Path

MIN_NODE = (22, 13)
LINE_LIMIT = 32 * 1024 * 1024
_PASS_ENV = (
    "PATH",
    "HOME",
    "TZ",
    "LANG",
    "TMPDIR",
    "SYSTEMROOT",
    "HTTP_PROXY",
    "HTTPS_PROXY",
    "NO_PROXY",
    "http_proxy",
    "https_proxy",
    "no_proxy",
    "NODE_EXTRA_CA_CERTS",
)

Llm = Callable[[str, "str | None"], Awaitable[str]]


class EngineError(Exception):
    """可以原样展示给使用者的错误。"""


class NodeBridge:
    def __init__(self, script: Path, data_dir: Path, llm: Llm, logger, node_path: str = ""):
        self.script = Path(script)
        self.data_dir = Path(data_dir)
        self.llm = llm
        self.log = logger
        self.node_path = node_path.strip()
        self.node_version = ""
        self.error = ""
        self._process: asyncio.subprocess.Process | None = None
        self._pending: dict[int, asyncio.Future] = {}
        self._ready: asyncio.Future | None = None
        self._sequence = 0
        self._lock = asyncio.Lock()
        self._tasks: set[asyncio.Task] = set()
        self._closed = False

    async def _find_node(self) -> str:
        node = self.node_path or shutil.which("node")
        if not node or not (shutil.which(node) or Path(node).is_file()):
            raise EngineError(
                f"没有找到 Node.js。请安装 Node {MIN_NODE[0]}.{MIN_NODE[1]} 或更高版本，"
                "或在插件配置里填写 node 可执行文件路径。"
            )
        process = await asyncio.create_subprocess_exec(
            node, "--version", stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE
        )
        out, _ = await asyncio.wait_for(process.communicate(), 10)
        self.node_version = out.decode().strip()
        found = re.match(r"v(\d+)\.(\d+)", self.node_version)
        if not found or (int(found[1]), int(found[2])) < MIN_NODE:
            raise EngineError(
                f"Node.js 版本过低（当前 {self.node_version or '未知'}），"
                f"需要 {MIN_NODE[0]}.{MIN_NODE[1]} 或更高版本。"
            )
        return node

    async def start(self) -> None:
        async with self._lock:
            if self._closed:
                raise EngineError("插件正在关闭")
            if self._process and self._process.returncode is None:
                return
            try:
                await self._spawn()
                self.error = ""
            except EngineError as error:
                self.error = str(error)
                raise
            except Exception as error:
                self.error = "生成引擎启动失败，请查看 AstrBot 日志"
                self.log.error(f"[万象工坊] 引擎启动失败: {type(error).__name__}: {error}")
                raise EngineError(self.error) from error

    async def _spawn(self) -> None:
        node = await self._find_node()
        env = {key: os.environ[key] for key in _PASS_ENV if key in os.environ}
        env["WANXIANG_DATA_DIR"] = str(self.data_dir)
        if any(key.lower().endswith("_proxy") for key in env):
            env["NODE_USE_ENV_PROXY"] = "1"
        self._ready = asyncio.get_running_loop().create_future()
        self._process = await asyncio.create_subprocess_exec(
            node,
            "--disable-warning=ExperimentalWarning",
            "--max-old-space-size=384",
            str(self.script),
            stdin=asyncio.subprocess.PIPE,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
            env=env,
            limit=LINE_LIMIT,
        )
        self._keep(self._read(self._process))
        self._keep(self._drain(self._process))
        await asyncio.wait_for(asyncio.shield(self._ready), 30)

    def _keep(self, coroutine) -> None:
        task = asyncio.create_task(coroutine)
        self._tasks.add(task)
        task.add_done_callback(self._tasks.discard)

    async def _drain(self, process) -> None:
        while line := await process.stderr.readline():
            self.log.warning(f"[万象工坊] {line.decode(errors='replace').rstrip()[:500]}")

    async def _read(self, process) -> None:
        try:
            while line := await process.stdout.readline():
                try:
                    message = json.loads(line)
                except ValueError:
                    continue
                if "llm" in message:
                    self._keep(self._answer(process, message))
                elif "ready" in message:
                    if self._ready and not self._ready.done():
                        if message["ready"]:
                            self._ready.set_result(True)
                        else:
                            self._ready.set_exception(EngineError(message.get("error") or "引擎启动失败"))
                else:
                    future = self._pending.pop(message.get("id"), None)
                    if future and not future.done():
                        if "error" in message:
                            future.set_exception(EngineError(message["error"]))
                        else:
                            future.set_result(message.get("result"))
        finally:
            gone = EngineError("生成引擎意外退出，请稍后重试")
            if self._ready and not self._ready.done():
                self._ready.set_exception(gone)
            for future in self._pending.values():
                if not future.done():
                    future.set_exception(gone)
            self._pending.clear()

    async def _answer(self, process, message: dict) -> None:
        reply: dict = {"llm": message["llm"]}
        try:
            reply["text"] = await self.llm(message.get("prompt", ""), message.get("providerId"))
        except EngineError as error:
            reply["error"] = str(error)
        except Exception as error:
            self.log.warning(f"[万象工坊] 规划模型调用失败: {type(error).__name__}")
            reply["error"] = "对话模型没有返回结果，请检查 AstrBot 的模型配置"
        await self._write(process, reply)

    async def _write(self, process, value: dict) -> None:
        if process.returncode is None and process.stdin:
            process.stdin.write((json.dumps(value, ensure_ascii=False) + "\n").encode())
            await process.stdin.drain()

    async def call(self, method: str, params: dict | None = None, timeout: float = 60):
        await self.start()
        self._sequence += 1
        request_id = self._sequence
        future = asyncio.get_running_loop().create_future()
        self._pending[request_id] = future
        await self._write(self._process, {"id": request_id, "method": method, "params": params or {}})
        try:
            return await asyncio.wait_for(future, timeout)
        except asyncio.TimeoutError as error:
            raise EngineError("处理超时，请用 /工坊 任务 查看结果，不要重复提交") from error
        finally:
            self._pending.pop(request_id, None)

    async def close(self) -> None:
        self._closed = True
        process, self._process = self._process, None
        if process and process.returncode is None:
            process.stdin.close()
            try:
                await asyncio.wait_for(process.wait(), 8)
            except asyncio.TimeoutError:
                process.kill()
                await process.wait()
        for task in list(self._tasks):
            task.cancel()
