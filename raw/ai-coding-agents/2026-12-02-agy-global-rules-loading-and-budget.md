# Antigravity CLI 全局规则加载路径与两个尺寸上限

> Source: https://antigravity.google/docs/rules ; https://antigravity.google/docs/cli/gcli-migration ; 本机 `~/.gemini` 目录与 `readlink`、`wc -c` 实测
> Collected: 2026-12-02
> Published: Unknown

## 官方文档摘录：规则从哪里读

规则是持久指令，由 Antigravity 从文件系统自动发现并注入 agent 上下文，跨工作区累加而非替换。

### 目录作用域

在启动 `agy` 的目录以及向上到仓库根的每一层，加载以下位置：

- `/AGENTS.md` 或 `/GEMINI.md`
- `/.agents/AGENTS.md` 或 `/.agents/GEMINI.md`
- `/.agents/rules/*.md`（以及遗留的 `/.agent/rules/*.md`）

工作区目录之下的子目录不加载规则，即使 agent 读写其中的文件。

### 全局作用域

- 独立全局文件（无需 frontmatter，始终生效）：`~/.gemini/AGENTS.md`、`~/.gemini/GEMINI.md`、`~/.gemini/config/AGENTS.md`、`~/.gemini/config/GEMINI.md`
- 模块化全局规则（必须 YAML frontmatter）：`~/.gemini/config/rules/*.md`

迁移文档另有表述：全局开发者上下文位于 `~/.gemini/GEMINI.md`；工作区仍解析 `GEMINI.md` 与 `AGENTS.md`。

### 前端校验与触发模式

`AGENTS.md` 与 `GEMINI.md` 不使用 frontmatter，全部内容以纯 Markdown 处理并保持 `always_on`。`rules/` 目录下每个 `.md` 必须带 frontmatter 与 `trigger`：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `trigger` | string | 是 | `model_decision`、`always_on`、`glob`、`manual` |
| `description` | string | `model_decision` 必填 | 摘要注入提示词索引；`always_on` 超预算时作为回退上下文 |
| `globs`（或 `glob`） | string | `glob` 必填 | 逗号分隔的文件模式 |

`always_on` 每轮注入全文；`model_decision` 只注入路径与 description，匹配时再读全文；`glob` 在 agent 接触匹配文件时激活；`manual` 仅 `@` 提及时加载，Antigravity CLI 不支持规则提及。

### 文件引用语法

- `@[label](path)`：在规则求值与尺寸检查之前，把目标文件正文内联进来；相对路径以规则文件所在目录解析，`~/` 展开为用户主目录；被内联文件若有 frontmatter 会被剥离，只拼 Markdown 正文。
- `@filename`：不内联，只把路径解析并改写为规范化的绝对工作区路径（`@/workspace/path`）。

### 两个尺寸上限

1. 单文件 24,000 bytes：超过即截断（在展开 `@[label](path)` 之后计算）。
2. 全部生效的全局与 `always_on` 规则共享 20,000 tokens 预算，独立于 skills 与 MCP 的定制预算。总量超限时，最大的规则文件被自动从内联文本降级为轻量指针，由 agent 按需读取。

### 其他相关路径（迁移文档）

| 配置 | Gemini CLI | Antigravity CLI |
|---|---|---|
| 全局共享 skills | `~/.gemini/skills/` | `~/.gemini/skills/` 或 `~/.gemini/antigravity-cli/skills/` |
| 工作区 skills | `.gemini/skills/` | `.agents/skills/` |
| 全局 MCP | `~/.gemini/settings.json` 内联 | `~/.gemini/config/mcp_config.json` |
| 工作区 MCP | 同上 | `.agents/mcp_config.json` |

`agy` 1.5.16 的 changelog 记录：新增发现用户级全局 skills 目录 `~/.agents/skills`，出现在 `/skills`、`/` 补全与 agent 回合中，同名冲突时 `~/.gemini` 优先。

## 本机实测（2026-12-02）

`agy` 可执行文件为 `/home/cpf/.local/bin/agy`，`agy changelog` 首个条目标注版本 `1.5.20`。

三个宿主的用户级规则文件都指向同一个来源：

```
$ readlink /home/cpf/.omp/agent/AGENTS.md
/home/cpf/.claude/CLAUDE.md
$ readlink /home/cpf/.codex/AGENTS.md
/home/cpf/.claude/CLAUDE.md
$ readlink /home/cpf/.gemini/AGENTS.md
/home/cpf/.claude/CLAUDE.md
```

字节数：

```
$ wc -c ~/.claude/CLAUDE.md ~/.claude/RTK.md ~/.claude/MEMORY.md ~/.claude/CLAUDE-omc.md
38122 CLAUDE.md
964 RTK.md
628 MEMORY.md
4936 CLAUDE-omc.md
44650 总计
```

换算成正文写法：`~/.claude/CLAUDE.md` 38,122 bytes、`RTK.md` 964 bytes、`MEMORY.md` 628 bytes、`CLAUDE-omc.md` 4,936 bytes。38,122 - 24,000 = 14,122 bytes 的尾部超出单文件上限。

`~/.gemini/` 下另有 `settings.json`（294 bytes，含旧版 Gemini CLI 的 `BeforeTool` 到 `plannotator` 的 hook 与 `experimental.plan`）、`commands/`、`config/`、`policies/` 四个条目。`~/.gemini/config/` 内为 `hooks/`、`projects/`、`skills/`、`.migrated`、`config.json`（65 bytes）、`hooks.json`（3.8K）、`hooks.json.bak`、`mcp_config.json`（23 bytes，内容 `{"mcpServers": {}}`）等项目。

`/home/cpf/.claude/CLAUDE.md` 尾部有三行引用：`@RTK.md`、`@MEMORY.md`、`@CLAUDE-omc.md`。
