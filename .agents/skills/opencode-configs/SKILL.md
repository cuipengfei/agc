---
name: opencode-configs
description: Use when 查询本机 OpenCode V2 主配置或 TUI cli.json、默认值与配置状态、插件联动、斜杠命令、快捷键、内置代理、@ 提及、CLI 子命令、工具或内部地址，或复查升级差异、生成 HTML 总览时。
---

# OpenCode V2 配置清单

约定 `S=.agents/skills/opencode-configs`；使用 `bun`，入口参数见各脚本 `--help`。当前证据固定为 `anomalyco/opencode@v2.5.1`，版本不匹配即终止，不沿用相邻版本默认。

## 来源与资产

- 主配置：先只读 `opencode service status`，服务已运行才通过默认 `opencode api GET` 读取 `/api/info`、`/openapi.json`、`/api/config` 和只读插件目录 `/api/plugin`。目录为空时不强制激活插件；TUI 激活状态仍为 unknown。CLI、API、证据版本必须一致。
- TUI：只读全局 `~/.config/opencode/cli.json`（遵循 `XDG_CONFIG_HOME`），单列 `OPENCODE_CLI_CONFIG_CONTENT` 覆盖。后台服务不拥有此文件；不读取旧 `tui.json(c)` 的内容，也不触发迁移。
- 插件：按来源顺序应用自动发现、显式增删，解析相对路径、本机安装版本及 server/tui/gui exports；只读 package 元数据，不导入插件或执行 `setup()`。
- `defaults.json`：精确值、行为默认、仅声明或无法验证的默认；`translations.json`：每个设置和 Tier-1 对象的 `label` + `desc` 及 `_groups`；`evidence.json`：固定版本源码字节 SHA-256、逐键来源、TUI schema 和交互注册表。
- `cache/settings.json`、`settings-prev.json`、`settings.html`、`evidence-review.json`：本地脱敏产物，不纳入版本管理。覆盖前先保留确为旧版的基线。
- `--source-dir` 可指定匹配版本源码；先核对包版本及全部已登记文件哈希，再静态抽取。默认直接使用已审核版本资产，无需联网。

## 对象与职责

| 对象 | 所有者 / 盘点方式 |
| --- | --- |
| 主配置 `opencode.main:*` | OpenCode 主 schema；record/数组整体呈现 |
| TUI 配置 `opencode.tui:*` | CLI/TUI schema；`keybinds/app.exit` 的 `app.exit` 是一个 literal 属性 |
| `pluginLinks` | 宿主的插件声明、安装、入口和加载状态；OMO 配置及 schema 链接到 **omo-configs** |
| `slashCommands` | Tier-1：服务端 init/review 与 TUI 命令分开标来源 |
| `keybindings` | Tier-1：定义、平台覆盖、配置覆盖及废弃/不消费标记 |
| `agents` | Tier-1：内置 primary/subagent；没有 OMO category lane |
| `mentions` | Tier-1：文件、代理、技能的动态 @ 引用 |
| `cliCommands` | Tier-2：只递归 `--help`，不执行所列操作 |
| `internalTools` | Tier-2：内置工具注册；源码存在不表示本会话暴露 |
| `internalUrls` | Tier-2：仅已查证 `opencode:///api`，受 `opencode_api` 和 local/dev 限制 |

Tier-1 翻译放在 `_surfaces.<对象名>.<id>`；缺 `label` 或 `desc` 均阻止 HTML。Tier-2 只追踪增删与指纹，不设翻译门槛。不创建不存在的 magicKeywords/category。

OMO `5.1.48` / `5.1.108` 在 V2 仅有通知适配器，标记 **notice-only**，不能写成 agents/tools/hooks 已运行。审查时实际 loadedVersion 优先于 installedVersion；源码哈希见 `evidence.pluginReviews`。其他版本未经审查则标 unknown。不复制 OMO 默认值，不把全局安装版说成实际 loadedVersion。

## 分支 A：查询配置或交互

1. 读取脱敏快照和翻译；缺失、版本过期或目标项目不同则在目标项目执行 `bun $S/scripts/dump-settings.mjs`（`S` 使用可达路径）。
2. 按稳定 ID 核对配置值、来源、默认、状态和 availability。指纹覆盖 schema 依赖闭包，不覆盖所有消费行为；需要时查 evidence 关联的同版本消费者。
3. 回答指定项目、读取版本、配置文档值及未知项，不把配置值冒充会话最终运行值。

**完成判据**：每项有可追溯来源；无法验证的默认/插件加载/功能条件明确标 unknown 或 unavailable。

## 分支 B：生成总览

1. 先检查服务状态。停止时 collector 报 `runtimeUnavailable`；只有已获授权才能由操作者显式运行 `opencode service start`，collector 不负责启动。
2. 执行 `bun $S/scripts/dump-settings.mjs`，再执行 `bun $S/scripts/report-gaps.mjs $S/cache/settings.json`。
3. 补齐报告中的设置/Tier-1 翻译与分组，执行 `bun $S/scripts/render-html.mjs`。

**完成判据**：三条命令退出 0；HTML 含主配置、TUI、插件及各真实交互面 Tab，支持搜索、筛选、主题切换和窄屏卡片。门禁失败时旧 HTML 保留。

## 分支 C：版本升级复查

1. 核对当前、旧快照和目标安装版本；只把确为升级前版本的快照保存为 `settings-prev.json`。无旧基线明确报告不可比较；同版基线也不算升级 diff。
2. 运行 `bun $S/scripts/review-evidence.mjs --version <新版> [--source-dir <源码根>]`。按 `affectedKeyMap` 只复查 changed/missing 来源；新增 schema 字段单独补证据。
3. 从目标 tag 真实源码字节更新哈希，复核消费条件、默认语义、注册表、平台覆盖，再更新三份版本资产。未知默认用 unavailable，不用 null/false/0 凑数。
4. 运行 dump，再运行 `bun $S/scripts/report-gaps.mjs --old $S/cache/settings-prev.json $S/cache/settings.json`、render 及下列隔离测试：

```bash
(cd "$S/scripts" && bun test ./lib.test.mjs ./review-evidence.test.mjs ./upgrade.test.mjs ./surfaces.test.mjs)
```

**完成判据**：所有设置与 Tier-1 缺译、过期译、分组缺译清零；新增/删除/指纹/默认语义/availability 变化均已处理；证据版本、dump、report、render 和离线测试通过。

## 状态、安全与已知边界

- 状态四种：unset 未配置、default-explicit 显式默认、customized 修改、declared 仅声明。证据不足不能比较则 state=null / stateReason=unknown。另有 availability：consumed、declared-only、inactive、unknown；两者不可混为一谈。
- 快照只记录脱敏 configuredValue 与来源；runtimeValue 未观测时明确 unavailable。环境/命令行、动态 provider 与会话状态可能另有覆盖。
- 每次 API 前均检查 service status：可拦截服务未启动时的自动拉起。**检查与调用之间的极短窗口内若服务恰好退出，上游默认 `opencode api` 仍存在自启竞态，直到上游提供 `--no-autostart`。** 不读取 service.json、不取密码、不用 OPENCODE_PASSWORD 传递密码。
- 递归遮蔽凭据键、Cookie/Authorization、已知密钥形态、公网 URL、本机 URL 的敏感 query/fragment 和内嵌认证；`tokens` 数量不遮蔽。`{file:…}` 只作引用，不读取目标。此为模式脱敏，不保证识别任意自定义秘密；不能回显原始配置或错误输出。
- 插件 installedVersion、loadedVersion、activation 分开；loadedVersion 可依据目录观测到的 server 元数据，TUI 状态未观测则为 unknown。静态扫描不触发项目激活。真实 toast、插件功能、浏览器排版和模型连通性须分别验收。
