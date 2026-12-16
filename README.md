# 万象工坊 · AstrBot 插件

[![test](https://github.com/maoxinxin-xd/astrbot_plugin_wanxiang/actions/workflows/test.yml/badge.svg)](https://github.com/maoxinxin-xd/astrbot_plugin_wanxiang/actions/workflows/test.yml)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

接入你自己的供应商密钥，在聊天里生成图片、视频、音频和 3D 模型。先给你看要发出去的提示词和尺寸，你同意了才调用供应商；做好后自动发回原会话。

![工作台](docs/workbench.png)

## 能做什么

- **直接说话或用指令**：`/工坊 一只撑伞的橘猫`；开启自动调用后，说“画一张…”再回一句“可以”即可。
- **确认后才计费**：出单阶段只调用对话模型来选模型、配参数。
- **多供应商**：火山方舟、OpenAI、Google Gemini、阿里云百炼、可灵、MiniMax、ElevenLabs、Tripo3D、Suno，兼容同协议的中转地址。模型能力来自 [`@miragari/aigc-capabilities`](https://www.npmjs.com/package/@miragari/aigc-capabilities)。
- **改图与图生视频**：图片和描述一起发，或先发图、3 分钟内再发描述。
- **工作台页面**：管理连接、模型开关与默认项、任务记录和结果下载。
- **模型 ID 映射**：中转的模型名和内置名称不同时，按连接一对一对应。

> **验证情况**：实际使用过的是 OpenAI 协议的 GPT Image 生图（QQ 官方机器人）。其他供应商、视频、音频和 3D 目前只依据能力包定义，还没有在本插件里实测，欢迎反馈。

## 运行要求

- AstrBot 4.25 或更高（在 4.29.1 上验证）
- Node.js 22.13 或更高。官方 Docker 镜像自带，其他部署方式需要自行安装
- AstrBot 里至少配置一个对话模型；要直接说话出图，该模型需支持工具调用

## 安装

在 AstrBot 插件页选择从链接安装，填入：

```
https://github.com/maoxinxin-xd/astrbot_plugin_wanxiang
```

也可以从 [Releases](https://github.com/maoxinxin-xd/astrbot_plugin_wanxiang/releases) 下载压缩包上传。引擎已打成单文件，不需要 `npm install`。

## 上手

1. 打开插件的「工作台」页面，添加连接：选协议，填 HTTPS 接口地址和 API Key，点「检测」。
2. 在聊天里发 `/工坊 一只撑伞的橘猫`，看过提示词和尺寸后发 `/工坊 确认`。
3. 默认只有 AstrBot 管理员能用。提示无权限时，用 `/sid` 查到自己的 ID 并加进管理员。

如果中转的模型目录返回的是 `openai/gpt-image-2.6-flare` 这样的名字，编辑连接时点「开启映射」：左边选内置模型，右边填完整 ID，保存后重新检测。

## 指令

| 指令 | 作用 |
| --- | --- |
| `/工坊 描述` | 出确认单，不计费 |
| `/工坊` 或 `/工坊 帮助` | 看用法 |
| `/工坊 确认 [编号]` | 开始生成，供应商计费 |
| `/工坊 取消 [编号]` | 放弃待确认任务 |
| `/工坊 任务 [编号]` | 看最近任务；按编号取回结果 |
| `/工坊 模型` | 看可用模型 |

带 `/` 时空格可以省略。只有整句就是管理指令时才按指令处理，例如 `/工坊 取消背景里的路人` 是一条生成描述。同一会话里出了新的确认单，旧的自动作废。

## 插件配置

| 项 | 默认 | 说明 |
| --- | --- | --- |
| 谁可以生成 | 仅管理员 | 改成“所有人”后，任何能对话的人都能花费你的额度 |
| 开放群聊 | 空 | 列出的群里所有人都能生成和确认自己的任务。填 `/sid` 看到的群 ID；QQ 官方机器人下它不是 QQ 群号 |
| 规划模型 | 当前会话模型 | 挑模型、配参数用，会产生少量对话模型调用 |
| 允许对话模型自动调用 | 关 | 开启后直接说“画一张…”会出确认单，回复“可以”即由对话模型确认并计费。可能和其他生图插件抢 |
| Node.js 路径 | 系统 `node` | 仅在找不到 node 时填写 |

开启自动调用后，“是否同意”由对话模型判断。插件另外限制：出单的同一轮不能确认；只认私聊或 @ 机器人、不带图片、整句只是同意的短回复（如“可以”“生成吧”）。超过 1 MB 的图片会另存为 JPEG 发送，原图保留。如果不想承担误判风险，保持关闭。

## 数据与安全

- 数据在 `data/plugin_data/astrbot_plugin_wanxiang/`：任务库、结果文件、加密后的密钥和主密钥 `master.key`。
- 密钥用 AES-256-GCM 加密。这能防止数据库单独外泄，防不了能读整个数据目录的人。
- 密钥只发往你填写的接口地址。任务记录和结果保留 30 天。
- 拿不到确定回执的任务标记为“待核实”，不会自动重发，请到供应商后台核对。

## 已知限制

- QQ 官方机器人群聊只能在最近一条消息的回复窗口内发消息，耗时长的任务可能发不回来，用 `/工坊 任务 编号` 取回。
- 提示词会由规划模型整理，不保证与你的原话一字不差；确认单上显示的是实际发送的版本。
- Suno 需要在描述里写一个 https 回调地址。

## 开发

```sh
cd engine && npm ci && npm run check   # 类型检查、测试、重新打包 dist/engine.mjs
cd .. && python3 -m unittest discover -s tests
./scripts/package.sh                   # 生成 dist/astrbot_plugin_wanxiang.zip
```

- `engine/`：Node 引擎（TypeScript），改完要提交重新打包的 `dist/engine.mjs`
- `main.py`、`wanxiang/`：指令、后台跟进、面板接口
- `pages/workbench/`：工作台页面，无构建步骤

提交问题时请附 AstrBot 版本、消息平台、供应商协议和相关日志，**不要贴密钥**。

## 许可证

[MIT](LICENSE)
