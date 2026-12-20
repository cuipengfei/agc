# OMP 19.8.2 → 19.8.6 配置与交互面增量、deltaTunnel 源码核查及 Bun 1.5 加载修复摘录

> Source: `.agents/skills/omp-configs/` 在 `/tmp` 探测目录对 OMP `19.8.2` 与 `19.8.6` 的快照对比、`pi-ai/src/utils/transport-fetch.ts:41-44` 源码直读、本机 `cfg://display/requestStatusDelaySeconds/save` 执行记录，以及 commit `f79d071`（2026-12-20）
> Collected: 2026-12-20
> Published: 2026-12-20

## 1. 配置键总览（713 → 717 项，探测目录 `/tmp`）

共新增 5 项、移除 1 项、描述与指纹变化 4 项。

### 新增 5 项与移除 1 项

- `display.requestStatusDelaySeconds`（新增）：默认值 `60`；预设 20 / 30 / 60 / 120 / 300 秒；TUI 可编辑；原固定 20 秒改为默认 60 秒，回复无进展达到该时长后在下方显示 provider 请求状态（等待、重试或无数据）。本机于 2026-12-20 通过 `cfg://display/requestStatusDelaySeconds/save` 设为 `30`（customized 计数由 `130` 增至 `131`，后因开启 `task.promptCacheFanout` 增至 `132`）。
- `live.idleStopMinutes`（新增）：默认值 `10`；预设 0 / 2 / 5 / 10 / 15 / 30 / 60 分钟（`>= 0`）；TUI 可编辑；`/live` 本机或 Tern 语音通话在无语音且无 agent 活动达到该时长后自动挂断，`0` 表示永不自动挂断。
- `paste.autoFileThreshold`（新增）：默认值 `2000`；预设 0 / 500 / 1000 / 2000 / 5000 行；TUI 可编辑；粘贴超过该行数时跳过大段粘贴菜单，直接存为 `local://` 文件，`0` 关闭自动保存。
- `providers.deltaTunnel`（新增，由 `providers.stencilDeltaTunnel` 更名并自动迁移）：默认值 `true`；布尔；TUI 可编辑；单条 WebSocket 仅上传增量并在服务端拒绝时回退 HTTP。
  - 源码核对 `pi-ai/src/utils/transport-fetch.ts:41-44` 的 `deltaTunnelUrl(model)`：仅对两类对象生效——`model.transport === "pi-native"`（经 `omp auth-gateway` 以 `pi-native` 转发）或 catalog 策略标 `supportsDeltaTunnel === true`（当前内置 catalog 仅 `stencil` 启用）。其他常规 provider（OpenAI、Anthropic、Copilot、`copilot-api`、Google、OpenCode Go/Zen、Antigravity、DeepSeek 等）均不走该开关。
- `task.promptCacheFanout`（新增）：默认值 `false`；布尔；TUI 可编辑；OpenAI GPT-5.6+ 并行启动子代理时由首个子代理先写共享系统提示词缓存头，其余子代理等其首条输出后再读缓存。
- `providers.stencilDeltaTunnel`（移除）：已更名为 `providers.deltaTunnel`，`config/settings.ts` 启动时自动迁移并清理旧键。

### 4 项指纹变化的现有配置（默认值与类型不变）

- `spotlight.experiment.enabled`（默认 `false`）：收紧为所有 Spotlight 调用的唯一总开关，同时控制工具输出整理、`find` 排序、`omp spot` 与 Spotlight 上下文压缩；关闭时即使登录 Stencil 也不调用，且 TUI 隐藏 Spotlight 压缩选项。
- `compaction.idleMethodOrder`（默认 `["spotlight", "shake"]`）：描述中不依赖前缀缓存的举例从 `spotlight, shake, smolscan, snapcompact` 改为 `such as shake, smolscan, snapcompact`，呼应 Spotlight 默认受实验开关门控。
- `paste.largeMenuThreshold`（默认 `100`）：描述补充与 `paste.autoFileThreshold` 的衔接，超过自动存文件阈值时跳过菜单直接存为 `local://`。
- `providers.cacheWarming`（默认 `"idle"`）：描述从 `one-token replay` 改为 `capped replay`，对应 `#23347` 修复 Responses 最小输出下限与自适应 thinking 预算。

## 2. 六类交互面变化

- `slashCommands`：`96 → 95`（移除 `/wrapped`）。
- `cliCommands`：`59 → 58`（移除 `omp wrapped`）。
- `keybindings`：`102 → 102`（无变化）。
- `mentions`：`9 → 9`（无变化）。
- `magicKeywords`：`5 → 5`（无变化）。
- `internalUrls`：`19 → 19`（无变化）。

## 3. `omp-configs` 在 Bun 1.5 下的 `omp:legacy-pi-shim` 拦截故障与修复（commit `f79d071`）

- 现象：在 Bun 1.5 下运行 `.agents/skills/omp-configs/scripts/dump-settings.mjs` 采集 `19.8.6` 快照时，`slashCommands` 误报从 `96` 跌到 `0`。
- 根因：脚本先动态导入 `config/settings.ts`，后者在进程内注册 `omp:legacy-pi-shim` 拦截 `@oh-my-pi/pi-ai`；随后脚本加载 `slash-commands/builtin-registry.ts` 时触发拦截报错，而 `loadSurface` 原本静默吞掉异常，导致 96 条内置斜杠命令被误判为全部消失。
- 修复与验证（commit `f79d071`）：
  - 将 `slash-commands/builtin-registry.ts` 提前至 `config/settings.ts` 之前加载；
  - `loadSurface` 在目标文件存在但 `import` 抛错时改为输出 `console.warn` 不再静默吞错；
  - 在 `.agents/skills/omp-configs/tests/omp-configs.test.ts` 新增 1 条回归测试（24 pass / 0 fail，459 assertions）；
  - `report-gaps.mjs` 核验 `missingTranslations: 0`、`missingGroups: 0`、`staleTranslations: 0`、`surfaceMissingTranslations: 0`、`surfaceStaleTranslations: 0`；`render-html.mjs` 生成 `settings.html`（`738,674` 字节，后续调整设置后为 `738,683` 字节）；其余 67 条旧版本消费方证据在 `behavior-evidence.json` 中仍标为待按需复核。
