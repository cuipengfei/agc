# OMP 配置键全量清单、指纹与凭据遮蔽边界

> Sources: 本会话 dump-settings 取证（`@oh-my-pi/pi-coding-agent` v18.3.1）+ 直读 config/{all-settings,registry,settings}.ts, 2026-09-26; dump-settings 取证（v18.4.2）与 report-gaps 18.4.1→18.4.2 diff, 2026-09-28; dump-settings 取证（v18.20.3）、描述符字段直读与隔离测试, 2026-11-16; dump-settings 取证（v19.4.5 与 v19.4.8）, 2026-12-08; dump-settings 取证（v19.4.9 与 v19.4.11）, 2026-12-10; dump-settings 取证（v19.5.0）与 report-gaps 19.4.11→19.5.0 diff, 2026-12-11; dump-settings 取证（v19.5.1）与 TUI 可见性核查, 2026-12-12; dump-settings 取证（v19.6.0）与 report-gaps 19.5.1→19.6.0 diff, 2026-12-13
> Raw: [配置键全量清单与凭据遮蔽边界取证](../../raw/omp-config/2026-09-26-config-key-census-18-3-1.md); [2026-09-28-omp-18-4-2-settings-forensics](../../raw/omp-config/2026-09-28-omp-18-4-2-settings-forensics.md); [OMP 18.20.3 配置键清单、指纹与遮蔽边界取证](../../raw/omp-config/2026-11-16-omp-18-20-3-config-census.md); [OMP v19.4.8 配置增量与新增键消费方源码核查摘录](../../raw/omp-config/2026-12-08-omp-19-4-8-config-delta-and-consumers.md); [OMP 19.4.9→19.4.11 配置增量、本机应用与基线丢失](../../raw/omp-config/2026-12-10-omp-19-4-9-to-19-4-11-config-delta-and-local-apply.md); [OMP 19.4.11→19.5.0 配置增量与消费方源码核查摘录](../../raw/omp-config/2026-12-11-omp-19-5-0-config-delta-and-source-audit.md); [OMP 19.5.1 配置增量、TUI 可见性与 Mnemopi 阈值核查摘录](../../raw/omp-config/2026-12-12-omp-19-5-1-config-delta-and-tui-editability.md); [OMP 19.6.0 配置增量、/precise 门控与 Shake 配对折叠源码取证](../../raw/omp-config/2026-12-13-omp-19-6-0-config-precise-and-shake-audit.md)
> Updated: 2026-12-13

## 这篇讲什么

OMP 配置面的三个结构事实：全量键有多少、多少键在源码里没有说明文字、凭据遮蔽的边界在哪。配合 [OMP 配置语义手册](config-semantics.md)看——那篇讲手挑键各自做什么，这篇讲清单本身的形状与安全边界。

## 键总量与文档覆盖

18.20.3 的 `orderedSettings()` 枚举 625 个键、60 个分组，其中 `isCredential` 键 8 个。

18.3.1 的 512 键中，128 个键的 `ui.label` 与 `ui.description` 同时为空，只缺其一的为 0 个。这 128 个键没有源自带的说明文字，只能读消费代码推断行为；其余 384 个键的 label/description 可直接取用。

**版本记录**：18.3.1 为 512 键；18.4.2 为 515 键（`effectiveDefault` 418、`customized` 97，键集合 diff 为新增 0、删除 0、指纹变化 0）；18.16.0 为 582 键；19.4.5 为 688 键（`effectiveDefault` 564、`customized` 124、`credentials` 9）；19.4.8 为 690 键（`effectiveDefault` 566、`customized` 124、`credentials` 9）；19.4.9 为 692 键；19.4.11 为 696 键（`onDefault` 569、`customized` 127、`credentials` 9）。19.5.0 为 697 键（`onDefault` 569、`customized` 128、`credentials` 9）。19.5.1 为 698 键（`onDefault` 569、`customized` 129、`credentials` 9、`configOnly` 210）。19.6.0 为 698 键（`onDefault` 570、`customized` 128、`credentials` 9、`configOnly` 210）。

19.4.8 → 19.4.11 的新增键共 13 个：19.4.9 的 `relocateForeignReasoning`、`task.agentMcp`、`task.pendingJobs`；19.4.10–19.4.11 的 `browser.relayBrowser`、`compaction.idleMethodOrder`、`compaction.spotlightTargetTokens`、`composer.predictionTimeoutMs`、`dev.perfSampling`、`display.stepSummaries`、`enabledExtensions`、`hindsight.conversationTags`、`task.agentCacheRetentionOverrides`、`task.maxIdleAgents`。其中 `compaction.idleMethodOrder` 与 `compaction.spotlightTargetTokens` 未出现在两版发布说明中，只能从快照 diff 与源码发现；移除的 7 个键为 `encourageEdits` 与 6 个后台执行键。

19.4.11 → 19.5.0 新增 2 个键（`providers.anthropic.dumpRefusals`、`providers.webSearchProviderChoice`），移除 1 个（`relocateForeignReasoning`），3 个键的描述符或默认值变化（`compaction.idleEnabled`、`edit.mode`、`providers.anthropic.cacheKeepalive`）。详见 [OMP 19.4.11 → 19.5.0 配置增量](release-config-changes-19-5-0.md)。

19.5.0 → 19.5.1 新增 1 个键（`mnemopi.denseMinCosine`），移除 0 项，2 个键的指纹变化（`browser.enabled`、`providers.maxInFlightRequests`）。详见 [OMP 19.5.1 配置增量、TUI 可见性与 Mnemopi 向量阈值](release-config-changes-19-5-1.md)。

19.5.1 → 19.6.0 新增 2 个键（`display.usage.enabled`、`display.usage.items`），移除 2 个键（`display.showTokenUsage`、`display.showTurnTime`，旧值自动迁移），3 个键的指纹变化（`defaultThinkingLevel`、`extensionHandlers.modeControl`、`task.maxEffort`）。详见 [OMP 19.5.1 → 19.6.0 配置增量](release-config-changes-19-6-0.md)。

与 18.3.1 的「128 个键无 ui 文字」不同，19.5.1 的 `configOnly` 210 项按 `getAllSettingDefs` 的入表规则统计：172 项完全没有 `ui`，38 项有 `ui` 但仍因 `number` 无 `options`、`array` 无 `editor: "json"` 与 `options` 被隐藏。两套计数的判据不同，不能互换引用。

18.20.3 同机两次快照：第一次（页面读回）`unset` 171、`default-explicit` 343、`customized` 111；其后一次导出 `onDefault` 513、`customized` 112。`onDefault` 是「未设置」与「显式默认」两类的合计。引用具体计数时需要注明快照时间。

## 凭据遮蔽边界

`isCredential` 只标记了 8 个键：`auth.broker.token`、`mnemopi.embeddingApiKey`、`mnemopi.llmApiKey`、`hindsight.apiToken`、`dev.autoqaPush.token`、`searxng.token`、`searxng.basicPassword`、`images.urls.credentials`。

`isCredential` 之外还有携带敏感信息的键：`auth.broker.url`（string 型，远程 broker 地址）与 `modelRoles`（record 型）都未被标记。本机验证遮蔽规则挡下了 `dev.autoqaPush.endpoint`、`share.serverUrl`、`images.urls.credentials` 的生效值；默认值里的公网 URL 是源码常量，保留。

可复用结论：把配置值写进任何产物前，要按值形态处理遮蔽。18.20.3 的实现规则：

- `isCredential` 为真的键：`null` 与空字符串保留，其余值整体替换为 `<redacted>`；
- 已配置的值递归遍历字符串叶子，非本机 `http(s)` URL 与已知密钥前缀形态替换为 `<redacted>`，其余结构保留；
- 已知前缀包括 `sk-`、`ghp_`、`gho_`、`github_pat_`、`xox[baprs]-`、`AKIA` 加 16 位大写字母数字、`hf_`，长度门槛 20 个字符；
- 普通长标识符保留，测试用 40 位十六进制验证；
- `localhost`、`127.0.0.1`、`0.0.0.0`、`[::1]` 的 URL 与源码常量中的公网默认地址保留。

## 枚举与判定 API

- `orderedSettings()`（`config/all-settings.ts`）取全部描述符。
- `Settings.loadReadOnly({ agentDir, cwd })`（`config/settings.ts`）只读加载本机配置取生效值；不解析环境变量覆盖，取到的是配置文件的值，不是运行时最终值。
- `settingValuesEqual(a, b)`（`config/registry.ts`）判定生效值是否等于默认值。
- `getAllSettingDefs(entries)`（`config/settings-defs.ts`）返回真正进入 TUI `/settings` 的键；omp-configs 快照据此导出逐键 `tuiEditable` 与 `counts.configOnly`。不在 TUI 的键仍可经 `cfg://<key>/save` 写入并持久化到 `config.yml`。

## 指纹缓存法与盲区

给每个键的说明文字做缓存时，键的指纹对描述符字段做 SHA-256 并取前 16 位十六进制，覆盖 `id`、`type`、`default`、`enumValues`、`credential`、`ui{tab,group,label,description}`、`pathScoped`、`items`、`normalize`、`validate`。

隔离测试的断言：只改 `validate` 函数源码时，该键指纹变化；无 `validate` 的键指纹保持不变。

盲区：活在消费代码里的行为变化不进描述符，指纹看不到。有旧快照可比对时以指纹为准（精确检出新增、删除、指纹变化）；给出旧快照且版本变化时，解释目录中仍保留的键进入 `needsReviewOnVersionBump`。未给旧快照时 `versionComparison` 为 `unknown`，`needsReviewOnVersionBump` 为空，需要先取得版本证据再判断升级。

## report-gaps 的基线与版本结论

| 输入 | 行为 |
|---|---|
| `--old` 指向不存在的文件 | 抛出错误并以非零状态退出 |
| 未给 `--old`，无解释目录 | `baselineKind=none`，`versionComparison=unknown`，`versionBumped=false` |
| 给了 `--old`，版本相同 | `versionComparison=unchanged` |
| 给了 `--old`，版本不同 | `versionComparison=upgraded`；解释目录中仍存在的键进入 `needsReviewOnVersionBump` |

快照基线本身可能失效：`cache/` 被 gitignore，`settings.json` 被同目录另一进程先覆写后，再把它拷成 `settings-prev.json` 会得到两份同版快照，此时 `report-gaps` 报 `added 0`、`removed 0`、`fingerprintChanged 0`，属同版自比，不是版本对比。备份与采集应在同一条命令内完成版本校验，不要在前置检查失败后继续执行覆盖式 cp。

## See Also

- [OMP 配置语义手册](config-semantics.md) — 手挑 33 项设置各自的触发条件与行为影响
- [OMP 19.4.8 配置项增量、本机变动与 19.4.9 预告](release-config-changes-19-4-8.md) — `19.4.5` 至 `19.4.8` 新增键与本机变动
- [OMP 19.4.9–19.4.11 配置增量、本机应用与基线教训](release-config-changes-19-4-9-to-19-4-11.md) — 19.4.9 至 19.4.11 的新增与移除键、本机应用与基线丢失
- [19.5.1 配置增量、TUI 可见性与 Mnemopi 向量阈值](release-config-changes-19-5-1.md) — 新增键、指纹变化、`tuiEditable` 与 `denseMinCosine`
- [OMP 19.5.1 → 19.6.0 配置增量](release-config-changes-19-6-0.md) — Usage Lines 替换迁移、`persistent` 推理档位与 `/precise` 门控键变更
- [OMP Managed Skills 生命周期](managed-skills.md) — `skills.*` 系列键相关的写入/删除路径
