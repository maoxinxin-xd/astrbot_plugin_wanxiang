"""解析「/工坊」后面的文字：整句就是管理指令时才按指令处理，其余一律当作生成描述。"""

from __future__ import annotations

import re

COMMAND = "工坊"
# 任务编号固定 6 位；带 # 时长短不限，输错了也按编号处理并提示找不到。
_JOB_ID = r"(?:[A-Za-z0-9]{6}|#[A-Za-z0-9]+)"
_ALONE = {"帮助": "help", "模型": "models"}
_WITH_ID = {"确认": "confirm", "取消": "cancel", "任务": "tasks"}
_WITH_ID_PATTERN = re.compile(rf"({'|'.join(_WITH_ID)})(?:\s*({_JOB_ID}))?")


def is_unspaced(message: str, original: str, wake_prefixes: list[str]) -> bool:
    """「/工坊一只猫」这种不带空格的写法。只认带唤醒前缀的，免得把闲聊里的「工坊…」当指令。"""
    rest = message.strip().removeprefix(COMMAND)
    if rest == message.strip() or not rest or rest[0].isspace():
        return False  # 带空格和单独的「工坊」由指令本身匹配
    return any(prefix and original.lstrip().startswith(prefix + COMMAND) for prefix in wake_prefixes)


def parse(message: str) -> tuple[str, str]:
    """返回 (动作, 参数)。message 是去掉唤醒前缀后的整条文字。"""
    rest = message.strip().removeprefix(COMMAND).strip()
    if not rest:
        return "help", ""
    if rest in _ALONE:
        return _ALONE[rest], ""
    matched = _WITH_ID_PATTERN.fullmatch(rest)
    if matched:
        return _WITH_ID[matched[1]], (matched[2] or "").lstrip("#")
    return "create", rest
