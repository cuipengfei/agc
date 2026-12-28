# OpenCode `tanc/opencode-advisor`：推送/拉取双模式实测与模型回退边界（2026-12-29）

> Source: 本机会话实测与插件源码直读（`github:tanc/opencode-advisor` 0.1.0 / commit `ccd35d1`，宿主 `opencode v2.6.7`，`sensenova/deepseek-flash#high`，`opencode models` 与 `~/.config/opencode/opencode.jsonc`）
> Collected: 2026-12-29
> Published: Unknown

## 1. 同一插件同时提供推送与拉取两条通道

- `tanc/opencode-advisor` 在 `plugin/index.ts` 中既注册后台逐轮评审（push-mode，由事件流驱动，往会话注入 `<advisory>` synthetic 消息），也通过 `ctx.tool.transform` 注册名为 `advisor` 的拉取工具（pull-mode）。
- 拉取工具的 `execute` 调用 `engine.pullAdvice(sessionID, question)`；推送模式则把评审意见写成带 `<advisory>` / `<advisory-closeout>` 标签的 synthetic 消息，并由 `notes-file.ts` 追加到本地 notes 文件。
- 两条通道由同一插件驱动，不是两个独立插件；配置在 `opencode/opencode.jsonc` 的 `plugins` 数组，`package` 为 `github:tanc/opencode-advisor`，`options.model` 为 `sensenova/deepseek-flash#high`。
- 托管缓存中的 `opencode-advisor/package.json` 显示 `"version": "0.1.0"` 与 `"private": true`；该字段只阻止 `npm publish`，不说明 Git 仓库的可见性。

## 2. 本会话推送模式实时触发实证

- 排查 Advisor 可用性期间，后台 `default` advisor 在当前会话实际注入两条 `<advisory>` 评审意见：一条 `concern`（指出日志检索只覆盖最后 500 行，不足以证明触发过）和一条 `nit`（建议先用 `opencode models` 或真实调用确认 `sensenova/deepseek-flash#high` 可解析）。
- 同一次评审的 notes 记录落在 `~/.cache/opencode-advisor/notes/<claimKey>.jsonl`，两条记录均含 `sessionID`、`advisor: "default"`、`severity`、`note`、`instance` 字段。
- 目录锁位于 `~/.cache/opencode-advisor/claims/<claimKey>-<pid>.json`，当前仓库目录由活跃实例持有；最近状态卡片在 `~/.cache/opencode-advisor/status/<claimKey>.json`。
- `~/.local/share/opencode/log/opencode.log` 全文件搜索 `advisor` 命中 345 行。检索结果包含插件加载（`msg="loading plugin"`）、插件安装和更新、watcher 启停及 `/advisor` 命令记录。单独搜索 `[advisor]` 得到 0 条匹配。本会话评审确实运行的依据是会话中收到的 `<advisory>` 和 notes 文件里对应的两条记录。

## 3. 模型解析与回退边界

- 插件没有 OMP 式的多候选 fallback 链。`plugin/model.ts` 的 `parseSelector` 解析 `provider/model#variant`，`matchModel` 对 provider 与 model id 做大小写不敏感匹配（model 侧同时接受 `id` 与 `modelID`），`matchWithRefresh` 在首次未命中时强制刷新注册表再查一次。
- 仍无法匹配时，`plugin/index.ts` 的 `resolveModel` 回退到 `ctx.model.default()` 返回的当前工作目录默认模型。回退时只取 `providerID` 与 `id`，不继承默认配置里的 `variant`。
- 若宿主返回了默认模型，但该模型也不在注册表里，插件仍将默认模型传给生成接口，并在 `/advisor status` 显示 `the location default "..." is not in this location's registry either` 警告。若宿主没有返回默认模型，插件才省略生成请求中的模型参数。
- 该回退只覆盖模型解析失败；若模型解析成功但实际请求遇到 429、超时、502 等错误，插件不会自动切到默认模型，而是失败并把错误记入 `/advisor status` 的 `Last error`。

## 4. 本机配置核对

- `opencode models` 列表包含 `sensenova/deepseek-flash`，与配置中的 `sensenova/deepseek-flash#high` 对应。
- `~/.config/opencode/opencode.jsonc` 顶层 `"model"` 为 `{"providerID": "opencode-go", "model": "deepseek-v4.1-flash", "variant": "max"}`。按配置与源码推断，`sensenova/deepseek-flash#high` 解析失败时，回退目标是 `opencode-go/deepseek-v4.1-flash`，且不带 `variant: "max"`。本会话未人为制造模型解析失败来触发回退。
- 该目录默认条目位于 `opencode models` 列表（`opencode-go/deepseek-v4.1-flash`）。
