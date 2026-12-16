"""用真实的打包引擎验证 Python ↔ Node 链路。运行：python3 -m unittest discover -s tests"""

import asyncio
import logging
import tempfile
import unittest
from pathlib import Path

from wanxiang import text
from wanxiang.bridge import EngineError, NodeBridge

ROOT = Path(__file__).resolve().parents[1]
ENGINE = ROOT / "engine" / "dist" / "engine.mjs"


async def no_llm(prompt, provider_id):
    raise EngineError("没有可用的对话模型")


class BridgeTest(unittest.IsolatedAsyncioTestCase):
    def bridge(self, folder, node_path=""):
        return NodeBridge(ENGINE, Path(folder), no_llm, logging.getLogger("test"), node_path)

    async def test_state_errors_and_restart(self):
        with tempfile.TemporaryDirectory() as folder:
            bridge = self.bridge(folder)
            state = await bridge.call("state")
            self.assertEqual(state["connections"], [])
            self.assertEqual(len(state["providers"]), 9)
            added = await bridge.call(
                "connection.add", {"provider": "OPENAI_API_KEY", "apiKey": "sk-test-000000"}
            )
            with self.assertRaisesRegex(EngineError, "同名"):
                await bridge.call("connection.add", {"provider": "OPENAI_API_KEY", "apiKey": "x"})
            with self.assertRaisesRegex(EngineError, "没有可用的对话模型|规划模型"):
                await bridge.call("job.plan", {"prompt": "画一只猫", "umo": "u", "userId": "1"})
            # 引擎异常退出后，下一次调用自动拉起并读到原有数据。
            bridge._process.kill()
            await bridge._process.wait()
            await asyncio.sleep(0.2)
            state = await bridge.call("state")
            self.assertEqual([c["id"] for c in state["connections"]], [added["id"]])
            await bridge.close()

    async def test_missing_node_is_explained(self):
        with tempfile.TemporaryDirectory() as folder:
            bridge = self.bridge(folder, "/nonexistent/node")
            with self.assertRaisesRegex(EngineError, "没有找到 Node"):
                await bridge.call("state")


class TextTest(unittest.TestCase):
    job = {
        "id": "AB23CD",
        "kind": "image",
        "capability": "image.gpt-image-2-6-sunburst",
        "label": "GPT Image 2.6 Sunburst",
        "connection": "我的连接",
        "details": [["尺寸", "1536x2048"], ["质量", "high"], ["张数", "1"]],
        "prompt": "原话",
        "sentPrompt": "实际提示词" * 40,
        "status": "waiting",
    }

    def test_proposal_has_prompt_capability_and_size_only(self):
        self.assertEqual(
            text.proposal(self.job),
            "你说开始，我就用这个提示词生成咯：\n" + "实际提示词" * 40 + "\n\nimage.gpt-image-2-6-sunburst，1536x2048",
        )
        self.assertIn("/工坊 确认", text.confirm_card(self.job))

    def test_chat_replies_have_no_icon_or_job_id(self):
        replies = [text.confirm_card(self.job, True), text.HELP]
        replies += [text.submitted(self.job), text.submitted({**self.job, "status": "failed", "reason": "原因"})]
        replies += [text.result_header({**self.job, "status": status}) for status in text.STATUS]
        for reply in replies:
            self.assertNotIn("AB23CD", reply)
            self.assertFalse(any(ord(char) > 0x1F000 for char in reply), reply)
        self.assertEqual(text.result_header({**self.job, "status": "succeeded"}), "好了，正在发给你～")

    def test_empty_states(self):
        self.assertIn("还没有任务", text.job_list([]))
        self.assertIn("还没有供应商连接", text.model_list({"connections": []}))


if __name__ == "__main__":
    unittest.main()
