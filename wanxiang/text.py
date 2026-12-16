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


def confirm_card(job: dict, chat_confirm: bool = False) -> str:
    icon, kind = kind_of(job)
    lines = [f"{icon} {kind}待确认 · #{job['id']}", "", f"模型　{job['label']}", f"连接　{job['connection']}"]
    if job.get("details"):
        lines.append("参数　" + " · ".join(f"{name} {value}" for name, value in job["details"]))
    if job.get("referenceCount"):
        lines.append(f"素材　{job['referenceCount']} 个参考")
    sent = job.get("sentPrompt") or job.get("prompt", "")
    lines += ["", f"「{clip(sent, 300)}」", "", ("▶ 回复“可以”或 /工坊 确认　开始生成" if chat_confirm else "▶ /工坊 确认　开始生成") + "，供应商会按此计费", "✖ /工坊 取消　30 分钟内不确认自动作废"]
    return "\n".join(lines)


def submitted(job: dict) -> str:
    if job.get("status") == "failed":
        return f"❌ #{job['id']} 没有提交\n{job.get('reason', '')}"
    return f"🚀 已提交 #{job['id']} · {job['label']}\n完成后自动发到这里，也可以随时发 /工坊 任务 {job['id']}"


def result_header(job: dict) -> str:
    icon, name = STATUS.get(job["status"], ("•", job["status"]))
    _, kind = kind_of(job)
    lines = [f"{icon} #{job['id']} {kind}{name} · {job.get('label', '')}"]
    if job["status"] == "succeeded":
        lines.append(f"「{clip(job.get('prompt'), 60)}」")
    elif job.get("reason"):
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
