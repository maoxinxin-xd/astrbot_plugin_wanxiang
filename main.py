"""万象工坊：在 AstrBot 里用自己的供应商密钥生成图片、视频、音频和 3D 模型。"""

from __future__ import annotations

import asyncio
import time
from pathlib import Path

from astrbot.api import AstrBotConfig, logger
from astrbot.api.event import AstrMessageEvent, ResultContentType, filter
from astrbot.api.star import Context, Star, StarTools

from .wanxiang import commands, delivery, media, text, web
from .wanxiang.bridge import EngineError, NodeBridge

PLUGIN_NAME = "astrbot_plugin_wanxiang"
RECENT_SECONDS = 180
LLM_TOOLS = ("wanxiang_create", "wanxiang_confirm")
# 同意的话很短。
CONSENT_LIMIT = 30


class HasMedia(filter.CustomFilter):
    """只匹配纯素材消息（没有文字），用来记住「刚发过的图」。"""

    def filter(self, event: AstrMessageEvent, cfg) -> bool:
        return not event.get_message_str().strip() and bool(media.media_components(event.get_messages()))


class IsUnspaced(filter.CustomFilter):
    """匹配「/工坊一只猫」：指令匹配要求空格，这里补上不带空格的写法。"""

    def filter(self, event: AstrMessageEvent, cfg) -> bool:
        return event.is_at_or_wake_command and commands.is_unspaced(
            event.get_message_str(), event.message_obj.message_str, cfg.get("wake_prefix", [])
        )


class WanxiangPlugin(Star):
    def __init__(self, context: Context, config: AstrBotConfig):
        super().__init__(context)
        self.config = config
        self.data_dir = Path(StarTools.get_data_dir(PLUGIN_NAME))
        self.bridge = NodeBridge(
            Path(__file__).parent / "engine" / "dist" / "engine.mjs",
            self.data_dir,
            self._plan_llm,
            logger,
            str(config.get("node_path", "") or ""),
        )
        self._recent: dict[tuple[str, str], tuple[float, list]] = {}
        self._wake = asyncio.Event()
        self._tracker: asyncio.Task | None = None
        web.register(context, PLUGIN_NAME, self.bridge, self._settings)

    def _settings(self) -> dict:
        return {"access": self.config.get("access", "admin"), "llmTool": bool(self.config.get("enable_llm_tool"))}

    async def initialize(self):
        toggle = self.context.activate_llm_tool if self.config.get("enable_llm_tool") else self.context.deactivate_llm_tool
        for name in LLM_TOOLS:
            toggle(name)
        self._tracker = asyncio.create_task(self._track())

    async def terminate(self):
        if self._tracker:
            self._tracker.cancel()
        await self.bridge.close()

    # ---- 规划模型 ----
    async def _plan_llm(self, prompt: str, provider_id: str | None) -> str:
        if not provider_id:
            raise EngineError("没有可用的对话模型。请在 AstrBot 配置一个，或在插件配置里指定规划模型")
        response = await self.context.llm_generate(chat_provider_id=provider_id, prompt=prompt)
        return response.completion_text or ""

    async def _provider_id(self, umo: str) -> str:
        configured = str(self.config.get("planner_provider_id", "") or "").strip()
        if configured:
            return configured
        try:
            return await self.context.get_current_chat_provider_id(umo) or ""
        except Exception:
            return ""

    # ---- 通用 ----
    def _allowed(self, event: AstrMessageEvent) -> bool:
        if self.config.get("access", "admin") == "everyone" or event.is_admin():
            return True
        group = str(event.get_group_id() or "")
        return bool(group) and group in {str(g).strip() for g in self.config.get("allowed_groups", [])}

    def _denied(self, event: AstrMessageEvent) -> str:
        group = event.get_group_id()
        return (
            "生成会花供应商额度，目前只有管理员能用。\n"
            f"你的 ID：{event.get_sender_id()}\n"
            + (f"本群 ID：{group}（加到插件配置的“开放群聊”里，本群所有人可用）\n" if group else "")
            +
            "请把它加到 AstrBot 的管理员 ID 里，或在插件配置中把使用范围改成“所有人”。"
        )

    @staticmethod
    def _who(event: AstrMessageEvent) -> dict:
        return {"umo": event.unified_msg_origin, "userId": str(event.get_sender_id())}

    def _reply(self, event: AstrMessageEvent, content: str):
        return event.plain_result(content).use_markdown(False)

    async def _references(self, event: AstrMessageEvent) -> list[dict]:
        key = (event.unified_msg_origin, str(event.get_sender_id()))
        components = media.media_components(event.get_messages())
        recent = self._recent.pop(key, None)
        if not components and recent and time.time() - recent[0] < RECENT_SECONDS:
            components = recent[1]
        if not components:
            return []
        return await media.collect(components, self.data_dir / "references", EngineError)

    async def _plan(self, event: AstrMessageEvent, prompt: str) -> dict:
        provider_id = await self._provider_id(event.unified_msg_origin)
        files = await self._references(event)
        job = await self.bridge.call(
            "job.plan",
            {
                "prompt": prompt,
                "files": files,
                "providerId": provider_id,
                "userName": event.get_sender_name(),
                **self._who(event),
            },
            timeout=300,
        )
        # 记在这条消息上：同一轮里不允许对话模型出单后自己确认。
        event.set_extra("wanxiang_planned", True)
        return job

    # ---- 指令 ----
    @filter.custom_filter(HasMedia)
    async def remember_media(self, event: AstrMessageEvent):
        """记住使用者刚发的素材，供紧接着的指令引用。"""
        if not self._allowed(event):
            return
        now = time.time()
        self._recent = {k: v for k, v in self._recent.items() if now - v[0] < RECENT_SECONDS}
        key = (event.unified_msg_origin, str(event.get_sender_id()))
        previous = self._recent.get(key, (now, []))[1]
        self._recent[key] = (now, (previous + media.media_components(event.get_messages()))[-8:])

    @filter.command(commands.COMMAND)
    async def workshop(self, event: AstrMessageEvent):
        """万象工坊：后面直接写想生成什么；帮助、模型、确认、取消、任务是管理指令"""
        # 这条消息归本插件处理，不再交给对话模型闲聊。
        event.should_call_llm(True)
        # 自己取原文解析：指令参数解析会把换行压成空格。
        action, argument = commands.parse(event.get_message_str())
        handler = {
            "help": self._help,
            "create": self._create,
            "confirm": self._confirm,
            "cancel": self._cancel,
            "tasks": self._tasks,
            "models": self._models,
        }[action]
        async for result in handler(event, argument):
            yield result

    @filter.custom_filter(IsUnspaced)
    async def workshop_unspaced(self, event: AstrMessageEvent):
        """同 /工坊，描述紧跟在后面"""
        async for result in self.workshop(event):
            yield result

    async def _help(self, event: AstrMessageEvent, _: str):
        yield self._reply(event, text.HELP)

    async def _create(self, event: AstrMessageEvent, prompt: str):
        if not self._allowed(event):
            yield self._reply(event, self._denied(event))
            return
        yield self._reply(event, "等一下，我配一下参数…")
        try:
            job = await self._plan(event, prompt)
            card = text.confirm_card(job, chat_confirm=bool(self.config.get("enable_llm_tool")))
        except EngineError as error:
            card = f"没有生成任务：{error}"
        yield self._reply(event, card)

    async def _confirm(self, event: AstrMessageEvent, job_id: str):
        if not self._allowed(event):
            yield self._reply(event, self._denied(event))
            return
        try:
            job = await self.bridge.call(
                "job.confirm", {"id": job_id, **self._who(event)}, timeout=200
            )
        except EngineError as error:
            yield self._reply(event, str(error))
            return
        self._wake.set()
        yield self._reply(event, text.submitted(job))

    async def _cancel(self, event: AstrMessageEvent, job_id: str):
        try:
            await self.bridge.call("job.cancel", {"id": job_id, **self._who(event)})
            yield self._reply(event, "好，取消了，没有产生费用。")
        except EngineError as error:
            yield self._reply(event, str(error))

    async def _tasks(self, event: AstrMessageEvent, job_id: str):
        who = self._who(event)
        try:
            if not job_id:
                yield self._reply(event, text.job_list(await self.bridge.call("job.list", who)))
                return
            query = {"id": job_id, **who}
            job = await self.bridge.call("job.get", query)
            if job["status"] == "delivery":
                job = await self.bridge.call("job.retry", query, timeout=400)
        except EngineError as error:
            yield self._reply(event, str(error))
            return
        if job["status"] in ("waiting", "running", "submitting"):
            yield self._reply(event, text.result_header(job))
            return
        # 别的会话发起的任务结果不在群里公开。
        if job["umo"] != event.unified_msg_origin and not event.is_private_chat():
            yield self._reply(event, "这个任务来自别的会话，请在原会话或私聊里取回。")
            return
        for message in delivery.result_messages(job):
            yield event.chain_result(message.chain).use_markdown(False)
        await self.bridge.call("job.notified", {"id": job["id"]})

    async def _models(self, event: AstrMessageEvent, _: str):
        if not self._allowed(event):
            yield self._reply(event, self._denied(event))
            return
        try:
            yield self._reply(event, text.model_list(await self.bridge.call("state")))
        except EngineError as error:
            yield self._reply(event, str(error))

    @filter.llm_tool(name="wanxiang_create")
    async def wanxiang_create(self, event: AstrMessageEvent, prompt: str):
        """用万象工坊生成图片、视频、音频或 3D 模型。只建立待确认任务，用户同意后才生成。

        Args:
            prompt(string): 完整的创作要求，保留用户指定的模型、连接、尺寸和时长
        """
        if not self._allowed(event):
            return "该用户没有使用万象工坊的权限。"
        try:
            job = await self._plan(event, prompt)
        except EngineError as error:
            return f"没有创建任务：{error}"
        event.set_extra("wanxiang_footer", [*(event.get_extra("wanxiang_footer") or []), text.proposal(job)])
        return (
            "待确认任务已建立，还没有开始生成。"
            "请用你平时说话的语气只回一句简短的话。紧接着系统会自动发出提示词、模型和尺寸并征求同意，"
            "所以你不要描述画面细节、不要复述这些内容、不要问可不可以开始，也不要提任务编号。"
            "现在不要调用 wanxiang_confirm，也不要重复调用本工具。"
        )

    @filter.llm_tool(name="wanxiang_confirm")
    async def wanxiang_confirm(self, event: AstrMessageEvent, job_id: str = ""):
        """开始生成万象工坊待确认的任务，会花费用户的供应商额度。
        只有当用户这一条消息只是同意生成（如“可以”“确认”“生成吧”）时才调用；带图片、说了要画什么、提问、修改要求、犹豫或在聊别的事时不要调用。

        Args:
            job_id(string): 任务编号；只有一个待确认任务时可以留空
        """
        if not self._allowed(event):
            return "该用户没有使用万象工坊的权限。"
        if event.get_extra("wanxiang_planned"):
            return "确认单刚发出，用户还没看到。等用户下一条消息同意后再确认。"
        message = event.get_message_str().strip()
        if (
            not event.is_at_or_wake_command
            or len(message) > CONSENT_LIMIT
            or media.media_components(event.get_messages())
            or not commands.is_consent(message)
        ):
            return (
                "没有开始生成：这条消息不是单纯的同意。如果它带了图片或提出了要画什么，这是新需求，"
                "请改为调用 wanxiang_create；否则请让用户单独回复“可以”（群里要 @ 机器人），或发 /工坊 确认。"
            )
        try:
            job = await self.bridge.call(
                "job.confirm", {"id": job_id.lstrip("#"), **self._who(event)}, timeout=200
            )
        except EngineError as error:
            return f"没有开始生成：{error}"
        self._wake.set()
        if job["status"] == "failed":
            await event.send(delivery.chain(delivery.Plain(text.submitted(job))))
            return "提交失败，原因已经发给用户。不要自行重试。"
        return (
            "已经开始生成，完成后结果会自动发到这里。用你平时的语气简短告诉对方一句，"
            "不要复述编号、模型和参数，不要说已经做完，也不要重复确认。"
        )

    @filter.on_decorating_result()
    async def attach_footer(self, event: AstrMessageEvent):
        """把模型、尺寸和编号接在对话模型的回复后面；流式回复已经发出，就单独补一行。"""
        footer = event.get_extra("wanxiang_footer")
        result = event.get_result()
        if not footer or not result or not result.chain:
            return
        event.set_extra("wanxiang_footer", None)
        if result.result_content_type == ResultContentType.STREAMING_FINISH:
            await event.send(delivery.chain(delivery.Plain("\n\n".join(footer))))
        else:
            result.chain.append(delivery.Plain("\n\n" + "\n\n".join(footer)))

    @filter.on_llm_request()
    async def remind_pending(self, event: AstrMessageEvent, req):
        """让对话模型知道有哪些待确认任务，包括用指令出的单。"""
        if not self.config.get("enable_llm_tool") or not self._allowed(event):
            return
        try:
            jobs = await self.bridge.call("job.list", {**self._who(event), "limit": 20})
        except EngineError:
            return
        waiting = [j for j in jobs if j["status"] == "waiting" and j["umo"] == event.unified_msg_origin]
        if waiting:
            listed = "、".join(f"#{j['id']}（{j['label']}，提示词：{text.clip(text.sent_prompt(j), 800)}）" for j in waiting)
            req.system_prompt += (
                f"\n[万象工坊] 用户有待确认的生成任务：{listed}。"
                "仅当用户这条消息只是同意生成时调用 wanxiang_confirm；带图片或提出新画面要求时调用 wanxiang_create。回复里不要提任务编号。"
            )

    # ---- 后台跟进 ----
    async def _track(self):
        delay = 1.0
        while True:
            try:
                await asyncio.wait_for(self._wake.wait(), delay)
            except asyncio.TimeoutError:
                pass
            self._wake.clear()
            try:
                state = await self.bridge.call("job.sync", timeout=900)
                for job in state["ready"]:
                    await self._push(job)
                delay = 5.0 if state["running"] else 60.0
            except asyncio.CancelledError:
                raise
            except EngineError as error:
                logger.warning(f"[万象工坊] 暂时无法跟进任务: {error}")
                delay = 60.0
            except Exception as error:
                logger.error(f"[万象工坊] 跟进任务出错: {type(error).__name__}: {error}")
                delay = 60.0

    async def _push(self, job: dict):
        """主动发回原会话。只尝试一次，发不出去的可按编号取回。"""
        try:
            for message in delivery.result_messages(job):
                if not await self.context.send_message(job["umo"], message):
                    logger.warning(f"[万象工坊] #{job['id']} 找不到原会话的平台，结果保留待取回")
                    break
        except Exception as error:
            logger.warning(f"[万象工坊] #{job['id']} 主动发送失败: {type(error).__name__}: {error}")
        await self.bridge.call("job.notified", {"id": job["id"]})
