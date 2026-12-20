# Skill-lock hash 记法归一 vs 真实内容变化（2026-12-20 pull 取证）

> Source: 本机 `/home/cpf/.agents/.skill-lock.json`、`/home/cpf/.agents/skills/`、AGC 仓库 `./pull.sh` 输出、上游仓库 `astro-han/karpathy-llm-wiki`、`leezythu/maoxuan-skill`、`code-yeongyu/oh-my-openagent`、本机 `@oh-my-pi/pi-coding-agent` 安装包
> Collected: 2026-12-20
> Published: 2026-12-20

## 1. `./pull.sh` 输出（21:17 CST 前后）

```
pull: missing: opencode-plugin-rtk: /home/cpf/.config/opencode/plugins/rtk.ts
pull: missing: opencode-plugin-win-ntf-notify: /home/cpf/.config/opencode/plugins/win-ntf-notify.ts
pull: updated: omp-config: /home/cpf/code-inside/agc/omp/agent/config.yml
pull: updated: agents-skill-lock: /home/cpf/code-inside/agc/agents/skill-lock.json
pull: updated: bun-global-packages: /home/cpf/code-inside/agc/bun/global-package.json
pull: updated=3 would_update=0 unchanged=103 missing=2 protected_slots=50
```

方向为「本机来源 -> 仓库副本」，与仓库 AGENTS.md 所述单向同步一致。

## 2. 三个 pull 文件的 diff

### 2.1 `omp/agent/config.yml`

`display` 段新增一行：

```yaml
  requestStatusDelaySeconds: 30
```

含义出处：本机安装包 `/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/dist/CHANGELOG-amtesa26.md:25` 说明状态行等待已由 20 秒改为 1 分钟并可用 `display.requestStatusDelaySeconds` 调整；`dist/types/modes/settings.d.ts:91` 定义该字段。本机来源显式设为 30 秒，即低于默认 1 分钟。

### 2.2 `agents/skill-lock.json`（+10 −10，4 个技能，updatedAt 均 2026-12-20 21:17 CST / 13:17Z）

| skill | 旧 | 新 |
| --- | --- | --- |
| book-to-skill | commit `f42edd6…`, hash `f42edd6…` | commit `b5e4134…`, hash `b5e4134…` |
| karpathy-llm-wiki | hash `305d3c19…`（commit 不变） | hash `eafcc770…` |
| mao-zedong-perspective | hash `7da35ba1…`（commit 不变） | hash `4376a650…` |
| ultrawork | commit `79a0efa5…`, hash `738dfe9…`, ref `dev` | commit `23afabd6…`, hash `0871f6f…`, ref `dev` |

`source`、`sourceUrl`、`installedAt`、`skillPath` 均未变。

### 2.3 `bun/global-package.json`（+4 −4）

| 包 | 旧 | 新 |
| --- | --- | --- |
| `@oh-my-pi/pi-coding-agent` | `^19.8.4` | `^19.8.6` |
| `@opencode/cli` | `2.6.5` | `2.6.6` |
| `oh-my-claude-sisyphus` | `5.23.0` | `5.25.0` |
| `oh-my-codex` | `0.26.1` | `0.27.1` |

## 3. 上游核对：hash 变化是否等于内容变化

### 3.1 karpathy-llm-wiki：内容零变化

- commit：`eafcc77001e496cc43499e4923b663aec722c813`（2026-07-23，`fix: align log inventory and examples`），为仓库默认分支 HEAD。
- 旧 hash 值 `305d3c1974158554a9019f99303fd83f29f7fc34` = 该 commit 的 **tree SHA**；新 hash 值 = commit SHA 本身。
- 本机 `SKILL.md` blob `82cb4e28…` 与上游该 commit 的 blob 一致。
- 结论：只是 hash 记法由 tree SHA 归一为 commit SHA，文件内容未变。

### 3.2 mao-zedong-perspective：内容零变化

- commit：`4376a65020b1fd96af65052ccd30accaddedc3f1`（2026-08-19，合并 PR #8「修复 Star History 增长图」），为仓库 HEAD。
- 旧 hash `7da35ba15cfa2045e9cdfffb3a82f7aef7625b31` = 该 commit 的 tree SHA；新 hash = commit SHA。
- 本机 `SKILL.md` blob `7e7a5ea0…` 与上游一致。

### 3.3 ultrawork：唯一的实质内容变更

- commit `79a0efa5…`（2026-12-17）→ `23afabd6…`，`ref: dev`，两 commit 间约 951 个上游提交。
- 真正触及技能目录的只有 `c862c4ff69`（2026-12-20 10:30Z，`refactor(native): align skills, policies and live QA with the research agent`）。
- `SKILL.md` 5 行增删；`references/` 目录树 SHA 前后均为 `e02e37da…`，未变。
- diff 要点：
  - 原第 4 条：跨文件架构分析用并行 `explore` agent；外部库/API/文档检索用 `librarian`。改为：超出一波阅读范围的架构、流程、影响面或外部调研，都在后台跑并行 `explore` 任务，并要求产出带 `file:line`、权威网页/文档 URL 或 SHA 固定的 GitHub permalink 的证据。
  - `omo-senpi task + team tools` 段的可选只读 agent 列表由 `explore`、`librarian`、`plan-consultant`、`plan-reviewer` 去掉 `librarian`。
  - 同笔提交还改了 `packages/omo-senpi/src/components/ultrawork/generated-directive.ts` 一行。
- 本机 `SKILL.md` blob `7ef02b8a…` 与 `23afabd` 的上游 blob 一致，说明 pull 已装入该改动。

## 4. 方法与边界

- 判断「技能是否更新」不能只看 `skillFolderHash`：先看 `commit` 是否变化；未变时比对 tree/commit SHA；再比对本机文件 blob 与上游 blob。
- 本节只覆盖 3 个技能的 lock 变化与上游 `SKILL.md`/`references/`；`book-to-skill` 只核对 lock 前后值，未展开上游内容 diff。
