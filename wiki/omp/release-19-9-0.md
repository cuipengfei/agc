# OMP 19.9.0 版本综述：媒体生成并入 Eval、Yield to Ask 自动追问与压缩/粘贴行为调整

> Sources: `can1357/oh-my-pi` GitHub Release `v19.9.0`（`2026-12-29T22:29:13Z`）, 2026-12-29; 本机 `@oh-my-pi/pi-coding-agent@19.9.0` 源码核查与 `.agents/skills/omp-configs` 快照差量（`19.8.16 → 19.9.0`）, 2026-12-30
> Raw: [OMP v19.9.0 发布说明原文与 info-tracker 采集记录](../../raw/omp/2026-12-30-omp-release-19-9-0.md); [OMP 19.8.16 → 19.9.0 配置增量与 Yield to Ask / Media 机制源码摘录](../../raw/omp-config/2026-12-30-omp-19-9-0-config-delta-and-yield-to-ask-audit.md)
> Updated: 2026-12-30

## Overview

`v19.9.0`（`2026-12-29T22:29:13Z` 发布）围绕五条主线展开：把图片生成与语音合成统一并入 `eval` 的 `media` 命名空间、新增可选的 CPU 性能摘要上报、新增 `features.yieldToAsk` 自动将纯文字追问转为交互表单、调整自动压缩优先裁剪工具输出而非移除图片，以及把大段粘贴超过 `paste.autoFileThreshold` 时的行为从自动落盘改为菜单预选。跨版配置面：`19.8.16 → 19.9.0` 设置总键数由 `729` 增至 `731`（`+4` 新增 `dev.perfPush.endpoint`/`dev.perfPush.token`/`features.yieldToAsk`/`media.enabled`、`-2` 移除 `generate_image.enabled`/`speechgen.enabled`、`3` 项指纹变化），`@` 引用新增 `prelude:media`，其余交互面（斜杠命令 97、快捷键 103、魔法关键词 5、内部 URL 19、CLI 子命令 58）均无增减。

## 破坏性变更与本机影响

- **媒体生成改走 eval**：`generate_image` 与 `tts` 两个独立工具被移除，改为 `media.image.gen`/`media.image.edit`/`media.speech.speak` 等 eval 调用；审批规则需要从具体工具名改为 `media`。公共导出 `imageGenTool`、`imageGenSchema`、`getImageGenTools`、`getImageGenToolsWithRegistry`、`ttsTool` 一并移除。
- **`generate_image.enabled`、`speechgen.enabled` 合并为单一 `media.enabled`（默认 `true`）**：本机升级前 `generate_image.enabled` 为显式 `true`（`modelRoles.image` 配置为 `aistudio-local/gemini-nano-banana-3`），`speechgen.enabled` 为显式 `false`；升级后两键均被移除，统一读取 `media.enabled`（本机未显式设置，取默认 `true`）。`media.enabled` 控制整个 `eval` 的 `media` prelude（包括图片、语音、音视频和 3D），无法表达原来开启图片生成、关闭语音合成的分别设置，也不改变自动朗读回复的设置（见下节）。

## 核心新增与行为变化

### 1. 媒体生成并入 Eval，新增 `@media` 提及

新版可在一次 `eval` 中串起图片、语音、音视频和 3D 网格操作，把一个步骤返回的文件交给下一步。输入 `@media` 可提示助手走这一入口，也可在支持 `eval` 的当前会话中临时启用，无须保存配置。托管任务支持查模型和参数、提交、查结果和取消；能用哪些能力取决于本地模型及服务登录。

`media.speech.speak` 返回音频文件，转写 action 返回文字。自动朗读由 `speech.enabled` 单独控制，本机在两个快照中均为显式 `false`。

### 2. 新增 `features.yieldToAsk`：纯文字追问自动转表单（Release Notes 未写明，源码与配置差量核实）

OMP 19.9.0 在满足条件的交互式主会话中，可把助手停下来等用户决定的文字变成 `ask` 表单。`judge` 角色先判定是否在等待确认或选择，命中后才由 `@smol` 抽取选项，OMP 校验并显示表单。该功能来自本机源码与快照差异，官方发布说明未列出。默认 `auto` 何时放行及本机核对边界见 [配置专文](../omp-config/release-config-changes-19-9-0.md)。

### 3. CPU 性能摘要上报（可选）

新增 `dev.perfPush.endpoint`、`dev.perfPush.token` 两个设置（均默认未设置，后者为凭据类型）。启用 `dev.perfSampling` 并配齐这两项后，守护进程每 12 小时向指定地址发送一次 OMP 自身函数、线程与耗时的 CPU 热点摘要，内容排除扩展、项目与 eval 代码。本机快照中后台采样为 `false`，接收地址与令牌未设置。

### 4. 自动压缩优先裁剪工具输出而非移除图片

当 Spotlight 或 `shake` 都腾不出足够空间时，新版先缩短过长的工具输出，再考虑移除图片。恢复会话时若 prompt cache 已过期，空闲期间的 Shake 与 Spotlight 只有在能释放至少 20% 上下文时才会运行并显示在上下文进度条中。

### 5. 大段粘贴行为变化

开启大段粘贴菜单时，粘贴超过 `paste.autoFileThreshold`（默认超过 2000 行）的纯文本不再自动写入 `local://` 文件，而是弹出菜单并把「附为本地文件」预选为默认项，用户确认后才落盘；达到 `paste.largeMenuThreshold`（默认达到 100 行）时的菜单本身不变。两个设置的默认值均未改变，仅描述与触发行为调整（`fingerprintChanged`）。

### 6. 其他修复（摘要）

- 子 agent 生命周期：`/agents` 生成新 agent、安全扫描结束，均不再误伤其他仍在运行的子 agent。
- Bash 启动的 OMP 退出时，不再误伤共享的语音、LSP 和 MCP 服务。
- `/git` 大文件/大 diff 处理修复，含误判嵌入 `diff --git` 字符串为新文件边界的问题。
- Gemini 4 模型在 Stencil 上最大输出从 64k 提升到 128k tokens（含思考）；`/fast` 与 `:fast` 现支持 Max pass 下的 Gemini 4 Neon。

本机核对覆盖安装版本、配置和消费方源码；媒体生成和自动弹表单未做运行测试。

## See Also

- [OMP 19.8.16 → 19.9.0 配置变化](../omp-config/release-config-changes-19-9-0.md)
- [OMP 19.8.14 → 19.8.15 配置与交互面变化及 /extended-context 源码机制](../omp-config/release-config-changes-19-8-15.md)
- [OMP @smol 角色：直接使用、后级回退与本机模型](../omp-config/smol-role-consumers.md)
- [OMP judge 角色链解析](judge-role-chain-and-jev-latest-400.md)
