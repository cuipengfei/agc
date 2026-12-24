# `oh-my-openagent` `5.1.184` 与 `omo-ai` `5.1.164` 分发分叉及 `omo-configs` 升级盘点取证

> Source: npm registry (`oh-my-openagent`、`omo-ai` `dist-tags` 与 `time`)、GitHub `code-yeongyu/oh-my-openagent` Releases (`v5.1.167`、`v5.1.174`、`v5.1.175`、`v5.1.179`、`v5.1.182`、`v5.1.183`、`v5.1.184`、`v5.1.189`)、本机 `.agents/skills/omo-configs` 源码修复与运行验收（提交 `82f7c08`）
> Collected: 2026-12-24
> Published: 2026-12-24

## 1. npm 分发状态与版本分叉（2026-12-24 实测）

- `oh-my-openagent`：
  - `dist-tags`: `latest: "5.1.184"`（npm 发布时间 `2026-12-22T21:31:18.452Z`，GitHub Release `2026-12-23T01:05:57Z`），`beta: "5.1.189"`（初查时 `2026-12-24T04:15:27Z`，复核时已推至 `5.1.190` `2026-12-24T08:44:53.474Z`），`next: "4.5.12"`。
- `omo-ai`：
  - `dist-tags`: `latest: "5.1.164"`、`beta: "5.1.164"`（发布时间 `2026-12-19T21:21:58.731Z`），捆绑 `@code-yeongyu/senpi@2026.12.19-12`。
- 上游发布说明原文（见 `v5.1.174`、`v5.1.184`、`v5.1.189` 末尾）：
  > `omo-ai remains on 5.1.164 pending npm review.`
- 本机实装三组件版本（相对旧基线 `5.1.108` / Senpi `2026.12.12`）：
  - `distribution` (`omo-ai`): `5.1.108` → `5.1.164`
  - `engine` (`@code-yeongyu/senpi`): `2026.12.12` → `2026.12.19-12`
  - `plugin` (`oh-my-openagent` / `oh-my-opencode`): `5.1.108` → `5.1.184`（两包版本相差 20 个小版本；OpenCode V2 适配器仍为 notice-only，`availability: "inactive"`）

## 2. `oh-my-openagent` `v5.1.165`–`v5.1.184` 关键发布摘录与 `v5.1.189` 已知缺陷

- **`v5.1.167`**（#17334）：Pin Senpi `2026.12.20-3`，单模型限流不再演变为整个账号的 account-wide block；长会话跨重载不再累积 crash listeners 与 completed prompt IDs；取消任务在宿主确认前保持 pending，延迟回复不再错杀替换任务。
- **`v5.1.174`**（#17565）：`Lazy-load the omo-config-core Zod schema barrel and js-yaml frontmatter parser off the hot import path, cutting combined omo-config-core + skills-loader-core import from 121.7 ms to 48.8 ms p50 and -18.8 MiB RSS`；同时懒加载命令行启动器非交互处理模块（#17542）。
- **`v5.1.175`**（#17580）：reflection / dream 子进程写入权限通过 OS 沙盒与 `write-confinement.mjs` 收紧到自身 worktree 与 session 目录，避免写脏父记忆仓并阻塞后续记忆写入。
- **`v5.1.179`**（#17608）：OpenCode 自动更新改为插件启动即调度、失败带界退避，并将托管插件沙盒暂存至并排版本目录后以原子 symlink 切换。
- **`v5.1.182`**（#17646、#17635）：Pin Senpi `2026.12.22-5`，Claude Opus 5.6 获独立系统提示词、默认回退链与慢命令提醒；`plan-consultant` 与 `plan-reviewer` 改读 `getFullBranch()` 以在压缩和重开会话后保留 plan-gate 状态。
- **`v5.1.183`**（#17689）：Pin Senpi `2026.12.22-7`（Windows 超时命令清理、长 `eval` 不卡轮次、macOS 记忆 reflection 复用已加载证书避免 `~/.omo/engine-trust` `EPERM`）及多项依赖升级。
- **`v5.1.184`**（#17261、#17263）：同步刷新工作区到 Bun 1.5、TypeScript 7.1、新版 Senpi 运行时、`omowright` 与 OpenCode，采用 `js-yaml` 5 自带类型声明。
- **`v5.1.189` 披露的既有已知缺陷（#17820、#17825）**：
  - `Known issue, please read if you run tasks with isolated: when a finished task's changes could not be brought back (it reports retained with an error), its folder in ~/.omo/wt is the only copy of that work, and the next start of omo deletes it. This is not new in this version. Isolation is off by default.`（仅在 Linux 检查，临时规避：`cp -a ~/.omo/wt/<folder>/m ~/saved-work`）。
  - 不要向已结束的 `isolated` task 续发消息（#17825），后续工作可能丢失即便任务报 `completed`。

## 3. `omo-configs` 解析器中断根因与最小修复（提交 `82f7c08`）

- **根因**：`v5.1.174`（#17565）懒加载 Zod schema 后，`oh-my-opencode/dist/index.js` 中的打包代码从 `var OmoTypedHarnessConfigSchema = z.object(...)` 变为先提升声明 `var OmoTypedHarnessConfigSchema;`，再在 `__esm(() => { OmoTypedHarnessConfigSchema = z25.object(...); })` 块内执行语句级赋值。原 `.agents/skills/omo-configs/scripts/source-parser.mjs` 的 `declaration()` 正则只匹配 `(?:var|const|let)\s+Name\s*=` 或 `[,;]Name\s*=`，遇到块内换行或 `{` 后直接赋值返回 `null` 导致采集失败。
- **修复 diff**（`.agents/skills/omo-configs/scripts/source-parser.mjs:27-38` 与 `scripts/tests/run-tests.mjs:79-81`）：

```diff
--- a/.agents/skills/omo-configs/scripts/source-parser.mjs
+++ b/.agents/skills/omo-configs/scripts/source-parser.mjs
@@ -25,9 +25,17 @@ export function splitTop(text, delimiter = ',', skipOptional = false) {
   result.push(text.slice(start).trim()); return result.filter(Boolean);
 }
 export function declaration(source, name) {
-  const re = new RegExp('(?:\\b(?:var|const|let)\\s+|[,;])' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*=\\s*', 'g');
-  const match = re.exec(source); if (!match) return null;
-  const start = re.lastIndex; let end = start;
+  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
+  const re = new RegExp('(?:\\b(?:var|const|let)\\s+|[,;])' + escapedName + '\\s*=(?!=)\\s*', 'g');
+  let match = re.exec(source);
+  let start = re.lastIndex;
+  if (!match) {
+    const fallback = new RegExp('(?:^|[\\n;{])\\s*' + escapedName + '\\s*=(?!=)\\s*', 'gm');
+    match = fallback.exec(source);
+    if (!match) return null;
+    start = fallback.lastIndex;
+  }
+  let end = start;
```

- 回归测试（`run-tests.mjs:79-81`）：覆盖 `var Child, Root; var check = Child === undefined; __esm(() => { Child = z1.object({ enabled: z1.boolean().default(true) }).strict(); Root = z2.object({ child: Child.optional() }).strict(); });`，确保 `===` 不被误匹配且 `__esm` 块内 `{` 后赋值正常解析；离线测试数由 `21`（原文档曾记 `20`）增至 `22`（`22 passed, 0 failed`）。

## 4. `omo-configs` 盘点计数、新增/移除键与跨包边界（`5.1.108` → `5.1.164` / `5.1.184`）

- 探测目录 `/tmp`；`evidence.json` 刷新全部 `15` 份来源文件指纹（含 `senpi` 6 份 `.d.ts` 与 6 份新 bundle chunk）。
- 配置总键数：`1121` → `1085`（`+5 / -41`；本机已配置项 `188`）：
  - `senpi:*`: `176` → `176`（`topLevel: 88`，零增删改；源码直读新 `session-worker.js` 中 `SettingsManager` 全部 30 项精确默认与 `showHardwareCursor` 行为默认均不变）。
  - `omo.native:*`: `197` → `200`（`topLevel: 24`，`+3 / -0`）：
    - `omo.native:task/allowedProviders`：`default.kind = "unavailable"`，跨层取交集限制子任务 provider 白名单，未配置不做限制。
    - `omo.native:evidence`：`default.kind = "unavailable"`（新增分组 `omo.native:evidence`）。
    - `omo.native:evidence/retention_days`：`default.kind = "exact"`, `value = 30`；在 `oh-my-opencode/dist/index.js` 源码中 `resolveEvidenceRetentionDays` 回退 `DEFAULT_EVIDENCE_RETENTION_DAYS = 30`（`OmoEvidenceSettingsSchema = z9.object({ retention_days: z9.number().int().min(0).optional() }).strict()`）。
    - **跨包边界**：核对 `omo-ai@5.1.164` 的 `plugin/runtime/category-coverage/index.js` 与 `oh-my-opencode@5.1.184`，两者的 `OmoTypedHarnessConfigSchema` 24 个顶层键与上述 3 个新增键一致，但 `DEFAULT_EVIDENCE_RETENTION_DAYS = 30` 消费函数仅见于 `oh-my-opencode@5.1.184` 产物中。
  - `omo.opencode:*`: `748` → `709`（`topLevel: 47`，`+2 / -41`，均 `availability: "inactive"`）：
    - 新增：`omo.opencode:task`（新增分组）、`omo.opencode:task/allowedProviders`。
    - 移除：`omo.opencode:agents/librarian` 及其下 40 个子属性（共 41 项），同步从 `defaults.json` 与 `translations.json` 清理。
- 七类交互面计数：
  - Tier-1 固定条目零增删：`slashCommands: 79`、`keybindings: 96`、`agents: 7`、`categories: 9`、`keywords: 4`。
  - Tier-2：`cliCommands: 25`（不变）；`internalTools`: `55` → `56`，新增 `omo.native:thread_restart`（注册源 `omo-ai/plugin/extensions/omo.js`，`availability: "declared-only"`）。
- `lib.mjs:62-75` 的 `translationGaps()` 与 `omp-configs` 一致：`staleTranslations` 仅检查不在当前快照 `expected`/`ids` 集合中的孤儿键，不检查指纹或英文描述变更。

## 5. 验收结果与脱敏字段核查教训

- `review-evidence.mjs`：`ok: true`（`changed: []`、`missing: []`、`affectedCount: 0`）。
- `OMO_PROBE_CWD=/tmp bun .agents/skills/omo-configs/scripts/dump-settings.mjs`：`collection.status: "ok"`，9 项 coverage 阻断列表全为空；`cache/settings.json` 大小 `3142822` bytes。
- `report-gaps.mjs --old <5.1.108基线>`：`ok: true`，零缺译、零过期译文、零缺分组。
- `render-html.mjs`：退出码 `0`，`cache/settings.html` 大小 `2233489` bytes。
- `bun .agents/skills/omo-configs/scripts/tests/run-tests.mjs`：`22 passed, 0 failed`。
- **脱敏字段名教训**：`.agents/skills/omo-configs/scripts/lib.mjs:56` 写入快照的配置值字段名为 **`configuredValue`**（不是 `value`）。首次抽查误用 `.value` 导致每项打印 `null` 形成假安全感；修正为按 `configuredValue` 复扫全部 `188` 条本机已配置项后确认：
  - 4 条命中敏感词根的已配置键：`senpi:compaction/reserveTokens`（`27200`）、`senpi:compaction/keepRecentTokens`（`20000`）、`omo.opencode:git_master/include_co_authored_by`（`true`）为数值/布尔，`senpi:tools/bash/redactSecretsInOutput` 已遮蔽为 `"<redacted>"`。
  - 全部 188 条按 URL（`://`）与常见密钥形态（`Bearer `、`sk-`、`ghp_`、`gho_`、`github_pat_`、`eyJ`、`PRIVATE KEY`）扫描均无明文外泄；含 `<redacted>` 占位符的已配置键为 `senpi:tools/bash/redactSecretsInOutput` 及 `omo.opencode:agents/{sisyphus,hephaestus,prometheus,oracle,atlas}/prompt_append`。
- `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>` 扫描全部 5 个跟踪文件与 2 个缓存文件均返回 `no leaks found`。
- 未验证项：`cache/settings.html` 未在浏览器做目视抽检；未人工逐行通读 3.1 MB 快照与 2.2 MB HTML 全文。
