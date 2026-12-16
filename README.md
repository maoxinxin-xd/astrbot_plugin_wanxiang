# 万象工坊 · AstrBot 插件

用你自己的供应商密钥，在聊天里生成图片、视频、音频和 3D 模型。先出确认单，回复确认后才调用供应商；长任务完成后自动发回原会话。

支持的接口协议：火山方舟、OpenAI、Google Gemini、阿里云百炼、可灵、MiniMax、ElevenLabs、Tripo3D、Suno。模型能力来自 [`@miragari/aigc-capabilities`](https://www.npmjs.com/package/@miragari/aigc-capabilities)。

## 运行要求

- AstrBot 4.25 或更高（在 4.29.1 上验证）
- Node.js 22.13 或更高。官方 Docker 镜像自带；其他部署方式需要自行安装
- AstrBot 里至少配置一个对话模型，用来挑模型、配参数

## 安装

运行 `./scripts/package.sh`，把 `dist/astrbot_plugin_wanxiang.zip` 在 AstrBot「插件」页上传安装。引擎已打成单文件随仓库提供，目标机器不需要 `npm install`。

## 使用

1. 打开插件的「工作台」页面，添加连接：选协议，填 HTTPS 接口地址和 API Key。
2. 在聊天里发指令：

| 指令 | 作用 |
| --- | --- |
| `/工坊 生成 描述` | 出确认单，不计费 |
| `/工坊 确认 [编号]` | 开始生成，供应商计费 |
| `/工坊 取消 [编号]` | 放弃待确认任务 |
| `/工坊 任务 [编号]` | 看最近任务；按编号取回结果 |
| `/工坊 模型` | 看可用模型 |

改图或图生视频：图片和指令发在同一条消息里，或先发图，3 分钟内再发指令。想指定模型，写进描述即可。

## 插件配置

| 项 | 默认 | 说明 |
| --- | --- | --- |
| 谁可以生成 | 仅管理员 | 改成“所有人”后，任何能对话的人都能花费你的额度 |
| 规划模型 | 当前会话模型 | 挑模型、配参数用，会产生少量对话模型调用 |
| 允许对话模型自动调用 | 关 | 开启后直接说“画一张…”也会出确认单；可能和其他生图插件抢 |
| Node.js 路径 | 系统 `node` | 仅在找不到 node 时填写 |

## 数据与安全

- 数据在 `data/plugin_data/astrbot_plugin_wanxiang/`：任务库、结果文件、加密后的密钥和主密钥 `master.key`。
- 密钥用 AES-256-GCM 加密。这能防止数据库单独外泄，防不了能读整个数据目录的人。
- 任务记录和结果保留 30 天。
- 拿不到确定回执的任务标记为“待核实”，不会自动重发，请到供应商后台核对。

## 已知限制

- QQ 官方机器人群聊只能在最近一条消息的回复窗口内发消息，耗时长的任务可能发不回来，用 `/工坊 任务 编号` 取回。
- Suno 需要在描述里写一个 https 回调地址。

## 开发

```sh
cd engine && npm ci && npm run check   # 类型检查、测试、重新打包 dist/engine.mjs
cd .. && python3 -m unittest discover -s tests
```

- `engine/`：Node 引擎（TypeScript），改完要提交重新打包的 `dist/engine.mjs`
- `main.py`、`wanxiang/`：指令、后台跟进、面板接口
- `pages/workbench/`：工作台页面，无构建步骤
