# 全局 coding-rules.md 补齐静默吞错与诊断日志条款

> Source: 本机会话记录、`/home/cpf/.claude/coding-rules.md` 修改前后文本、`claude/coding-rules.md`、`./sync.py status` 输出、`./pull.sh` 输出与 `git diff` 输出
> Collected: 2026-12-15
> Published: Unknown

## 用户问题

2026-12-15，用户询问全局级别 `/home/cpf/.claude/CLAUDE.md` 是否覆盖过两点：

1. should never swallow exceptions or errors or failures silently
2. should have proper logging in useful and practical places in code, so that when we need to diagnose we do not have to say , hey, we will add more logs, then we reproduce the issue and see what to do later

用户要求先给出提案，随后以 `yes` 批准修改。

## 覆盖核查

- 重读 `/home/cpf/.omp/agent/AGENTS.md` 与 `/home/cpf/.claude/CLAUDE.md`。`/home/cpf/.claude/CLAUDE.md` 对两点均无覆盖，只在「编码任务入口」写明：`写代码、改代码、写脚本、重构、修 bug、跑测试或做 code review 前，先读 /home/cpf/.claude/coding-rules.md 并加载 karpathy-guidelines（派编码 sub-agent 时在 prompt 里写明同样要求）。`
- 检查 `/home/cpf/.claude/coding-rules.md`。修改前只有两处零散提到吞错与 fast-fail：
  - 「代码模式冲突选一边」中写有：`局部老代码本身如果存在过度包装、随意修正畸形输入或吞掉错误的 fallback，本次改动直接按 fast-fail 写，让错误在出问题的地方立刻暴露，把旁边烂代码标成后续清理项。`
  - 「依赖、报错与解析」中写有：`报错坚持 fast-fail，错在哪就在哪抛出或停下，不吞掉错误，也不用默认值掩盖失败（必要的资源释放和补上下文再抛除外）。`
- 检查 `/home/cpf/.claude/MEMORY.md`、`/home/cpf/.claude/RTK.md` 与 `skill://karpathy-guidelines`，均未涉及诊断日志或静默失败治理。诊断日志条款完全空白。
- 阅读 `skill://writing-for-agents` 与 `skill://writing-skills`，作为条文位置与措辞的设计依据。

## 放置决定与最终条文

决定只改 `/home/cpf/.claude/coding-rules.md`，不改 `/home/cpf/.claude/CLAUDE.md`。理由：`/home/cpf/.claude/CLAUDE.md` 常驻每轮对话；异常处理与代码日志只在编码分支触发；现有「编码任务入口」已经覆盖写代码、改代码、写脚本、重构、修 bug、跑测试与 code review；把新条款并入按需文件可以保持单一事实源。

最终修改包括：

1. 将「依赖、报错与解析」改为「依赖与解析」：`需要的依赖直接用，不为了省依赖造轮子；解析成熟文件格式直接用第三方库，不手写字符串或字节流 parser。`
2. 从「代码模式冲突选一边」中删去重复的吞错 fallback 描述。
3. 新增「报错与诊断日志」条目，最终条文为：

```markdown
- **报错与诊断日志**：
  - **绝不静默吞错（fast-fail）**：异常、非零退出码、错误状态码、未处理的异步拒绝以及批处理子项失败，一律在出错处抛出、停止或补充上下文后向上透出（资源清理放在 `finally`/`defer` 等清理块中）。禁止空 `catch`、`except: pass`，禁止靠返回 `null`、`false`、空集合或默认值把失败伪装成成功。仅当需求或调用方明确要求降级、重试或 best-effort 继续时，才允许拦截后继续执行；此时只捕获具体错误类型，并在拦截边界记录带上下文的 `warn`/`error` 日志，或通过返回结构把失败原因显式交给调用方。老代码已有吞错 fallback 时，本次新写或改动路径按本条执行，老代码记为后续清理项。
  - **关键路径自带诊断日志**：只要代码涉及外部 I/O（网络或 API、子进程、文件或数据库、配置加载）、状态切换、重试/降级/跳过、并发竞争，或是长时运行的服务、CLI 与脚本，编写和修改时直接补齐足够单次排查定位的日志，不留到出问题后再补日志复现；这类日志属于基本实现，不因 `karpathy-guidelines` 的精简原则被省去。每条日志需写明动作、定位标识、关键输入或状态以及失败原因（如 `id`、`path`、`cmd`、`status`、`attempt`、`err`），沿用项目现有 logger 与级别语义（`info` 记生命周期与生效配置摘要，`warn` 记可恢复异常、重试、降级或跳过，`error` 记失败边界，`debug` 记调试信息）；同一错误只在归属边界记一次完整记录，避免逐层重复刷屏；纯计算小函数与高频热循环内部不加常规日志；token、cookie、password、authorization header 等凭据和敏感正文严禁写入日志。
```

设计取舍来自对 `writing-for-agents` 与 `writing-skills` 的阅读：纪律型规则列出高频逃逸形态，并把原来括号里模糊的「必要的」改成可观测条件；日志规则给出触发场景、每条的定位要素、级别语义、降噪边界与凭据禁令，并写明不被 `karpathy-guidelines` 精简原则省去。本次没有运行真实模型对照微测试，无法据此断言措辞已经改变模型默认行为。

## 同步与验证记录

编辑前运行 `./sync.py status`，看到以下差异：

```text
pull: would-update: bun-global-packages: /home/cpf/code-inside/agc/bun/global-package.json
pull: missing: opencode-plugin-rtk: /home/cpf/.config/opencode/plugins/rtk.ts
pull: missing: opencode-plugin-win-ntf-notify: /home/cpf/.config/opencode/plugins/win-ntf-notify.ts
```

为避免全量 `./pull.sh` 带入无关改动，先直接编辑来源 `/home/cpf/.claude/coding-rules.md` 与仓库副本 `claude/coding-rules.md`，随后核对：

- `cmp -s /home/cpf/.claude/coding-rules.md claude/coding-rules.md` 返回 0，两份文件字节一致。
- `git diff --check` 通过。
- `./sync.py status` 中 `claude-coding-rules` 为 `unchanged`，`bun-global-packages` 仍为 `would-update`，两条 `missing` 保持原样。
- `git status --short` 当时只显示 `M claude/coding-rules.md`。

随后用户自行运行 `gst`、`./pull.sh`、`gst`、`gd`。`./pull.sh` 输出：

```text
pull: missing: opencode-plugin-rtk: /home/cpf/.config/opencode/plugins/rtk.ts
pull: missing: opencode-plugin-win-ntf-notify: /home/cpf/.config/opencode/plugins/win-ntf-notify.ts
pull: updated: bun-global-packages: /home/cpf/code-inside/agc/bun/global-package.json
pull: updated=1 would_update=0 unchanged=105 missing=2 protected_slots=50
```

`git diff` 显示 `bun/global-package.json` 中 `@alibaba-group/open-code-review` 由 `1.14.13` 更新为 `1.14.14`。当前工作区有两处未提交修改：`bun/global-package.json` 与 `claude/coding-rules.md`。

## 证据边界

- 本轮未运行真实模型对照微测试。
- 两处改动尚未提交。
- `bun/global-package.json` 的版本变化由用户执行的 `./pull.sh` 带入，不属于本轮规则条文修改。
