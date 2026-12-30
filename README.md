# Agent 配置追踪

本仓库追踪本机 Agent 工具的配置、setup 和自定义扩展：

- Codex
- OpenCode
- Open Code Review
- OMO
- OMP
- Herdr
- Prime Agent
- Starship

## 目录映射

| 仓库目录 | 本机来源 |
| --- | --- |
| `codex/` | `~/.codex/` |
| `opencode/` | `~/.config/opencode/` |
| `uv-bun/bin/` | `~/.local/bin/` 中清单列出的入口及测试 |
| `uv-bun/lib/` | `~/.local/lib/uv-bun/` 和 `~/.local/lib/uv-bun-tests/` 中的顶级 `*.js` 和 `*.test.ts`（分别对应源码与测试） |
| `open-code-review/config.json`（受保护，同步时脱敏） | `~/.opencodereview/config.json` |
| `omo/` | `~/.omo/` |
| `omp/` | `~/.omp/` |
| `herdr/`（清单列出的文件） | `~/.config/herdr/` |
| `agents/vsc.py` | `/usr/local/bin/vsc` |
| `prime/` | `~/.prime/agent/` |
| `starship/` | `~/.config/starship.toml` |
| `plannotator/` | `~/.plannotator/` |

仓库保存来源文件的副本，不使用 symlink。同步是单向的：来源 -> 仓库。要改配置就在来源处改，再 pull 进仓库并提交，仓库只作版本化备份与变更历史。实际同步范围由 `manifest.json` 控制。

Herdr 同步主配置 `config.toml`（protected）和 `sys-status.ts` 状态脚本。

恢复 OpenCode 时，只复制清单列出的文件，保留 `opencode/` 下的相对路径，放入 `~/.config/opencode/`。在该目录用 Bun 按 `bun.lock` 安装 `package.json` 声明的依赖；Herdr、Orca、TUIOS 和 Graphify 集成按需安装对应工具。

恢复共享技能时，先在 `~/.agents/skills/` 安装 `hughyau/qiushi-skill`。按 `agents/skill-lock.json` 中该来源的技能名，在 `~/.config/opencode/skills/` 和 `~/.omo/agent/skills/` 分别链接到共享目录下的同名子目录。Graphify 用 `graphify install --platform agents` 和 `graphify install --platform opencode` 安装；仅将 OMO 的 `skills/graphify` 链接到 `~/.agents/skills/graphify`，保留 OpenCode 专用版本。

恢复 uv-bun 时，把 `uv-bun/bin/` 中的文件放入 `~/.local/bin/`，把 `uv-bun/lib/` 下的两个目录放入 `~/.local/lib/`，保持 `bin/` 和 `lib/` 的相对位置。执行 `chmod +x ~/.local/bin/uv-bun`，并确认 `~/.local/bin` 和 Bun 都在 `PATH` 中。脚本面向 Linux/WSL，执行升级还需要 `flock`。

## VS Code Web 目录命令

`agents/vsc.py` 是本机 `/usr/local/bin/vsc` 的同步副本。运行 `vsc .`、`vsc ../project` 或 `vsc /absolute/path`，可以通过本机脚本 `wsl-open` 在 Windows 默认浏览器中打开对应的 WSL 目录。命令需要 Python 3、PATH 中可执行的 `wsl-open` 和监听 `localhost:6688` 的 VS Code Web 服务。

在新机器上按需安装：`sudo install -m 0755 agents/vsc.py /usr/local/bin/vsc`。修改时以 `/usr/local/bin/vsc` 为来源，再同步到仓库。

## 代码结构

同步实现位于 `src/agc_sync/`：

- manifest 与路径映射
- 凭据策略
- 文件传输与原子写入
- pull 用例
- CLI 编排

根目录 `sync.py` 仅是兼容入口。

## 同步命令

```bash
./pull.sh --dry-run
./pull.sh
./sync.py status
./sync.py diff
```

`pull` 不把来源凭据带入仓库。仓库不会写回来源，因此仓库里不应出现真实凭据。

`pull` 会更新副本，也会删除来源已消失的范围内仓库文件，只修改工作树，不自动提交。单文件、目录内文件和整个来源目录缺失采用相同规则。用 `git status` 和 `git diff` 审查结果。

`pull --dry-run` 与 `status` 用 `would-update` / `would-delete` 预览变更；`diff` 展示仓库到脱敏来源的 unified diff，包含删除。来源与范围内仓库文件均不存在时报告 `missing`；现存空来源目录且没有范围内仓库文件时不报告缺失。`pull` 汇总包含 `updated`、`would_update`、`deleted`、`would_delete`、`unchanged`、`missing` 和 `protected_slots`。

目录两端采用同一套 `include` / `exclude`、忽略名和后缀过滤，范围外文件与仓库 symlink 不参与删除。来源变为 symlink 时，其范围内仓库普通文件作为删除处理。删除后只清理边界内的空父目录：目录条目保留其仓库根目录，单文件条目保留仓库 `ROOT`，目标位于 `ROOT` 外时不清理父目录。

## Herdr 常驻状态

`herdr/sys-status.ts` 在标签栏显示 `Left · Used · CPU · RAM`。部署到 `~/.config/herdr/sys-status.ts` 后，`config.toml` 的 `ui.tab_bar_right` 每 5 秒调用一次 Bun；整条输出采用 Herdr 标签栏样式。`Left` 是本月剩余额度按剩余工作日分摊的预算，`Used` 是本机 `127.0.0.1:4139/api/status` 返回的累计金额。接口失败时两项显示 `--`，CPU/RAM 仍更新。

CPU 使用 `/proc/stat` 相邻采样的差值，首次与系统计数重置后用 100ms 采样；RAM 使用 `MemTotal - MemAvailable`。CPU 计数缓存写在 `$XDG_RUNTIME_DIR/herdr-sys-status/cpu.json`，环境变量未设置时使用临时目录内当前用户的专属目录，缓存不参与同步。窄窗口中 Herdr 会隐藏整组右侧状态；远程连接时脚本在 Herdr server 所在机器运行。

修改显示配置后，在 Herdr 按默认快捷键 `Ctrl+B`、`Shift+R` 重载配置，或从菜单选择 `reload config`。`herdr server reload-config` 只重载 server，新客户端会读取当前显示配置。

```bash
bun herdr/sys-status.ts
bun test ./herdr/sys-status.test.ts
herdr config check
```

## 不追踪

- tokens、secrets、passwords、cookies、credentials、authorization
- `.env`、私钥、数据库、日志、缓存、session、运行时状态
- `~/.codex/umans.config.toml`
- `~/.omp/agent/extensions/umans-status.ts`
- `~/.prime/agent/` 下的 `auth.json`、`telemetry.json`、`AGENTS.md`（symlink 到用户级共享规则）、sessions/logs/venv 等运行时产物

详细规则见 [`AGENTS.md`](AGENTS.md)。

## OMP Antigravity 兼容扩展

`antigravity-prompt-adapter.ts` 仅为 `antigravity-cli` 等义改写已知会触发 429 的系统提示句子，并清理重复的工具参数声明；保留工具使用说明、内部 URL、MCP 工具目录、技能及项目规则。`antigravity-schema-adapter.ts` 从发送给 Antigravity 的工具枚举中移除 `null`，原工具参数校验保持不变；仅含 `null` 的枚举会明确报错。扩展从当前 Bun 全局安装的 OMP 加载 provider、schema 工具、`json-schema-traverse` 与 `@babel/parser`，升级后需重验这些接口。

`antigravity-web-search.ts` 注册 `agy_web_search`，通过官方 `agy` 的 `search_web` 搜索，返回带来源链接的回答。扩展只传入查询，不主动附带 OMP 会话、工具声明或项目文件；`agy` 使用其当前官方 CLI 登录和配置，调用会消耗该账号的 Antigravity 额度。搜索失败、取消或超时会明确报错，不能用未执行搜索的模型回答替代结果。搜索工具用临时 Agent 和前置 hook 限制工具调用。agy 的普通 hook 在异常或超时时会放行，这项限制依赖 agy 的执行行为。

`agy-sensitive-guard.ts` 阻断 `read`、`grep` 读取七个已知凭据文件及其父目录，处理路径选择器、多路径和 symlink；无关断链文件交由读取工具处理。grep 省略 path 与纯排除项按 cwd 判定。也阻断直接调用或通过 `env` 调用的 `agy mcp list/add`。普通 shell 命令不在完整防护范围内。这些扩展由 OMP 自动发现，在新进程中生效。

历史验收：OMP `18.22.2`、agy `1.5.11`、Gemini `3.8 Flash` / `medium` 下，兼容扩展完成真实 TUI 问候与一次 Tavily 搜索。

### ACP 诊断

从仓库根目录执行以下命令。默认操作只读取 `~/.omp/agent/mcp.json`，输出该文件中的服务名称、连接类型和启用状态；它不检查服务是否可连接，也不输出配置值。其他配置文件可用 `mcp-status --config FILE` 指定。

```bash
bun tools/agy-acp-diagnose/cli.ts mcp-status
```

以下命令需要当次授权。`diagnose` 启动新的无 session OMP 进程，按当前工作目录与配置捕获它实际交给 `agy` 的 system、模型、thinking 和工具声明；它不会读取当前交互会话的运行状态。OMP 启动时可能连接已配置的 MCP 服务。

```bash
bun tools/agy-acp-diagnose/cli.ts diagnose --live --max-requests 12 --model antigravity-cli/gemini-3.8-flash --thinking medium --bisect
bun tools/agy-acp-diagnose/cli.ts schema --live --server SERVER_NAME --config "$HOME/.omp/agent/mcp.json"
```

`diagnose` 固定捕获的账号、模型、thinking 和 MCP bridge，依次测试中性 system 与零工具、实际 system 与零工具、中性 system 与实际工具。`--bisect` 在实际 system 返回 429 时按行查找，最多使用 `--max-requests` 指定的请求数；报告只包含行号和长度。每次探测收到首条 429、400 或 503 后结束对应 `agy` 进程；503、网络错误、超时和意外工具调用会停止本轮对照，工具调用不会执行。

`schema --live` 只连接显式配置文件中指定的 `SERVER_NAME`，按 OMP 的 MCP 配置规则解析环境变量、header 和 `!command`，这些命令可能产生自己的副作用；它不读取 OMP 的 OAuth 数据库。输出比较来源 schema 与标准 OMP wire schema 的字段结构，不包含 description、enum 值或配置值。已有 `tools/list` JSON 也可通过 stdin 离线比较：`bun tools/agy-acp-diagnose/cli.ts schema < tools-list.json`。

诊断工具不保存捕获的 system、工具声明或认证消息。探测用的账户 token 副本与 OMP 日志放在 `/dev/shm` 的私有目录中，正常结束及 SIGINT/SIGTERM 时删除；强制终止进程可能留下该目录。OMP 启动时仍以其正常方式使用账号文件，并将 MCP 来源工具缓存写入 `agent.db`。自定义 `PI_CODING_AGENT_DIR` 的默认 profile 不支持状态隔离，诊断会拒绝启动。

扩展测试在来源目录维护，由 manifest 定向同步到 `omp/agent/extension-tests/`；诊断工具测试直接在仓库维护。CI 在相关文件变更时执行以下本地协议替身测试，不发送真实模型请求：

```bash
bun test omp/agent/extension-tests/antigravity-prompt-adapter.test.ts omp/agent/extension-tests/antigravity-web-search.test.ts omp/agent/extension-tests/antigravity-schema-adapter.test.ts omp/agent/extension-tests/agy-sensitive-guard.test.ts tools/agy-acp-diagnose/*.test.ts
```
