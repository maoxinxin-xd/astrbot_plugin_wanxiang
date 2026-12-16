"""「/工坊」后文字的解析。"""

import unittest

from wanxiang import commands, text


class ParseTest(unittest.TestCase):
    def test_management_commands_need_the_whole_message(self):
        cases = {
            "工坊": ("help", ""),
            "  工坊   ": ("help", ""),
            "工坊 帮助": ("help", ""),
            "工坊 模型": ("models", ""),
            "工坊 确认": ("confirm", ""),
            "工坊 确认 AB23CD": ("confirm", "AB23CD"),
            "工坊 取消 #ab23cd": ("cancel", "ab23cd"),
            "工坊 任务": ("tasks", ""),
            "工坊\n任务   AB23CD": ("tasks", "AB23CD"),
            "工坊 任务 #999": ("tasks", "999"),
        }
        for message, expected in cases.items():
            with self.subTest(message):
                self.assertEqual(commands.parse(message), expected)

    def test_everything_else_is_the_whole_prompt(self):
        for prompt in (
            "一只猫",
            "生成一只猫",
            "生成 一只猫",
            "生成",
            "帮助小猫过马路的插画",
            "帮助 小猫",
            "模型 走秀的照片",
            "确认一下眼神的特写",
            "取消背景里的路人",
            "取消 背景里的路人",
            "任务 失败时的表情包",
            "任务失败时的表情包",
            "任务 AB23CD 的海报",
            "一张海报\n标题：夏日  祭",
        ):
            with self.subTest(prompt):
                self.assertEqual(commands.parse(f"工坊 {prompt}"), ("create", prompt))

    def test_unspaced_needs_the_wake_prefix(self):
        self.assertTrue(commands.is_unspaced("工坊一只猫", "/工坊一只猫", ["/"]))
        for message, original in (
            ("工坊很好看", "工坊很好看"),
            ("工坊 一只猫", "/工坊 一只猫"),
            ("工坊", "/工坊"),
            ("聊聊工坊", "/聊聊工坊"),
        ):
            with self.subTest(original):
                self.assertFalse(commands.is_unspaced(message, original, ["/"]))
        self.assertEqual(commands.parse("工坊任务AB23CD"), ("tasks", "AB23CD"))
        self.assertEqual(commands.parse("工坊确认"), ("confirm", ""))

    def test_only_plain_consent_confirms(self):
        for message in ("可以", "好的", "确认", "生成吧", "可以，开始吧！", "嗯嗯 就这样", "OK", "那就画吧"):
            with self.subTest(message):
                self.assertTrue(commands.is_consent(message))
        for message in ("给我生成一只猫", "我给你原图，生成吧", "画一只猫", "生成她的完整图片", "可以换个背景吗", "不可以", "先别生成", "好看吗", ""):
            with self.subTest(message):
                self.assertFalse(commands.is_consent(message))

    def test_help_text_has_no_removed_subcommand(self):
        self.assertNotIn("/工坊 生成", text.HELP + text.job_list([]))


if __name__ == "__main__":
    unittest.main()
