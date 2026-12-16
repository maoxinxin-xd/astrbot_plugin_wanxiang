"""聊天里的回复文案。纯文本排版，在不支持 Markdown 的平台上也清楚。"""

from __future__ import annotations

import time

KINDS = {"image": ("🖼", "图片"), "video": ("🎬", "视频"), "audio": ("🎵", "音频"), "model3d": ("🧊", "3D 模型")}
STATUS = {
    "waiting": ("🟡", "待确认"),
    "submitting": ("🔵", "提交中"),
    "running": ("🔵", "生成中"),
    "succeeded": ("✅", "已完成"),
    "failed": ("❌", "失败"),
    "unknown": ("⚠️", "待核实"),
    "delivery": ("📥", "结果待取回"),
    "cancelled": ("⚪", "已取消"),
    "expired": ("⚪", "已过期"),
}

HELP = """🏮 万象工坊 · 生成图片、视频、音频和 3D

/工坊 画一张雨夜灯笼的竖版海报
　后面直接写想生成什么，先出确认单

/工坊 确认　　开始生成（这一步才花钱）
/工坊 取消　　放弃待确认的任务
/工坊 任务　　看最近任务
/工坊 任务 编号　看进度、取回结果
/工坊 模型　　看可用模型

改图或图生视频：把图片和指令发在同一条消息里，或先发图，3 分钟内再发指令。
想指定模型，直接写进描述，例如“用 Seedream 5 Pro 画…”。"""


def clip(value: str, limit: int) -> str:
    value = " ".join(str(value or "").split())
    return value if len(value) <= limit else value[: limit - 1] + "…"


def kind_of(job: dict) -> tuple[str, str]:
    return KINDS.get(job.get("kind", ""), ("✨", "生成"))


def orientation(size: str) -> str:
    width, _, height = size.partition("x")
    if not (width.isdigit() and height.isdigit()):
        return f"尺寸 {size}"
    w, h = int(width), int(height)
    return f"{'方图' if w == h else '竖版' if h > w else '横版'} {size}"


def facts(job: dict) -> list[str]:
    """影响效果和费用的几项，由插件给出，不让对话模型转述。"""
    parts = [job["label"]]
    for name, value in job.get("details") or []:
        parts.append(orientation(value) if name == "尺寸" else f"{name} {value}")
    if job.get("referenceCount"):
        parts.append(f"参考素材 {job['referenceCount']} 个")
    return parts


def footer(job: dict) -> str:
    """对话里出单时附在回复末尾的一行。"""
    return " · ".join([*facts(job), f"#{job['id']}"])


def sent_prompt(job: dict) -> str:
    return job.get("sentPrompt") or job.get("prompt", "")


def confirm_card(job: dict, chat_confirm: bool = False) -> str:
    icon, _ = kind_of(job)
    verb = "画" if job.get("kind") == "image" else "做"
    confirm = "回复“可以”或发 /工坊 确认" if chat_confirm else "发 /工坊 确认"
    return "\n".join(
        [
            f"{icon} 这个我打算这么{verb}（#{job['id']}）",
            f"「{clip(sent_prompt(job), 90)}」",
            " · ".join([*facts(job), job["connection"]]),
            "",
            f"可以的话{confirm}，供应商会按此计费；不要就发 /工坊 取消。",
        ]
    )


def submitted(job: dict) -> str:
    if job.get("status") == "failed":
        return f"❌ #{job['id']} 没有提交\n{job.get('reason', '')}"
    return f"好，开始了（#{job['id']}），做好就发到这里。"


def result_header(job: dict) -> str:
    icon, name = STATUS.get(job["status"], ("•", job["status"]))
    kind_icon, kind = kind_of(job)
    if job["status"] == "succeeded":
        return f"{kind_icon} 好了 · #{job['id']}"
    lines = [f"{icon} #{job['id']} {kind}{name} · {job.get('label', '')}"]
    if job.get("reason"):
        lines.append(job["reason"])
    if job["status"] == "delivery":
        lines.append(f"发 /工坊 任务 {job['id']} 重新取回，不会重新生成。")
    return "\n".join(lines)


def ago(created: int) -> str:
    seconds = max(0, time.time() - created / 1000)
    if seconds < 60:
        return "刚刚"
    if seconds < 3600:
        return f"{int(seconds // 60)} 分钟前"
    if seconds < 86400:
        return f"{int(seconds // 3600)} 小时前"
    return f"{int(seconds // 86400)} 天前"


def job_list(jobs: list[dict]) -> str:
    if not jobs:
        return "还没有任务。发 /工坊 加上你的描述试试。"
    lines = ["🗂 最近的任务"]
    for job in jobs:
        icon, name = STATUS.get(job["status"], ("•", job["status"]))
        lines += ["", f"{icon} #{job['id']}　{name} · {ago(job['created'])}", f"　{job['label']}｜{clip(job.get('prompt'), 28)}"]
    lines += ["", "发 /工坊 任务 编号 查看或取回"]
    return "\n".join(lines)


def model_list(state: dict) -> str:
    connections = state.get("connections", [])
    if not connections:
        return "还没有供应商连接。请管理员在 AstrBot 插件页面的「工作台」里添加。"
    defaults = state.get("defaults", {})
    groups: dict[str, list[str]] = {}
    for capability in state.get("capabilities", []):
        for connection in connections:
            blocked = connection.get("disabled", []) + connection.get("unavailable", [])
            if connection["provider"] != capability["provider"] or capability["id"] in blocked:
                continue
            chosen = defaults.get(capability["kind"], {})
            star = " ★" if chosen == {"connectionId": connection["id"], "capability": capability["id"]} else ""
            groups.setdefault(capability["kind"], []).append(f"　{capability['label']}（{connection['name']}）{star}")
    if not groups:
        return "现有连接下的能力都停用了。"
    lines = ["🧰 可用模型（★ 为默认）"]
    for kind, (icon, name) in KINDS.items():
        if kind in groups:
            lines += ["", f"{icon} {name}", *groups[kind]]
    return "\n".join(lines)
