# Wiki Log

## [2026-12-16] ingest | 全局 CLAUDE.md 英文工程术语规则与 WATCHDOG.md 按 OMP 19.7.0 重构
- Disposition: Update
- Raw: raw/harness-engineering/2026-12-16-claude-md-terms-and-watchdog-omp-19-7-rewrite.md
- Updated: wiki/harness-engineering/agent-expression-coherence-and-claude-md-rules.md; wiki/harness-engineering/watchdog-review-design.md

## [2026-12-15] ingest | Gemini Web2API 本地 IP Slot 限流与 RPH 80 依据
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-15-gemini-web2api-rph-local-slot-429.md
- Updated: wiki/ai-coding-agents/gemini-web-pool-quota-measurement.md; wiki/omp-config/advisor-web-fallback-chain.md
- 要点：gemini-web-local 的 429 来自本机 gemini-web2api-go 直连 IP slot 限流（默认 per_ip_rph=80），不是 Google 网页额度；2026-12-15 实测 rph=80/80（hydrogen 52 + neon 28 = 80），同期 Google 用量页 26%；80/h 取自单 IP 突发 80-180 次触发 /sorry 的实测下沿，平缓 10 次/分钟 800 次跨 110 分钟未拦；requests 表将本地 429 记为 status=502

## [2026-12-15] ingest | OMP advisor fallback 链解析与 web 角色 effort 层级坑
- Disposition: Update
- Raw: raw/omp-config/2026-12-15-advisor-fallback-chain-gemini-hydrogen.md
- Updated: wiki/omp-config/retry-budget-and-fallback-chain-semantics.md
- 要点：本机 advisor 链由 [copilot-api/gpt-6.1-terra] 改为 [gemini-web-local/gemini-4-hydrogen, aistudio-local/gemini-4-hydrogen, copilot-api/gpt-6.1-terra]，经 cfg://retry/fallbackChains/save 写入，由 ./pull.sh 同步并提交 05f5c553f5；modelRoles.advisor 仍为 sensenova/glm-5.3:low，web、judge、tiny 三条链未变；未触发真实回退，热更新与 aistudio-local 验证状态未核对

## [2026-12-15] ingest | OMP cfg:// 写入保存实测与 stt.enabled 停用边界
- Disposition: Update
- Raw: raw/omp-config/2026-12-15-cfg-save-runtime-and-stt-disable.md
- Updated: wiki/omp-config/cfg-url-resolution.md; wiki/omp/native-voice-and-windows-comparison.md
- 要点：核实 cfg-protocol.ts 仅对 taskDepth===0 且 settingsApproval===true 的交互会话暴露与开放写入，/save 写盘 ~/.omp/agent/config.yml 并通过 host.applied 热更新；三次实测 cfg://<key>/save 确认写回内置默认值后 config.yml 仍显式保留键值且 source 仍为 global config；补 stt.enabled 置 false 后隐藏麦克风控件、放行空格与提示文案的源码边界

## [2026-12-01] ingest | OMP tool_call 范围防护扩展
- Disposition: Update
- Raw: raw/omp-extensibility/2026-12-01-omp-guard-async-path-resolution-drift.md
- Created: 无
- Updated: wiki/omp-extensibility/tool-call-range-guard-extension.md; wiki/software-testing/omp-extension-test-tooling-pitfalls.md; wiki/omp/agent-storage-databases.md
- 要点：安装版 19.4.0 的 resolveReadPath 返回 Promise，三处未 await；外层失败关闭产生「无法安全确认读取目标」假拦截，read 分支逐候选 catch 使拦截静默失效；兜底文案可作自身异常信号；只加载一侧 guard 使另一侧零覆盖；agent.db 三件套自 0063020 起受保护

## [2026-12-01] ingest | OMP retry 预算与 fallback 链语义
- Disposition: New; Update
- Raw: raw/omp-config/2026-12-01-omp-retry-budget-and-fallback-chain.md
- Created: wiki/omp-config/retry-budget-and-fallback-chain-semantics.md
- Updated: wiki/omp-config/advisor-web-fallback-chain.md
- 要点：maxRetries 是会话层共享计数器；耗尽条件为 counter>maxRetries、transport RetriesExhausted、连续 generic abort>2；fallback 每次失败先查链，耗尽时切换重置为 1；1+x/2x+1 不是通用上界；web/judge/advisor 各读 fallbackChains 的不同子集；本机 maxRetries 10→5，主模型无 default 链

## [2026-11-14] ingest | EGM（Elephant-Goldfish）：设计评审插件的机制与覆盖对照
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-11-14-elephant-goldfish-model.md; raw/ai-coding-agents/2026-11-14-local-skill-stack-overlap.md
- Created: wiki/ai-coding-agents/egm-design-review-plugin.md
- Updated: wiki/ai-coding-agents/skill-system-organization-axes.md
- 要点：EGM 为 Google 发布的 agent 插件，7 个 skill、五阶段评审（Zoom Out→Comprehension→Critique→Intermediate Zoom Out→Implementation Readiness）、父轮次与宿主指令文件两层隔离分开验证（#237 记录 Codex/Antigravity 的 host-instruction leak）；一份技能文本通过多宿主清单分发，omp v18.12.6 社区验证 7 技能可发现可解析、9 人格注册为原生 task agents、端到端未自动化（#186）；Scorecard 6.7（2026-11-13 快照）Code-Review/CI-Tests/Token-Permissions 等 9 项 10、Pinned-Dependencies 5（0/7 pipCommand 钉住）、Packaging -1、Branch-Protection 6、Maintained（不足 90 天）/Signed-Releases/SAST/Fuzzing/CII-Best-Practices 0；v0.1.1（2026-11-06）无签名无 provenance，#423 open、#426 merged 未发布；单维护者 n3wth 123 次贡献；AI_POLICY 人负责规则与 dogfooding 阈值。覆盖对照：设计草图（pstack architect/arena）、对抗评审（interrogate，每条发现须真实运行证明）、规格产出与评审（mattpocock grill-with-docs/to-spec/code-review）本机已有；唯一缺口是独立上下文强制评审门、五阶段设计评审协议与产物链，最小补法为 design-reviewer agent 加一条项目规则；采纳判断（推断）为不装，理由为机制无新增、差别只在强制门与协议与产物链、供应链与入口心智成本。边界：未安装未运行、未验证 omp 执行两项限制、23 份 playbook 只按文件名判断、star 曲线未核实。
## [2026-11-13] ingest | ub-mode 配套工具：安装、升级与项目运行方式
- Disposition: Update
- Raw: raw/agent-tooling/2026-11-13-ub-mode-tools-language-matrix.md; raw/agent-tooling/2026-11-13-ub-mode-tools-self-run-evidence.md; raw/agent-tooling/2026-11-13-ub-mode-metrics-before-after.md
- 要点：三个工具的语言注册按源码核对：crapper 与 mutator 认 `.js/.jsx/.mjs/.cjs` 并选 `javascript` grammar，dryer 的 `EXTENSIONS` 与 `_grammar` 两层都缺，纯 JavaScript 目录输出 `No source files to analyze.` 且退出 0；上游 PR #16 补文件发现、PR #19 补语法选择，均为 open。指标读法补三种信号的分工：CRAP 在覆盖率为 0 时退化为 `CC² + CC`，mutator 检验断言是否真能失败，dryer 只比较同语言结构；agc 三个入口由 60/53/52 降到 4/7/6 且覆盖率 100.0，6 个目标变异全部 KILLED；序列化浏览器回调的 LCOV 归属失真标为推断。作者仓库自用证据：crapper 与 mutator 的提交说明点名三个工具，dryer 未点名；三个默认分支无 CI，`.metrics/` 被忽略。

## [2026-11-11] ingest | Copilot Fusion 折扣真实入账：本机网关四分项核验
- Disposition: Update（copilot-fusion.md 主更新 + copilot-decision-routing.md 级联）
- Raw: raw/ai-coding-agents/2026-11-11-copilot-fusion-discount-live-verification.md
- Updated: Copilot Fusion：effort 档位、按计划可用性与计费；Copilot 的决策路由端点与 Auto／HydraFusion 边界
- 要点：DISCOUNT-01 网关降级链（Fusion 30% → Auto 10% → 原价）上线后，用 4143 实例 SQLite 只读核验真实扣费：938 条计费记录四分项（input/output/cache read/cache write）实际单价全部落入目录价 70%（Fusion）/90%（Auto）/100% 三档，分项之和与上游 `total_nano_aiu` 逐条一致，`long_context` 档同折；10% 与 30% 记录按时间单向演化零交错，新代码生效后 10% 记录为 0；链外 gemini-4-argon 全天原价；`/auto` 的 `discounted_costs: {"gpt-6-luna": 0.1}` 与 10% 实际入账一致，Fusion 响应无该字段、30% 证据链为官方条款加四分项 0.7 实测。方法：`/proc/<pid>/fd` 定位实例实际打开的 SQLite、只读查询、四分项 × 目录价重算对账；`tmux capture-pane -e` 对比 ANSI 转义码诊断日志颜色丢失。决策路由文章「未实发 /auto 请求」的过时证据边界一并修正。

## [2026-10-23] ingest | Kiro OMP 目录刷新与模型菜单可见性
- Disposition: New + Update
- Raw: raw/omp-tips/2026-10-23-kiro-omp-model-visibility-fix.md
- Wiki: Updated: wiki/omp-tips/kiro-omp-setup-via-ns-bridge.md; wiki/model-gateway-mismatch/kiro-auth-paths-cheatsheet.md; Updated: wiki/index.md
- 要点：Node 默认 DNS lookup 等 IPv6 约 11 秒，超出 undici 10 秒连接超时；给 Kiro management 请求使用同版 Undici IPv4 lookup dispatcher 后，目录刷新成功并含 Sonnet/Haiku。Free 下 Sonnet 原生请求返回成功，Haiku 仅目录可见；菜单后来出现但原因未捕获。新 raw 不含个人账号、具体 IP、token 或完整 transcript。

## [2026-10-23] update | Kiro 管理目录刷新与 OMP 模型可见性
- Disposition: Update
- Raw: raw/omp-tips/kiro-omp-model-visibility-fix.md
- Wiki: Updated: wiki/omp-tips/kiro-omp-setup-via-ns-bridge.md; wiki/model-gateway-mismatch/kiro-auth-paths-cheatsheet.md
- 要点：Node 默认 DNS lookup 耗时超过 undici 10 秒连接超时；Kiro management 请求使用同版 Undici IPv4 lookup 后刷新成功，目录含 8 个模型。Free 下原生 Sonnet 请求成功；Haiku 仅确认目录可见。菜单后来出现，触发原因未知。

## [2026-10-23] lint | 4 suspects found, 0 auto-fixed
- 范围：本次更新的两篇 Kiro 文章。4 个 suspect 均在关联 raw 中可查：OMP 版本号 18.12.5、2026-10-23 日期、因行内代码剥离导致的模型验证句、ksk_ Key 类型名称。Evidence errors 为 0；两项 unreferenced raw 是旧条目，未处理。

## [2026-10-22] ingest | Kiro 后端 API 接入 OMP：生态排名、设置实录与认证边界
- Disposition: New (+ Cascade Update: agent-harness/sol-pi-omp-compat.mdseealso 补钩子断层链接)
- Raw: raw/ai-coding-agents/2026-10-22-kiro-api-gateway-landscape.md; raw/omp-tips/2026-10-22-kiro-omp-setup-via-ns-bridge.md; raw/omp-discovery/2026-10-22-omp-custom-provider-kiro-mismatch.md; raw/model-gateway-mismatch/2026-10-22-kiro-auth-paths-billing-sot.md
- Wiki: Created: wiki/ai-coding-agents/kiro-backend-api-for-agents.md; wiki/omp-tips/kiro-omp-setup-via-ns-bridge.md; wiki/model-gateway-mismatch/kiro-auth-credential-paths-cheatsheet.md; Updated: wiki/agent-harness/sol-pi-omp-compat.md; Updated: wiki/index.md
- 要点：pi-provider-kiro 0.12.1 与 OMP 18.12.5 钩子断层（refreshModels vs fetchDynamicModels、$KIRO_API_KEY 不解析）PR #170 未合并，ns-omp-provider-kiro 为 OMP 原生适配首选；本机实测 kiro/minimax-m2-1 SDK+CLI 两层验证通过，目录 5 个模型中其余 4 个未逐一实测；免费账号 ksk_ Key 不可用，Billing FAQ 禁第三方 automation harness 绕 Kiro 原生接口。

## [2026-10-22] lint | 4 suspects found, 0 auto-fixed
- 范围限定本次 Kiro 三篇新文与 cascade 更新：4 个 fidelity suspect 全为已知假阳性形态（OMP 版本号 18.12.5、行内代码被剥离的整行、既有 sol-pi 文章日期 2026-09-25）；Evidence errors 与 unreferenced raw 中的 omp-signature-verification 条目为存量问题，与本次无关。

## [2026-10-18] ingest | Anatomy skill：物理装置隐喻的交互式等距出图机制与自解释成品
- Disposition: New
- Raw: raw/agent-tooling/2026-10-18-anatomy-skill-mechanics.md
- Wiki: Created: wiki/agent-tooling/anatomy-skill-mechanics.md; Updated: wiki/agent-tooling/llm-diagram-authoring-models.md（See Also 追加 Anatomy 链接）; Updated: wiki/index.md
- 要点：Anatomy 作者模型「object is the explanation」概念→物理装置一对一映射，40–150+ 零件、四档明暗、geometry audit + line check 双重门槛全归零，Standalone HTML/静态 SVG/React/gallery 四交付；制作实证 anatomy-skill-explainer.html 为 136 solids 仪器柜，六例 iframe srcdoc + 两例 Bun bundle React，主题切换重注入 srcdoc；合规要点：暗色版 HTML 由一次性构建脚本直接写入仓库路径，成品进仓库后一切改动必须走手动文件编辑，禁止重跑脚本覆盖。

## [2026-10-06] ingest | agc bank 第三次 SQLite 损坏修复与根因排除压测
- Disposition: Update（omp-mnemopi/sqlite-corruption-recovery.md）
- Raw: raw/omp-mnemopi/2026-10-06-agc-bank-third-corruption.md; raw/omp-mnemopi/2026-10-06-write-contention-repro-attempt.md
- Wiki: Updated: wiki/omp-mnemopi/sqlite-corruption-recovery.md（恢复流程九步修订：验备份干净→.recover→值级合并+时间戳裁决→FTS 重建→重启会话；新增第三次损坏实录、根因排除表、句柄陈旧陷阱警示）；Updated: wiki/index.md
- 要点：第三次损坏以干净 backup-20261005 为基底 + .recover 差集合并（新增 5485、更新 102、零冲突）恢复；同进程跨库报错（pid 1144549：mnemopi malformed→history.db IOERR，底层静默）指向 bun:sqlite 多句柄嫌疑；v1 tmpfs 24k 写 + v2 真实磁盘双句柄重压合计零损坏，多进程竞争假设排除；非复现≠无罪，根因未定论。

## [2026-10-01] ingest | managed skills createIf 门槛与 Auto-Learn 注入出处
- Disposition: Update（omp-config/managed-skills.md）
- Raw: raw/omp-config/2026-09-30-managed-skills-createif-and-autolearn-prompt.md; raw/omp-config/2026-10-01-managed-skills-createif-autolearn-date-correction.md
- Wiki: Updated: wiki/omp-config/managed-skills.md
- 备注：本条目实际操作日期为 2026-10-01，初记误标 2026-09-30；首个 raw 的 Collected 同步勘误（raw 已冻结，以更正文件并列引用）。


## [2026-09-27] ingest | tokscale 采集 omo native(senpi) 用量
- Disposition: New (+ Update: omp-sessions 文章 tokscale 段标记 Outdated)
- Raw: raw/tokscale/2026-09-27-senpi-collection-root-cause.md; raw/omp-sessions/2026-09-27-omp-title-first-now-parsed.md
- Wiki: wiki/tokscale/senpi-omo-native-collection.md; Updated: wiki/omp-sessions/jsonl-format-and-third-party-parsers.md

## [2026-09-27] ingest | omo native 合法 agent 名册与配置三层
- Disposition: New
- Raw: raw/ai-coding-agents/2026-09-27-omo-native-agent-roster.md
- Wiki: wiki/ai-coding-agents/omo-native-agent-roster.md

## [2026-09-23] ingest | OMP /model 模型浏览器：角色解析与 kind 过滤
- Disposition: New
- Raw: raw/omp-config/2026-09-23-model-browser-role-resolution.md
- Wiki: wiki/omp-config/model-browser-role-resolution.md

## [2026-08-23] ingest | OMP Mnemopi Consolidation 生命周期
- Disposition: New
- Raw: raw/omp-mnemopi/2026-08-23-omp-mnemopi-investigation.md

## [2026-08-24] ingest | OMP Prewalk：规划后切换模型
- Disposition: New
- Raw: raw/omp-prewalk/2026-08-24-omp-prewalk-mechanism-investigation.md; raw/omp-prewalk/2026-08-24-omp-prewalk-community-reception.md

## [2026-08-24] ingest | OMP TTSR 与 /omfg：流式行为护栏
- Disposition: New
- Raw: raw/omp-ttsr/2026-08-24-omp-ttsr-omfg-mechanism.md; raw/omp-ttsr/2026-08-24-omp-ttsr-live-demo.md

## [2026-08-25] ingest | update OMP TTSR 与 /omfg：流式行为护栏
- Disposition: Update
- Raw: raw/omp-ttsr/2026-08-25-ttsr-repeated-injection-session-test.md
- Updated: OMP TTSR 与 /omfg：流式行为护栏

## [2026-08-26] ingest | OMP 工作模式与 Magic Keywords
- Disposition: New
- Raw: raw/omp-modes/2026-08-26-omp-vibe-mode.md; raw/omp-modes/2026-08-26-omp-magic-keywords.md; raw/omp-modes/2026-08-26-vibe-vs-task-comparison.md; raw/omp-modes/2026-08-26-omp-modes-overview.md

## [2026-08-27] lint | 4 issues found, 0 auto-fixed

## [2026-08-26] ingest | TTSR keep vs discard
- Disposition: New
- Raw: raw/omp-ttsr/2026-08-26-keep-vs-discard-research.md
- Updated: TTSR keep vs discard

## [2026-08-27] lint | cascade update for TTSR keep vs discard
- Disposition: Update
- Updated: OMP TTSR 与 /omfg：流式行为护栏
- Reason: 收窄旧的 discard 推荐，改为按错误性质的场景判断
- Applied: 4 approved relationship fixes

## [2026-08-27] ingest | 四 AI Coding Agent 对比
- Disposition: New
- Raw: raw/ai-coding-agents/2026-08-27-4-agent-comparison.md
- Updated: 四 AI Coding Agent 对比

## [2026-08-28] ingest | Prime Agent 文档研究
- Disposition: New
- Raw: raw/prime-agent/2026-08-28-prime-agent-docs-study.md
- Updated: Prime Agent：功能与配置总览

## [2026-08-29] ingest | OMP Extension 与 TTSR 分层防护
- Disposition: New; Update
- Raw: raw/omp-ttsr/2026-08-29-omp-task-agent-extension-ttsr-guard.md
- Updated: OMP TTSR 与 /omfg：流式行为护栏

## [2026-08-29] ingest | OMP Extension 与 TTSR 通用生命周期模式
- Disposition: New; Update
- Raw: raw/omp-extensions/2026-08-29-omp-extension-lifecycle-patterns.md; raw/omp-ttsr/2026-08-29-ttsr-lifecycle-and-design-patterns.md
- Updated: OMP Extension 与 TTSR 分层防护；OMP TTSR 与 /omfg：流式行为护栏

## [2026-08-29] ingest | 模型 capability 与 gateway wire 参数不一致
- Disposition: New
- Raw: raw/model-gateway-mismatch/2026-08-29-reasoning-effort-wire-suppression.md
- Updated: 模型 capability 与 gateway wire 参数不一致

## [2026-08-30] ingest | Prime Agent 技术实质
- Disposition: New; Update
- Raw: raw/prime-agent/2026-08-30-prime-agent-technical-reality.md
- Updated: Prime Agent 技术实质; Prime Agent：功能与配置总览; 四 AI Coding Agent 对比; 模型 capability 与 gateway wire 参数不一致

## [2026-08-30] ingest | Prime Agent 社区 Reception
- Disposition: New; Update
- Raw: raw/prime-agent/2026-08-30-prime-agent-community-reception.md
- Updated: Prime Agent 社区 Reception; 四 AI Coding Agent 对比

## [2026-08-30] ingest | Harness 格式与上下文载体
- Disposition: New
- Raw: raw/stencil/2026-08-30-the-harness-problem.md; raw/stencil/2026-08-30-snapcompact.md
- Updated: Harness 格式与上下文载体

## [2026-08-30] update | OMP Prewalk（外部实验数据补充）
- Disposition: Update
- Raw: raw/stencil/2026-08-30-prewalk.md
- Updated: OMP Prewalk：规划后切换模型

## [2026-08-30] ingest | Better Harness
- Disposition: New
- Raw: raw/better-harness/2026-08-30-overview.md; raw/better-harness/2026-08-30-third-party-reception.md; raw/better-harness/2026-08-30-vs-claude-insights.md
- Updated: Better Harness

## [2026-08-30] ingest | mcp_excalidraw：给 Agent 一块活画布
- Disposition: New
- Raw: raw/agent-interaction/2026-08-30-mcp-excalidraw-official-materials.md; raw/agent-interaction/2026-08-30-mcp-excalidraw-repo-evidence.md; raw/agent-interaction/2026-08-30-excalidraw-official-mcp.md

## [2026-08-30] ingest | 视觉人机交互全景
- Disposition: New
- Raw: raw/agent-interaction/2026-08-30-visual-canvas-landscape.md; raw/agent-interaction/2026-08-30-excalidraw-official-mcp.md

## [2026-08-30] ingest | 产物可持续编辑 Genre
- Disposition: New
- Raw: raw/agent-interaction/2026-08-30-phodal-agentic-artifact.md

## [2026-08-30] ingest | Hermes vs OpenClaw 架构差异
- Disposition: New
- Raw: raw/agent-harness/2026-08-30-hermes-vs-openclaw.md

## [2026-08-30] update | mcp_excalidraw：给 Agent 一块活画布
- Disposition: Update
- Updated: mcp_excalidraw：给 Agent 一块活画布
- 新增：人机协作流程（网页无通知按钮，须切回 TUI 发消息）、读图机制为全量无增量（describe_scene / screenshot 均非 diff，query_elements 为有限替代）

## [2026-08-30] update | 视觉人机交互全景
- Disposition: Update
- Raw: raw/agent-interaction/2026-08-30-tldraw-ecosystem-deep-dive.md; raw/agent-interaction/2026-08-30-3d-spatial-tools.md; raw/agent-interaction/2026-08-30-data-viz-saas-tools.md; raw/agent-interaction/2026-08-30-figma-ecosystem.md; raw/agent-interaction/2026-08-30-sim-workflow-canvas.md
- Updated: 视觉人机交互全景
- 新增：A/B/C 三级完整分类（A 级 12 个工具跨 2D/3D/工作流/设计/数据/3D SaaS）、B 级 6 个、C 级 8 个；按场景推荐矩阵；关键风险（巴士因子、license、沙箱、成熟度）



## [2026-08-31] ingest | Headroom Extras
- Disposition: New
- Raw: raw/agent-tooling/2026-08-31-headroom-extras-survey.md
- Created: Headroom Extras

## [2026-08-31] ingest | OMP Mnemopi scoping 与模式切换
- Disposition: Update
- Raw: raw/omp-mnemopi/2026-08-31-mnemopi-scoping-history.md
- Updated: OMP Mnemopi Consolidation 生命周期
- 新增：三种 scoping 的写入/召回路由、`per-project-tagged` 的 shared-bank 前提、retain 工具无 scope 参数、模式切换不迁移，以及三个选项同时随 v15.6.0 首发的历史证据

## [2026-09-01] ingest | 文档、测验与 AI 代码库的认知债务
- Disposition: New
- Raw: raw/harness-engineering/2026-08-29-document-driven-ai-engineering.md; raw/harness-engineering/2026-08-31-codebase-cognitive-debt-quizzes.md
- Updated: 文档、测验与 AI 代码库的认知债务; Harness 格式与上下文载体

## [2026-09-01] ingest | 开源 Harness 与托管推理不是一回事
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-09-01-freebuff-repository-study.md; raw/ai-coding-agents/2026-09-01-opencode-provider-evidence.md; raw/ai-coding-agents/2026-09-01-omp-provider-evidence.md
- Updated: 开源 Harness 与托管推理不是一回事; 四 AI Coding Agent 对比; 模型 capability 与 gateway wire 参数不一致

## [2026-09-01] ingest | 浏览历史 RAG
- Disposition: New; Update
- Raw: raw/personal-knowledge/2026-09-01-hister-repository-study.md
- Updated: 浏览历史 RAG：Hister 的能力与边界; OMP Mnemopi Consolidation 生命周期

## [2026-09-01] ingest | Agent 操作结构化产物
- Disposition: New; Update
- Raw: raw/agent-interaction/2026-09-01-openmaic-repository-study.md; raw/agent-tooling/2026-09-01-garden-skills-repository-study.md
- Updated: Agent 操作结构化产物; 产物可持续编辑 Genre

## [2026-09-01] lint | 8 issues found, 8 auto-fixed
- 修复：重建损坏的全局索引表；规范 3 个 TTSR 关系区；补充 4 组高价值跨主题关系

## [2026-09-01] ingest | JustWoker `/v1/messages` 实测行为
- Disposition: New; Update
- Raw: raw/model-gateway-mismatch/2026-09-01-justwoker-v1-messages-observations.md
- Updated: JustWoker `/v1/messages` 实测行为; 开源 Harness 与托管推理不是一回事

## [2026-09-01] lint | 19 issues found, 0 auto-fixed

## [2026-09-01] ingest | 六 AI Coding Agent 对比：真正独特优势
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-09-01-jcode-openclaude-research.md
- Updated: 六 AI Coding Agent 对比（原四 Agent 对比）
## [2026-09-01] ingest | OMP 记忆后端对比：Mnemopi vs Hindsight vs Sharpshooter
- Disposition: New
- Raw: raw/omp-mnemopi/2026-09-01-hindsight-official-installation.md; raw/omp-mnemopi/2026-09-01-hindsight-official-configuration.md; raw/omp-mnemopi/2026-09-01-omp-hindsight-sharpshooter-source.md
- Updated: OMP Mnemopi Consolidation 生命周期

## [2026-09-02] ingest | 免费强模型 API 候选与尝试排序
- Disposition: New
- Raw: raw/model-gateway-mismatch/2026-09-02-free-strong-model-api-candidates.md
- Updated: 免费强模型 API 候选与尝试排序

## [2026-09-02] review | OMP 记忆后端对比语义复核
- Disposition: Update
- Raw: raw/omp-mnemopi/2026-09-02-omp-hindsight-source-recheck.md（本次新增）; raw/omp-mnemopi/2026-09-01-hindsight-official-installation.md; raw/omp-mnemopi/2026-09-01-hindsight-official-configuration.md; raw/omp-mnemopi/2026-09-01-omp-hindsight-sharpshooter-source.md
- 删除「TEMPR 四路召回」：该词在 OMP `src/hindsight/` 全部源码中不存在，且 `recallTypes` 默认只有 `world` + `experience` 两类（`settings-schema.ts:406`）
- reranker 召回增益改标未验证：官方无对比基准，本仓库未实测，通用 IR 推断不作为 Hindsight 结论
- 迁移写入接口标注 endpoint 与 payload schema 未验证，不再当作既定 API 事实
- 迁移证据描述改为可复核的实际检查：遍历 `src/hindsight/` 与 `src/mnemopi/` 全部 `.ts` 无 `migrat`/`fromMnemopi`（原文写「全文搜 migrate|import」会匹配所有 import 语句，不构成证据）
- 版本锚点 v18.0.11 → v18.1.3；`settings-schema.ts:2950` → `2949-2951`
- Sharpshooter 提取模型改为「selector 优先、`extract.ts:166` 是 fallback 分支」

## [2026-09-03] ingest | skills CLI 性能模型：目录发现比安装数量更关键
- Disposition: New
- Raw: raw/agent-tooling/2026-09-03-skills-cli-performance-model.md
- Created: skills CLI 性能模型：目录发现比安装数量更关键

## [2026-09-03] ingest | OMP 能力 provider 隔离边界
- Disposition: New
- Raw: raw/omp-discovery/2026-09-03-omp-provider-isolation-boundaries.md
- Created: OMP 能力 provider 隔离边界
- 核心发现：`disabledProviders` 挡住 capability-provider 注册的 resources（skills、commands、agents、MCP、hooks、tools、extensions 等），LSP 配置完全不走这层；`main.ts:763` 无条件预加载 + `lsp/config.ts:444` 直接消费
- marketplace 安装掉在 `omp-extension-roots.ts:379` 过滤与 `claude-plugins.ts:290-295` 只扫 `commands/` 之间的缝隙
- `readMarketplaceLspConfig` 查找路径与真实位置不一致：`cache/<marketplace>/marketplace.json` 不存在，真实位置在 `marketplaces/<marketplace>/.claude-plugin/marketplace.json`

## [2026-09-03] ingest | JSONL 格式与第三方 pi 解析器兼容性
- Disposition: New
- Raw: raw/omp-sessions/2026-09-03-jsonl-title-first-and-pi-parsers.md
- Created: JSONL 格式与第三方 pi 解析器兼容性
- 核心发现：OMP session JSONL 首行是 `{"type":"title"}`，BH pi parser 只看第一行找 `type:"session"` → 整文件跳过
- 剥掉首行后 `eligibleSessions` 0→5，`taskEpisodes` 0→24
- 正确做法：源只读，镜像到临时目录剥首行，绝不原地修改 session 文件
- 残留：改工具名大小写后 `withChanges` 仍为 0，第二个障碍未定位

## [2026-09-03] review | Better Harness 支持矩阵与确定性边界
- Disposition: Update
- Raw: raw/better-harness/2026-09-03-deterministic-analyzer-boundary.md
- Updated: Better Harness 支持矩阵
- Pi / OMP 行 Session Evidence 改标「需剥 title 首行」；限制段补充「无原生 adapter 的 host 需手动处理 session 格式」
- 新增「确定性分析器的产出边界」节：采集层产证据 envelope、不自动产缺陷；真正约束判断质量的是 prose（SKILL.md:71、findings-review 质量门、五维天花板）

## [2026-09-03] ingest | Keyboard-Driven Pointer Control
- Disposition: New
- Raw: raw/keyboard-input/2026-09-03-keyboard-driven-pointer-control.md
- Updated: Keyboard-Driven Pointer Control

## [2026-09-04] ingest | 免费强模型 API 候选与尝试排序
- Disposition: Update
- Raw: raw/model-gateway-mismatch/2026-09-03-baipiao-charity-votes.md; raw/model-gateway-mismatch/2026-09-03-baipiao-bbs-charity-summary.md; raw/model-gateway-mismatch/2026-09-04-lmspeed-free-api-directory.md
- Updated: 免费强模型 API 候选与尝试排序
- 新增：baipiao.org/charity 社区投票数据（7 个正分站点）; baipiao.org/bbs 论坛推荐; LMSpeed 免费 API 导航站参考
- 约束：仅收录净分 > 0 的站点，排除 TrueSOTA（净分 0）及全部负分站点

## [2026-09-03] ingest | Grok Build
- Disposition: New
- Raw: raw/ai-coding-agents/2026-09-03-grok-build-mechanisms.md; raw/ai-coding-agents/2026-09-03-loop-and-stall-detection-survey.md
- Updated: Grok Build

## [2026-09-03] ingest | Reviewer Blind Spots
- Disposition: New
- Raw: raw/harness-engineering/2026-09-03-reviewer-blind-spots.md
- Updated: Reviewer Blind Spots

## [2026-09-03] ingest | 六 AI Coding Agent 对比
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-09-03-grok-build-mechanisms.md; raw/ai-coding-agents/2026-09-03-loop-and-stall-detection-survey.md
- Updated: 六 AI Coding Agent 对比（调查方法段重写、TTSR 与 jcode Status 块、Grok Build 结论行）

## [2026-09-04] ingest | LLM 出图的两种作者模型
- Disposition: New
- Raw: raw/agent-tooling/2026-09-04-diagram-design-vs-archify.md
- Updated: LLM 出图的两种作者模型

## [2026-09-04] ingest | 六 AI Coding Agent 对比：三处已证伪断言修正
- Disposition: Update; Disputed
- Raw: raw/ai-coding-agents/2026-09-04-omp-cross-harness-and-eval-primitives.md
- Updated: 六 AI Coding Agent 对比（jcode 跨 harness 与 Prime RLM 各加 Status: Outdated；doom-loop Status 块就地更正；结论行重分类）; Grok Build（doom-loop「只检测重复」就地更正）
- 修正 1：`4-agent-comparison.md` 称 OMP 无跨 harness 导入器。本机 `omp/18.1.10` 有 `--from-claude`/`--from-codex`。jcode 该项由「真独有」降为「覆盖面更广」。
- 修正 2：同文以 OMP #9787 未合并当作 OMP 缺 RLM 的证据。`omp/18.1.10` 已有 RLM-like primitives（eval kernel 跨调用存活已实测）。仅重估成熟度差距，未主张追平。
- 修正 3：`4-agent-comparison.md` 与 `grok-build.md` 称 doom-loop「只检测重复」，与自身 raw 第 25 行的三种信号（含 `low_logprob`）矛盾。就地更正，证据等级不变。
- 失败模式：修正 3 属文章概括与自身 raw 不符，`check_evidence.py` 只查字面证据存在性，不查概括是否忠于 raw，故三次校验均放行。

## [2026-09-04] ingest | 六 AI Coding Agent 对比：DSH 两项独有复核
- Disposition: Update; Disputed
- Raw: raw/ai-coding-agents/2026-09-04-omp-session-event-log-and-extension-surface.md
- Updated: 六 AI Coding Agent 对比（DSH event sourcing 加 Status: Outdated 并降为功能等价；DSH Cordis 加 Status: Narrower than stated，独有成立但理由改写）
- 修正 4：DSH append-only event sourcing 原列「真独有」。本机 OMP session `.jsonl` 是 typed append-only 事件日志（11 种 `type`、`id`/`parentId` 父指针投射、compaction 以事件落盘不截断、零重复 id），且原文第 61 行本已承认 OpenCode v2 有 durable event sourcing。降为「功能等价」。
- 保留 5：DSH Cordis 独有仍成立——OMP 的 extension/hook 是拦截面（subscribe / replace payload / block / inject），类型声明中无替换 agent loop、session log 后端或 tool registry 的注册点。但原文「OMP 有扩展 API」低估了拦截面宽度（20 余个事件），独有的成立理由改为「核心可替换 vs 仅可拦截」。
- 方法学：四处修正中三处（1、2、4）都是「本机已装的 agent 其实有该能力」，共同根因是原对比只读了各家仓库文档，未对本机在跑的 OMP 做一次能力清点。

## [2026-09-04] ingest | 六 AI Coding Agent 对比：剩余两行复核，审计闭合
- Disposition: Update; Disputed
- Raw: raw/ai-coding-agents/2026-09-04-omp-edit-guard-and-asset-crud.md
- Updated: 六 AI Coding Agent 对比（jcode swarm 读集冲突加 Status: Reason corrected；Prime Continual Harness 加 Status: Narrower than stated；结论两行改写）
- 保留 6：jcode 服务端读集追踪 + 主动通知同侪，独有成立。但原文「OMP 是 git merge 语义」不准——OMP 是内容哈希 tag + `HashlineMismatchError`，`edit/store.d.ts` 明写 Session-scoped、One store per ToolSession，属 per-agent reactive 防护；跨 agent 协调由 `hub` 消息人工完成。
- 修正 7：Prime Continual Harness 原文「其他工具需开发」对 OMP 不成立。OMP 有 `manage_skill` 的 create/update/delete 与 `/omfg` 规则创作校验链；`dist/types` 中未发现资产 rollback。优势收窄至 rollback/版本化一维。
- 审计闭合：原 4 个「真独有」+ 2 个「成熟度更强」全部复核完毕。7 处结论中 3 处降级（jcode 跨 harness、DSH event sourcing、Prime RLM 待重估）、3 处理由改写但裁定保留（DSH Cordis、jcode swarm、Prime Continual Harness）、1 处机制描述更正（Grok doom-loop）。
- 剩余不可本机验证项：Grok 两个候选需独立复现；DSH 的 unknown 项需安装 DSH；Prime `/refine` 实际行为需安装 Prime Agent。


## [2026-09-04] ingest | OMP /tan：后台 fork 分身命令
- Disposition: New
- Raw: raw/omp-background-agents/2026-09-04-tan-command-verification.md; raw/prompt-caching/2026-09-04-openai-prompt-caching-docs.md
- Updated: 六 AI Coding Agent 对比
- 方法学：三路多源验证（GitHub 源码 + 本机安装副本 v18.1.10 + 官方文档）；证伪修正 2 处（prompt_cache_key 与 abuse detection 职责分离；key 是概率性路由提示非硬条件）

## [2026-09-04] ingest | Prompt Cache：前缀匹配与 cache key 的真实分工
- Disposition: New
- Raw: raw/prompt-caching/2026-09-04-openai-prompt-caching-docs.md; raw/prompt-caching/2026-09-04-anthropic-prompt-caching-docs.md

## [2026-09-04] ingest | Coding Agent 候选发现方法
- Disposition: New
- Raw: raw/ai-coding-agents/2026-09-04-candidate-discovery-wide-narrow-deep.md
- Updated: Coding Agent 候选发现方法
- 流程：wide（GitHub 搜索 + 厂商点名 + awesome-list + SWE-bench）→ narrow（去重/存活/相关三层门）→ deep（README 机制词扫描 8 个决赛选手）→ 用户标注裁定
- 产出：8 个值得看（pi-mono、DeepCode、claurst、DeepSeek-Reasonix、Codewhale、crush、goose、openinterpreter）+ 1 个低优先（aider）+ 16 个已移除
- 方法学：topic + star 搜索精度差，厂商点名 + awesome-list 才是有效召回；README 机制词扫描是负证据不能当排除依据；star 数会骗人（claw-code 195k 但 fork/star 比 0.55）

## [2026-09-04] ingest | 六 AI Coding Agent 对比：补齐已有八家 A 侧取证
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-09-04-existing-eight-a-side-verification.md
- Updated: 六 AI Coding Agent 对比（新候选章节 Status 由 Incomplete 改为 Single-source；Raw 元数据与证据边界行更新）
- 方式：Grok 直读 `doom_loop.rs`（服务端 SSE 信号、三种触发词语法、never-fail-stream 设计）；OpenCode/OpenClaude/OMO 走 DeepWiki 问答（event sourcing 的 SQLite+projector、订阅 OAuth+多 provider 路由、五层 hook + keyword-detector）
- 意外发现：OpenCode 的 event sourcing 含跨设备 replay API（`sessions.events({after?})`），比 DSH/OMP 的文件日志多一层，支持此前「功能等价」降级
- 失败记录：本轮曾对已创建 raw 文件做两次违规修改（先改 `[verified]`→`[single-source]`，再「恢复」），违背 raw 不可变；正确做法是 raw 保持首次写入、证据修正只在 wiki 层

## [2026-09-04] ingest | 六 AI Coding Agent 对比：标注复核第二轮
- Disposition: Update; Disputed
- Raw: raw/ai-coding-agents/2026-09-04-annotation-review-corrections.md
- Updated: 六 AI Coding Agent 对比（jcode swarm 旧节与结论行改写；claurst/Codewhale 移入低优先；Reasonix 仅剩 sessiontemp）
- 七处修正：① jcode「主动通知同侪」不独有（OMP hub、Claude Code SendMessage/Agent Teams，DeepWiki）——独有收窄为服务端读集追踪且未直读。② Prime RLM 为 Python-only kernel（DeepWiki），OMP eval py+js 语言面更宽。③ claurst /fork 常见（OpenCode、Claude Code、OMP 均有）。④ execpolicy = 权限控制的策略即代码形态，方向常见。⑤ Reasonix prefix-cache 为 README 营销措辞，移除。⑥ claurst teamcreate 为全家通用并行扇出。⑦ Codewhale hooks 生命周期事件常见（OpenCode/Claude Code/OMP 均有 17-20+ 事件面）。
- 净值：9 个新候选经两轮标注后仅剩 DeepCode（repeat_guard 软提醒 + PreCompact hook 时机）与 Reasonix sessiontemp 两项「同轴不同机制/可能独有」，全部 `[single-source]`。

## [2026-09-05] ingest | OMP enabledModels glob 陷阱：带斜杠的 model id 需要双星
- Disposition: New
- Raw: raw/omp-discovery/2026-09-05-enabledmodels-glob-slash.md
- Updated: OMP 能力 provider 隔离边界（交叉引用新增；正文未改）

## [2026-09-05] ingest | 六 AI Coding Agent 对比：四源能力调查
- Disposition: Update; Disputed
- Raw: raw/ai-coding-agents/2026-09-05-four-lane-capability-survey.md
- Updated: 六 AI Coding Agent 对比（新增「四源能力调查(2026-09-05)」节；openinterpreter 移出低优先并加 Status: Outdated）
- 要点：① DeepCode 降级——9 个模块文件头自证 borrowed from dsh（repeat_guard/pruner/structured_result/external_backend 等，grep.app 直证）。② openinterpreter 升级——`codex-rs` harness 仿真层源码直证（Harness enum + request.rs「chat-completions harness emulation」）。③ jcode 新轴 agentgrep + ONNX 嵌入记忆（DeepWiki，`[single-source]`）。④ Prime 官方博客确认 built on top of pi。⑤ OMO 主仓库已演进为 oh-my-openagent。⑥ Grok SWE-bench 70.8% @ $0.20/M（第三方口径）。

## [2026-09-05] ingest | MotoMoto relay wire contract 与 SDK 解析差异
- Disposition: New; Update
- Raw: raw/model-gateway-mismatch/2026-09-05-motomoto-endpoint-topology-and-client-tolerance.md; raw/model-gateway-mismatch/2026-09-05-responses-frame-sequence-and-sdk-parts.md; raw/model-gateway-mismatch/2026-09-05-opencode-provider-npm-spec.md
- Updated: Relay 的 chunked 流不终止：诊断与最小修复；SDK 对非标准 responses 帧的解析严格度差异；模型 capability 与 gateway wire 参数不一致
- Experiment: experiments/2026-09-05-unterminated-chunked-stream-client-behavior.md
- 要点：严格等待 stream `done` 的 Bun、Node 与 Python 客户端均因缺失 chunked 终止块等待约 60 秒；串行受控实验证明此前的 headers 延迟来自并发排队测量；本地 shim 按协议终止标记主动收尾；AI SDK 与 pi-ai 对同一非标准 responses 帧的 finish 状态不同；`gpt-5.6-sol` 的 capability 声明与本次 reasoning 输出观测分离。

## [2026-09-05] lint | 2 issues found, 2 auto-fixed
- `enabledmodels-glob-slash-pitfall.md`：元数据（Sources/Raw）位于正文末尾导致校验器判定「无 Raw 字段」并连带把 `raw/omp-discovery/2026-09-05-enabledmodels-glob-slash.md` 判为 unreferenced；已移至标题下方标准位置并补 `Updated` 字段，原文逐字保留。
- `tan-command.md`：`:9` 与 `:41` 把共享 cache key 的效果写成「直接命中/白捡全量前缀命中」，与本文引用的 OpenAI 原话及 [前缀匹配与 cache key 的真实分工](prompt-caching/cache-key-and-prefix-matching.md) `:23-29` 矛盾（官方明确 "they do not pin requests to a machine or guarantee a cache read hit"）；改为概率表述并补引该句，Updated 与 index 同步至 2026-09-05。

## [2026-09-05] ingest | 六 AI Coding Agent 对比：被质疑断言的反向核查
- Disposition: Update; Disputed
- Raw: raw/ai-coding-agents/2026-09-05-challenged-claims-verification.md
- Updated: 六 AI Coding Agent 对比（新增「被质疑断言的反向核查(2026-09-05)」节；Reasonix/jcode/OpenClaude 三处加 Status: Outdated；结论段加「本轮新降级」行）
- 四项降级：① Reasonix `sessiontemp` 的「可能独有」被多个反例推翻；但本轮反向核查报告混用了 Claude Code,而已有八家名单写的是 OpenClaude,所以不再写「8 家里 6 家」或声称完成对已有八家的封闭计数。报告实际列出 OMP、Grok、claurst、Claude Code、DSH、goose 六个等价物；OpenClaude 自身是否有同类机制未核查。② jcode `agentgrep` 降为同轴不同实现（aider repo map、goose `analyze`、OMP `read` 结构摘要+codegraph、crush `lsp_references` 达同一目标）。③ jcode ONNX 嵌入记忆降为功能等价——本机 OMP 源码直证 mnemopi 有 fastembed 本地路径。④ OpenClaude「唯一公开的原版 harness 衍生」不成立（openinterpreter `Harness::ClaudeCode` 与 claurst clean-room 重写构成反例）。
- 修正 scout 结论一处：JcodeThree 称 OMP Mnemopi「默认」本地 ONNX，本机源码只能证明本地路径存在；本机实际配置走 `embeddingApiUrl` API 嵌入，故 wiki 不写「默认」。
- 修正此前过宽表述：OpenCode 事件 replay 由「都等价」改为「部分同轴」，四家机制形态列表区分；补隐私边界（v2 默认纯本地；v1 `/share` 上传至 `opncd.ai`，默认 manual、可关）。
- 净结论：真独有 2 项（OMP TTSR、DSH Cordis）；可能独有由 2 减至 1（openinterpreter 多 harness 运行时切换）；未知 1 项（jcode swarm 服务端读集追踪）。

## [2026-09-05] ingest | AI Coding Agent 对比：Claude Code 与 Codex CLI 入列
- Disposition: Update; Disputed
- Raw: raw/ai-coding-agents/2026-09-05-claude-code-and-codex-enrollment.md; raw/ai-coding-agents/2026-09-05-hook-event-set-symmetry-correction.md
- Updated: AI Coding Agent 对比：真正独特优势（19 家）（H1 与 index 行改名，17→19 家；研究对象表加 Claude Code、Codex CLI 两行；新增「Claude Code 与 Codex CLI 入列(2026-09-05)」节；净结论由真独有 2 改为 4）
- 方法差异：两个 agent 都装在本机（Claude Code `2.1.261`、Codex CLI `0.153.4`），A 侧证据改为直读二进制字符串 + 活体执行，不再依赖 grep.app/DeepWiki 转述。三个只读 scout 共给出 19 条 `真独有`（Claude Code 11、Codex 8），主会话按本仓门槛复核后只留 3 条。
- 新增真独有 2 项：① Codex execpolicy `.rules` —— Starlark 风格 `prefix_rule` DSL，主会话用临时规则文件活体实测 `codex execpolicy check`，`git status`→allow、`git push --force`→无匹配、`rm -rf /`→forbidden；二进制内另见 `proposed_execpolicy_amendment` 与网络规则持久化，即模型可提议规则修正。收窄边界：「审批固化为规则」与 Claude `alwaysAllowRules` 同轴，独有的是策略语言 + 内联单测 + 模型提议修正。② Codex hash 化 hook trust —— 官方文档 + 二进制 `HookTrustStatus`/`SetHookTrusted`，反向核查在 Claude Code 206MB 二进制内扫 `hooktrust`/`trusthook` 命中 0。
- 新增可能独有 1 项：Claude Code `--exclude-dynamic-system-prompt-sections`，为**跨用户**前缀缓存命中做工程（Reasonix/Hermes 只做单用户 within/cross-session）。同时把同一 scout 判为真独有的 `--system-prompt-snapshot` 降为同轴不同实现（Reasonix `StaticPromptCache` 在同轴，Claude 只是更完整）。
- 双杀两条：两个 scout 在「云端任务交接」与「守护进程/后台会话」两条轴上各自宣称自家独有、理由都是「对方没有」；本机核实两边都有，双双降为同轴不同实现。残留 `codex queue` 列为可能独有 `[single-source]`。
- 弃用一个数字：scout 写的「Achieves ~82-98% cross-user cache sharing」句子本身在 raw 里（报告原文收录），但 scout 未给来源、无法回溯到任何一手材料，已在文章内以 Status 块标注为未溯源数字、不得引用；同时说明这与「raw 里没有」是两回事。
- 计数口径修正：那份四源调查 raw 是 17 个 worker 分节/运行但只覆盖 16 个不同项目（Grok Build 跑两次），第 17 个项目 DeepCode 由主会话补漏；且用 Claude Code 替掉了 OpenClaude。两套名单并起来 18 个名字，加 Codex 后 19。
- 横向发现：Codex 的 hook 引擎源码里直接叫 `ClaudeHooksEngine`（scout 经 DeepWiki 读 `codex-rs/hooks/src/lib.rs`，`[single-source]`），wire 字段与 Claude Code 完全同名（`hookEventName`/`permissionDecision`/`additionalContext`/`suppressOutput`/`stopReason`/`updatedInput`，主会话在两个二进制里分别扫到），事件名只差 snake_case 与 PascalCase；两家都用 `SKILL.md`+YAML frontmatter。即 OpenAI 实现了 Anthropic 的 hook 线格式（基于同名字段的推断，双方未公开声明兼容意图）。这是「真独有稀少」的机制性解释。
- 同日自我更正：初稿曾写「Codex 事件集比 Claude 多 `post_compact`/`subagent_start`」，该句写下时未做对应扫描，补扫后证伪——Claude Code 二进制里 `PostCompact` 命中 59、`SubagentStart` 命中 24（含 `executePostCompactHooks`、`executeSubagentStartHooks`），只是 PascalCase 命名。反方向「Codex 无 `PermissionDenied` hook」降为「已查材料中未找到」。按 `raw/` 不可变，更正未回改 enrollment 记录，另立 supplement raw；文章内加 Status 块。此更正加强而非削弱收敛结论。
- 全文补做证据分层：execpolicy 与 hook trust 两节明确区分「主会话活体实测」「scout 转述官方文档 `[single-source]`」「二进制字符串推断（未读源码）」三类；`hash 化` 定语因仅有 scout 文档来源而与 `[verified]` 的信任闸门拆分标注。
- 仍是缺口：OpenClaude 的四源调查未做；jcode swarm 服务端读集追踪未直读。

## [2026-09-05] ingest | Codex bypass 开关与 execpolicy 的关系
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-09-05-codex-bypass-switches-and-execpolicy.md
- Updated: AI Coding Agent 对比：真正独特优势（19 家）（execpolicy 节证据分层升级 + 新增「三个 bypass 开关在 CLI 层正交」段）
- 起因：用户问「`codex --yolo` 之后 execpolicy `.rules` 是不是就不起作用了」。本轮能确证的是「关规则有独立开关、没被折叠进 `--yolo`」，即 CLI 层正交；**运行时是否仍拦截未实测**，不能据此给出「一定还生效」的确定答案。
- 行为证明 `--yolo` 是别名：先用对照实验确认 clap 会拒绝未知 flag（`--definitelynotaflag` → `error: unexpected argument`），再用重复参数法——`codex --yolo --dangerously-bypass-approvals-and-sandbox` 报 `cannot be used multiple times`，说明解析成同一 argument id。
- 三个 bypass 开关独立且各有 env var：`--yolo`（审批+沙箱，`DANGEROUSLY_BYPASS_APPROVALS_AND_SANDBOX`）、`--ignore-rules`（规则加载，`IGNORE_RULES`）、`--dangerously-bypass-hook-trust`（hook 信任，`BYPASS_HOOK_TRUST`）；前两个可同时传不冲突。
- 证据升级（scout 单源 → 一手）：三档 decision `Allow`/`Prompt`/`Forbidden` 由二进制枚举串 `PrefixRuleAllowPromptForbiddenPrefixPattern` 直证；`justification` 与 `NetworkRule` 同处一串直证。仍为 `[single-source]`：优先级次序、`match`/`not_match` 内联单测、分层规则。
- 新机制（静态路径证据，非已观测运行行为）：managed requirements 存在拒绝 YOLO 的路径——二进制错误串原文「`approval_policy = "never"` cannot be used because requirements do not allow `sandbox_mode = "danger-full-access"`; Codex would fall back to read-only permissions with approvals」。本轮未实际触发观测。
- 未实测项已标注：`Forbidden`/`Prompt` 在 `AskForApproval::Never` 下的具体归约。安全测法不存在（真跑 `--yolo` 即无沙箱执行真实 turn），且 `ctx_fetch_and_index` 与直接 `read` 对 `developers.openai.com/codex/rules` 两次均超时，未取得官方文档原文。
- 净影响：弱化「有 YOLO 就等于没策略」这个最自然的反驳，在边界内支持 execpolicy 的真独有裁定（关规则至少需要单独开关，且管理侧存在拒绝路径）；运行时 enforcement 仍列为未实测。裁定数量不变（真独有 4、主要可能独有 2）。

## [2026-09-05] ingest | 四 Agent CLI 能力面对比
- Disposition: New
- Raw: raw/ai-coding-agents/2026-09-05-cli-help-recursive-survey.md
- Updated: AI Coding Agent 对比：真正独特优势（19 家）（`codex queue` 与 OpenCode `db` 两处 CLI 侧补证标注）
- 方法：codex/opencode/omo/omp 递归 `--help`，合计 179 个独立页（omo 16、opencode 59、codex 65、omp 39）。两个方法学发现：omo 的 help 正文描述词会诱导假路径（16 条猜的路径全部回落父页，须按 `Commands:` 段递归）；omp 是单层文档（62 个 action 探 `--help` 全部回落父页）。
- 结构结论：codex=可远控可上云的服务（app-server daemon、协议绑定导出、cloud 任务）；opencode=本地 HTTP 服务+可探测本地库（db、13 个 debug 子命令）；omo=OpenCode 插件管理层（非 agent）；omp=工具最多的单机（broker/gateway/ps/bench 等无对应物）。
- 边界：app-server 已证客户端只有 VS Code extension（help 原文）；Zed/Neovim/Cloud 前端为推断已剔除。OpenCode `db` 只证明 CLI 暴露 DB 查询面，SQLite/WAL 机制表述继续引用既有 raw。

## [2026-09-05] ingest | Codex 特性门系统与 Code Mode
- Disposition: New
- Raw: raw/ai-coding-agents/2026-09-05-codex-features-and-code-mode.md
- features：135 项 = 48 true + 87 false（脚本解析；早期手数 126/28/34 作废）。stage 与 effective 两列正交：stable false 有 3 项（multi_agent_v2、recommended_plugins、secret_auth_storage），removed true 有 9 项。
- removed 机制：仅记为待验证假设——`plugin_hooks = true` 在 config 但 effective=false 直接证成「removed 时 config 设置被忽略」；「统一冻结在末次默认值」未证，可能是 feature-specific。
- Code Mode：开关已 enable（另启用 multi_agent_v2、recommended_plugins、secret_auth_storage、apply_patch_preserve_line_endings、apply_patch_streaming_events，均已复跑验证），host 二进制随包装在位（66.2MB，stdio/grpc transport），但端到端未实测：launcher 只解析 codex 本体路径，host 由谁 spawn 未验证；模型 metadata 需 advertise Code Mode support，中转模型大概率没有。
- 字符串摘录入库前做过二次逐字复核：初版有一条引文（execute_handler.rs 拼接串）在二进制中 MISS，已换成精确原文。

## [2026-09-05] ingest | CLI 调查版本号更正（opencode 1.18.29）
- Disposition: Disputed
- Raw: raw/ai-coding-agents/2026-09-05-cli-survey-version-correction.md
- Updated: 四 Agent CLI 能力面对比（Sources 行版本）
- 原 raw `2026-09-05-cli-help-recursive-survey.md` 第 7 行把 opencode 版本误记为 1.2.19。证据：采集时段 17:55–19:45，而 `opencode-ai/package.json`（version 1.18.29）与二进制 mtime 均为 10:59，先于全部采集，故采集时版本即 1.18.29；原 raw 按不可变规则保持原样，更正入 supplement。同时复核 codex-cli 0.153.4、omo v4.19.4、omp 18.1.10。

## [2026-09-05] ingest | Code Mode 字符串规范化说明 + 版本更正证明强度收窄
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-09-05-code-mode-string-normalization.md; raw/ai-coding-agents/2026-09-05-version-correction-proof-strength.md
- Updated: Codex 特性门系统与 Code Mode（Raw block 加规范化说明）；四 Agent CLI 能力面对比（Raw block 加证明强度收窄）
- 规范化说明：raw2 第四节 fenced block 中含 `…` 的长串是规范化显示（二进制原文为带不可打印占位字节的 Rust 格式化串），逐字性只对说明中列出的 literal 短串成立（`codex-code-mode-protocol`、`expects raw JavaScript source text`、`Waits on a yielded`、`yield_time_ms`、`max_output_tokens` 等）。
- 证明强度收窄：版本更正的「可证」收窄为「mtime 强烈支持 + 未发现版本更换证据」。
- 同时按 advisor 收窄三处 wiki 表述：omp `gc` 改为「支持 --blobs/--archive/--wal 维护选项，执行效果未验证」；plugin_hooks 样本改为「config 值未反映到 effective，原因未确定」；codex queue 补证改为「help surface 未发现对应子命令（未发现 ≠ 能力不存在）」。
- 过程记录：correction raw 被 article A 引用后曾被直接编辑过一次，已回滚并改走本 supplement，raw 不可变规则恢复闭合。

## [2026-09-05] correction | 收窄同日两条 ingest 日志的表述
- 对「Codex 特性门系统与 Code Mode」条目：「直接证成 removed 时 config 设置被忽略」收窄为「plugin_hooks 样本显示 config 值未反映到 effective，原因未确定」；「已换成精确原文」收窄为「已换成二次复核后的字符串；含占位字节的长串为规范化显示，逐字 literal 仅限 `2026-09-05-code-mode-string-normalization.md` 列出的短串」。
- 同时修正 `codex-feature-flags.md` 的时态矛盾：135 项分布拆为 enable 前基线（stable true 39 / stable false 3 / under-dev false 52）与 enable 后复跑（stable true 42 / under-dev true 3 / under-dev false 49，脚本计数）。

## [2026-09-05] ingest | Gateway catalog 是客户端配置的权威源
- Disposition: New; Update
- Raw: raw/model-gateway-mismatch/2026-09-05-copilot-gateway-catalog-fields.md; raw/model-gateway-mismatch/2026-09-05-anthropic-relay-catalog-and-ua.md
- Updated: JustWoker `/v1/messages` 实测行为（新增目录无能力字段与 UA 门槛两节，Sources/Raw/Updated 同步）；模型 capability 声明与 gateway wire 参数不一致（See Also 交叉引用）
- 本机 Copilot 网关 `/v1/models` 的三组字段各有用途：`claude_model_id`（Claude-facing ID，12 条目中 6 条带 `[1m]`）、`billing.token_prices.default.context_max`（计费档边界，实测 272000/224000/200000/128000 四种值）、`capabilities.limits.max_context_window_tokens`（真实窗口）。按窗口 >200000 推后缀会给 6 个模型错加。
- 成本含义：`gpt-5.4` 的 `default` 档 input 250 / output 1500 / cache 25，`long_context` 档 input 500 / output 2250 / cache 50，即 input 与 cache 2 倍、output 1.5 倍。
- 范围限定：上述字段只在本机 Copilot 网关观测到；JustWoker relay 的 `data[0]` 键集合仅 `created_at`/`display_name`/`id`/`type`。UA 与重试是 2026-09-05 新证据，未改 2026-09-01 的 raw，另建当日 raw 摘录。

## [2026-09-05] ingest | Claude Code 上下文窗口与自动压缩控制
- Disposition: New
- Raw: raw/harness-engineering/2026-09-05-claude-code-context-window-docs.md; raw/harness-engineering/2026-09-05-claude-binary-compaction-probe.md
- 官方 model-config 把 `CLAUDE_CODE_MAX_CONTEXT_TOKENS` 的生效条件分成三互斥情形；中转站的 `claude-*` ID 落在情形 3，声明窗口无效且 ACW 被 cap 到内置窗口。
- 二进制证据：默认压缩触发点为窗口减 13000（`ZPe` 中 `let r=e-13000`），`PCT_OVERRIDE` 经 `Math.min(Math.floor(e*(o/100)),r)` 只能提早不能抬高；`CLAUDE_CODE_CONTEXT_LIMIT` 0 命中（同期 MAX_CONTEXT_TOKENS 9 处、PCT_OVERRIDE 6 处）。按窗口查表的 `precomputeBufferFraction` 具体数值未提取。
- `[1m]` 线路行为需两个方向的观测才成立：curl 直发带后缀 502、同 env 下 `claude -p` 正常应答。实验记录另见 experiments/2026-09-05-1m-suffix-wire-behavior.md（verdict: works，未抓包闭环）。

## [2026-09-05] ingest | OMP 内置 slash 命令全表（82 条）
- Disposition: New
- Raw: raw/omp-slash-commands/2026-09-05-registry-enumeration.md; raw/omp-slash-commands/2026-09-05-scout-modes.md; raw/omp-slash-commands/2026-09-05-scout-collaboration.md; raw/omp-slash-commands/2026-09-05-scout-session.md; raw/omp-slash-commands/2026-09-05-scout-lifecycle.md; raw/omp-slash-commands/2026-09-05-scout-marketplace-control.md; raw/omp-slash-commands/2026-09-05-scout-bundled.md; raw/omp-slash-commands/2026-09-05-external-intent.md
- Updated: wiki/omp-slash-commands/builtin-slash-commands.md（新话题 + index）
- 「内置」边界经 advisor 两次纠偏后定稿：core registry（builtin-registry.ts:38-45 六类数组 79 条）+ bundled /green /review（loader.ts:154-171）+ SDK 注入 /autoresearch（sdk.ts:2133）；slashCommandCapability 是文件型自定义命令通道，与内置命令是两层；acp-builtins.ts 只是过滤派发不是命令源。
- 运行时对账用 dist/cli.js bundle 字符串命中替代 TUI 实测（82/82）；CLI 无非交互列命令子命令。
- 版本 skew：Context7/DeepWiki 的若干 description 与本机 v18.1.10 源码不一致（/agents、/branch 等），文章以本机源码为准；24 条命令无任何外部文档。

## [2026-09-05] update | slash 命令文章：十问补遗 + 三处修正
- Disposition: Update
- Raw: raw/omp-slash-commands/2026-09-05-followup-lifecycle.md; raw/omp-slash-commands/2026-09-05-followup-modes.md; raw/omp-slash-commands/2026-09-05-followup-collab.md
- Updated: wiki/omp-slash-commands/builtin-slash-commands.md
- 新增「十问补遗」章节：/restart re-exec 机制、/compact remote 模型配置（compactionModel + remoteCompaction.model，无独立 role）、/handoff 三态产物、/context Autocompact buffer 数值门控、/fast family 与 realized 判定、/cleanse 的 LSP 边界、/security coordinator+reviewer 两层架构、/collab relay 默认 wss://my.omp.sh 可自建、/jobs 三类 job、/review reviewer 构成。
- 修正（advisor 纠偏）：/quit 标注实现细节未确认；/fresh 改为两层 provider session 状态 + Codex/GitLab Duo 常驻 WebSocket 实证；/autoresearch 注入条件 !restrictToolNames；/review 数量改为推荐上限启发式。

## [2026-09-06] ingest | GPT-5.6 Luna 真实规格 + 压缩模型解析机制
- Disposition: New; Update
- Raw: raw/copilot-gateway/2026-09-06-8787-v1-models-luna.md; raw/omp-slash-commands/2026-09-06-compaction-model-resolution.md
- Updated: wiki/omp-slash-commands/builtin-slash-commands.md
- 新文章 wiki/copilot-gateway/gpt-5.6-luna-specs.md（新话题 copilot-gateway）：8787 /v1/models 实测 luna 窗口 1,050,000（922K prompt + 128K output）、o200k_base、仅 /responses 端点、一个物理窗口两个计费档；纠正 models.yml 旧值 272000/16000。
- 十问补遗 #2 扩写：OMP 无全局压缩模型字段，resolveCompactionConfiguredTarget 只读 currentModel.compactionModel，modelOverrides 仅精确 id 匹配；#3 收紧为手动 handoff 两态、落盘需 autoTriggered+handoffSaveToDisk。

## [2026-09-06] ingest | awesome-mcp-servers 通用 MCP 筛选
- Disposition: New
- Raw: raw/awesome-mcp-servers/session-data-excerpts.md（会话结果派生摘要；原始大快照因体积未入库）
- Updated: 无级联更新

## [2026-09-06] ingest | GitHub 刷星检测工具调研
- Disposition: New
- Raw: raw/github-star-fraud-detection/heathdutton-StarScout.md
- Updated: 无级联更新

## [2026-09-06] ingest | OMP Mnemopi Auto-Recall 注入机制
- Disposition: New
- Raw: raw/omp-mnemopi/2026-09-06-mnemopi-auto-recall-injection.md; raw/omp-mnemopi/2026-09-06-mnemopi-auto-recall-corrections.md
- Updated: 无级联更新

## [2026-09-06] update | mcp_excalidraw：给 Agent 一块活画布
- Disposition: Update
- Raw: raw/agent-interaction/2026-09-06-mcp-excalidraw-local-setup.md
- Updated: mcp_excalidraw：给 Agent 一块活画布
- 新增：Bun 全局安装、OMP MCP 配置、26 工具 8 类完整分类、浏览器依赖 4 项、字体枚举与默认设置、Sync 机制、遥测代码审计、单 canvas 限制与变通

## [2026-09-08] ingest | Kimi Claw 专用网关
- Disposition: New
- Raw: raw/kimi-claw/2026-09-08-kimi-claw-gateway-probe.md
- Updated: 无级联更新

## [2026-09-09] ingest | OMP 启动提示全表
- Disposition: New
- Raw: raw/omp-tips/2026-09-09-startup-tips-source.md
- Created: OMP 启动提示全表

## [2026-09-09] ingest | OMP Compaction Model 与 Thinking Level
- Disposition: New
- Raw: raw/omp-config/2026-09-09-compaction-model-thinking-level.md
- Created: OMP Compaction Model 与 Thinking Level

## [2026-09-09] ingest | OMP Managed Skills 生命周期
- Disposition: New
- Raw: raw/omp-config/2026-09-09-managed-skills-lifecycle.md
- Created: OMP Managed Skills 生命周期

## [2026-09-09] ingest | OMP Hooks vs Extensions
- Disposition: New
- Raw: raw/omp-extensibility/2026-09-09-hooks-vs-extensions-source.md; raw/omp-extensibility/2026-09-09-extension-hook-relationship.md
- Created: OMP Hooks vs Extensions

## [2026-09-09] ingest | OMP Cleanse：动态诊断修复
- Disposition: New
- Raw: raw/omp-commands/2026-09-09-cleanse-discovery-source.md
- Created: OMP Cleanse：动态诊断修复

## [2026-09-09] ingest | OMP Auth Broker 与 Gateway
- Disposition: New
- Raw: raw/omp-auth/2026-09-09-auth-broker-gateway-source.md
- Created: OMP Auth Broker 与 Gateway

## [2026-09-09] ingest | OMP 工作模式与 Magic Keywords（workflowz 修正）
- Disposition: Update
- Raw: raw/omp-modes/2026-09-09-workflowz-dag-correction.md
- Updated: OMP 工作模式与 Magic Keywords
- 修正：workflowz 由"严格多阶段 DAG"改为"依赖节点按边等待，独立节点仍可并行"

## [2026-09-09] ingest | OMP Extension 与 TTSR 分层防护（Extension/Hook 关系修正）
- Disposition: Update
- Raw: raw/omp-extensibility/2026-09-09-extension-hook-relationship.md
- Updated: OMP Extension 与 TTSR 分层防护
- 修正："Extension 是 Hook 的严格超集"改为"Extension 覆盖 HookAPI 全部用例，但两套 API 不是完全 drop-in"

## [2026-09-09] ingest | Mutation testing、test oracle 与 invariant
- Disposition: New
- Raw: raw/software-testing/2026-09-09-thoughtworks-mutation-testing.md; raw/software-testing/2026-09-09-test-oracle-survey.md; raw/software-testing/2026-09-09-invariant-definition.md; raw/software-testing/2026-09-09-mutation-invariant-violations.md

## [2026-09-10] lint | 66 fidelity suspects 逐项核验，19 项修正，余 47 为 checker 结构性假阳性
- Disposition: Update（既有文章核验）
- 修正（真错误）：
  - visual-canvas-interaction-landscape.md：无 raw 证据的 Stars 列删除；官方 excalidraw-mcp star 数由 5,208 修正为 5207（raw: stargazers_count: 5207），Raw 补链 excalidraw-official-mcp.md
  - justwoker-v1-messages-observed-behavior.md：无 raw 证据的具体倍率数字删除
  - prewalk.md：无 raw 证据的 92%/53%/1.5x 性能数字删除
  - prime-agent-overview.md：无 raw 证据的 "v0.8.1" 删除
  - prime-agent-community-reception.md：无 raw 证据的 "1.4M" 删除
  - prime-agent-technical-reality.md：无 raw 证据的 "Critic Finds..." 标题删除
  - builtin-slash-commands.md：行号与 raw 对齐（1206-1213→1200-1400；agent.ts:104,139→102-115/:148）
  - better-harness.md：正文裸 `Raw:` 前缀改 `证据:`（被 checker 误解析为元数据）
  - 4-agent-comparison.md：Raw 补链 cli-survey-version-correction.md 与 cli-help-recursive-survey.md（正文引用 1.18.29 与 CLI 补证的证据 raw 此前未列入）
- 回滚：prime-agent 三篇曾错误添加无原文证据的 correction raw，已撤回元数据改动并删除 3 个未提交 raw
- 逐项核验的假阳性形态：千分位格式（2,362 vs raw 2362）、DATE_RE 误吃行号前缀（2240-22←2240-2256）、raw 侧数字在 fenced code block 内（60.0/2.94/1478 等）、正文概括语（"hands stay on keyboard"）、inline code 剥离残句、See Also 行、raw 原文逐字在侧（HN 引语）
- 附加修正：4-agent-comparison.md 两处未加粗 `> Status:` 改为 `> **Status:**`（checker STATUS_LINE_RE 只识别加粗形态，属文章格式缺陷非内容假阳性）；CLI 侧补证段残句经核验 raw cli-help-recursive-survey.md:1395-1409 有完整 `opencode db` help 输出，有证据，系 INLINE_CODE_RE 剥离后字面匹配失败
- Result: 66 → 47（0 evidence errors；47 项全部经逐项核验为 checker 结构性假阳性：千分位/DATE_RE 误吃行号/fenced code 内数字/inline code 剥离残句/正文概括语/See Also 行/raw 原文逐字在侧）

## [2026-09-11] ingest | Coding Agent 的短反馈闭环：逐轮 Advisor
- Disposition: New
- Raw: raw/ai-coding-agents/2026-09-10-pi-advisor.md; raw/ai-coding-agents/2026-09-10-pi-omplike-advisor.md; raw/ai-coding-agents/2026-09-10-dsh-advisor.md; raw/omp-slash-commands/2026-09-05-scout-collaboration.md; raw/ai-coding-agents/2026-09-05-cli-help-recursive-survey.md
- Created: Coding Agent 的短反馈闭环：逐轮 Advisor

## [2026-09-11] ingest | OMP 配置语义手册；OMP 实验性上下文管理与 OpenCode DCP 对比；OMP 运行时控制
- Disposition: New
- Raw: raw/omp-config/2026-09-11-config-semantics.md; raw/omp-config/2026-09-11-experimental-context-management.md; raw/omp-config/2026-09-11-runtime-controls.md; raw/omp-config/2026-09-11-opencode-dcp-config.md; raw/omp-config/2026-09-11-opencode-dcp-project.md
- Created: OMP 配置语义手册；OMP 实验性上下文管理与 OpenCode DCP 对比；OMP 运行时控制

## [2026-09-11] ingest | no material: raw/awesome-mcp-servers/compare-vs-local-stack.md
- Disposition: No material
## [2026-09-12] update | OMP 实验性上下文管理与 OpenCode DCP 对比
- Disposition: Update
- Raw: raw/omp-config/2026-09-12-experimental-context-deep-dive.md
- Updated: OMP 配置语义手册（修正 experimentalContextManagement 状态为 true，补充三重门与自动/显式路径分流）

## [2026-09-12] ingest | OMP 配置语义手册：通知、空闲回顾、停顿恢复与表情反应
- Disposition: Update
- Raw: raw/omp-config/2026-09-12-notifications-recap-stop-reactions.md
- Updated: OMP 配置语义手册（新增通知与空闲回顾、停顿恢复与表情反应两个分组，共 9 项设置）

## [2026-09-12] lint | 0 issues found, 0 auto-fixed
- 范围限定检查 `wiki/omp-config/config-semantics.md`：0 fidelity suspect, 0 evidence error, 0 unreferenced raw
- 全量检查 46 fidelity suspects 均来自其他既有文章，本次新增内容无真实 suspect

## [2026-09-14] ingest | OMP TTSR 与 /omfg：流式行为护栏
- Disposition: Update
- Raw: raw/omp-ttsr/2026-09-14-ttsr-deferred-injection-race.md
- Updated: OMP TTSR 与 /omfg（配置节当前配置快照改 once；已知问题节新增 deferred 注入竞态 #12057 与孪生问题 #10204；重复注入实验节加正常/异常对照）

## [2026-09-14] ingest | OMP 配置语义手册
- Disposition: Update
- Raw: raw/omp-config/2026-09-14-streaming-edit-abort-retry-semantics.md
- Updated: OMP 配置语义手册（Sources 版本补 v18.1.21；streamingAbort 值改 false 并新增「中断之后发生什么」运行时小节；两个 read 开关补 provider 上送边界）

## [2026-09-14] ingest | OMP 动态 Session Identity 与 Sticky Routing
- Disposition: New
- Raw: raw/omp-config/2026-09-14-omp-dynamic-session-identity-sticky-routing.md
- Updated: Prompt Cache：前缀匹配与 cache key 的真实分工（See Also 加反向链接）

## [2026-09-14] ingest | OMP Advisor 防过时三旋钮
- Disposition: New
- Raw: raw/omp-config/2026-09-14-omp-advisor-freshness-knobs.md

## [2026-09-16] ingest | 专有代理客户端迁移到标准 Clash：通用取证方法
- Disposition: New
- Raw: raw/proxy-ops/2026-09-16-proprietary-client-to-clash-subscription.md

## [2026-09-16] ingest | 代理出口 IP 指纹批量测量与形态分类
- Disposition: New
- Raw: raw/proxy-ops/2026-09-16-exit-ip-fingerprint-measurement.md

## [2026-09-17] ingest | Herdr + Plannotator 工具链调研
- Disposition: New
- Raw: raw/herdr-plannotator/2026-09-17-herdr-plannotator-investigation.md

## [2026-09-19] ingest | OMP web search 自定义 Responses API 端点接入
- Disposition: New
- Raw: raw/omp-tips/2026-09-19-codex-provider-responses-api-mechanism.md

## [2026-09-19] ingest | OMP web search provider 清单与 fallback 机制
- Disposition: New
- Raw: raw/omp-tips/2026-09-19-web-search-provider-inventory.md

## [2026-09-19] ingest | OMP judgmentProvider、TypeSafe Judgment 与 eval judge() 的行为边界
- Disposition: New
- Raw: raw/omp/2026-09-19-judgment-provider-values.md; raw/omp/2026-09-19-judgment-typesafe-history.md; raw/omp/2026-09-19-llm-judgment-callflows.md; raw/omp/2026-09-19-judge-smoke-test.md
- Created: OMP judgmentProvider、TypeSafe Judgment 与 eval judge() 的行为边界

## [2026-09-19] ingest | Jev 在 OMP、Codex、OpenCode 的现成集成盘点
- Disposition: New
- Raw: raw/ai-coding-agents/2026-09-19-jev-ready-made-integrations.md; raw/ai-coding-agents/2026-09-19-jev-three-host-sidecar-integration.md; raw/ai-coding-agents/2026-09-19-jev-official-skill-host-support.md
- Created: Jev 在 OMP、Codex、OpenCode 的现成集成盘点

## [2026-09-19] ingest | OMP Advisor Concern 投递策略
- Disposition: New
- Raw: raw/omp-config/2026-09-19-omp-advisor-concern-delivery-policy.md
- Created: OMP Advisor Concern 投递策略

## [2026-09-19] ingest | OMP Advisor 防过时三旋钮
- Disposition: Update
- Raw: raw/omp-config/2026-09-19-advisor-runtime-18-2-6.md
- Updated: OMP Advisor 防过时三旋钮

## [2026-09-19] ingest | Responses API web_search usage 计量
- Disposition: New
- Raw: raw/responses-api/2026-09-19-web-search-usage-probe.md

## [2026-09-19] ingest | LLM API SSE 流式调用：Clash Verge/mihomo + 机场链路的机制、影响与配置
- Disposition: New
- Raw: raw/llm-proxy-sse/2026-09-19-llm-api-sse-streaming-clash-mihomo-study.md; raw/llm-proxy-sse/2026-09-19-clash-verge-mihomo-local-config-forensics.md; raw/llm-proxy-sse/2026-09-19-mihomo-keep-alive-key-name-verification.md
- Created: LLM API SSE 流式调用：Clash Verge/mihomo + 机场链路的机制、影响与配置
- 要点：keep-alive-idle 调长更不安全（15 略优于 30，已纠正，raw 初稿 30 推荐作废）；「拨号时刻重选节点」一手源码、「出口 IP 漂移」推论、「NAT 空闲超时分钟级」未验证；tcp-keep-alive-*/dial-timeout 不存在为一手源码+二进制双证；WSL2+TUN Bun 证书误报标本机记录。

## [2026-09-19] ingest | Reverify：确定性验证的适用边界与 rollover 实际价值
- Disposition: New
- Raw: raw/agent-tooling/2026-09-19-reverify-project-audit.md
- Created: Reverify：确定性验证的适用边界与 rollover 实际价值
- Updated: Harness 格式与上下文载体; Mutation testing、test oracle 与 invariant（index Updated 同步 2026-09-19，正文由 cascade worker 更新）
- 要点：验证回路只接受二进制 bytes（verifier.py:1255），非 RE 核对面仅 functions_equiv 窄契约（int argv→int stdout，需可信参考实现）；rollover 的 hand-off validation 只查形状（mtime/24KB/非空/≥3 个 ##，rollover_harness.py:560-578），失败 action="allow"（:805），receipt 仅 launcher/inline/successor 三条消费路径，plain claude/codex 无人消费（CHANGELOG 实测一例 909k tokens）；issue #22 空断言 VERIFIED 公开绕过、修复 PR #21 未合入；benchmark 数字（275 样本/2,007 known-false 0 false VERIFIED）未独立复现；审计未运行 reverify。

## [2026-09-19] correction | Reverify evidence wording
- 纠正：『README claim kind 全是 binary/RE、源码差分在 claim loop 外』不准确——Verifier 由 `data: bytes` 初始化（verifier.py:190-191），但 `Verifier.SUPPORTED` 同时含二进制断言、`exebench` 与 `functions_equiv`（verifier.py:165-188），核查器 `_check_exebench`/`_check_functions_equiv`（verifier.py:643-707）；源码差分既可作为 claim 进入回路，也可走 CLI `reverify equiv` / exebench adapter，契约仍窄。
- 纠正：『默认 32 case』错误——`gen_inputs(nargs, 32)` 的 32 是 bits（32-bit 输入域）；boundary 10 组 + 固定种子伪随机 24 个 = 34 组，max_inputs=40 不截断（behavior.py:184-199；exebench.py:241,271-272）。
- 纠正：『plain claude/codex 无人消费』『gemini/opencode 可直接换会话』过度概括——未消费仅限未使用 launcher/inline/successor 的 plain session；gemini `clearContext` 只证明当前上下文重置；codex 等价 successor 未验证。
- Updated: wiki/agent-tooling/reverify.md; wiki/index.md; raw/agent-tooling/2026-09-19-reverify-project-audit.md（未 commit，就地修正）

## [2026-09-19] ingest | SoL-Pi 与 OMP 兼容性
- Disposition: New
- Raw: raw/agent-harness/2026-09-19-sol-pi-forensics.md
- Created: SoL-Pi 与 OMP 兼容性：机制核查与装得上但开不了

## [2026-09-19] ingest | OMP 扩展自动加载机制
- Disposition: New
- Raw: raw/omp-tips/2026-09-19-extension-auto-loading-canary.md
- Created: OMP 扩展自动加载机制

## [2026-09-19] ingest | Jev 渠道定价核验与 OMP systemone 兼容性实测
- Disposition: New; Update
- Raw: raw/omp/2026-09-19-typesafe-env-chain-and-zen-setup.md; raw/ai-coding-agents/2026-09-19-jev-channel-pricing-verification.md; raw/ai-coding-agents/2026-09-19-jev-omp-compatibility-probes.md
- Created: OMP TypeSafe env 变量边界、.env 加载链与 zen 免费 jev 接入; Jev 七渠道定价与 OMP systemone 兼容性判定
- Updated: OMP judgmentProvider、TypeSafe Judgment 与 eval judge() 的行为边界; Jev 在 OMP、Codex、OpenCode 的现成集成盘点
- 要点：key 四途径（env/CLI/models.yml apiKey//login）与 BASE_URL、DEFAULT_MODEL env-only 为本机 18.2.6 源码直读；zen 免费额度 UTC 午夜重置为推断（Retry-After 26654/26251 对齐）；429 只打 systemone 端点不打 models 端点为实测；匿名 200/假 key 401/真 key 429/其它免费模型 503 四组对照齐全；「OpenRouter 免费 allowance」≠「免费 jev」为当轮更正；七渠道中已实测可用仅 OpenCode Zen 一家。

## [2026-09-20] ingest | Judgment systemone protocol：活体实测证据、题型 schema 与 zen 重置推断修正
- Disposition: New; Update
- Raw: raw/omp/2026-09-20-judgment-systemone-live-evidence.md; raw/ai-coding-agents/2026-09-20-jev-question-types-schema.md
- Created: OMP judgment /v1/systemone 协议面：题型 schema、传输参数、观测点与兼容端点
- Updated: Jev 七渠道定价与 OMP systemone 兼容性判定（zen 429 节加 Status: Outdated；结论 1 撤回「等 UTC 午夜额度重置」；Raw 行追加新 raw；See Also 加协议面文章）; OMP TypeSafe env 变量边界、.env 加载链与 zen 免费 jev 接入（证据边界加 Status: Outdated 撤回 UTC 午夜重置推断；DEFAULT_MODEL 行追加 2026-09-20 已切 jev-1.13 付费通道的更新注记；Raw/Sources/Updated 同步）

## [2026-09-20] ingest | Advisor 上下文标记 + Watchdog 审查设计 + 共享错误框架
- Disposition: New; Update
- Raw: raw/omp-config/2026-09-20-advisor-context-markers.md; raw/harness-engineering/2026-09-20-watchdog-review-design.md
- Created: OMP Advisor 上下文标记；Watchdog 审查设计
- Updated: Reviewer Blind Spots（新增「共享错误框架」小节，引用 2026-09-20 新 raw；旧 raw 保持冻结）
- 要点：Advisor 会话更新嵌入 `**user**:`/`**agent**:` 角色标记、状态头、工具结果截断与 shaken 压缩边界；Watchdog 审查设计强调三桶审查框架与证据链，分离可观测数据与推断；共享错误框架将反复出现的 advisor 错误归类为可复用分类法。
- Next: 无

## [2026-09-20] ingest | Jev eval 语义回归检查
- Disposition: New; Update
- Raw: raw/omp/2026-09-20-eval-judge-jev-semantic-testing.md
- Created: Jev 语义回归检查方法
- Updated: OMP judgmentProvider、TypeSafe Judgment 与 eval judge() 的行为边界; OMP judgment /v1/systemone 协议面：题型 schema、传输参数、观测点与兼容端点
- 要点：JavaScript/Python eval 三题型实测；本组请求经服务端日志确认由 Jev 处理；相同输入重复调用分类稳定但小数轻微变化；宽松 rubric 接受自我声明并产生 0.97 假阳性；语义检查需要原子 question、可引用 criteria、同 rubric 前后比较，并保存完整 state/questions/output。

## [2026-09-21] ingest | Mnemopi 数据模型、SQLite 恢复、jevify 与 Zen typesafe 限制
- Disposition: New; Update
- Raw: raw/omp-mnemopi/2026-09-21-mnemopi-data-model.md; raw/omp-mnemopi/2026-09-21-mnemopi-sqlite-recovery.md; raw/omp-modes/2026-09-21-magic-keywords-jevify.md; raw/ai-coding-agents/2026-09-21-zen-jevify-typesafe.md
- Created: Mnemopi 数据模型与 Recall/Reflect; Mnemopi SQLite 损坏恢复
- Updated: OMP 工作模式与 Magic Keywords（加入 jevify，修正"只有三个"断言）; OMP judgmentProvider、TypeSafe Judgment 与 eval judge() 的行为边界（加入 jevify 与 judge() 路由分离）; OMP TypeSafe env 变量边界（加入 18.2.7 models.yml api: typesafe 拒绝与 c96eb8fef5 版本边界）; Jev 七渠道定价与 OMP systemone 兼容性判定（加入 Zen 模型目录实测）; OMP Mnemopi Auto-Recall 注入机制（加入 data-model-and-retrieval 链接）; OMP Mnemopi Consolidation 生命周期（加入启动期 promotion 段落）
- 要点：recall 直接读取 working_memory、episodic_memory、facts 及 fts/memory_embeddings 辅助表；reflect 复用同一 recall 路径；memoria_facts 属于事实提取和版本追踪的内部数据表；jevify 是第四个 magic keyword，追加隐藏提示引导 judge() 工作流；22 文件分类实测 judge model 为 kimi-claw/k2d8-preview；Zen 目录可见 jev-1.13-free 和 jev-1.13，jev-latest 探针返回 unavailable；18.2.7 models.yml 拒绝 api: typesafe，上游 c96eb8fef5 加入 schema；Mnemopi 恢复 54/54 缺失记录逐条点查均报 corrupt，placeholder 已全部删除，.recover 待验证。

## [2026-09-22] ingest | judge 角色链解析与 jev-latest 400 根因
- Disposition: New; Update
- Raw: raw/omp/2026-09-22-jev-latest-400-root-cause.md
- Created: OMP judge 角色链解析与 jev-latest 400 根因
- Updated: OMP judgmentProvider、TypeSafe Judgment 与 eval judge() 的行为边界（加 18.2.8 路由层一节）; OMP TypeSafe env 变量边界（18.2.8 解除 api: typesafe 版本限制）; OMP judgment /v1/systemone 协议面（eval 不留 usage 标 Status: Outdated 限 18.2.6）; OMP 配置语义手册（stopReason 归一化、abandoned tool-use、empty-stop 守卫）
- 要点：缺 retry.fallbackChains.judge 时改用 priority.json 默认链，链首内置 typesafe/jev-latest 被 TYPESAFE_BASE_URL 劫持指向 zen → 400；显式链整体替换默认链，一处修复覆盖 auto judge 与 eval judge；ChainJudge timeout/abort 直接抛、不会继续 fallback；18.2.8 eval judge() 记 usage（18.2.6 不记），unexpected-stop 两次成功 nudge 无 usage 新增原因未知；empty completion 重试有测试实证（test 213-227），不打 judge。

## [2026-09-24] ingest | agc bank 第二次 SQLite 损坏与在线修复
- Disposition: Update
- Raw: raw/omp-mnemopi/2026-09-24-agc-bank-second-corruption.md
- Updated: Mnemopi SQLite 损坏恢复
- 要点：agc-djmfd5jv3zsd 三天内第二次物理损坏（该 bank 41 MB 为最大）；后端 inert 全程在线修复未退出 OMP；顾问拦截纠正 working_memory 误判——索引同坏时 COUNT(*)=343 系虚计数，穷举点查 1..200000 实救 342 行（rowid 连续 1..342），损失为 0 或至多 1 物理不可读行；gists -1、memory_embeddings -2、graph_edges 存活数不可定（派生表）；修复后 10 bank + default 全部 integrity ok。

## [2026-09-25] ingest | SoL-Pi 与 OMP 兼容性：当前状态复查
- Disposition: Update
- Raw: raw/agent-harness/2026-09-25-sol-pi-current-state.md
- Updated: SoL-Pi 与 OMP 兼容性
- 要点：SoL-Pi 仓库 HEAD `1559b5c` 与远端一致；OMP #11991 仍 open 且未合入 v18.3.0；OMP 原生 edit/write 仍无后续命令参数；ObservationPack 与 Headroom 代理最接近，但单独 MCP 压缩不会自动移除旧工具结果；Reducer 只处理符合条件的 bash 与融合 edit/write 诊断输出；Online Context Compact 与 DCP 都以减少旧上下文为目标，但触发路径不同。旧“OMP 18.2.6 actionFusion 必崩”结论标为 Status: Outdated。

## [2026-09-25] ingest | GPT-6 Luna 与 Sol 三宿主接入记录
- Disposition: New
- Raw: raw/copilot-gateway/2026-09-25-gpt6-three-host-config.md
- Created: GPT-6 Luna 与 Sol 三宿主接入记录
- 要点：8787 与 4140 `/v1/models` 返回一致；`gpt-6-luna` 与 `gpt-6-sol` 均为 Responses-only；Codex/OpenCode/OMP 数值已写入并通过解析校验；`/v1/responses` 冒烟均 200 且返回 `OK`。

## [2026-09-26] ingest | Headroom 0.39 配置、Timeouts 与升级兼容性
- Disposition: New
- Raw: raw/agent-tooling/2026-09-26-headroom-039-config-and-compat.md
- Created: Headroom 0.39：配置行为、Timeouts 与升级兼容性
- 要点：0.38→0.39 对已装五项 extras 无破坏，CLI 参数与 Kompress env var 未改名；0.39 官方新增 langgraph/pytorch-mps/sandbox/vector 四 extras，本地代理链都不需要；Kompress execution timeout 默认 25→3000ms，用户调优值仍更高；Timeouts 共 10 项（含 4 个 anthropic pre-upstream）；记忆检索超时 HEADROOM_ANTHROPIC_PRE_UPSTREAM_MEMORY_CONTEXT_TIMEOUT_SECONDS 被 anthropic/openai/gemini 三 handler 共用，Bedrock InvokeModel 不读；HEADROOM_PROTECT_READS 只保护源码类读取，JSON/CSV/日志仍压缩；Disable CCR 的 JSON row-drop 路径不可还原；唯一建议加 HEADROOM_PROTECT_READS=1；方法论：升级后"缺失"可执行文件先 Read 再判断，本例 headroom-proxy-start 是用户手写编排脚本非包 shim。

## [2026-09-26] ingest | OMP 配置键全量清单与凭据遮蔽边界
- Disposition: New
- Raw: raw/omp-config/2026-09-26-config-key-census-18-3-1.md
- Created: OMP 配置键全量清单与凭据遮蔽边界（18.3.1）
- 要点：18.3.1 共 512 键，128 键 ui.label/ui.description 皆空（只缺其一的为 0）须读消费代码补说明；isCredential 只标记 8 键，auth.broker.url（URL）/modelRoles（record）携带敏感信息却未标记，须在 flag 之外按值形态补遮蔽（已验证挡下 dev.autoqaPush.endpoint/share.serverUrl/images.urls.credentials）；枚举 API orderedSettings + Settings.loadReadOnly + settingValuesEqual，loadReadOnly 不解析环境变量覆盖；指纹含 validate/normalize 源码但看不到消费代码行为，故只有解释索引时小版本升级须全量复查。

## [2026-09-26] update | Headroom 0.39 advisor 429 根因与修复
- Disposition: Update
- Raw: raw/agent-tooling/2026-09-26-headroom-039-config-and-compat.md
- Updated: Headroom 0.39：配置行为、Timeouts 与升级兼容性
- 要点：advisor TUI 显示 quota_exhausted 实为 Headroom 0.39 本地 token 限流；__advisor.default.jsonl:1089,1093 记录 errorStatus:429 "Token rate limited. Retry after 5.4s"；proxy-8787.log:18180-18183 status=429 未转发 4140；openai.py:5784-5791 TokenBucketRateLimiter.check_tokens 本地抛出；check_tokens 为 0.39 新引入（0.38 定义但无调用点，0.39 被 openai/anthropic/gemini 四 handler 调用），默认 TPM 100000；修复 headroom-proxy-start 两处加 --no-rate-limit，/health 验证 rate_limiter.enabled:false；HEADROOM_NO_RATE_LIMIT 环境变量不存在。

## [2026-09-26] ingest | advisor evictStaleResults + 工具结果渲染预算
- Disposition: Update; Disputed
- Raw: raw/omp-config/2026-09-26-advisor-evict-stale-results.md
- Updated: OMP Advisor 上下文标记
- 要点：18.3.2 新增 advisor.evictStaleResults（boolean, default true），每次评审前清理 advisor 自己早轮 read/grep/glob 结果（>=50 token, 最近一轮豁免, margin 切割点计算）；工具结果渲染预算修正：成功/失败均带有界正文（8 KiB/80 行, diff 300 行, 参数摘要 120 字符），旧断言「截断至 ≤120 字符」标 Outdated；advisor 第一手确认成功/失败都带正文；与主会话 shake 区别（定时 vs 压力, 重跑 vs artifact, 无回收地址）。

## [2026-09-26] ingest | judgeBatch await 用法与常见误诊
- Disposition: Update
- Raw: raw/omp-mnemopi/2026-09-26-judgebatch-await-usage.md
- Updated: OMP judgmentProvider、TypeSafe Judgment 与 eval judge() 的行为边界; Mnemopi 数据模型与 Recall/Reflect
- 要点：judgeBatch 返回 thenable, await 后拿 JudgmentBatch（drain/drainIter/results/failed/status）; attach(id) 同理需 await; 未 await 的 Promise 上探方法只见 then/catch/finally, 据此断言「接口缺失」是误诊; 文档写 judge_batch 但内核只暴露 judgeBatch（命名差异, 行为一致）; memory_edit 对 facts 只读（update/forget/invalidate 全拒, 返回 not_editable）; 54 块双通道验证 dest 53/54 一致。

## [2026-09-26] ingest | WATCHDOG.md 重构与 jevify 盘点
- Disposition: Update
- Raw: raw/harness-engineering/2026-09-26-watchdog-md-restructure.md
- Updated: watchdog-review-design; Jev 语义回归检查方法
- 要点：五处改动（证据节重写/高危唯一化/发送条件九条有序列表/提醒写法拆 2+2/项目特定占位换可见说明）; jevify 54 块盘点（32 flagged, 推翻 8, 拆分 2, 逮漏网 1「用户直接呼叫」）; advisor 连抓两次「非高危 blocker 无发送路径」; 十条路径走查全过; watchdog-soft-decision-table skill 删除, 有用内容吸收进 watchdog-structured-control-flow。

## [2026-09-26] ingest | graphifyy 工作机制
- Disposition: New
- Raw: raw/agent-tooling/2026-09-26-graphify-mechanics.md
- 要点：graphifyy 0.9.x 三种调用（CLI/Skill/MCP）；语料类型（code/doc/paper/image/video，video/audio 先转录）；Part A AST（免费）与 Part B Semantic（LLM）提取分支；code-only corpus 定义（只含 code 文件跳过 Part B）；Part B 后端选择（GEMINI_API_KEY 或 subagent，只读 GEMINI/GOOGLE key 不读 ANTHROPIC/OPENAI）；update 手动触发 + `--watch` 后台监听（code 自动重建，docs 写 flag）；`/graphify add` 支持的 URL 类型；edge schema 字段（_origin/confidence/confidence_score/relation）；`graphify install --platform` 支持 claude/codex/opencode/agents/pi（不含 omp，OMP 经 .agents/skills 自动发现）；skills.sh 有条目但 `npx skills add` 因仓库结构非标准失败。本次 agc 运行实测：3,309 节点 / 3,644 边 / 289 社区 / 334 文件；EXTRACTED 3611 / INFERRED 33 / AMBIGUOUS 0。

## [2026-09-27] ingest | Headroom 0.39 配置与兼容性
- Disposition: Update
- Raw: raw/agent-tooling/2026-09-27-headroom-read-command-whitelist.md
- Updated: Headroom 0.39 配置与兼容性
- 要点：HEADROOM_PROTECT_READS 命令白名单（7 动词 + sed-n，共 8 种命令形式）、五种 harness wire shape 命令提取、11 种 wrapper 剥离、18 种 lockfile 排除、内容闸门放行类型（JSON/CSV/日志/diff/HTML/搜索）、OMP bash 守卫实测（拦 less/more，放行 cat/head/tail/nl/sed-n）、复合命令拦截、kimi-claw 不经过 8787 的路由确认、两层守卫条件交集表述。

## [2026-09-27] ingest | OMO 5.0：独立版（omo-ai）与插件版（oh-my-openagent）
- Disposition: New
- Raw: raw/oh-my-openagent-omo/2026-09-27-omo-5.0-native-vs-plugin.md; raw/oh-my-openagent-omo/2026-09-27-omo-cli-command-surface.md
- Updated: 四 Agent CLI 能力面对比（codex / opencode / omo / omp）
- 要点：5.0.0 起 omo 有两条并存产品线——OpenCode 插件版（oh-my-openagent）与自带 senpi 引擎的独立包 omo-ai，`omo` 命令归属换到 omo-ai；omo-ai 不依赖 oh-my-openagent、要求 Node>=24；同版本号出自同一 repository 字段（monorepo 为推断，未读构建配置）；插件版仍可运行但进入 degraded support、部分新功能永不进入插件版；Native 独有 Kibitzer/CodeMode/git-memory/mass-ulw/内置浏览器/共享 daemon；metis/momus 别名取消（静默生效），本机 key 在 [opencode] 块、该作用域是否适用未验证；deep-low 默认换 gpt-5.6-sol-fast；ncu 升级只升插件版不换独立版；omo CLI sentinel 证明退出码不可信须父页去重（9 张不同 help 页）；auth help 显示 pi auth 仅证明展示层非内部调用；首启迁移 migrateLegacySenpiDirs/migrateSessionsFromAgentRoot，现状 .pi 空、.omo 有内容，但 migrations-state.json 无时间戳，触发时序/因果/可逆性未验证；性能数字作者自述未实测。

## [2026-09-26] ingest | Semgrep MCP：工具清单、传输条件与实测边界
- Disposition: New
- Raw: raw/agent-tooling/2026-09-26-semgrep-mcp-inventory.md
- 要点：semgrep 1.178.0 无 extras、mcp==1.29.0 核心依赖；`semgrep mcp` 是主 CLI 子命令（旧 semgrep/mcp 仓库废弃并入）；register() 9 工具经 deregister_tools() 裁剪后本地 stdio 实见 7 个（移除 whoami 与 scan_remote）+ 2 prompt + 2 resource + /health + 8 个 TOOL_DISABLE_ENV_VARS；实测两文档未写前提——semgrep_scan_supply_chain 需常驻 semgrep daemon、semgrep_rule_schema 联网拉取 2s 超时；semgrep_findings 需 SEMGREP_APP_TOKEN 且只查平台不做新扫描；方法论：MCP 空结果需 CLI p/default 交叉验证（一次性扫描结果按 No material 不入库）。

## [2026-09-26] ingest | 三家宿主 MCP 配置、验证阶梯与凭据事故
- Disposition: New
- Raw: raw/harness-engineering/2026-09-26-mcp-setup-validation-and-credential-incident.md
- 要点：Codex config.toml [mcp_servers.semgrep]、OpenCode jsonc local 块、OMP mcp.json stdio 块三家写法；验证阶梯——tomllib/json5/json.load 静态解析、stdio JSON-RPC 探针只连目标、codex mcp list 的 enabled 只反映 config.enabled 不代表连接、opencode mcp list 真实连接但会连接全部启用 server、OMP 无头会话枚举 8 server 含 semgrep 是端到端证据；filterExa 按设计过滤无额外工具请求的 mcp.exa.ai（search-exa ○ not connected 非故障）；凭据事故——完整读取三家配置致 context7/exa/tavily key 泄入会话输出、opencode mcp list 在 advisory blocker 后仍运行两次、建议轮换未授权不动、披露时间线两次修正后如实记录。

## [2026-09-27] ingest | AI Coding Agent 对比：真正独特优势（19 家）
- Disposition: Update
- Raw: raw/oh-my-openagent-omo/2026-09-27-kibitzer-dream-mechanisms.md
- Updated: omo-native-vs-plugin.md
- 要点：omo-ai 5.0.0 安装包直读（persona 原文 + bundle schema 与路由代码切片，无运行时观测）——真独有节新增 OMO Kibitzer（常驻记忆顾问 sidecar：5 只读工具、唯一输出 nudge ≤200 字符禁祈使句、反噪音纪律、reseed 换继任者）与 OMO Dream（用量账本驱动记忆分层 + system/ 层硬预算契约、git 仓库语义、两类证据技能审计）两项 `[single-source]` 候选；模型路由——kibitzer/recall 段 category 默认 quick、reflection/dream 走 chooseMemoryLaunchRoute fork/quick 成本路由；结论与净结论计数更新。

## [2026-09-27] ingest | OMO 5.0：独立版与插件版
- Disposition: Update
- Raw: raw/oh-my-openagent-omo/2026-09-27-kibitzer-dream-mechanisms.md
- 要点：CodeMode 条目改判——与 Codex Code Mode 同轴，两边实现均未直读，机制等价性未验证，不据此判市场级独有；新增「比较范围说明」——本文独有清单是 release notes 声明的产品线比较（独立版 vs 插件版），与 4-agent-comparison.md 的 19 家市场级比较是两个范围，无口径冲突。

## [2026-09-27] ingest | OMO native 模型配置与 senpi adapter 集合
- Disposition: Update
- Raw: raw/oh-my-openagent-omo/2026-09-27-omo-native-model-config.md
- Updated: OMO 5.0：独立版与插件版; SDK 对非标准 responses 帧的解析严格度差异; GPT-6 Luna 与 Sol 三宿主接入记录
- 要点：native 从 ~/.omo/agent/models.json 读 provider（senpi dist ModelConfig.loadSync）；provider-per-API 分别配置（c8787 openai-responses 9 个 + c8787-chat openai-completions 3 个 + umans/justwoker/kimi-claw anthropic-messages），分组与模型上限经 json5+pyyaml 真解析库交叉校验与 OMP、opencode 源一致；senpi 是 Pi fork，api 取值同 pi-ai BUILTIN_API_IDS，内置 OpenAI SDK 不补 /v1 故 baseUrl 需带 /v1；opencode provider 名 4140 只是 provider 标识，baseURL 指向 localhost:8787；migrations-state.json 仅 migrateLegacySenpiDirs/migrateSessionsFromAgentRoot 两项、无 .pi 迁移无模型迁移、无时间戳；~/.omo/omo.jsonc 目标字面值含 ~ 为悬空 symlink，撤回配置耦合结论；凭据经 RAM 脚本读写不进上下文，exa/tavily key 早前明文暴露建议轮换；未验证——models.json 是否唯一生效来源（存在代码级 registerProvider）、未发真请求实测连通。

## [2026-09-27] ingest | no material: 前段 agentic-stack 站点 skim 与种子候选（研究性，摘要级，未逐项核验）
- Disposition: No material

## [2026-09-27] ingest | Plannotator OMP 插件运行机制：slash command 归属、服务链路与 node-pty 编译门
- Disposition: New + Update
- Raw: raw/herdr-plannotator/2026-09-27-plannotator-node-pty-node-gyp-upgrade-failure.md; raw/herdr-plannotator/2026-09-27-plannotator-omp-plugin-slash-command-and-serving.md
- Updated: Herdr + Plannotator 工具链全量 Reference
- 要点：node-pty@1.1.0 发布包无 linux-x64 预编译产物（四平台清单实测），经 @plannotator/webtui@0.1.0 进 pi-extension 依赖树；缺 node-gyp 时 bun install exit 127，共享 node_modules 下所有 OMP 插件升级连坐。修复 = bun add -g node-gyp（13.0.2）+ 重跑 uv-bun --up，pty.node 编译产物验证，node-gyp 决策常驻。插件 registerCommand 四命令（index.ts:663/670/770/1071，0.27.21 实测行号）；/plannotator-last 命令处理链内取会话消息→自建 node:http 服务器（serverAnnotate.ts:711/1202）供打包 HTML，批注经 HTTP POST /api/approve+/api/feedback 回传，不调用 plannotator CLI（浏览器 spawn 属网络辅助层）；~/.claude/skills 同名 skill 是另一入口（bang 命令调 ~/.local/bin/plannotator，145.3 MB，--version 实测 0.27.21；skill 家族安装者未验证）。

## [2026-09-27] ingest | OMP 预测引擎、pi-natives 架构与 Node-API
- Disposition: New
- Raw: raw/omp/2026-09-27-omp-18-3-3-predictive-text-engine.md; raw/omp/2026-09-27-omp-pi-natives-crate-inventory.md; raw/omp/2026-09-27-node-api-napi-rs-overview.md
- 要点：18.3.3 统一输入预测引擎（spelling.autocomplete 枚举 off/auto/ngram/smollm/apple，Linux auto 走 ngram），SmolLM2-135M 按需下载（145MB GGUF Q8_0、sha256、固定 revision），预测 daemon 进程模型（TUI→broker→__omp_worker_text_predict，detached:false，idle 15min 退出，从 history.db 与 Claude/Codex 历史学习）；OMP=TS(Bun) 编排 + pi_natives 原生插件（Rust，THIRD-PARTY-NOTICES cargo-about 证据）执行，12 crate、pi-builtins 103 内建、pi-natives 28 模块、index.js 20 类导出，crate 职责多为按名推断并标注；Node-API 稳定 ABI 逐字定义与边界（限 Node.js、不跨平台），Bun 属 napi-rs best-effort（continue-on-error）非 Node-API 保证，pi-natives 用 @napi-rs/cli 3.7.2、napi_register_module_v1；三份 raw 全部改为已直读页面（nodejs.org/api/n-api.html、napi.rs getting-started、napi.rs support-compatibility）的逐字摘录，删除搜索转述伪引文

## [2026-09-28] ingest | NVIDIA Build 中国短信验证故障
- Disposition: New
- Raw: raw/nvidia-build/2026-09-28-nvidia-build-china-sms-status.md; raw/nvidia-build/2026-09-28-nvidia-build-account-access-support.md
- Updated: NVIDIA Build 中国短信验证故障

## [2026-09-28] ingest | find 工具 cascade 架构
- Disposition: New; Update
- Raw: raw/omp/2026-09-28-find-tool-cascade-source-forensics.md
- 要点：OMP find=jfind 模块，编排类 Cascade（cascade.ts:108），固定四阶段（lexical 粗筛 + 文件名/草图/完整验证三波，docstring cascade.ts:1-14），非按工作类型动态；判分走注入的通用 Judge 接口（judge.judge，cascade.ts:141），题型恒 NoulQuestion，请求 body 无 wave 字段，实际后端 TypeSafe/Jev 或 LLM 回退由 resolveJudge 决定、本会话未验证；lexical 层 native grep 只扫内容计命中、fileScore 排名时加路径命中（2*inPath+log1p，lexical.ts:108）、idf clamp [0.5,6]、带 timeoutMs 且跳 skippedOversized 不保证穷尽；常量 CANDIDATES=128/FILES=20/WINDOWS=24/WINDOW_BYTES=8192/SKETCH_BYTES=384/FULL_LIMIT=40/NAME_BATCH=64/CUTOFF=0.45/THRESHOLD=0.2/PARALLEL=16（cascade.ts:27-58）；Wave1 选读=2 个 lexical 最强无条件读+按 nameScore 补满 20，Wave2 草图 score>=0.45 且最多留 40 段（cascade.ts:285），Wave3 每文件 contentScore>=0.2 上榜、行号来自 passage 自带 start/end（模型只给概率）；上一波分数只挑下一波输入不写进下一请求；协议文章消费方表补 find 为第 5 个 noul 消费方并标 TypeSafe/Jev 路由为条件；find vs grep 适用性为机制推断未做基准
- Updated: OMP judgment /v1/systemone 协议面

## [2026-09-28] ingest | OMP Mnemopi scoping 语义修正与 18.4.2 设置键取证
- Disposition: Update; Disputed
- Raw: raw/omp-mnemopi/2026-09-28-mnemopi-scoping-global-retain-test.md; raw/omp-config/2026-09-28-omp-18-4-2-settings-forensics.md
- 要点：retain/learn 自 v18.3.3 起有 scope:"global" 参数（scoping 为 global/per-project-tagged 才暴露，per-project 下隐藏）；per-project-tagged 默认写 project、可显式写共享 bank（bank 名 default）；recall 合并去重后按 recallLimit 截断；实测两条 global 写入落共享 bank 且 recall 命中回写 recall_count。18.4.2 dump 515 键（18.4.1→18.4.2 新增/删除/指纹变化均 0）；cacheWarming $0.05 地板与 0.15 idle 续用概率门槛；checkpoint.enabled 只门控 agent 工具，不影响双击 Esc 与 /tree；checkpoint 自描述 "git-based" 与 prompt 文档不符。
- Updated: OMP 配置语义手册；OMP 配置键全量清单与凭据遮蔽边界

## [2026-09-29] ingest | OMP Prewalk：xdev 挂载与 False Positive
- Disposition: Update
- Raw: raw/omp-prewalk/2026-09-29-xdev-mounting-prewalk-false-positive.md
- 要点：MCP 工具通过 `write xd://` 调用时 `toolName = "write"` 且 approval 统一 tier `write`（tool-bridge.ts:656），语义只读的工具也触发 prewalk 切换；bash 命中 allow 规则同样返回 tier `write`（bash.ts:583,585）；`tools.xdev: false` 消除 false positive，代价是 schema 进每次 API 请求，prefix cache 影响未实测；特殊设备 resolve/reject/propose/report_issue 不依赖 session.xdev
- Updated: OMP 配置语义手册

## [2026-09-29] ingest | OpenCode V2 迁移：发布、破坏变更与本机兼容性
- Disposition: New
- Raw: raw/opencode/2026-09-29-opencode-v2-migrate-v1-official.md; raw/opencode/2026-09-29-opencode-v2-local-migration-audit.md

## [2026-09-29] ingest | OMP Tavily 原生搜索凭证与 AuthStorage 入库
- Disposition: Update
- Raw: raw/omp-tips/2026-09-29-omp-web-search-tavily-source.md; raw/omp-tips/2026-09-29-tavily-auth-storage-session.md
- 要点：`web/tavily` 不读取 `search-tavily` MCP URL 的 `tavilyApiKey`，而是通过 AuthStorage 读取 provider `tavily` 或 `TAVILY_API_KEY`；`isAvailable()` 仅在 `keys.source("tavily")` 或环境变量有值时报告可用。`omp auth-broker login tavily` 将交互输入保存到本机 `~/.omp/agent/agent.db`；2026-09-29 在本机 OMP `omp/18.4.3` 验证凭据记录存在、启用，且与 MCP URL 中的 key 相同，新进程 `AuthStorage.keys.source("tavily")` 可用。未验证 Tavily 服务端是否接受该 key、当前额度及运行中会话是否自动刷新；首次 stdin 预写出现 `Login cancelled: stdin closed`，内部原因未验证。
- Updated: OMP web search: provider 清单、fallback 与凭证来源

## [2026-09-29] ingest | Herdr 0.9.2 增量：placement/popup、graphics API 删除
- Disposition: Update
- Raw: raw/herdr-plannotator/2026-09-29-herdr-0-9-2-release-notes.md; raw/herdr-plannotator/2026-09-29-herdr-placement-popup-measurement.md
- 要点：0.9.2 私有 pane graphics API 删除（#4561）；agent 自报 resume（#4687）；多 prefix 键（#4653）；`keys.clear_pane`；placement 五值（overlay/popup/split/tab/zoomed）与打开方式；popup = session 单例模态窗（无 pane ID）；CLI `--placement` 枚举缺 popup 而 socket schema 齐全；`[[keys.command]]` 三 type 含 popup。
- Updated: Herdr + Plannotator 工具链全量 Reference

## [2026-09-30] ingest | Grok 网页 Fast 工具调用边界
- Disposition: New
- Raw: raw/grok2api/2026-09-30-grok-web-fast-tool-capability-research.md; raw/grok2api/2026-09-30-grok-chat-fast-tool-loop-probe.md
- 要点：grok2api `grok-chat-fast` 设计用途为纯对话（README 模型表 Conversation/Basic）；工具调用为提示词模拟（injectToolPrompt + `<tool_calls>` XML，三入站协议共用，无原生通道；tool_choice=required 降级为提示文本）；精简上下文实测完成真实两次文件读取的完整工具循环；完整 OMP 上下文 2 次请求中 1 次超时、唯一完整响应为 jailbreak 拒绝，判 NO_GO_FOR_CURRENT_OMP，样本不足以定性机制；残值限于纯文本低危角色（commit/title/smol），不碰工具与 memory。

## [2026-09-30] ingest | Jev 在 OMP/Codex/OpenCode 的现成集成盘点
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-09-30-openai-decisions-api-announcement.md
- 要点：OpenAI 于 DevDay 2026（09-29）宣布 Decisions API（limited preview，基于 Luna，用途分类/路由/行动选择，broad release 预告 coming days）；端点与 schema 未公开（官方索引、changelog、四个官方仓库、两篇溯源第三方均确认）；GitHub 出现 OpenDecisions 自建 /v1/decisions 服务（Jev 生态，形状为该项目自定）；结论：Jev 仍是唯一有可验证公开 API 的决策模型产品。

## [2026-10-01] ingest | OMP Compaction 阈值解析机制
- Disposition: New
- Raw: raw/omp-config/2026-10-01-compaction-threshold-and-shake-mechanics.md
- Updated: OMP Compaction Model 与 Thinking Level（See Also 互链）
- 要点：auto-compact 阈值基数只有 contextWindow（固定值/百分比/reserve 三模式，默认 -1 走 reserve = max(15%, 16384)）；模型 maxTokens 不参与阈值，只做摘要自身输出预算（min(0.8×reserve, 16384)）；thresholdPercent 默认 85 的旧记录已被 -1 取代（源码树 HEAD 73a11421fe，v18.2.11-58）。

## [2026-10-01] ingest | OMP Shake 机制
- Disposition: New
- Raw: raw/omp-config/2026-10-01-compaction-threshold-and-shake-mechanics.md
- Updated: OMP 内置 slash 命令全表（/shake 行互链）
- 要点：shake 无 LLM 裁剪 tool result 与消息内 ≥400 token 围栏/XML 块，散文骨架保留；protectTokens 16000/4000/0 三档（#7776）；useless 结果豁免保护窗；toolCall 不碰；protectTokens 16000 经 git 历史核实与模型输出上限无关（引入提交 417a1a1d32 无取值理由记录）。

## [2026-10-01] ingest | GPT-6 Luna 与 Sol 三宿主接入记录
- Disposition: Update
- Raw: raw/copilot-gateway/2026-10-01-v1-models-live-limits.md
- 要点：8787 /v1/models 响应形态变为 limits 嵌套对象；gpt 系 context_window 1050000/max_output 128000；c8787 下 8 模型配置值与网关不一致；用户决策只按原占比等比提升 maxTokens（16000→62000/58000/55000/24000），contextWindow 一律不动，已落来源并 pull 入库（diff 验证 8 处 maxTokens、0 处 contextWindow）。

## [2026-10-01] ingest | Plannotator pi-extension 混版故障
- Disposition: New; Update
- Raw: raw/herdr-plannotator/2026-10-01-pi-extension-mixed-tree-incident.md; raw/herdr-plannotator/2026-10-01-release-notes-0.27.15-0.27.24.md
- Updated: Herdr + Plannotator 工具链全量 Reference（第 8 节补第二类安装故障）
- 要点：Export named resolveReviewProgress not found + ?mtime= 报错根因为混版 node_modules（npm pack 证实 0.27.22/0.27.23/0.27.24 各自自洽；resolveReviewProgress 由 0.27.23 viewed-progress 功能引入）；?mtime= tag 是加载时刻墙钟（legacy-pi-compat.ts:2099-2104）；用户 uv-bun --up 于 11:37:51 触发、11:42:13-16 0.27.24 写齐修复；混版制造者不可再证实，最可能为 11:29 被中断的裸 bun update --latest（推断）；修复 = 重装 + 重开会话；10 个 release notes 归纳五条线（review 持久化/annotate/图示/宿主兼容/性能）。

## [2026-10-01] ingest | OMP Snapcompact 机制
- Disposition: New
- Raw: raw/omp-config/2026-10-01-snapcompact-mechanics-forensics.md; raw/omp-config/2026-10-01-snapcompact-activeness-adoption.md
- Updated: OMP 内置 slash 命令全表（/compact 行互链）、OMP Compaction Model 与 Thinking Level（See Also）、OMP 配置语义手册（See Also）
- 要点：snapcompact 把被裁历史渲染成 PNG 位图帧归档（无 LLM；帧挂 preserveData.snapcompact 每轮重挂）；帧按面积计费（Gemini 每图固定 1120 token、Anthropic 28px patch、OpenAI 需 detail:"original"），同信息更少 token；帧预算表（未知 provider 兜底 5，无 env/配置键可改）；methodOrder 为有序偏好链 + 运行时兜底；包 2026-06-10 创建、26 版到 18.2.9、活跃打磨期，issue 流 7 月至 9 月连续、默认 methodOrder 第二位结构性采用；我们 methodOrder [shake, soft] 不含它，c8787 显式 compat.supportsImageDetailOriginal: false → OMP 侧即降级 auto（5 帧上限 + 可读性降质双重折扣），启用前先跟踪 #13393/#8792/#12854；本地 clone git log tail/--reverse 存在排序假象，创建时间以 --diff-filter=A 为准。

## [2026-10-01] ingest | jevgrep 取证与三篇级联更新
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-10-01-jevgrep-readme-and-architecture.md
- Updated: OMP find 工具的 cascade 架构（新增与 jevgrep 入口机制对照节）; Jev 在 OMP、Codex、OpenCode 的现成集成盘点（新增 2026-10-01 生态补充节）; Jev 七渠道定价与 OMP systemone 兼容性判定（新增 jevgrep provider 实践旁证节）
- 要点：jevgrep（dzhng/jevgrep，npm @dzhng/jevgrep，抓取时 1967★）是 agent 无关的 Jev 语义检索 CLI + skill（安装器检测 Claude Code/Codex/OpenCode）；候选产生为层级语义遍历（无 lexical 阶段、无固定 top-N、navigation byte budget、声明级解析、本地缓存），与 OMP find 的关键词 grep 粗筛入口互补盲区；provider 含 Vercel/TypeSafe/OpenRouter/Zen/自定义端点，按 provider 换传输；README 基准自报 8/10 任务、Sol 成本 28.6% 降幅（未独立复验）；全部结论为 README/架构文档层面，未本机安装运行。

## [2026-10-02] ingest | 双层循环操控模型
- Disposition: New
- Raw: raw/geekbang-agent-harness/2026-09-30-course-concepts.md
- 要点：徐昊《Agent 驾驭工程之美》课程框架入库——双层循环（外层 PDCA + 内层操控循环）、四子系统（指令/工具/环境/状态）、操控循环四步（Guides/Action/Sensors/Steer）；自我纠正机制就是 ReAct 观察到了错误，无额外机器；edge 是窗口截断边界（中间旧对话被驱逐，system prompt 固定）；Böckeler 把修正指引嵌入 sensor 输出，融合前馈内容与反馈通道；feedforward 术语起源于 I. A. Richards 1951 年 Macy 控制论会议，后传入 control theory；课程概念归于「前同事 Martin Fowler」，公开文字作者实为 Böckeler。

## [2026-10-04] ingest | 用控制论评估 Agent 系统
- Disposition: New; Update
- Raw: raw/harness-engineering/2026-10-02-bolu-ai-agent-control-system.md; raw/harness-engineering/2026-10-03-zhihu-ai-agent-harness-engineering.md; raw/harness-engineering/2026-10-03-juejin-harness-engineering-cybernetics.md; raw/harness-engineering/2026-10-03-csdn-harness-engineering-cybernetics.md; raw/harness-engineering/2026-10-03-cnblogs-harness-engineering-openai.md; raw/harness-engineering/2026-10-03-openai-harness-engineering.md; raw/harness-engineering/2026-10-03-george-zhang-harness-engineering-cybernetics.md
- Updated: 双层循环操控模型（See Also 互链）
- 要点：Harness Engineering × 控制论七来源入库——OpenAI 原文（5 个月约百万行、约 1,500 PR、3→7 人、人均 3.5 PR/天、0 行手写、约 1/10 时间）；知乎 Rocky Ding（Outcome=F(M,H,E,T)、model–harness pair、三支柱：评估闭环 42%→95% / 架构约束 52.8%→66.5% / 记忆治理 3 行≈200 行）；掘金铁锤001（组件映射、振荡/发散/滞后三稳定性问题、反馈四原则、三层控制架构）；CSDN 邬俊杰（可能性空间 M→m、自繁殖、共轭控制 L-1AL、业务相关/无关传感器）；bolu.dev（Agent=控制器+世界模型+执行器、MPC/退避视界、收敛/振荡/发散、deadband/hysteresis/anti-windup、评估轨迹非端点）；George Zhang（瓦特调速器 1780s→Kubernetes 2014→Harness 2026 三次模式、生成-验证不对称、Agents don't learn through osmosis）；博客园 warm3snow（五大实践拆解、约 100 行 AGENTS.md 目录、渐进式披露、单任务超 6 小时、等待成本高于纠错成本）。

## [2026-10-05] ingest | pstack 移植版生态全景
- Disposition: New
- Raw: raw/ai-coding-agents/2026-10-05-github-pstack-ports-search.md; raw/agent-tooling/2026-10-05-uv-tool-receipts-deepwiki.md
- 要点：pstack 原版为 Lauren Tan cursor/plugins；GitHub 检索 20+ 移植版，michael-denyer/pstack-claude 1103★ 与 backnotprop/pstack 944★ 两强断层，第三名 81★；平台热度 Codex > Claude Code > Pi/OMP，另有 ZCode/Devin 零星移植；uv 无全局工具清单，`uv tool list` 靠 `InstalledTools::tools()` 逐目录读 `uv-receipt.toml`（DeepWiki 源码索引），receipt 的 index-url 凭据被省略（仍按纵深防御配 protected+URL_CREDENTIAL 脱敏）；本机 12 个 receipt 3.2KB vs tools 目录 3.0G/94,152 文件，浅层 glob 遍历为必须。

## [2026-10-05] ingest | mattpocock/skills 与 poteto-mode 机制
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-10-05-pstack-poteto-mode-skill.md; raw/ai-coding-agents/2026-10-05-mattpocock-skills-readme.md
- Updated: pstack 移植版生态全景（新增 backnotprop 内部结构已验证小节）
- 要点：poteto-mode SKILL.md 全文入库——disable-model-invocation、23 份 playbook 路由表、24 原则五分组（Core 10/Architecture 6/Verification 5/Delegation 2/Meta 1）、Just do it 自主规则、subagent 按角色配模型、Harness 跨平台映射；GitHub API 实数 backnotprop 50 skills（24 principle + 26 功能），推翻此前会话「57」的未验证说法。mattpocock/skills（275,890★）README 全文与 ask-matt 流程图入库——27 skills（11+9+5+2）、user-invoked/model-invoked 两轴且不可平级互调、ask-matt 可选路由、主线 grill-with-docs→to-spec→to-tickets→implement→retro、三条 on-ramp、smart zone 约 150k、批评 GSD/BMAD/Spec-Kit 流程拥有型框架。新增对照文章「skill 系统的两种组织轴」。

## [2026-10-05] ingest | JustWoker `/v1/messages` 实测行为
- Disposition: New; Update
- Raw: raw/model-gateway-mismatch/2026-10-05-justwoker-empty-stream-and-breaker-shim.md; raw/model-gateway-mismatch/2026-10-05-justwoker-tools-and-system-replacement.md; raw/model-gateway-mismatch/2026-10-05-claude-quince-bedrock-codename.md; raw/model-gateway-mismatch/2026-10-05-shim-tool-emulation-implementation.md
- Updated: JustWoker `/v1/messages` 实测行为（补流式丢块、tools/system 替换、quince 代号、shim 绕行方案）
- 新建：justwoker-shim 设计（断路器状态机、SSE 合成、文本协议工具仿真、注入点选择）

## [2026-10-05] ingest | OMP nvidia 模型剪枝机制
- Disposition: New; Update
- Raw: raw/omp-config/2026-10-05-omp-nvidia-model-pruning.md; raw/nvidia-build/2026-10-05-nvidia-build-sms-resolved-and-omp-integration.md
- Updated: NVIDIA Build 中国短信验证故障（补 2026-09-29 Resolved 实证、注册与 OMP 配置完成记录）

## [2026-10-05] update | justwoker-shim 第二轮修复
- Disposition: Update
- Raw: raw/model-gateway-mismatch/2026-10-05-justwoker-shim-final-fixes.md
- Updated: justwoker-shim 设计（新增路由节：带工具无条件走 emulation；文本协议工具仿真节更新：描述不截断、非法 JSON 回退、50K 结果截断；已知缺口删流式工具断）
- 要点：采纳 advisor 两条意见——断路器饥饿（带工具请求不喂断路器）与流式转换死代码（130+ 行解析器不触发）；修复后带工具请求无条件走 emulation，断路器只被无工具请求喂养；五项修复：非法 JSON 回退为文本、路由修复、死代码删除（19.36 KB）、描述不截断、正则认单双引号+结果截断保护；e2e 验证 CLOSED/OPEN/非工具三条路径全过

## [2026-10-05] update | OMP Advisor 直接回答投递缺口
- Disposition: Update
- Raw: raw/harness-engineering/2026-10-05-advisor-direct-answer-delivery-gap.md
- Updated: OMP Advisor 上下文标记（新增「Advisor 直接回答的投递缺口」小节）
- 要点：advisor 纯文本回答不渲染成 advisory 块（只有 advise() 调用渲染）；WATCHDOG.md L22 规则：直接点名必须经 advise() 发出；advisor 上下文压缩导致丢失先前评审的证据（compaction 后长篇评审只在 advisor session 里会丢失）；修复后 advisor 走 advise() 发出回答，用户可见

## [2026-10-05] ingest | Sam Ruby notation/notation-up 与 Ashby 变异度定律
- Disposition: Update
- Raw: raw/harness-engineering/2026-10-05-sam-ruby-notation-ashby.md
- Updated: wiki/harness-engineering/evaluating-agent-systems-with-cybernetics.md
- 要点：新增「变异度定律与规约下界」小节——Ashby 1956 必需变异度定律（经 Sam Ruby 在 Partly in the Right 引 Wikipedia）与 Chris Ford 转述（经 Sam Ruby 转述，未独立核验 LinkedIn 原帖）；恒温器类比（spec 是恒温器，生成代码是房间）；六案例归并为五类×信息来源×校验方式表格（DHH 与 Sam Ruby 自己的移植案例合并为一行）；「just trust the model」成立条件：信息来源是否已存在；rigor 迁移而非消失；Rails 中声明与 def 的分界即 Ashby 下界；资源地图加 Sam Ruby 行；Sources/Raw/Updated 更新

## [2026-10-04] update | 双层循环操控模型
- Disposition: Update
- Raw: raw/geekbang-agent-harness/2026-10-02-qa-concepts.md
- Updated: wiki/harness-engineering/dual-loop-steering-model.md
- 要点：新增「Bad Smells 与重构手法」section，按用户问过的问题组织——需求模糊（三件套：约束/完成/边界）、虚假胜利（惰性生成、分离执行与验证）、指令腐化（优先级确定/矛盾检测/定期清理）、前馈痴迷（反馈优先）、上下文倾倒（上下文预算四法）、上下文焦虑（与惰性生成的区分、双层循环+checkpoint）、跨会话知识丢失（内层清点+外层归位）；新增「retro 与动态知识更新的关系」section——retro 是环境改进建议不是知识归位，auto-extract 更接近课程的动态知识更新；Raw 字段追加新 raw 文件链接；index.md Summary 更新

## [2026-10-06] ingest | ttyd 前端编译模型与 tuios workspace/session rail
- Disposition: New
- Raw: raw/terminal-multiplexers/2026-10-06-ttyd-1.7.7-frontend-lockfile.md; raw/terminal-multiplexers/2026-10-06-tuios-0.8.5-workspace-sidebar.md
- Updated: 四 Agent CLI 能力面对比（See Also 加 tuios 交叉引用）
- 要点：ttyd 把 xterm.js 前端编译进二进制、1.7.7（2024-03-30 最新 tag）lockfile 锁 xterm 5.4.0 / addon-webgl 0.17.0 / addon-canvas 0.6.0，升级只能等 release 或 rebuild；本机 OSC52 定制 html = 官方默认 + 两个 script 块（OSC52 剪贴板转发 + contextmenu 拦截），git diff 单 hunk +100/-1。tuios 0.8.5 的 workspace 是编号 1-9 无名字分组、window 是一等实体；session rail 四区块 sessions/terminals/files/agents（appearance.sidebar.sections）；内嵌 herdr 二进制当 agent 状态上报协议。新 topic terminal-multiplexers；cli-capability-surface 挂 See Also。凭据字段（TUIOS_PANE_TOKEN 等）已按 advisory 省略不入 raw。

## [2026-10-06] update | 双层循环操控模型
- Disposition: Update
- Raw: raw/geekbang-agent-harness/2026-10-06-bad-smells-08-09-13.md
- Updated: wiki/harness-engineering/dual-loop-steering-model.md
- 要点：新增六节 Bad Smells——隐式约定（建立原则文档，constitution+ADR 三层结构，五层优先级）、信息散落（管理知识依赖，SOURCE.md+定时 Skill / AGENTS.md 提醒）、反馈过载（分级反馈，成功静默+阻塞/警告/信息三级）、状态污染（状态分区，草稿纸+双层循环）、环境漂移（环境锁定，init.sh+lockfile+Skill 局部化+MCP 隔离+Docker）、模式复制漂移（模式基线化四步：正向范例+架构约束+建立基线+持续清理）；Raw 字段追加新 raw 文件链接；index.md Summary 更新为「07–19 讲全十三种」

## [2026-10-07] ingest | OMP advisor fallback 链解析与 web 角色 effort 层级坑
- Disposition: New
- Raw: raw/omp-config/advisor-web-fallback-chain-root-cause.md
- 要点：18.4.5 effort 层级（commit 5f012e314d，修 #13789）使 advisor 无链时 resolveRetryFallbackChainKey step3 命中 web 角色键（同模型 :high）→ advisor 走 web 链 → 19 个 web-search provider 全部 Unhandled API in mapOptionsForApi: web-search → Advisor "default" unavailable for web/ollama；探针复现 resolved chain key for advisor: web；本地修法 modelRoles.web 改 web/firecrawl + 显式 fallbackChains.web（删重复链头项）+ fallbackChains.advisor 加 c8787/gpt-5.6-luna；有效链顺序探针验证 web/tavily → web/exa → c8787/gpt-6-luna → web/duckduckgo；上游 #13158 closed wontfix（维护者留话复现就 reopen）、#13789、#13187 by-design

## [2026-10-07] ingest | OpenAI Decisions API beta 发布与字段级 schema
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-10-07-openai-decisions-api-beta-schema.md
- Updated: Jev 在 OMP、Codex、OpenCode 的现成集成盘点
- 要点：2026-10-06 官方 changelog 以 beta 发布 Decisions API（`gpt-6-luna` + `POST /v1/decisions`）；官方 guides/decisions 指南页与 API reference create 页公开字段级 schema——请求 `model`/`input`/`questions`（predicate/choice/score 三题型，choice value 可 string 或 boolean）+ `safety_identifier`，响应 `answers` 四变体（含 refusal）+ `usage`；定价 input $0.10/M 只计 input；访问门槛仅第三方单账号实测 "Decision API is not enabled for this user"。旧记录 2026-09-30「端点未公开」结论已标 Status: Outdated；「Jev 唯一有可验证公开 API」收窄为「Jev 仍属唯一 GA 级公开 API」。

## [2026-10-07] ingest | OMP judgment 对 chat 类 judge 的无 schema 文本解析机制
- Disposition: New
- Raw: raw/omp/2026-10-07-judgment-chat-llm-bridge.md
- 要点：18.8.0 pi-ai `judgment/chat.ts` chatTextBackend 用普通 chat 模型当 judge 时不发 `response_format`/`json_schema`/`text.format`（judgment 目录 grep 零命中）；`temperature: 0` + `disableReasoning: true` + `maxTokens: 4096` 首次裸文本调用，prompt 约定关键词回答；`text.ts` 三解析器（choice 取最早合法 label / noul 取最早 yes-no / score 取首个范围内整数）抠答案，抠不到 throw `JudgmentParseError`；重试（parseRetries 2）才挂 `submit_judgment` tool（strict:true）强制交答案，仍走同一组解析器；jev 命中时走独立 `/v1/systemone` 路由与 chat 协议分离；本机 `modelRoles.judge` 实配 `typesafe-zen/jev-1.13`，Luna 做 judge 是假设场景；chat 类 judge 的 transport 依 `model.api` 分发（含 openai-responses 分支）但未读取 models.yml 具体 api 值。

## [2026-10-07] ingest | graphify 0.9.79 全命令清单实测
- Disposition: Update
- Raw: raw/agent-tooling/2026-10-07-graphify-079-inventory-trial.md
- Updated: wiki/agent-tooling/graphify-mechanics.md
- 要点：update 重建 agc 4620 节点/5079 边/397 社区；查询七件、导出七种、merge-graphs 跨仓、save-result/reflect 全部实测；六条环境边界（add 被伪 IP 拦、watch 缺 watchdog、extract/label 缺 openai 包、prs 要 gh 登录、--force 防护未触发、benchmark 仅沙箱）；skill 自动刷新副作用（--version/--help 实测触发，detect 仅版本警告）

## [2026-10-07] ingest | semgrep 1.179.0 七工具复核
- Disposition: Update
- Raw: raw/agent-tooling/2026-10-07-semgrep-1179-recheck.md
- Updated: wiki/agent-tooling/semgrep-mcp.md
- 要点：行为与 1.178.0 一致；新增边界：自定义规则 code_files 须相对路径、p/default 拉取也超时（10s）；非安全规则（print）实测命中 cli.py 六处

## [2026-10-07] ingest | codegraph 与 graphify 分工边界探测
- Disposition: New
- Raw: raw/agent-tooling/2026-10-07-codegraph-graphify-probe.md
- 要点：单查询探测——codegraph 返 25 个代码符号未达 wiki 条目，graphify 同日图谱 wiki 节点高连接数（Wiki Log 174 边居首）；性能、覆盖全局性、功能独有性均未验证；global 仅空图试用，跨项目查询未验证

## [2026-10-08] ingest | skill 清理、锁定文件匹配与 gws CLI 移除
- Disposition: Update
- Raw: raw/skills-cli/2026-10-08-skill-cleanup-and-lock-matching.md
- Updated: wiki/agent-tooling/skills-cli-performance-model.md; wiki/omp-config/managed-skills.md

## [2026-10-08] ingest | OMP TTSR 判定机制与 question 规则
- Disposition: New; Update
- Raw: raw/omp-ttsr/2026-10-08-omp-ttsr-judge-mechanism.md; raw/omp-ttsr/2026-10-08-ttsr-judge-config-migration.md
- Created: OMP TTSR 判定机制与 question 规则
- Updated: OMP TTSR 与 /omfg; OMP judgmentProvider、TypeSafe Judgment 与 eval judge() 的行为边界; OMP Extension 与 TTSR 分层防护
- 要点：Rule.question 是 TTSR 两条路径（正则/AST 流匹配 vs judge 事后判定）的分流开关（ttsr.ts:745-785 addRule、992-998 #matchBuffer 过滤）；claim() 只把 YES verdict 的规则标 injected、NO 判定不消耗 once 状态，请求次数取决于首次 YES 位置——全 NO 时等于 pre-filter 命中数，一旦 YES 触发 claim 后剩余通过 pre-filter 的 output 因 `#canTrigger` 返回 false 不再进入候选（ttsr.ts:985-989、529）；ttsr.judge 三值 auto/on/off（ttsr-settings.ts:20-41），auto 要求 judge 角色链首 kindOf===native（judgment/index.ts:206-209）；omp ttsr test 对带 question 的规则直接过滤、不调 judge（ttsr-cli.ts:283-288），只能验证 YAML 与 regex，判定质量必须走真实会话 + omp usage purpose=ttsr 观测；judge state 只有 output.subject 与 content 两字段（ttsr.ts:96），结构性看不到对话历史、用户消息、外部状态，目标条件落在 output 之外的规则加 question 会结构性误报；TtsrManager.addRule() 对已存在规则名直接返回 false（ttsr.ts:749-750），同名规则不会同时注册、先加载胜出；本机第一条带 question 的规则 verify-before-mechanism-claims 走「.omp/rules → ~/.omp/agent/rules」迁移（commit bb2dcc7），manifest.json 只有一条 omp-rules 条目 ~/.omp/agent/rules→omp/agent/rules，.omp/rules/ 不在 manifest 覆盖内

## [2026-10-08] ingest | HyperFrames：HTML 写视频的 agent 管线
- Disposition: New
- Raw: raw/video-generation/2026-10-08-hyperframes-html-video.md
- Created: wiki/video-generation/hyperframes-html-video.md
- 要点：59K+ stars（2026-10-08 API 实测 59005）；14 包 13 发布 npm（0.8.141）；52 技能/11.4M 安装；core set 10 技能装法；组合契约（禁 opacity 初始态、禁 `<br>`、字体 lint、时间轴协议）；WSL 实操（预览走用户浏览器、渲染需 headless Chrome）

## [2026-10-08] ingest | Plain Language 技能：ASD-STE100 与 ISO 24495-1
- Disposition: New
- Raw: raw/agent-tooling/2026-10-08-asd-ste100-iso24495-skills.md
- Created: wiki/agent-tooling/plain-language-skills-asd-ste100-iso24495.md
- 要点：受控语言（零歧义机器解析）vs 简明语言（人类读者结果）；ISO 24495-1 无中文官方适配、繁中层原创；两技能「编码规则分类不复制付费标准」范式

## [2026-10-08] ingest | skills CLI 空格名 key 卸载语义
- Disposition: Update
- Raw: raw/skills-cli/2026-10-08-lock-space-name-cleanup.md
- Updated: wiki/agent-tooling/skills-cli-performance-model.md
- 要点：`skills remove` 位置参数调用返回 `No matching skills found`（根因未证实，CLI 是否按空格拆词未读源码）；`--skill` 调用删除磁盘安装、锁记录不变；新旧条目共享 skillPath 时 remove 连带删 slug 目录；本次恢复路径为手工清键 + slug 重装（单次案例，非通用流程）

## [2026-10-09] ingest | OmO 停止条件与意图检测机制
- Disposition: New
- Raw: raw/oh-my-openagent-omo/2026-10-09-stop-condition-and-intent-mechanisms.md
- Created: wiki/agent-harness/omo-stop-condition-mechanisms.md
- 要点：三层停止机制（代码层 &lt;promise&gt; 正则+状态机不解析自然语言；提示词纪律层 intent line 5.5/5.6/6 演进；门控层 STOP WHEN lint + EVIDENCE_RECORDED 门 + gate-reviewer）；防过度执行/漂移/假完成/半成品；grep.app 检索受前 10 项限制非穷尽

## [2026-10-09] ingest | OmO 技能生态与 skills CLI 安装
- Disposition: New
- Raw: raw/oh-my-openagent-omo/2026-10-09-ulw-skills-and-skills-cli-install.md
- Created: wiki/agent-harness/omo-ulw-skills-ecosystem.md
- 要点：skills.sh 官方 44 技能 10.2K 安装；ulw 家族停止条件定义者差异；意图行无技能复刻；skills CLI 13 vs 44 差异为单次观察（源码扫描规则未核实）；直接路径安装绕过；lock 跟踪；PromptScript 不支持全局；agc manifest 只覆盖 lock 元数据

## [2026-10-09] ingest | OMP Compaction Methods & History URI Tool Support
- Disposition: New
- Raw: raw/omp-config/2026-10-09-compaction-methods-and-history-uri.md
- Created: wiki/omp-config/compaction-methods-and-history-uri.md
- 要点：五种压缩方法（remote/snapcompact/handoff/shake/soft）fallback chain 默认顺序；soft 两次 LLM 调用（完整摘要+短摘要）vs handoff 一次（markdown 文档）；实验性 rollover 不调 LLM，依赖 notebook 和 history://current/full；history://current/full 实测支持 read/grep/find，glob/ast-grep 无效

## [2026-10-09] ingest | JustWoker /v1/messages 实测行为
- Disposition: Update; Disputed
- Raw: raw/model-gateway-mismatch/2026-10-09-justwoker-stream-recovery-probe.md
- Updated: JustWoker `/v1/messages` 实测行为
- 要点：2026-10-09 单次探测直连上游与 shim 流式均返回完整内容块（含 text_delta，usage input_tokens 164）；与 2026-10-04 空流为时间不同的并列观测，稳定性未验证；shim 非流式返回 403 空体；model 字段返回请求名 claude-opus-4-8；方法论：fallbackResponse 合成 SSE 与透传同构，确认上游恢复须直连

## [2026-10-09] update | OMP Compaction Methods — history URI gate 更正
- 更正对象：本文件 2026-10-09 ingest | OMP Compaction Methods & History URI Tool Support
- 内容：history://current/full 的 read/grep/find 支持仅在 compaction.experimentalContextManagement=true 且存在 caller-bound live session branch 时成立；每次解析重新调 getSessionBranch()，无 registry/on-disk fallback（history-protocol.ts:291,371-387）

## [2026-10-09] lint | 212 issues found, 0 auto-fixed
- check_evidence.py 全库（exit 0）：207 fidelity suspect、3 evidence error（wiki/omp-signature-verification/ 的 index/log/omp-method 无 Raw 字段）、2 unreferenced raw（omp-signature-verification）
- 3 evidence error 与 2 unreferenced raw 均在本轮未改动的 omp-signature-verification 文件中，非本次 justwoker ingest 引入；本次改动的 justwoker 文章自身有 2 个日期 fidelity suspect（已知假阳性）；全库其余 suspect 未逐篇核对

## [2026-10-09] update | 双层循环操控模型
- Disposition: Update
- Raw: raw/geekbang-agent-harness/2026-10-09-lesson-20-skills-best-practices.md
- Updated: wiki/harness-engineering/dual-loop-steering-model.md
- 要点：新增「Skills 最佳实践」section——判断标准可预测（每次类似过程不是相同输出）、四实践全落内层循环四环节：明确触发（description 是唯一竞争位，重点写什么时候用，撞车写边界，模型调用 vs 用户调用）、恰当自由度（低/中/高三档映射四环节交给模型比例）、体积控制与拆分（先看结构再看数字，四环膨胀各有诊断，500 行/5000 token 拐点，拆分需独立触发器+完整四环节）、内层循环本身即是最佳实践；Raw 字段追加第 20 讲 raw 文件；index.md Summary 追加「含 Skills 最佳实践（20 讲）」

## [2026-10-10] ingest | OMP 官方文档对照：magic keywords 细节、prewalk 子命令/todo gate、tern 双身份、slash 表补四命令
- Disposition: Update（omp-modes/modes-and-magic-keywords.md、omp-prewalk/prewalk.md、omp-slash-commands/builtin-slash-commands.md）+ New（omp-tips/tern-tsp-and-browser-backend.md）
- Raw: raw/omp-modes/2026-10-10-magic-keywords-vibe-official-docs.md; raw/omp-prewalk/2026-10-10-prewalk-off-restart-todo-gate.md; raw/omp-tips/2026-10-10-tern-tsp-and-browser-backend.md; raw/omp/2026-10-10-ratchet-mechanics.md; raw/omp-slash-commands/2026-10-10-builtin-modes-registry-additions.md
- Updated: 四篇文章（见 Disposition）
- 要点：与 oh-my-pi 当前源码（blob d485860）对照：magic keywords 四个单开关含 `magicKeywords.workflow`（workflowz 对应 key 不带 z）、ultrathink 绕过 `providers.autoThinkingMaxEffort`、HTML/XML 注释豁免与 expanded prompt 匹配时机；prewalk 删除「没有 off/status/toggle」旧说，补 `/prewalk off`、`/prewalk restart` 与 todo gate（任何成功 todo 调用含只读 view 打开 gate）；tern 主题首篇（TSP 原生渲染协议 + browser 后端，命名来历未证实）；slash 全表 Mode 类 17→21 条，补 `/slow` `/ratchet` `/modelpreset` `/effort`（源码注册核实）

## [2026-10-10] ingest | OMP Compaction Methods & History URI Tool Support
- Disposition: Update
- Raw: raw/omp-config/2026-10-10-vibe-mode-disables-experimental-rollover.md
- 要点：实验性 rollover 的运行时门除开关与 live branch 外，还要求 read/grep/context_notes/new_context 四项工具都在生效工具表面（18.8.7：session-maintenance.ts:576-582、agent-session.ts:562-567/2238-2243）；Vibe mode 把主会话工具收缩为 read/可选 todo/五个 vibe_*（interactive-mode.ts:6002-6025、vibe.ts:30/275）；邻近会话 8 次压缩模式—结果（none→rollover 5、vibe→soft 3）与当前实现相符，「因此退回 methodOrder」为机制推断；精确工具快照、运行版本、shake 分支归属标为未证实

## [2026-10-10] ingest | LLM 出图的作者模型补 amwth 与 visual-explainer
- Disposition: Update
- Raw: raw/agent-tooling/2026-10-10-amwth-and-visual-explainer.md
- 要点：从两种作者模型扩为四轴：diagram-design 手写 SVG、archify 类型化 JSON、amwth Markdown→CLI 排版（SKILL.md 自述 12 种组件、§4 选择表另列 table/image/code 等语法、dagre 算坐标、STE 写作检查默认警告 strict 拒绝、README 基准 4893→612 token 仅对比手写 HTML、未与其他 skill 对照）、visual-explainer 全手写 HTML+CSS+JS+SVG（figure-led、四种 register、Pi prepare→render / MCP render tools、scene player + MP4）；作者模型对照表补两列；选择表补行；amwth 安装命令 `skills add -g -y https://github.com/qingyuna/answer-me-with-html --skill answer-me-with-html`、版本 0.5.0 已渲染 3 页验证

## [2026-10-10] ingest | WSL2 Windows 宿主侧内存/swap 配置与发行版生命周期
- Disposition: New（新主题 wsl-windows，三篇文章）
- Raw: raw/wsl-windows/2026-10-10-microsoft-wsl-config-reference.md
- Raw: raw/wsl-windows/2026-10-10-wsl2-memory-swap-session-measurements.md
- Raw: raw/wsl-windows/2026-10-10-docker-desktop-quit-wsl-behavior.md
- 要点：wsl2-memory-and-swap-config（.wslconfig 三段键与默认值、内存封顶 50%、swap 默认 25% 及迁移 D 盘、autoMemoryReclaim、改动需 wsl --shutdown）；windows-memory-reclamation-and-wsl-swap（清理≠压缩、四工具能力边界、WS 塌缩/Private 不变的逐出判别、pagefile 与 WSL swap 两层换页同 NVMe、删 VHD 核验纪律）；docker-desktop-quit-and-wsl2-lifecycle（日志证 Docker 退出只停自己发行版、空闲超时根因为推断、验证法）。RAMMap 触发命令未记录、Ubuntu 存活与空闲超时根因、常规发行版 swap 路径均标为未验证

## [2026-10-10] lint | wsl-windows: 4 issues found, 4 fixed
- malformed Status 块 2 处：windows-memory-reclamation 与 docker-desktop-quit 的 `Status: 未验证` 改为普通「证据边界（未验证）」段落（模板仅定义 Outdated/Disputed）
- 范围过度 2 处：wsl2-memory-and-swap-config 删去 swapFile「实际在 GUID 子目录内」的默认路径泛化（官方默认 `%Temp%\swap.vhdx`）；windows-memory-reclamation「WSL swap VHD 每次运行重建」降级为「WSLC 路径源码证实、常规发行版路径本机观测未经源码验证」
- evidence checker 重跑：0 evidence error；9 fidelity suspect 经核对均为假阳性（五位数被截成四位前缀 + 综述短语，完整值 15000/60000/12171MB/20273MB/21184MB 已逐字存在于对应 raw）

## [2026-10-10] lint | wsl-windows 更正：WS/Private 去向改标未测
- 更正前一条 lint 的判定：那次把 fidelity suspect「逐出到 standby/pagefile」记为假阳性并保留在 windows-memory-reclamation；该措辞把页面去向当成已测，实为未测。
- 已改 windows-memory-reclamation 与对应 raw 的证据边界：WS/Private 背离改述为「工作集被修剪、页不再驻留物理内存」；页面具体去向（standby list / modified list / pagefile）未逐页测定，pagefile 用量不能证明这些页的去向。
- 该次更改后实际重跑 evidence checker：0 evidence error；8 fidelity suspect（wsl2-memory 的 1500/6000、windows-memory 的 1217/2027/2118、docker 的 1500/6000 与一条箭头综述短语，均为假阳性）；2 个 unreferenced raw 为既有 omp-signature-verification/，与本主题无关。

## [2026-10-10] lint | wsl-windows 更正：物理驻留状态改标未测
- 更正前两条 lint 遗留的措辞：raw 与 windows-memory-reclamation 仍把被修剪页写成「不再驻留物理内存」；工作集下降只证明页不再计入进程工作集，standby / modified list 的页仍在物理内存，故物理驻留状态与去向均未测。
- 已改 windows-memory-reclamation（line 28/30/32）与对应 raw（line 22）：改述为「工作集被修剪（页不再计入进程工作集）、内存未被释放（Private/Commit 不降）；物理驻留状态（standby/modified list）与最终去向（pagefile）均未测定」。
- 该次更改后实际重跑 evidence checker：0 evidence error；8 fidelity suspect（wsl2-memory 的 1500/6000、windows-memory 的 1217/2027/2118、docker 的 1500/6000 与一条箭头综述短语），均假阳性；2 个 unreferenced raw 为既有 omp-signature-verification/，与本主题无关。

## [2026-10-10] lint | wsl-windows 更正：Private/Commit 措辞与换页 I/O 条件化
- 更正数字冲突：windows-memory-reclamation line 28/30 原写「Private/Commit 不动/未变」，但 raw:19 记录系统 Commit 从 31.2GB 升至 34.8GB，只有 vmmemWSL 的 Private 保持 12171MB；改为「WS 塌缩、vmmemWSL Private 不变、系统 Commit 不降反升」。index:416 的「Private/Commit 不动」同步更正。
- 更正内部不一致：line 34 原把修剪工作集写成必然造成换页 I/O 和卡顿，与 line 32「物理驻留及去向未测」冲突；改为条件式——后续重新访问且页已写入 pagefile 才产生取回的磁盘 I/O，页若仍在 standby/modified list 则是廉价软缺页，本会话未测到去向。
- 该次更改后实际重跑 evidence checker：0 evidence error；8 fidelity suspect（wsl2-memory 的 1500/6000、windows-memory 的 1217/2027/2118、docker 的 1500/6000 与一条箭头综述短语），均假阳性；2 个 unreferenced raw 为既有 omp-signature-verification/，与本主题无关。

## [2026-10-10] ingest | OMP 本地构建：依赖、步骤、产物与验证
- Disposition: New; Update
- Raw: raw/omp/2026-10-10-local-build-source-excerpts.md
- Raw: raw/omp/2026-10-10-local-build-and-global-comparison.md
- Updated: OMP Rust/TS architecture and pi-natives（仅加 See Also 链接，知识内容未变，Updated 日期保留 2026-09-27）
- Updated: Node-API and napi-rs in OMP（仅加 See Also 链接，知识内容未变，Updated 日期保留 2026-09-27）
- 要点：WSL2/Ubuntu 26.04.1 x86_64 实测 v18.8.7（commit f261ed9）从零环境构建独立 omp。覆盖 Bun/rustup/系统依赖安装、取源码切 tag 核对 HEAD、nightly-2026-10-06 的实际需求（set_alloc_error_hook 官方标注 nightly-only #51245）、build:native 默认 local profile 与对照用 ci stripped、Bun compile 独立二进制、三种产物形态、与全局安装逐文件对照、本机 GLIBC 2.43 vs 官方 release 2.17 兼容边界。验证仅 --version（omp/18.8.7）、--help（15370 bytes）与一次会话恢复；功能测试、cli.js 与两处 Effort 声明差异原因、旧 glibc 系统均标为未确认/未验证。

## [2026-10-10] lint | wsl-windows 更正：补齐工具/压缩来源 raw，删去未证断言
- Grounding Invariant 缺口：windows-memory-reclamation 的 Memory Compression 行为与四工具能力表只链接本机 measurements raw，无来源材料支撑。
- 已采集并新增 raw/wsl-windows/2026-10-10-windows-memory-tools-and-compression.md（RAMMap 官方页、Microsoft「Memory Compression in Windows 10 RTM」、Mem Reduct GitHub README、Bitsum Process Lasso 官网），文章 Raw/Sources 字段补链。
- 据来源更正文章：Memory Compression 改为「自 Windows 10 RTM 起内置、修剪页压缩后留在 RAM、不一定写盘」（MS 原文）；工具表精简为 RAMMap（分析；官方页只记分析不记 Empty 菜单）+ Mem Reduct（Native API 清 working set/standby/modified、约 10-50%、需管理员）；删去 Process Lasso 的「内存清理」定位——官网实为 CPU 优化，改标注为非内存清理工具；EmptyStandbyList 来源抓取失败（wj32.org HTTP 500），删去其断言。index 摘要同步更新。
- 该次更改后实际重跑 evidence checker：0 evidence error；8 fidelity suspect（数字前缀 1500/6000/1217/2027/2118 + 一条箭头综述短语），均假阳性；2 个 unreferenced raw 为既有 omp-signature-verification/，与本主题无关。

## [2026-10-10] lint | wsl-windows 更正：absence-of-evidence 收口 + raw Published 规范
- Process Lasso：文章:19 / index:417 / 新 raw:39 原由「官网主页没提内存清理」断言「不是内存清理工具」，属以无证据推断功能不存在；改为「官网主页未提及内存修剪，内存清理能力未验证，故不列入本表」。
- Mem Reduct：文章:18 原写「支持常驻与定时清理」，但 README 只支持实时监控/清理、Native API 清列表、需管理员；删去未支撑的常驻/定时能力断言。
- 新 raw 的 `Published: 见各条目` 不符模板（要求日期或 Unknown），改为 `Unknown`。
- 该次更改后实际重跑 evidence checker：0 evidence error；8 fidelity suspect（数字前缀 1500/6000/1217/2027/2118 + 一条箭头综述短语），均假阳性；2 个 unreferenced raw 为既有 omp-signature-verification/，与本主题无关。

## [2026-10-10] ingest | OMP 本地构建：便携环境准备与 ci 主流程
- Disposition: Update
- Raw: raw/omp/2026-10-10-local-build-portable-setup.md
- Updated: OMP 本地构建：依赖、步骤、产物与验证
- 操作流程：先安装系统依赖；Bun 安装支持指定 1.4.3，rustup 安装暂不下载默认 toolchain；工具检查前和安装后均设置当前 shell 的 Bun/Rust PATH；nightly 安装后检查 rustc/cargo；源码 tag 自动比对；主流程明确使用已实测 Cargo ci profile，再通过 Bun compile 生成独立 omp。
- 证据：Bun/rustup 官方安装说明；不读取 shell 启动文件、初始 PATH=/usr/bin:/bin 的工具发现；从 /tmp 运行独立 omp 的 --version/--help 均退出 0。原有完整 ci 构建证据继续引用，另一台机器从零构建未验证。本轮未重新安装工具、重新编译或修改已有 raw。
- 验证：用现有 markdown-it 解析修订后的实际文档，12 个 sh 命令块均通过 bash -n；隔离 Bash 执行文章中的首个工具检查块及产物 --version/--help 验证块，退出状态均为 0；142 个本地 Markdown 链接存在性检查通过。新文章 evidence checker 为 0 evidence error；两个数字 suspect 为已有 raw 中的 774.45s 和 60.34s，被检查器截取为 774.4/60.3；两个 unreferenced raw 为既有 omp-signature-verification/。未执行安装命令或重新编译。

## [2026-10-10] lint | wsl-windows 更正：通用句限定到有来源对象 + 消除列表自相矛盾
- 来源范围过度：windows-memory-reclamation line 9/13 原把「第三方内存工具」整体概括为清工作集/standby 的 API，但来源只为 Mem Reduct 证实这些 API（RAMMap 来源仅分析能力，Process Lasso 未验证）；改为限定到「清理工具（如 Mem Reduct）」。
- 自相矛盾：line 19 原说 Process Lasso「故不列入本表」却仍列在本节项目符号中；改为「内存清理能力未验证，这里不纳入清理能力比较」。
- 该次更改后实际重跑 evidence checker（windows-memory-reclamation）：0 evidence error；3 fidelity suspect（1217/2027/2118，vmmem 五位数前缀），均假阳性。

## [2026-10-11] ingest | agc bank 第四次损坏与 SHM 丢锁根因定位 + 缓解
- Disposition: Update（omp-mnemopi/sqlite-corruption-recovery.md）
- Raw: raw/omp-mnemopi/2026-10-09-agc-bank-fourth-corruption.md; raw/omp-mnemopi/2026-10-11-shm-lock-drop-root-cause.md; raw/omp-mnemopi/2026-10-11-shm-lock-drop-mitigations.md

## [2026-10-11] ingest | OMP 上下文文件发现与优先级
- Disposition: New
- Raw: raw/omp-context-files/2026-10-11-omp-sh-docs-context-files.md

## [2026-10-11] ingest | OMP 默认系统指令
- Disposition: New
- Raw: raw/agent-harness/2026-10-11-omp-default-system-instruction-anatomy.md; raw/omp-context-files/2026-10-11-omp-sh-docs-context-files.md

## [2026-10-11] ingest | Plannotator agent tool 注入与 Quick Labels 机制
- Disposition: New + Update（plannotator-agent-tool-and-quick-labels.md 新建；plannotator-omp-plugin-mechanism.md、toolchain-reference.md 更新 0.28.12 机制）
- Raw: raw/herdr-plannotator/2026-10-11-plannotator-agent-tool-and-quick-labels.md

## [2026-10-11] ingest | OMP 内建工具全集、会话暴露边界与内部地址空间
- Disposition: New
- Raw: raw/omp-tools/2026-10-11-omp-sh-docs-tools.md; raw/omp-tools/2026-10-11-omp-builtin-tools-source-and-session.md

## [2026-10-11] ingest | OMP cfg:// 配置解析：合并视图与 source 归属
- Disposition: New
- Raw: raw/omp-config/2026-10-11-cfg-url-resolution-session.md

## [2026-10-11] ingest | OMP 本地构建：内部 worker 与运行时依赖
- Disposition: Update
- Raw: raw/omp/2026-10-11-local-build-workers-runtime-assets.md
- Updated: OMP 本地构建：依赖、步骤、产物与验证
- 要点：daemon broker、LSP mux、text predict 等内部 worker 由同一 dist/omp 入口按内部参数启动（src/cli.ts:292-317），无需分别构建；文本预测原生 TextPredictor 内嵌在 Rust addon（daemon.ts:346），SmolLM2-135M 权重（145 MB Q8_0 GGUF）按需下载、非构建产物（smollm-weights.ts:7-29）；tiny-model/STT/TTS 走 Transformers.js + onnxruntime-node 按需安装路径，与 smollm 独立；LSP 实际 server 是外部程序；CodeGraph、mem-ledger 非 OMP 构建产物；本地 vs 全局进程以命令路径区分。未单独运行本地 worker、未执行权重下载验证。

## [2026-10-11] ingest | 第五次损坏实况、恢复流程陷阱与根因改述（类层面两机制）
- Disposition: Update; Disputed
- Raw: raw/omp-mnemopi/2026-10-11-fifth-corruption-live-forensic.md; raw/omp-mnemopi/2026-10-11-recovery-procedure-and-pitfalls.md; raw/omp-mnemopi/2026-10-11-embedding-rebuild-after-recovery.md
- Updated: Mnemopi SQLite 损坏恢复

## [2026-10-12] ingest | CLI 子命令全量参考
- Disposition: New
- Raw: raw/omp-commands/2026-10-12-cli-help-and-docs-reference.md
- Created: CLI 子命令全量参考

## [2026-10-12] ingest | gc 存储垃圾回收
- Disposition: New
- Raw: raw/omp-commands/2026-10-12-gc-storage-mechanism.md
- Created: gc 存储垃圾回收

## [2026-10-13] ingest | Tern Web Maple Font Rebuild
- Disposition: New; Update
- Raw: raw/omp-tips/2026-10-13-tern-web-runtime-and-download-access.md; raw/omp-tips/2026-10-13-tern-web-maple-font-patch-evidence.md; raw/omp-tips/2026-10-13-tern-web-maple-client-source.md; raw/omp-tips/2026-10-13-tern-web-markdown-cjk-freeze.md
- Updated: Tern：TSP 与 browser 后端
- 要点：记录 Tern 0.8.3 网页客户端字体来源、完整 Maple Mono NF CN 修改源码与版本迁移步骤；实测需同时覆盖描述符和实际加载指令，浏览器初始化与用户画面验收是独立完成条件。另记录原版网页客户端中 Markdown 单中文字符触发失去响应的复现、恢复与官方报告渠道。

## [2026-10-13] ingest | 锚定：用具体例子约束 Agent 的输出
- Disposition: New
- Raw: raw/geekbang-agent-harness/2026-10-13-lesson-21-anchoring.md
- Created: wiki/harness-engineering/anchoring.md
- 要点：徐昊课程第 21 讲——四角度（输出/过程/风格/结构）+ 三种锚定方式（模板+示例/流程图+前馈反馈/领域模型图+前馈反馈）；流程锚定与双层循环的四点对比（启发式 vs 照图走、自由度只剩检查点判断、成本差异、可审计性）；反馈手段差异（过程靠验证命令动态、结构靠结构测试静态）；真实案例表按证据类型分级（wryan14 模板 ⚠️ 作者自述、Superpowers 流程 ✅ 可验证、LangGraph 图 ✅ 可验证、ArchUnit 结构 ✅ 可验证、SysMARA 实验 ⚠️ 受控实验声称开源但未给仓库地址、OpenAI 未验证 ❌ 官方博客 403）

## [2026-10-14] ingest | Behavioral Harness 的成本收益实验
- Disposition: New
- Raw: raw/harness-engineering/2026-10-14-are-harnesses-worth-the-cost.md
- Created: wiki/harness-engineering/behavioral-harness-cost-experiment.md
- Updated: 双层循环操控模型（See Also 级联）
- 要点：Naresh Jain 于 martinfowler.com 发表的对照实验，每模型 10 轮、178 项外环验收。GPT-6 Sol 带 harness 纯开销（约 10.5 倍 token、约 7 倍成本，两组均 10/10）；GPT-6 Luna 3/10→10/10，harness 后单次 $0.273 比无 harness Sol $0.406 低约 33%。失败集中在协议边界/弹性路径/集成缝（202 流程 4×503/2×400/1×429、Kafka __TypeId__ 头与 categories:null、415 违约、ORDER_API_API_KEY 配置名）。机制解释为 executable attention/attention lapse（作者自述未证因果）。结论：模型能力决定 sensors 何时运行。边界：API 等价估算、不含契约维护人工、guides+sensors 不可分离、brief 异常详细、作者利益相关（Specmatic 创始人）、n=10 无独立复现。

## [2026-10-14] ingest | Tern 网页字体修改与版本迁移
- Disposition: Update
- Raw: raw/omp-tips/2026-10-13-tern-web-runtime-and-download-access.md; raw/omp-tips/2026-10-13-tern-web-maple-font-patch-evidence.md; raw/omp-tips/2026-10-13-tern-web-maple-client-source.md; raw/omp-tips/2026-10-13-tern-web-markdown-cjk-freeze.md
- Updated: Tern 网页客户端：Maple 中文与 Nerd Font 修改及版本迁移
- Updated: Tern 网页 Markdown 中文触发无响应
- Updated: Tern：TSP 与 browser 后端
- 要点：保存完整工作源码、初始内存生成与字体定位方法、两条加载路径的全部指令对应关系及编译步骤；按版本配置和分层验收组织中文说明。字体是否需要修改由终端中文/图标验收决定，Markdown 单字符回归独立处理；完整英文报告保存在 raw，临时 txt 仅作便利副本。本轮只更新资料，不制作新补丁、不启动服务。

## [2026-10-14] ingest | 托管个人 Agent 与自托管 Agent
- Disposition: New; Update
- Raw: raw/agent-harness/2026-10-14-hosted-agents-vs-hermes-openclaw.md
- Updated: 托管个人 Agent 与自托管 Agent；开源 Harness 与托管推理不是一回事；Hermes vs OpenClaw 架构差异（See Also）
- 要点：Muse、Grok Bot、Dots 的资料描述托管云端电脑、账户连接、后台任务和用户审批；Hermes 与 OpenClaw 的本次资料只证明本地 skill、Gateway 和浏览器配置路径，模型 provider、运行位置、数据边界和维护责任本次不作结论；Gmail 与 Calendar 的完整每日检查、草拟、批准和发送流程未对 Hermes 或 OpenClaw 核实。

## [2026-10-15] ingest | Headroom 版本升级与兼容性（0.39 / 0.41）
- Disposition: Update
- Raw: raw/agent-tooling/2026-10-15-headroom-v041-release-notes.md
- 要点：v0.41.0（2026-10-13）新功能 7 条（Antigravity、OpenCode 2.x、headroom-snip、Rust 代理省钱统计、max_output_tokens 路由、按 agent 归因、Teams 推广位）；关键修复（缓存 3 条、流式缓存用量、429/529 退避上限、嵌套 JSON、ML 压缩按请求限、CodeQL 23、quinn RUSTSEC-2026-0338..0342、beacon IP、探测路由）；性能懒加载与大量死代码清理。0.40.0 中间版本未入库记录。

## [2026-10-15] ingest | Headroom Extras（Rust 核心与独立 Rust 代理）
- Disposition: Update
- Raw: raw/agent-tooling/2026-10-15-headroom-rust-core-and-proxy-distribution.md
- 要点：Rust 核心（crates/headroom-py → _core.abi3.so）随 maturin 混合 wheel 发布，本机代理进程已加载（maps 14 段，仅证加载未证调用）；独立 Rust 代理（crates/headroom-proxy）未发布（crates.io 404、v0.41.0 assets 无二进制、pyproject 只打包 headroom-py）。

## [2026-10-15] ingest | OpenAI Decisions API：当前状态与请求格式
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-10-15-openai-decisions-api-status-check.md; raw/ai-coding-agents/2026-10-15-copilot-decisions-endpoint-probing.md
- Updated: Jev 在 OMP、Codex、OpenCode 的现成集成盘点（Decisions 段收窄并交叉引用新文章）；wiki/index.md（新增 openai-decisions-api 条目）
- 要点：截至 2026-10-15 官方文档仍标注 public beta，GA 未宣布；官方 Create a decision 参考页提供完整 cURL 示例（POST `https://api.openai.com/v1/decisions`，predicate 题型）；Copilot 上游 `/v1/decisions` 被区别处理、结构校验与普通 Responses 交叉结果见文章；schema 细节引用既有 raw/ai-coding-agents/2026-10-07-openai-decisions-api-beta-schema.md，不重复收录。

## [2026-10-16] ingest | 浏览器终端链路的剪贴板路径
- Disposition: New; Update
- Raw: raw/terminal-multiplexers/browser-terminal-clipboard-paste-paths.md
- Updated: ttyd 前端编译模型与 xterm 版本锁定; Herdr + Plannotator 工具链全量 Reference
- 要点：copy/paste 在浏览器终端链上不对称——复制由前端写浏览器剪贴板（OSC52 块服务该方向），粘贴表现为按键字节时须 omp 自己读；omp 文本/图片读取各三条路线，分别被 WSL env 变量（oS() 纯环境判定）/WAYLAND_DISPLAY/DISPLAY 门控，本机 logind 会话三者全缺故报 "Clipboard is empty"；修复 `~/.zshenv` 加 `export WAYLAND_DISPLAY="${WAYLAND_DISPLAY:-wayland-0}"` 走 wl-paste→WSLg 路线（powershell.exe 路线为等价备选），`env -u` 隔离验证通过、用户确认 Win+V 恢复；herdr 一会话一 server（用户确认+侧证）、pane 环境继承 server（推断）补入 toolchain-reference §2.4；xterm.js ctrl+v 内部求值与右键选区复制触发方式列证据边界未验证。

## [2026-10-17] ingest | Copilot 延迟调查：社区报告、本机用量与 OMP 计时
- Disposition: New
- Raw: raw/copilot-gateway/2026-10-17-copilot-october-community-latency-reports.md; raw/copilot-gateway/2026-10-17-local-usage-and-omp-speed-measurements.md
- 要点：区分社区延迟报告、本机用量事件与 OMP 客户端请求计时；c8787 模型 9 月和 10 月 TPS／TTFT 对比，注明请求构成与本地转发对归因的限制。

## [2026-10-17] ingest | 终端图像协议支持矩阵
- Disposition: New; Update
- Raw: raw/terminal-graphics/2026-10-17-ttyd-image-protocol-support.md; raw/terminal-graphics/2026-10-17-herdr-graphics-protocol.md; raw/terminal-graphics/2026-10-17-tuios-sixel-support.md; raw/terminal-graphics/2026-10-17-omp-image-protocols.md
- Updated: ttyd 前端编译模型与 xterm 版本锁定; Herdr + Plannotator 工具链全量 Reference
- 要点：ttyd 1.7.7 锁 addon-image 0.7.0 支持 SIXEL+IIP 无 Kitty；Herdr 0.9.5 只支持 Kitty graphics SIXEL NOT_PLANNED（#3030/#4330）；TUIOS 0.8.3 起 Kitty 完整渲染+SIXEL passthrough（实验性、无像素级裁剪）；OMP v18.11.2 三协议均支持 autoGraph 走同一图像路径 Tern 走独立 TSP；ttyd+Herdr 无协议重叠链路不可显示图像。

## [2026-10-17] correction | 终端图像协议支持矩阵
- 修订：TUIOS SIXEL 的「无像素级裁剪」绝对表述改为裁剪层级说明（pane 可见区域裁剪与像素级裁剪，关系未验证），并去除文章状态标签；OMP 小节补入 `TableChartMode`（`smart`/`always`/`off`）定义。原 ingest 条目保留不改。

## [2026-10-17] ingest | Tern Surface Protocol
- Disposition: New; Update
- Raw: raw/terminal-graphics/2026-10-17-tern-tsp-and-probe-commands.md; raw/terminal-graphics/2026-10-17-terminal-graphics-protocols-landscape.md
- Updated: 终端图像协议支持矩阵
- 要点：Tern 走 TSP UI 树绘制路径，image 节点为官方文档定义；kitty graphics 支持来自第三方 tern-video-block README 实测声明（非官方背书）；SIXEL/iTerm2 在官方文档未找到证据。矩阵文章新增协议全景（ReGIS/Tektronix 历史矢量 + 字符伪图像）与测试方法小节（真实读回包、img2sixel 只验 SIXEL、tmux passthrough 区分），并补 autoGraph 数值表实测记录（生成环节确认，Tern 绘制显示未确认）。

## [2026-10-17] ingest | Tern 升级辅助工具与验收边界
- Disposition: New
- Raw: raw/tern/2026-10-17-maintenance-toolkit-and-validation.md
- 要点：记录官方资源获取、只读结构分析、人工指令修改、字体处理、后台管理和 0.9.2 实际验收；完整 GPU、Markdown、笔记与 GitHub 端 CI 未覆盖。

## [2026-10-17] ingest | Tern 设置存储位置
- Disposition: New
- Raw: raw/tern/2026-10-17-web-settings-storage.md
- 要点：原生设置使用配置目录文件；Web 0.9.2 使用浏览器 localStorage 的 settings.json 键，按浏览器配置文件和 origin 隔离；主机插件开关与 Web 全部设置的范围分开。

## [2026-10-17] ingest | Tern 插件架构与平台边界
- Disposition: New
- Raw: raw/tern/2026-10-17-plugin-sdk-four-pages.md
- 要点：官方 Packages、Architecture、Support Matrix 与 CLI 四页整理插件目录、host/window 分工、Web tab 能力和 tern plugin 管理行为。

## [2026-10-17] ingest | Tern CLI 帮助行为
- Disposition: Update
- Raw: raw/tern/2026-10-17-cli-help-behavior.md
- Updated: Tern：TSP 与 browser 后端
- 要点：18 个命令确认支持 --help；部分 remote 与 serve 分支会把它当普通参数或执行实际操作，不能用于只读递归探测；中止后复查现有会话、pane 和插件目录无变化。

## [2026-10-17] migration | Tern 独立主题
- 将 wiki/omp-tips 下三篇 Tern 文章迁移到 wiki/tern，更新相互链接与索引；raw/omp-tips 的已提交原始材料保持原位不变。

## [2026-10-17] ingest | SOFA 官方 MCP：OMP 接入、维护与验证
- Disposition: New; Update
- Raw: raw/omp-auth/2026-10-17-sofa-http-oauth-session.md; raw/omp-auth/2026-10-17-omp-oauth-loopback-callback.md; raw/proxy-ops/2026-10-17-sofa-routing-and-validation.md; raw/agent-tooling/2026-10-17-chrome-cdp-existing-profile.md; raw/agent-tooling/2026-10-17-sofa-mcp-smoke-test.md
- Created: wiki/omp-auth/sofa-mcp-maintenance.md
- Updated: 三家宿主 MCP 配置、验证阶梯与凭据事故
- 要点：以单篇维护入口关联 OMP 配置及原生凭据、Clash 持久规则与运行状态、SOFA 权限和草稿管理；保留 OAuth 与调用成功及 ECONNRESET 失败证据。逐项工具测试确认接口调用与草稿生命周期，公开帖编辑、删除和持续稳定性未验证。原始摘录与文章均移除凭据、个人身份及私人代理标识；浏览器 CDP 仅记文档机制和本机未验证边界。

## [2026-10-17] ingest | TUIOS Web、安装升级与配置用户体验
- Disposition: New; Update; Disputed
- Raw: raw/terminal-multiplexers/2026-10-17-tuios-web-official-docs-and-installer.md; raw/terminal-multiplexers/2026-10-17-tuios-web-local-install-and-auth.md; raw/terminal-multiplexers/2026-10-17-tuios-web-standalone-and-sip.md; raw/terminal-multiplexers/2026-10-17-tuios-herdr-web-access-and-ports.md; raw/terminal-multiplexers/2026-10-17-tuios-local-config-snapshot.md; raw/terminal-multiplexers/2026-10-17-tuios-0.10.0-option-metadata.md; raw/terminal-multiplexers/2026-10-17-agc-tuios-config-tracking.md
- Created: wiki/terminal-multiplexers/tuios-web-and-updates.md; wiki/terminal-multiplexers/tuios-config-user-experience.md
- Updated: tuios workspace 与 session rail
- 要点：记录 Web 独立运行、sip 与 xterm.js 分工、gh 认证安装、更新职责、ttyd 端口冲突和远程安全；按当前配置与合法范围解释启动、布局、外观、输入、侧栏、通知和多客户端体验；保留旧右侧栏实测日期，并补入当前左侧栏配置。

## [2026-10-17] evidence review | TUIOS Web、安装升级与配置用户体验
- 首次检查 7 个 fidelity suspects：`Fetching latest release`、`55%`、`90%`、`30%`、`75%`、`2026-10-17`、`0.10.0`，0 个 evidence error。
- 修正 4 份本机 raw 的 Published 为 Unknown，并把官方安装脚本 raw 缩减为版本查询、release 下载、checksum 和安装目录摘录。
- `30%` 与 `75%` 在 raw 中只有数值配置项，文章已改用对应数值表述；`55%` 与 `90%` 有 raw 的百分比单位依据，恢复直接说明。
- 复检 5 个 suspects 均判为假阳性：`Fetching latest release` 是脚本及命令原文；`55%` 与 `90%` 来自当前值和百分比单位；`2026-10-17` 与 `0.10.0` 是采集日期和版本标识。
- 0 个 evidence error。2 个 unreferenced raw 为既有 omp-signature-verification backlog，与本次新增材料无关。

## [2026-10-18] ingest | Tern 升级辅助工具与验收边界
- Disposition: Update
- Raw: raw/tern/2026-10-18-tern-0.9.3-upgrade-and-patches.md
- Updated: Tern 网页字体修改与版本迁移
- 要点：0.9.3 原版字体无 CJK、时间 panic 实际复现；26 处调用点补丁与分层验收；替换路径不改变已运行进程，统一版本需重启 daemon 并重建 pane。

## [2026-10-18] ingest | OpenAI Decisions API：当前状态、请求格式与 GitHub Copilot 后端探测
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-10-18-openai-decisions-api-status-check.md; raw/ai-coding-agents/2026-10-18-copilot-decisions-endpoint-probing.md
- Updated: OpenAI Decisions API：当前状态、请求格式与 GitHub Copilot 后端探测（官方状态刷新至 10-18，Copilot 探测节补充 10-18 复测）
- 要点：官方 10-18 直读仍 public beta、GA 未宣布；changelog 新增 Oct 15 GPT-Live 原生 Decisions 集成、Oct 16 prompt-to-voice；SDK 示例新增图片输入、存在 Decisions Playground；Copilot `/v1/decisions` 复测基线模型与其他被测模型全部 `model_not_supported`（与 10-15 一致），Responses 路径多模型对照被测模型 A/B 返回 200 无 answers、被测模型 C 返回 400 `unsupported_api_for_model`；用量修正为 10-18 三次成功 Responses 推理。


## [2026-10-18] ingest | ADE 候选清单
- Disposition: New
- Raw: raw/agent-development-environments/2026-10-18-openhands-readme.md; raw/agent-development-environments/2026-10-18-herdr-readme.md; raw/agent-development-environments/2026-10-18-vibe-kanban-readme.md; raw/agent-development-environments/2026-10-18-t3code-readme.md; raw/agent-development-environments/2026-10-18-happy-readme.md; raw/agent-development-environments/2026-10-18-paseo-readme.md; raw/agent-development-environments/2026-10-18-gas-town-readme.md; raw/agent-development-environments/2026-10-18-openchamber-readme.md; raw/agent-development-environments/2026-10-18-ekko-studio-readme.md; raw/agent-development-environments/2026-10-18-claude-squad-readme.md; raw/agent-development-environments/2026-10-18-openrig-readme.md; raw/agent-development-environments/2026-10-18-mission-control-readme.md; raw/agent-development-environments/2026-10-18-tuios-readme.md; raw/agent-development-environments/2026-10-18-agent-deck-readme.md; raw/agent-development-environments/2026-10-18-cao-readme.md; raw/agent-development-environments/2026-10-18-bb-readme.md; raw/agent-development-environments/2026-10-18-toad-readme.md; raw/agent-development-environments/2026-10-18-agent-of-empires-readme.md; raw/agent-development-environments/2026-10-18-automaker-readme.md; raw/agent-development-environments/2026-10-18-codenomad-readme.md; raw/agent-development-environments/2026-10-18-nodeterm-readme.md; raw/agent-development-environments/2026-10-18-dmux-readme.md; raw/agent-development-environments/2026-10-18-ai-devkit-readme.md; raw/agent-development-environments/2026-10-18-jean-readme.md; raw/agent-development-environments/2026-10-18-fusion-readme.md; raw/agent-development-environments/2026-10-18-ccmanager-readme.md; raw/agent-development-environments/2026-10-18-orca-readme.md; raw/agent-development-environments/2026-10-18-orca-cli-overview.md; raw/agent-development-environments/2026-10-18-tern-architecture.md
- Updated: ADE 选型方法

## [2026-10-18] ingest | ADE Provider 源码复核
- Disposition: Update
- Raw: raw/agent-development-environments/2026-10-18-paseo-source.md; raw/agent-development-environments/2026-10-18-bb-source.md; raw/agent-development-environments/2026-10-18-ekko-source.md; raw/agent-development-environments/2026-10-18-t3code-source.md; raw/agent-development-environments/2026-10-18-nodeterm-source.md; raw/agent-development-environments/2026-10-18-openchamber-source.md; raw/agent-development-environments/2026-10-18-codenomad-source.md
- Updated: ADE 候选清单; ADE 选型方法
- 要点：Paseo 内置 OMP provider 且 Web agent row 显示 host；bb 注册 acp-omp 并以 omp acp 启动；Ekko 列出十四种 Coding runtime；T3 内置 Pi 与 ACP Registry；Nodeterm 无 Pi/OMP 内置项。

## [2026-10-19] ingest | backpass：把会话证据回灌到指令文件
- Disposition: New
- Raw: raw/harness-engineering/2026-10-19-backpass-agc-run-evidence.md
- 要点：输入会话来源与分析 harness 是两套独立选择，`--harness pi` 只影响输入；acpx 的 `pi` 经 pi-acp 启动上游 `pi --mode rpc`，与 OMP 无关；`omp acp` 可作为 acpx 自定义 agent，但 backpass 0.1.36 的覆盖允许清单不含自定义 agent，角色默认 effort 又必然触发覆盖，故 OMP 不能当分析工人；OMP ACP 会话公布 882 个模型，`openai/gpt-5.6-*` 不在其中，本机可用的是 `c8787/gpt-5.6-luna`、`c8787/gpt-5.6-sol` 与 `opencode-zen/deepseek-v4.1-flash-free`；抽样为近期加权粘性样本；缓存键不含模型，换模型须 `--force`。

## [2026-10-19] ingest | OMP 环境变量全量参考
- Disposition: New
- Raw: raw/omp/2026-10-19-omp-environment-variables-reference.md
- Updated: OMP TypeSafe env 变量边界、.env 加载链与 zen 免费 jev 接入（See Also 交叉引用，事实不动）
- 要点：官方 runtime reference 全文进 raw（HEAD 5d72f5d3f4），官网入口 omp.sh/docs/env（/docs/environment-variables 为 404）；wiki 文章落全量表（11 组 + 第 12 组源码补遗）；未收录变量经扫描预筛 169 个 test-only、批量分类 126 名（user_config 77 / instrument 31 / test_internal 16 / external 2）后收编；三处文档-源码校正（websocket 8 参数、PI_CODEX_CONCURRENT_SUMMARIES 上游注释、PI_AI_ANTIGRAVITY_VERSION 源码钉 2.19.1）；UA 伪装限 gemini-cli 与 google-antigravity 两 provider；本机 agent .env 已实测追加 PI_TUI_NATIVE=0。


## [2026-10-19] lint | 18 issues reported, 0 auto-fixed
- check_evidence.py 范围仅限新文章与级联文章：18 个 fidelity suspects 全部核为假阳性（doc 默认值数字、fenced code 摘录内的 0.83/1.67、日期与节号），0 个 evidence error，2 个 unreferenced raw 为既有 omp-signature-verification backlog。


## [2026-10-19] ingest | Gemini 3.8 Flash 经 Copilot 的缓存归零与恢复
- Disposition: New
- Raw: raw/prompt-caching/2026-10-19-github-copilot-model-hosting.md; raw/prompt-caching/2026-10-19-gemini-durable-cache-eviction.md; raw/prompt-caching/2026-10-19-gemini-cache-community-reports.md; raw/prompt-caching/2026-10-19-copilot-gemini-direct-backend-probe.md; raw/prompt-caching/2026-10-19-gemini-cache-local-chain-evidence.md
- Updated: Prompt Cache：前缀匹配与 cache key 的真实分工（See Also 交叉引用，事实不动）
- 要点：4139 历史显示同会话 Gemini 主对话 39 请求 3 次缓存读取量下降、GPT 6.1 Sol 排除首次 57 请求 0 下降（加权 98.65%）；逐跳排除 OMP（compactionEpoch 0、prunedAt 晚于低点）、Headroom（低点 compressed=0）、copilot-api（原样转发）；直连 Copilot 真实后端分两次运行——前置 2 次（独立 session，合计 input 188,782 / cached 90,029）与主实验 5 轮（新 session，合计 input 482,168 / cached 274,140，含暂停 4 分 50 秒后归零再恢复），7 次合计 670,950 / 364,169，本地链路非必要条件；归因倾向 Google 缓存保留/淘汰策略，接入路径未排除；结构化实验记录在 experiments/2026-10-19-gemini-38-flash-cache-drop-repro.md。

## [2026-10-19] lint | 3 issues reported, 0 auto-fixed
- check_evidence.py 范围限新文章与级联文章：3 个 fidelity suspects 核为假阳性（两处为本文自撰限定语、数字 0%/92% 在 OmniRoute raw 标题行可查；一处为既有 3.8 版本号），0 个 evidence error，2 个 unreferenced raw 为既有 omp-signature-verification backlog。

## [2026-10-20] ingest | Tern 官方文档全书入库
- Disposition: New（8 篇）+ Update（3 篇）
- Raw: raw/tern/2026-10-20-official-docs-concepts-guides-reference.md; raw/tern/2026-10-20-official-docs-protocol-chapter.md; raw/tern/2026-10-20-official-docs-scripts-elements-styles.md; raw/tern/2026-10-20-settings-schema-from-binary-strings.md
- Updated: Tern 官方文档地图; Tern 对象模型：包含关系、数量与生命周期; Tern 设置项全集; Tern 命令透镜（command lens）; Tern 插件能力全集; Tern Surface Protocol 官方规范要点; Tern 脚本与自动化面; Tern 视图元素与样式体系; Tern 插件架构与平台边界; Tern：TSP 与 browser 后端; Tern 设置存储位置
- 要点：官方文档站全书 82 页九分区（docs.stencil.so/tern，含 .md 单页与 print.html 单页版、SDK 仓库七个示例插件、社区 awesome-tern 列表）；新增八篇覆盖对象模型、设置 schema（本机 0.9.4 二进制内嵌结构体全字段提取）、命令透镜、插件九域能力、TSP 官方规范、脚本自动化面、元素与样式体系、官方文档地图；更新三篇补生命周期/预算/信任模型与官方协议章口径。

## [2026-10-20] lint | 本次新增/更新文章 0 issues reported, 0 auto-fixed
- check_evidence.py 全量扫描：tern 主题八篇新文章与三篇更新文章的 fidelity suspects 全部核为假阳性（原文逐字引句、更新日期、raw 内可查数字如 5522/100%），0 个 evidence error，2 个 unreferenced raw 为既有 omp-signature-verification backlog。

## [2026-10-20] ingest | Tern Inbox 特征行为
- Disposition: New
- Raw: raw/tern/2026-10-20-inbox-feature-evidence.md
- Updated: Tern 脚本与自动化面; Tern 官方文档地图
- 要点：`tern help dev` 的 world commands 段确认 inbox 四条命令（inbox / inbox go / inbox clear / inbox close）及行为说明；`tern inbox --help` 返回 No such file or directory，证实 inbox 无 CLI 子命令；binary strings 显示 macOS 默认键位 ctrl+cmd+h 标注为 "Opens the inbox."；用户报告 cmd+shift+I 也可打开，对应关系未确认；omp 发送协议与消息格式无证据，列为未验证项。

## [2026-10-20] ingest | omp 到 Tern inbox 的消息通道
- Disposition: Update
- Raw: raw/tern/2026-10-20-inbox-feature-evidence.md
- Updated: Tern Inbox 特征行为
- 要点：oh-my-pi 源码直读确认 omp 经 TERMINAL.sendNotification 发 OSC 99 转义序列到 pane 的 pty（Tern TerminalInfo 声明 notifyProtocol=Osc99），不经 TSP（TSP 动词集无 inbox/alert）；Tern 侧 OSC 99 → inbox 条目的转换逻辑仍未确认。

## [2026-10-20] ingest | Tern inbox 通道修正：排除 Herdr
- Disposition: Update
- Raw: raw/tern/2026-10-20-osc99-inbox-test.md
- Updated: Tern Inbox 特征行为
- 要点：用户澄清当前会话在 Tern web mode 跑 OMP，无 Herdr；`env | grep HERDR_` 确认无 Herdr 环境变量；此前把 Herdr 当作通知通道的推断不成立。差异假设改为：Tern web mode 对 shell 与 agent 块 pane 的处理差异、OMP 经 alert scenario 命令、或 OSC 99 需 hello 协商。

## [2026-10-21] ingest | Tern 确定性构建与迁移验收
- Disposition: Update
- Raw: raw/tern/2026-10-21-deterministic-build-and-portability.md
- Updated: Tern 时间 API 补丁与验收; Tern 网页字体修改与版本迁移
- 要点：固定 WABT 1.0.42 安装脚本实测通过（Linux x86_64、全新目录、tarball SHA-256 与双工具版本断言）；0.9.4 历史测试模块 sha256sum 与 recipe 固定 hash 一致。已观察真实输出：FontTools 2 项与同步 19 项 unittest 通过；`bun audit --json` 退出 0；真实 analyze 链路 panics33 为静态候选计数；`font_manifest.py` 真实生产退出 0，两字体 hash 与 0.9.4/0.9.5 证据一致。最终验收（bg27-bg30，receipt portability-smoke.json、real-page-smoke.json 及两份页面报告）：全量 Bun 测试 61 pass / 0 fail；故障注入 ENOSPC 27ms 拒绝且失败目录保留；bg19 测试模块 hash 失败后经根因修复（expected hash 未改），真实 0.9.4/0.9.5 build + check-build 锁定 SHA 匹配，复制包删除私有初始输入与首包后 fresh HOME 重建两 SHA 一致；assets 生成 site（7 文件 hash 核对 + deploy-manifest.json），verify-page 正常 6 passed/2 not_run（exit 0）、错误字体 hash 3 failed/3 passed/2 not_run（exit 1）；producer 七文件终值以 portable-0.9.5/build.json 为准重记（buildMjs `a14d9176…`）。源码事实入库：check-build 精确要求结构五项 passed（time_behavior/full_ui 允许 not_run）与时间六项 passed 且无 not_run 余量；构建清单绑定 7 个 producer 源码 hash（含 interface.mjs、package.json、bun.lock）；assets 绑定已验证 bundle candidate，verify-page 八项检查序列与 hash 错误路径。未验证：完整 GPU、mount、native desktop UI、其他物理机器与操作系统。

## [2026-10-20] ingest | Gemini 4 Argon 上下文缓存：隐式缓存的掉点现象与社区反馈
- Disposition: New
- Raw: raw/prompt-caching/2026-10-20-gemini-4-argon-cache-community-and-official.md; raw/prompt-caching/2026-10-20-gemini-caching-modes-official-docs.md
- 要点：Argon 仅支持 implicit caching（6,144 tokens 起，best-effort），不支持 explicit caching（报错 400），默认开启 durable caching（持久存储最长 24 小时）。社区报告各来源观察到的现象形态不同：AI Studio / Vertex Global 直连连续零命中（#189019）、OpenCode Go 命中率随时间段大幅波动（#55449）、Vertex 3.8 Flash 多轮会话中部分轮次归零（#43628）。Google 官方论坛确认正在排查。费用影响：按 token 计费入口上，掉缓存的未命中部分按标准输入价计费（比缓存价贵 10 倍），社区用户实测 Vertex 成本是 AI Studio 的 2.1 倍，有开发者称这种额外费用为 "Gemini Tax"。归因（推断）：Google 侧隐式缓存路由与持久化快照策略 > 接入路径路由与配置 > 客户端本地链路。

## [2026-10-21] lint | Tern 构建与跨机器手册证据校验
- Disposition: Update
- Raw: raw/tern/2026-10-21-deterministic-build-and-portability.md
- Updated: Tern 升级辅助工具与验收边界; Tern 跨机器补丁手册; Tern 时间 API 补丁与验收; Tern 网页字体修改与版本迁移
- 要点：四篇文章证据校验为 0 evidence errors；9 个数字标记逐项核对，小数耗时与 fenced code 中的版本、时间断言均有 raw 依据。本次新增三份 raw 均有文章引用；既有其他主题的 2 个未引用 raw 保持原样。双版本真实重建、删除初始输入后的 fresh HOME 复验、真实网页正常及错误字体 hash 路径全部已有实际输出；物理异机、其他 OS、完整 GPU/mount 与 native desktop UI 未验证。

## [2026-10-21] ingest | Tern 写流失败时取消输入等待
- Disposition: Update
- Raw: raw/tern/2026-10-21-write-error-input-cancellation.md
- Updated: Tern 升级辅助工具与验收边界
- 要点：定向回归先复现等待输入期间的真实 EISDIR 未立即结束处理、原始错误被替换；修正后关闭输入并终止输入子进程，保留首个失败原因与失败目录，清理错误不替换已有补丁断言。独立子进程回归检查 EISDIR、SIGKILL 与失败目录；全套 Bun 62 项通过，独立 Node 故障 smoke 在 19ms 内返回原始错误。最终源码真实重建 0.9.4/0.9.5 并完成 check-build，复制完整包、删除私有输入与首包后 fresh HOME 重建通过，原锁定模块 hash 全部不变；新包 assets 生成成功。receipt 为 tools/tern-maintain/artifacts/write-cancel-llvnoA/receipt.json。

## [2026-10-21] ingest | VS Code serve-web 的设置分层：浏览器 User 与 WSL Remote
- Disposition: New
- Raw: raw/vscode/vscode-settings-precedence-official.md; raw/vscode/2026-10-21-vscode-serve-web-remote-settings-source.md; raw/vscode/2026-10-21-wsl-machine-settings-snapshot.md
- 要点：serve-web 将请求 Host 作为 `remoteAuthority`，Web 客户端用户设置由浏览器 IndexedDB（`vscode-web-db`、`vscode-userdata-store`）提供；Remote 层通过 `RemoteUserConfiguration` 读取服务端 `settingsPath`，服务端返回 `userDataPath/Machine/settings.json`。本地用户配置与远程用户配置合并时远程覆盖本地；`window.title` 未声明 scope，注册表默认 WINDOW，`REMOTE_MACHINE_SCOPES` 含 WINDOW，`WORKSPACE_SCOPES` 含 WINDOW，`FOLDER_SCOPES` 不含 WINDOW，因此可写入 Machine 设置，Workspace 可写，Folder 不可写；Policy 最后生效。本机 Machine 设置 20 个键、956B，含 `${rootName}`；工作区与 Policy 是否覆盖未检查；服务端仍在下载更新，浏览器标签标题未观察。

## [2026-10-22] ingest | OMP task 工具中的 seance 历史会话咨询
- Disposition: New; Update
- Raw: raw/omp-background-agents/2026-10-22-task-seance-historical-consult.md; raw/ai-coding-agents/2026-10-22-kiro-api-gateway-landscape.md
- Updated: OMP task 工具中的 seance 历史会话咨询; Kiro 后端 API 给任意 agent 用

## [2026-10-24] ingest | Responses API WebSocket 模式与 OMP Codex 传输判定
- Disposition: New; Update
- Raw: raw/openai-api/openai-websocket-mode-guide.md; raw/omp-config/2026-10-24-omp-codex-websocket-transport.md
- Updated: OMP 环境变量全量参考
- 要点：通用篇记录 `response.create` 帧、`stream_id` 通道规则与每连接 16/32 上限、同通道先进先出、连接内内存缓存与 `previous_response_id`、`store=false` 兼容、60 分钟寿命与三条重连路径、四个错误码、SDK 版本门，条目全部来自 OpenAI 平台指南。OMP 篇记录 `stream.ts` 按 `api` 分派、三处开关与五步判定、状态函数与实际判定的用途区分、`responses_websockets=2026-02-06` 与 `responses=experimental` 的头差异、帧内信息走 `client_metadata`、致命错误触发 `disableWebsocket` 回退，范围为 OMP 客户端实现。Azure Foundry 文档本轮不收录。

## [2026-10-24] ingest | OpenAI Responses API Remote Compaction 对比与 CLAUDE.md 表达规则跨机器手册
- Disposition: New; Update
- Raw: raw/openai-api/2026-10-24-responses-compaction-docs-and-community.md; raw/harness-engineering/2026-10-24-claude-md-expression-rules-and-multi-turn-study.md
- Updated: OMP Compaction Methods & History URI Tool Support; Plain Language 技能：ASD-STE100 与 ISO 24495-1
- 要点：新建 `wiki/openai-api/responses-compaction-vs-normal-compaction.md`（区分 `normal compact`、`remote compact` 方式 A 独立无状态 `/responses/compact`、方式 B `/responses` 内联自动压缩及其 B1/B2 接续路径，说明 UI Transcript 与 Active Context 分离省 Token 机制、共有能力 vs 增量差异与锁死/黑盒代价、Kangwook Lee 提示词同源性研究与 Codex/Hermes/OMP 生态选型）与 `wiki/harness-engineering/agent-expression-coherence-and-claude-md-rules.md`（记录 7 类多轮表达混乱模式、微软/Salesforce 多轮退化数据、`skills.sh` 外部同类 Skills 安装量对比，以及 `~/.claude/CLAUDE.md` 第 100–170 行修改后完整定稿全文与新机器 3 步复刻手册）。级联更新 `compaction-methods-and-history-uri.md` 与 `plain-language-skills-asd-ste100-iso24495.md`。
## [2026-10-25] ingest | Skills CLI lock 核对与 skill 文案精度
- Disposition: Update
- Raw: raw/skills-cli/2026-10-25-global-skill-update-and-lock-audit.md; raw/agent-tooling/2026-10-25-skill-wording-precision-and-authorization.md
- Updated: skills CLI 性能模型; Plain Language 技能：ASD-STE100 与 ISO 24495-1
## [2026-10-25] lint | 363 issues found, 0 auto-fixed
- Scope: full wiki evidence check.
- Fidelity suspects: 358 (candidates; not confirmed mismatches).
- Evidence errors: 3.
- Unreferenced raw files: 2.

## [2026-10-25] ingest | Herdr 配置项与用户体验
- Disposition: New; Update
- Raw: raw/herdr-plannotator/2026-10-25-herdr-config-reference-and-local-snapshot.md
- Updated: Herdr + Plannotator 工具链全量 Reference; 终端图像协议支持矩阵
- 要点：新建 herdr-config-user-experience.md（talk behavior 风格，按主题/侧栏/tab 栏与外层标题/快捷键与临时工具/终端默认/通知与声音/会话恢复与历史/图像光标输入法/远程更新启动九维度，每节给当前值+可取值+体验含义），raw 含 config-reference.json 14 section/211 key 统计与抽样、configuration.mdx 原文片段、本机 config.toml 全文与 herdr config check 三组输出、OMP 集成与 multiplexer 证据。级联 toolchain-reference 第 2 节补 0.9.5 复核、第 379 行 experimental.kitty_graphics 别名优先级；image matrix 补 0.9.5 别名优先级与重启要求。blocked 上报、外层标题浏览器显示、新快捷键触发未验证。

## [2026-10-25] ingest | OpenAI Decisions API：GA 状态、请求格式与 GitHub Copilot 后端探测
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-10-25-openai-decisions-api-ga.md; raw/ai-coding-agents/2026-10-25-copilot-decisions-retest-and-payload-validation.md; raw/ai-coding-agents/2026-10-25-copilot-decision-routing-endpoints.md
- Updated: OpenAI Decisions API：GA 状态、请求格式与 GitHub Copilot 后端探测（官方状态改 GA、补 10-25 复测、新增 Responses 返回值辨析节）
- 要点：Decisions API 2026-10-22 GA（仍只支持 gpt-6-luna，题目上限 400，新增九项能力）；Copilot 上游 /v1/decisions 三次复测全拒、未随 GA 放行；Decisions 正文打 Responses 路径的 200 经未知字段对照证伪为普通文本生成；新建 copilot-decision-routing.md 记录 /auto 与 /models/session/intent、Auto 与 HydraFusion 边界、HydraFusion 地址未公开。

## [2026-10-25] ingest | Copilot 的决策路由端点与 Auto／HydraFusion 边界
- Disposition: New
- Raw: raw/ai-coding-agents/2026-10-25-copilot-decision-routing-endpoints.md
- 要点：新建 copilot-decision-routing.md；对外无 system-one 式决策 API，对内 /auto（请求 {prompt,tier}，响应 selected_model/session_token/expires_at/discounted_costs）与 /models/session/intent 题目固定；Auto 每请求选一模型、HydraFusion 选工作流并协调多模型（changelog 2026-09-30）；hydra_scores 归属 /auto/Auto V2，HydraFusion 独立上游地址未公开未确认。

## [2026-10-25] ingest | Copilot 是否跟进 OpenAI Decisions API：公开资料与最佳判断
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-10-25-copilot-decisions-follow-up-research.md
- Updated: OpenAI Decisions API：GA 状态、请求格式与 GitHub Copilot 后端探测（补充模型上架与独立 Decisions API 接入的日期对照、公开源码端点类型及最佳判断）
- 要点：OpenAI 与 GitHub changelog 均记录 2026-09-22 的模型发布/可用公告；OpenAI 于 2026-10-22 宣布 Decisions GA。VS Code Copilot 端点类型未列 Decisions；既有三次上游探测仅在各自测试条件下返回 model_not_supported。最佳判断是模型上架不自动带来新 API surface 接入，端点支持需单独开发，Copilot 产品优先级可能较低；原因非 GitHub 官方说明。

## [2026-10-25] ingest | 「不能证明」免责句式禁令与 Best Guess 替代规则
- Disposition: Update
- Raw: raw/harness-engineering/2026-10-25-cannot-prove-ban-and-best-guess-rules.md
- Updated: Agent 多轮表达一致性规则与 CLAUDE.md 跨机器配置手册; Watchdog Review Design; Plain Language 技能：ASD-STE100 与 ISO 24495-1
- 要点：`~/.claude/CLAUDE.md` 首句改为「兄台，久候了。」，新增去 AI 腔 Skill 调用组与「事实与判断陈述协议」（硬禁「不能证明」句式，改用最佳猜测/最佳解释 + 下一步验证）；`~/.omp/agent/WATCHDOG.md` 同步硬禁令并改写命令覆盖范围表述；`no-bs` 0.1.8（commit b2cf1ed）新增两项反模式；复刻指南改为只收录改动段落并补齐 4 个去 AI 腔 Skill 安装命令。外部来源为 Wikipedia `WP:AIDISCLAIMER`、Graphite Research、The Strategic Linguist、LessWrong `n=900`，属有限观察，未覆盖成因。

## [2026-10-25] ingest | 标准用户降低 Windows 物理内存占用的可达范围
- Disposition: New; Update
- Raw: raw/wsl-windows/2026-10-25-windows-working-set-page-lists-sources.md; raw/wsl-windows/2026-10-25-nonadmin-working-set-trim-measurement.md
- Updated: Windows 内存回收工具与 WSL swap
- 要点：新建 nonadmin-physical-memory-reduction.md（标准账户只能按进程清空自有进程工作集，句柄需 PROCESS_SET_QUOTA 与 PROCESS_QUERY_INFORMATION，按令牌所有者 SID 筛选；146 个本人进程清理成功、182 个打不开；3 秒「使用中」降 1,362 MB、工作集 3,726→556 MB，63 秒回到 2,296 MB 且使用中反超 657 MB；适用场景与定期清理无收益）。级联更新既有文章：Overview 与「正在使用腰斩」的页面去向由未测定改为已测定，新增「页离开工作集后的去向」一节（Modified 计使用中、Standby 计可用，账目口径引微软原文；四时间点实测表）。RAMMap Empty 五项名称与开关取自 RamMAP-Shortcut README 全文；五项的作用范围与权限要求无一手来源，4sysops 正文 403、Administrator's Reference 原页未取得，均按未核实处理。Priority 0 单项未测（StandbyCacheCoreBytes 与优先级编号的映射无出处）。

## [2026-10-25] ingest | 修正：可用内存口径与所有者条件
- Disposition: Update
- Raw: raw/wsl-windows/2026-10-25-page-list-mechanism-sources.md; raw/wsl-windows/2026-10-25-nonadmin-trim-measurement-addendum.md（前次两个 raw 已冻结，新增依据另起文件）
- Updated: 标准用户降低 Windows 物理内存占用的可达范围; Windows 内存回收工具与 WSL swap
- 要点：补入 MEMORYSTATUSEX 的 ullAvailPhys 定义（可用 = standby + free + zero，无需先写盘）、WPT 的 MMList 分类原文与 Modified Page Writer 写回后转入 Standby 的原文；两篇文章改为「清空工作集后可用立即上升约 1.36 GB、63 秒时低于基线 657 MB、提交占用本次未采集」。「标准账户只能操作自有进程」改为「本次脚本按 SID 筛选，API 只要求两项句柄权限、无所有者条件」。定期清理一段改为按页面是否长期闲置判断收益。

## [2026-10-25] ingest | 不确定性写法条款：缺少什么与下一步确认
- Disposition: Update
- Raw: raw/harness-engineering/2026-10-25-uncertainty-wording-clause.md
- Updated: Agent 多轮表达一致性规则与 CLAUDE.md 跨机器配置手册
- 要点：`~/.claude/CLAUDE.md` 事实陈述协议新增「不确定性的写法」：写清还缺哪项证据、它影响哪个具体判断、下一步用哪个文件或命令确认；事实陈述结束后不追加「不能证明」「不代表所有情况」这类泛化免责。复刻指南的协议代码块同步该条，第 8 类映射表补入分工，Raw 并列第三个 raw 文件。

## [2026-10-25] ingest | 表达规则复刻的 Skill 依赖与来源记录
- Disposition: Update
- Raw: raw/harness-engineering/2026-10-25-uncertainty-wording-clause.md; raw/harness-engineering/2026-10-25-expression-skill-dependency-sources.md
- Updated: Agent 多轮表达一致性规则与 CLAUDE.md 跨机器配置手册
- 要点：仓库允许直接更正已核实的 raw 错误，包括已提交文件；泛化免责句式无论在正文、句尾或独立段落都不使用。指南按实际启用的表达调用列出 11 项相关 Skill，`restating-complete-answers` 从 `cuipengfei/prompts` 安装；本机同源仓库的全部安装记录不作为复刻依赖清单。

## [2026-10-25] ingest | 按任务类型与授权范围选择验证方式
- Disposition: Update
- Raw: raw/harness-engineering/2026-10-25-task-scoped-verification-rule.md
- Updated: Agent 多轮表达一致性规则与 CLAUDE.md 跨机器配置手册
- 要点：用户级「工作流程」按任务类型选择验证方式；代码功能运行相关测试并验证实际行为，文档、规则和 skill 文案核对内容、格式、引用与示例一致性，对 skill 文案进行真实模型调用、付费 API 实验、压力测试或对照抽样须获明确授权。「别让 skill 改掉当前任务」保持原文，复刻指南记录完整条款、替换位置、逐字一致性检查与共享链接核对。

## [2026-10-25] ingest | Herdr 配置项与用户体验
- Disposition: Update
- Raw: raw/herdr-plannotator/2026-10-25-herdr-config-cli-reload-boundary-and-panel-priority.md
- 要点：补 CLI 与客户端重载边界（`herdr config` 仅 `check`/`reset-keys`，客户端显示类设置须界面 `reload config`，`herdr status client` 不报配置状态）；补 `ui.agent_panel_sort` 两模式，priority 先按 `tab_attention_priority` 档位降序（Blocked 4 / Idle+unseen 3 / Working 2 / Idle+seen 1 / Unknown 0），同档按 `last_agent_state_change_seq` 降序，稳定排序保底 workspace/pane 原顺序，issue #318 正文的同档描述以 v0.9.5 源码为准；补 `shell_mode=auto` 仅 macOS 登录 shell；补 `keys.command` 的 `description`、`HERDR_*` 变量、Windows `cmd.exe /d /c` 与 `prefix+o` 撞键。同日旧 raw 已冻结，新证据另起文件。客户端重载与 priority 运行时排序未实测。

## [2026-10-26] ingest | OMP /model 内置端侧模型目录（local-inference）
- Disposition: New
- Raw: raw/omp/2026-10-25-bundled-local-models-catalog.md
- Updated: OMP /model 模型浏览器：角色解析与 kind 过滤（补 See Also 反向链接）
- 要点：`local` provider 14 条目（`api="local-inference"` `base-url="local://inference"` `bundle="always"`，cost 全 0、`supports-tools #false`）；kind 分配（kokoro→tts、sherpa/whisper→stt、其余→tiny）；8 语言模型分工与 Qwen3 `onnxUnsupportedReason`（onnxruntime-node 不支持 RotaryEmbedding cache updates，仅 MLX）；sherpa 固定 `provider: "cpu"` 与 resolve URL 模板；kokoro 设备映射（wasm/webgpu 显式外全 CPU）；设备 14 值与 `[请求设备, cpu]` 回退（告警可闻、末档才抛）；缓存 `~/.omp/agent/cache/tiny-models` 且 `allowLocalModels=false`；2026-10-25 实测：`/usr/lib/wsl/lib/nvidia-smi -L` 见 RTX 3050 Laptop 4GB（驱动 580.88、CUDA Version 13.0、当时 818/4096 MiB 占用），`libonnxruntime_providers_cuda.so` 缺 CUDA 13 的 cublas/curand/cudart 而驱动层 libcuda 在，缓存目录不存在零模型已下载；HF blobs API 探测 14 仓逐文件字节，whisper sizeHint 60/190/600 与实测 81.1/253.3/763.2 及 kokoro ~100 注释 vs 92.9 的差异记录；条件式结论（default→CPU，cuda 在缺库时回退）代替已回退断言；显存容纳与常驻内存为推断并标注。

## [2026-10-26] lint | 3 篇范围校验 0 错误；全库 395 suspect 未逐判，3 个存量 evidence error
- 范围：wiki/omp/bundled-local-models.md、wiki/omp-config/model-browser-role-resolution.md、wiki/index.md
- 处理：首跑 28 suspects 逐条对照 raw 判定——模型名后缀、描述引文与设备文案均为 raw 原文摘录（假阳性），See Also 中「135M」来自另一篇文章且不在本 raw，已从链接注释删除；1.2–1.5 内存倍率是标注推断非事实。修正后范围重跑：27 suspects（全部假阳性）、0 evidence error；index.md/log.md 由校验器按设计跳过。
- 存量报告（与本次无关）：wiki/omp-signature-verification/ 下 index.md、log.md、omp-method.md 无 Raw 字段；raw/omp-signature-verification/ 两文件未被任何文章引用。未处置，等待人工决定。

## [2026-10-26] ingest | ThinkRail 与 JetBrains 的 ADE 版图
- Disposition: New; Update
- Raw: raw/agent-development-environments/2026-10-26-thinkrail-readme-specs-and-install.md; raw/agent-development-environments/2026-10-26-jetbrains-air-and-ade-landscape.md
- Updated: ADE 候选清单
- 要点：新建 thinkrail-and-jetbrains-air.md（ThinkRail 定位/形态/安装/命令行为/安全边界/WSL 实测；JetBrains ADE 版图：Air 2026-03 公开预览接管 Fleet 平台、Gateway WSL2 输出原生客户端、Projector 独立版暂停但技术仍在 Gateway 内、CodeCanvas 2025-10 宣布停止开发实例用到 2026-03-31、Junie 为 agent 非工作台）。候选清单增 ThinkRail 行（≈1200 stars，2026-10-26 快照，以 2026-10-25 发布的 nightly 作活跃证据）与 Air 桌面过滤行（无自托管 Web UI，浏览器模式为云端托管）。OMP 迁移上游 Pi 需检查认证/MCP 迁移并逐项核对扩展兼容性；OMP 经 ACP 接入 Air 未验证。

## [2026-10-26] ingest | 域名定向代理规则：把指定域名固定到代理组
- Disposition: New
- Raw: raw/proxy-ops/2026-10-26-domain-rule-clash-verge-rev.md
- 要点：前置 `DOMAIN` 完整域名匹配与首条匹配停止（Clash Verge Rev 界面文档、mihomo 文档）；规则第三项填组名时跟随组内当前节点、填节点名时锁定该节点，本机 `prepend` 两条即两种写法对照；界面「编辑规则」对应 `profiles.yaml` 的 `option.rules` → `profiles/UID.yaml` 的 `prepend`，生成配置为 `clash-verge.yaml`（627 条规则），同目录 `config.yaml` 的 `rules` 为空；controller `127.0.0.1:9097` 需 Bearer（裸请求 401），`/rules` 第 0 条即目标规则；WSL `mirrored` 模式、六个代理环境变量为空仍经 `198.18.0.2` 走宿主 TUN（`mode=rule`、`tun.enable=True`、`tun.stack=gvisor`），`127.0.0.1:7897` 在 WSL 内可达。连接命中仅一次隧道观察，未做重复测量；订阅更新后的规则保留来自文档说明，未做触发验证。

## [2026-10-26] ingest | 用 Anthropic thinking signature 判断网关实际服务的模型
- Disposition: New
- Raw: raw/omp-signature-verification/2026-10-26-anthropic-signature-source-review.md; raw/omp-signature-verification/real-opus5-signature.md; raw/omp-signature-verification/omp-parser-analysis.md
- 要点：signature 为 base64 protobuf，outer `{1: version, 2: envelope}`、envelope `{1: header, 2..5}`、header 含 field 6 模型与 field 8 块类型；`servedModelFromAnthropicSignature` 取 header field 6，空或超 128 字节或字符集不匹配 `^[A-Za-z0-9][A-Za-z0-9._:/-]*$` 时返回 undefined；`isAnthropicNarrationSignature` 只认精确 `narration`；版本 4 外层格式（`CAQS…`）的 header 无 field 6，解码得空；函数不校验密文部分的密码学有效性。本机样本 274 bytes、首字节 `0x08`、解析出 `claude-opus-5`。结构整理：原 `wiki/omp-signature-verification/` 的 index.md、log.md、omp-method.md 删除，文章迁入 model-gateway-mismatch 并改为合规 Raw 字段。

## [2026-10-26] ingest | OMP browser prelude 与 relay 架构
- Disposition: New
- Raw: raw/omp-tools/2026-10-26-omp-browser-prelude-and-relay-source.md; raw/omp-tools/2026-10-26-electron-uia-and-windows-accessibility-docs.md; raw/wsl-windows/2026-10-26-wsl-mirrored-loopback-and-desktop-capability-probe.md
- Updated: OMP 内建工具全集、会话暴露边界与内部地址空间; OMP 配置语义手册; CLI 子命令全量参考
- 要点：browser 是 eval prelude（`browser.enabled`/`browser.relay` 默认 false、`browser.headless` 默认 true）；八条顺位依次为 `app.cdp_url`、`app.path`、`app.relay`、`browser.relay`、`browser.cdpUrl`、Tern、cmux、受管 Chromium；relay 绑 `127.0.0.1:9224`，`/ext` 校验 token 与 `chrome-extension://` Origin，`/cdp` 与 `/json/*` 不校验，故安全边界只有 loopback 与账户隔离；扩展把地址固定为 `ws://127.0.0.1:${settings.port}/ext`，选项页无远端主机；Chrome 136 起默认数据目录不再接受远程调试开关，因此驱动日常浏览器只能走中继；下载目录由 OMP 通过 `Browser.setDownloadBehavior` 下发 `os.tmpdir()/omp-downloads-${tabId}`，`perTab` 为 true 时搬移 GUID 文件、false 时直接用事件路径，跨系统落点未实测；本机 WSL `mirrored` 下 Windows→WSL 9224 得 503、WSL→Windows 18082 得 `win-ok`，扩展握手与页面打开未验证。

## [2026-10-26] ingest | OMP computer prelude 与桌面自动化
- Disposition: New
- Raw: raw/omp-tools/2026-10-26-omp-computer-prelude-and-desktop-backends.md; raw/omp-tools/2026-10-26-electron-uia-and-windows-accessibility-docs.md; raw/wsl-windows/2026-10-26-wsl-mirrored-loopback-and-desktop-capability-probe.md
- Updated: OMP 内建工具全集、会话暴露边界与内部地址空间; OMP 配置语义手册
- 要点：`computer` 不是独立工具，`computer.enabled` 默认 false；AX 路径按控件操作、元素动作不需要截图，像素坐标取自最近一次同目标完整截图，AX 坐标是全局桌面坐标，两者禁止混用；原生层为 `DesktopSession`（持久、串行），Linux 走 AT-SPI over D-Bus 加 x11rb/XTest 或 libei/uinput/pipewire；`ax()` 上限 800 节点/深度 24，`find()` 上限 5000/24、默认返回 100、最多 5000，注册表 5000 溢出淘汰；Windows 后端用 UIA，坐标点击仅允许 Button/MenuItem/Hyperlink/CheckBox/RadioButton/TabItem，注释点名 WPF/WinUI 3/Tk/GTK 会丢投递式点击；Electron 需无障碍激活（Chromium 按 `WM_GETOBJECT` 检测，覆盖方式为 `--force-renderer-accessibility`、`chrome://accessibility`、`setAccessibilitySupportEnabled(true)`），Chrome 138 起 Windows 默认原生 UIA；Relay 无法接入 Electron 应用，Direct CDP 需应用开 `--remote-debugging-port`，VS Code 是否透传未验证；本机 WSL 探针为 backend wayland、capture false、ax true、0 显示器 0 窗口、110 个应用条目，因此像素路径不可用且看不到 Windows 宿主窗口。

## [2026-10-27] ingest | 代码智能工具全景与选型
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-10-27-codegraph-readme-and-source-excerpts.md; raw/agent-tooling/2026-10-27-semble-readme-and-source-excerpts.md; raw/agent-tooling/2026-10-27-graphify-v8-readme-and-source-excerpts.md; raw/agent-tooling/2026-10-27-code-intelligence-concepts-and-alternatives.md
- Updated: graphifyy 工作机制; codegraph 与 graphify 的分工边界
- 要点：新建 code-intelligence-tool-landscape.md（CodeGraph / Semble / Graphify 的机制核对、Tree-sitter/LSP/BM25/embedding/图/LLM/RAG 分层、七类相邻方案与编码 agent 选型）；graphify-mechanics.md 补 v8 源码快照；codegraph-vs-graphify.md 补横向对比入口。OMP find 对比沿用 2026-10-01 前源码快照，未复核当前入口。

## [2026-10-27] lint | 6 fidelity suspects found, 0 auto-fixed
- Scope: wiki/agent-tooling/code-intelligence-tool-landscape.md
- Handling: scoped evidence check reported 0 evidence errors and 0 unreferenced raw files. 6 fidelity suspects were reviewed as paraphrases or dated snapshot references, not exact-quote errors; none auto-fixed.
- Reconciliation: CodeGraph README direct read at commit `69af19ace270f2e940444d514de6dde971df12df` observed 916 lines; an earlier subagent report of 1058 lines remains recorded as an unresolved observation only. Total line count is not used as a fact.

## [2026-10-27] ingest | ai-memory：跨 agent 的长期记忆服务
- Disposition: New; Update
- Raw: raw/ai-memory/2026-10-27-ai-memory-readme.md; raw/ai-memory/2026-10-27-ai-memory-omp-integration-and-mcp-tools.md; raw/omp-mnemopi/2026-10-27-mnemopi-capture-and-llm-boundaries.md; raw/omp-mnemopi/2026-10-27-local-mnemopi-bank-stats.md
- Updated: OMP Mnemopi Consolidation 生命周期; OMP 记忆后端对比：Mnemopi vs Hindsight vs Sharpshooter; OMP Mnemopi Auto-Recall 注入机制; Mnemopi 数据模型与 Recall/Reflect
- 要点：新建 ai-memory-service.md（单二进制常驻 127.0.0.1:49374、markdown 加 git 权威源与 SQLite 派生索引、hook 级捕获含 16 KiB 与 2 KB 上限、默认零 LLM 与本地 384 维嵌入约 87 MB、claim-once handoff、OMP 侧 `install-mcp` 写 mcp.json 加 `install-hooks` 生成 ai-memory-omp.ts 并在 before_agent_start 注入 handoff；它不在 memory.backend 五值内，只能并行挂载）；mnemopi 侧补自动 retain 每 4 个用户轮、extract 标志、退出不提取、整合 llm_used 0、唯一模型调用在事实提取、分层打分默认 0.5/0.3/0.2 与首轮一次性注入。本机现状：OMP 18.13.1、agc 库 130908160 字节（working 1038 / episodic 171 / facts 4085）、ai-memory 未安装，ai-memory 运行行为未实测。

## [2026-10-27] lint | 11 issues found, 0 auto-fixed
- Scope: wiki/ai-coding-agents/ai-memory-service.md; wiki/omp-mnemopi/consolidation-lifecycle.md; wiki/omp-mnemopi/auto-recall-injection.md; wiki/omp-mnemopi/data-model-and-retrieval.md; wiki/omp-mnemopi/memory-backends-comparison.md
- Handling: 0 evidence error、0 unreferenced raw。11 条 fidelity suspect 逐条对照 raw 判定为假阳性：`2026-10-27` 与 `2026-09-26` 出自 raw 的 Collected/Sources 行（校验器跳过 metadata）；`4843`/`10770` 在 raw/omp-mnemopi/2026-09-21-mnemopi-data-model.md:222-238；`1506-15` 在 raw/omp-mnemopi/2026-09-06-mnemopi-auto-recall-injection.md:78；`1.0`/`0.8`/`0.7`/`0.6` 为同一 raw:69-72 的 VERACITY_WEIGHTS；`18.13.1` 在 raw/omp-mnemopi/2026-10-27-local-mnemopi-bank-stats.md:77 与该 raw 的 metadata；`0.65` 在 raw/omp-mnemopi/2026-10-27-mnemopi-capture-and-llm-boundaries.md:395。未改动任何数字。
- 顺带修正：auto-recall-injection.md 的旧行号 `state.ts:473-475`/`state.ts:481` 与新增段落的 `state.ts:628`/`671` 指向同一机制，已统一为当前源码行号，默认值引用范围改为 `settings.ts:290-306`。
- 摘录边界修正：raw/ai-memory 的第五节省改为 `DATA_HANDLING.md:21-33`，补齐段首句与结尾（请求地址与时间对 Hugging Face 及其 CDN 可见、请求不携带正文、可设 `embedding_provider = "none"` 或离线预置）；ai-memory-service.md 对应句子同步补全。重跑范围校验：0 evidence error、0 unreferenced raw，11 条 suspect 认定不变。

## [2026-10-27] ingest | workflowz 运行机制与跨 harness 编排
- Disposition: New; Update
- Raw: raw/omp-modes/2026-10-27-workflowz-runtime-source-excerpts.md; raw/omp-modes/2026-10-27-workflowz-live-pool-run.md; raw/ai-coding-agents/2026-10-27-cross-harness-orchestration-official-docs.md; raw/oh-my-openagent-omo/2026-10-27-mass-ulw-native-only.md
- Updated: OMP 工作模式与 Magic Keywords; AI Coding Agent 对比：真正独特优势（19 家）; OMO 5.0：独立版与插件版
- 要点：新建 workflowz 运行与生命周期、跨 harness 编排两篇；总览文章补 workflowz 的 workpool 与 agent handle 规则及 9 个直接配置项；专题文章另列 5 个继承的 subagent 设置（模型、服务层级、压缩阈值、账号池、空闲驻留）；跨 harness 文章映射 Claude Code subagents/agent teams、Codex subagents、OpenCode subagents、OMO task 与 mass ulw；OMO 文章补 mass ulw 独立版专属的源码证据。

## [2026-10-27] ingest | OMP subagent 并行度闸门与 autolearn 跳过条件
- Disposition: Update
- Raw: raw/omp-config/2026-10-27-omp-subagent-parallelism-gates.md
- Updated: OMP 配置语义手册; workflowz 运行机制与生命周期
- 要点：config-semantics 子 Agent 表更新为 2026-10-27 当前值（batch: true、maxConcurrency: 32、autoContinue: true、reminders: true、remindersMax: 2、eager: preferred），新增 subagent 并行度四道闸门节与 b750424/03d688c 历史记录；autolearn.autoContinue 补 6 个跳过条件；workflowz 专题补 maxInFlightRequests 与 async.maxJobs 交叉引用及 maxConcurrency 历史说明。

## [2026-10-28] ingest | Auto-Learn capture 管线与可观测产物
- Disposition: New; Update
- Raw: raw/omp-config/2026-10-28-autolearn-capture-pipeline-forensics.md
- Updated: OMP Managed Skills 生命周期; OMP 配置语义手册
- 要点：新建 capture 管线文章，记录分离 agent 构造与身份、提示词全文、触发六条件、产物三类（learn 记忆行、managed skill、无产物）；以 2026-10-27 本机一次运行的时间线作为正向证据；说明 `coding-agent-learn` 记录的查询方法与其内容未经复核的边界。

## [2026-10-29] ingest | awesome-harness-engineering 五个同名仓库对比
- Disposition: New
- Raw: raw/awesome-harness-engineering/2026-10-29-five-repos-coverage-audit.md
- Updated: GitHub 刷星检测工具调研; awesome-mcp-servers 通用 MCP 筛选（3472→320）
- 要点：仓库名完全等于 awesome-harness-engineering 的 5 个公开仓库，按星数（对数归一化）、维护（pushed_at 按天扣分）、覆盖（README 去重仓库数归一化）三项等权打分；记录自报 754 与实测 752 的跨分类重复构成、链接数与条目数两种覆盖口径差异、`^## ` 与 `^##+ ` 的标题计数差异。

## [2026-10-29] ingest | Tern 时间 API 补丁与验收
- Disposition: Update; Disputed
- Raw: raw/tern/2026-10-29-084-browser-panic-and-font-only-comparison.md
- Updated: Tern 网页 Markdown 中文触发无响应
- 要点：恢复 0.8.4 原版浏览器时间 panic 与 Maple 字体版响应超时记录；明确当时未打开 Markdown、心跳可用不等于渲染更新。0.9.6 原版同路径追加中文未复现冻结；正式部署只注入 Maple 字体，字体用于显示，不归因于冻结修复。

## [2026-10-29] lint | 7 issues found, 0 auto-fixed
- Scope: wiki/tern/time-api-patch-and-verification.md; wiki/tern/web-markdown-cjk-freeze.md
- Handling: 0 evidence error、0 unreferenced raw。7 条 fidelity suspect 已逐条对照 linked raw：时间断言数值与耗时来自原补丁和构建报告，邮件标题为原文摘录；均为校验器的小数提取或代码块排除造成的提示，未改动原始数值。

## [2026-10-29] ingest | AI Software Factory 概念与真工厂短名单
- Disposition: New
- Raw: raw/software-factory/2026-10-29-what-i-learned-building-an-ai-software-factory.md; raw/software-factory/2026-10-29-awesome-software-factories-local-options.md
- Updated: Factory Gate 参照标准; ADE 候选清单
- 要点：判据五要素与四类部署形态；三千星以上短名单按「自带可重复端到端工序」口径判定；OpenHands 92184、Multica 54233、Superplane 8379、Mission Control 6410（2026-10-29 API）；三家 README 关卡只到 guardrail / Aegis / review gate 一层，红绿前置与变异下限未展开。

## [2026-10-29] ingest | Factory Gate 参照标准
- Disposition: New
- Raw: raw/software-factory/2026-10-29-what-i-learned-building-an-ai-software-factory.md; raw/software-factory/2026-10-29-awesome-software-factories-local-options.md
- 要点：Goossaert 七阶段与 gate 检查清单；变异分数下限是「项目要求值」，文章未给通用分档；max_retries=3 与 hermetic 3+1 为作者自述。

## [2026-10-29] ingest | Tern 网页字体修改与版本迁移
- Disposition: Update
- Raw: raw/tern/2026-10-29-tern-0.9.7-font-only-deploy.md
- Updated: Tern 升级辅助工具与验收边界; Tern 跨机器补丁手册; Tern 时间 API 补丁与验收; Tern 网页 Markdown 中文触发无响应
- 要点：0.9.7 原版仍为两份各 11217 个字符映射、CJK 为 0；`panicFunctions` 总数 31，时间函数 `30815`（18 处）与 `30816`（3 处）合计 21 处。仅字体槽位 `9108400`、`9108424`，字节数 `20564496`、`20517844`。WASM 与 glue 保持官方字节，正式升级后四个 pane 保留，Windows Chrome 收到 18 个 WebSocket frame、`pageErrors` 为空。

## [2026-10-29] ingest | 浏览器复现判据修正
- Disposition: New
- Raw: raw/tern/2026-10-29-browser-reproduction-redraw-guard.md
- Updated: Tern 升级辅助工具与验收边界; Tern 跨机器补丁手册
- 要点：旧判据把 `driver command timed out: visible-interaction` 写成 `reproduced`；静态截图相同、DOM 选区相同、驱动超时都不构成冻结证据。改为 viewport 输入后检查 canvas 像素尺寸与 GPU 提交；真实 0.9.7 仅字体页由 `1280`×`720`／`328` 变为 `1360`×`760`／`334`。定向 22 项与全套 91 项测试通过。

## [2026-10-29] ingest | pstack 技能地图与行为（backnotprop/pstack@25abb38）
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-10-29-pstack-skill-graph-extraction.md; raw/ai-coding-agents/2026-10-29-pstack-skill-behaviors.md
- Updated: pstack 移植版生态全景; skill 系统的两种组织轴：pstack 与 mattpocock/skills 对照
- 要点：commit 25abb38（2026-10-29 main）实测 61 个 SKILL.md（skills/ 58 = 24 principle + 34 功能；automations/benny/skills/ 3）；60/61 设 disable-model-invocation: true（唯一例外 setup-pstack），typescript-best-practices 独有 paths；root 取 README:114-123 的 /setup-pstack、/poteto-mode、/poteto-help；13 类 442 条边、执行边 179 条，从三 root 可达 47 个注册技能，11 个只能用户直接点名，poteto-help 79 条斜杠提及单列为推荐；README「互不调用」名单与正文执行边矛盾（why→how、architect→how、blast-radius→4、ketchup→bro、ketchup-video→ketchup），以正文为准；本机 lock 56 条全中，tdd/teach 同名目录被 mattpocock/skills 占用未装 pstack 版，benny 3 个按设计不装；未做运行时路由探测。

## [2026-10-29] ingest | pstack 61 技能正文原文摘录
- Disposition: New
- Raw: raw/ai-coding-agents/2026-10-29-pstack-skill-behaviors.md
- 要点：61 个 SKILL.md 的逐字原文摘录（frontmatter、job 描述行、子代理角色与模型行、七问清单、输出合同、benny 硬规则），行为归纳编译进「pstack 技能地图与行为」，本 raw 仅存原文与行号。

## [2026-10-31] ingest | TUIOS 配置与用户体验
- Disposition: Update
- Raw: raw/terminal-multiplexers/2026-10-31-tuios-0.12.0-config-schema-and-persistence.md; raw/terminal-multiplexers/2026-10-31-tuios-agent-display-and-integration.md; raw/terminal-multiplexers/2026-10-31-tuios-config-prune-and-0.12.0-snapshot.md
- Updated: TUIOS 配置与用户体验; TUIOS Web 与安装升级; tuios workspace 与 session rail

## [2026-10-31] ingest | TUIOS 配置项全表（0.12.0）
- Disposition: New; Update
- Raw: raw/terminal-multiplexers/2026-10-31-tuios-0.12.0-list-options-full-json.md; raw/terminal-multiplexers/2026-10-31-tuios-project-tapes.md
- Updated: TUIOS 配置与用户体验

## [2026-10-31] ingest | TUIOS 交互配置与标题目录显示
- Disposition: Update
- Raw: raw/terminal-multiplexers/2026-10-31-tuios-interaction-settings-and-title.md
- Updated: TUIOS 配置与用户体验; TUIOS 配置项全表（0.12.0）; tuios workspace 与 session rail

## [2026-10-31] ingest | Plannotator Inbox 通知与标注面
- Disposition: New; Update
- Raw: raw/herdr-plannotator/2026-10-31-plannotator-inbox-product-page.md; raw/herdr-plannotator/2026-10-31-plannotator-inbox-cli-help.md; raw/herdr-plannotator/2026-10-31-plannotator-inbox-notification-impl.md; raw/herdr-plannotator/2026-10-31-plannotator-inbox-messages-guide.md; raw/herdr-plannotator/2026-10-31-plannotator-inbox-files-guide.md
- Updated: Plannotator agent tool 注入与 Quick Labels 机制

## [2026-10-31] ingest | Plannotator Inbox 与 OMP 接通
- Disposition: New; Update
- Raw: raw/herdr-plannotator/2026-10-31-plannotator-inbox-omp-session-evidence.md; raw/herdr-plannotator/2026-10-31-plannotator-inbox-mcp-guide.md
- Updated: Plannotator agent tool 注入与 Quick Labels 机制

## [2026-11-01] ingest | ttyd 配色与 TUIOS Web 后续使用
- Disposition: New; Update
- Raw: raw/terminal-multiplexers/2026-11-01-ttyd-tokyo-night-storm-url.md; raw/terminal-multiplexers/2026-11-01-tuios-web-runtime-graphics-and-font.md; raw/terminal-multiplexers/2026-11-01-tuios-agent-naming-sidebar-and-paging.md; raw/terminal-multiplexers/2026-11-01-tuios-disable-mouse-focus.md
- Updated: ttyd Tokyo Night Storm 配色链接; TUIOS Web 与安装升级; tuios workspace 与 session rail; TUIOS 配置与用户体验; TUIOS 配置项全表（0.12.0）; 终端图像协议支持矩阵; ttyd 前端编译模型与 xterm 版本锁定

## [2026-11-01] ingest | Copilot Gemini 缓存标记与 OMP 换窗/裁剪机制
- Disposition: New; Update
- Raw: raw/prompt-caching/2026-11-01-copilot-gemini-cache-control-and-hash-probe.md; raw/omp-config/2026-11-01-omp-experimental-rollover-and-prune-mechanics.md
- Updated: Gemini 4 Argon 上下文缓存：隐式缓存的掉点现象与社区反馈; OMP Compaction Methods & History URI Tool Support; OMP 配置语义手册

## [2026-11-02] ingest | OMP per-call model 与许可机制
- Disposition: New
- Raw: raw/omp-config/2026-11-01-per-call-model-official-definition.md; raw/omp-config/2026-11-01-per-call-model-local-grants-and-rejections.md; raw/omp-config/2026-11-01-agent-role-model-binding-example.md

## [2026-11-02] ingest | OMP tool_call 范围防护扩展：执行前阻断危险 Grep
- Disposition: New; Update
- Raw: raw/omp-mnemopi/2026-11-01-three-db-recovery-and-install.md; raw/omp-mnemopi/2026-11-02-grep-guard-extension.md
- Wiki: Created: wiki/omp-extensibility/tool-call-range-guard-extension.md; Updated: wiki/omp-mnemopi/sqlite-corruption-recovery.md; Updated: wiki/index.md
- 要点：`tool_call` 事件在参数准备阶段触发并支持 `block`/`reason`，扩展据此对 grep 搜索根与实际候选做范围判定，未注册 URI 与解析失败一律拒绝；验收为 23 项边界回归、6 项真实 ExtensionRunner 加 GrepTool 检查与 strace 内容读取证据；三库恢复安装记录补入损坏恢复文章，装后三项 `integrity/FK/FTS ok`，default 隔离 12 行、agc 隔离 4 行、history 隔离 0 行

## [2026-11-02] ingest | OMP 自定义 sub-agent：定义、工具名适配与验证
- Disposition: New; Update
- Raw: raw/omp-config/2026-11-02-custom-subagent-deployment.md; raw/omp-config/2026-11-02-subagent-smoke-test-selfreported-models.md
- Updated: OMP per-call model 与许可机制

## [2026-11-02] ingest | Tern 0.9.8 与 0.9.9 仅字体部署、描述符迁移与 CI 测试作用域
- Disposition: Update
- Raw: raw/tern/2026-11-02-tern-0.9.8-0.9.9-font-only-and-ci-scope.md
- Updated: Tern 网页字体修改与版本迁移; Tern 时间 API 补丁与验收; Tern 升级辅助工具与验收边界; Tern 跨机器补丁手册; Tern 索引条目
- 要点：0.9.8 起原版终端字体从 BerkeleyMono（11217 字符）换成 Ioskeley Mono Term（7564 字符，CJK 0），各 3 份副本共 6 个描述符；0.9.8 与 0.9.9 槽位地址完全不同，必须逐版本重测；`maple.mjs` 按 style 合并分配，6 条描述符只占两份内存。两版时间 `panicFunctions` 分别为 28 与 36，时间调用均为 22 处。CI 失败根因是 `bun test` 未限定 `working-directory`，从仓库根收集了 OMP 扩展测试；加限定后 run 41444309707 成功。重启后 `runtime.start` 因 PID 文件与 `web-token` 的 `wx` 创建而受阻，可用手工 daemon 加 `web serve --token` 启动。

## [2026-11-02] ingest | OMP builder 中间档与 OMO 吸收核查
- Disposition: New; Update
- Raw: raw/omp-config/2026-11-02-builder-balanced-and-selection-guidance.md; raw/omp-config/2026-11-02-omo-absorption-audit-and-remediation.md
- Updated: OMP 自定义 sub-agent：定义、工具名适配与验证
- 要点：中间档经三轮修正定稿为 balanced role（kimi-code/k3.1-pro）+ builder agent（thinkingLevel: medium）；`executor.ts:4646-4650` 的 selector `:level` 后缀优先于 thinkingLevel，故便宜 role 降 thinkingLevel 无效；`spawns: []` 仍会注入 task 工具，省略才真正没有；TTSR condition 扩展到回落到 `agent:"task"` 的 item 且不硬编码清单；OMO 5.1.57 核查后补齐 oracle（Metis/Momus/Oracle Triple）、librarian（年份门槛/permalink/恢复分支）、frontend（组件下限/设计系统/验收门）、qa（既有证据核查/产物引用）四份遗漏，builder 无遗漏；模型 fallback chain、双 reviewer 门、manualQa 矩阵与 tmux 通道因 OMP 无对应机制未照搬

## [2026-11-02] ingest | graphifyy 工作机制
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-11-02-graphify-omp-integration-contracts.md; raw/agent-tooling/2026-11-02-graphify-extras-and-visual-outputs.md
- Updated: graphify 的图谱产物形态与导出限制
- 要点：0.9.100 的 `install --platform` 有 23 个目标、无 `omp`，OMP 走三层（skill 写入 `~/.agents/skills`、MCP 写入 `mcp.json`、guard 用 `omp plugin install` 建符号链接）；guard 拦 bash/grep/read/glob，预算两秒与 256/64 KiB，fail-open，strict 由 `GRAPHIFY_HOOK_STRICT` 开启（TTL 默认 1800 秒、提醒上限 5）；新鲜度分工具类型，搜索只查存在、读取比对 mtime；MCP 十工具六资源，全支持 `project_path` 与热重载；skill 靠 `.graphify_version` 在非信息命令时自动刷新；`hook install` 除四个钩子还写 `merge.graphify.*` 与 `.gitattributes`；`needs_update` 只有 watch 写，只装 hooks 时文档变更无提示；watch 是前台阻塞循环无守护；extras 共 30 个，本机 receipt 为 svg/leiden/mcp/sql/postgres/chinese；可视化四类仅 graph.html 自动刷新，9663 节点折叠为 937 社区视图，两个 HTML 依赖 CDN，`export svg` 因标签含 `$$` 触发 mathtext 崩溃、可用 `text.parse_math=False` 绕过，265 秒产出 26.0 MB 且中文缺字形

## [2026-11-03] ingest | OMP agent.db 与 history.db：存储职责与索引级损坏修复
- Disposition: New; Update
- Raw: raw/omp/2026-11-03-agent-db-schema-and-cache-owners.md; raw/omp/2026-11-03-history-and-agent-db-index-repair.md
- Updated: OMP agent.db 与 history.db：存储职责、表归属与索引级损坏修复; Mnemopi SQLite 损坏恢复; OMP tool_call 范围防护扩展：执行前阻断危险 Grep
- 要点：`agent.db` 22 张表按建表模块三分（`sqlite-credential-store.ts` 凭据与缓存、`agent-storage.ts` 会话统计、`memories/storage.ts` 记忆流水线），`cache` 被 `session:sticky:`/`mcp_tools:`/`extension_startup:v1:` 三方共用且 TTL 均为 30 天，`usage_cost_history` 在已安装源码中无引用；`history.db` 含 `history`、`history_fts`、`session_titles`、`session_recaps`，`session-index.ts` 自述 per-session index tables in history.db；警告链为 `add()` 捕获后 `HistoryStorage add failed` 加一次性监听；两轮 history.db 损坏分开记录：第一轮 FTS5 blob 损坏（`history_fts` 29 条），第二轮为索引层（`idx_history_created_at` 条目数错误与 8 行缺项，`history` 7945 行、FTS 7946、`MATCH 'omp'` 返回 913，逐行扫描仅 113 缺失）；history.db 两轮均用恢复脚本（7946/208/453、隔离 0、`ids_reassigned` 0、装后 7949→7954）；agent.db 为索引层损坏（`cache` 784 行、键索引 786 条含 1300/1302/1303 重复与 3 条键错配、过期索引 787 条含 17 条陈旧），副本 `REINDEX` 加 22 表摘要比对后装、装后 548/548；REINDEX 只在 agent.db 验证，防护扩展受保护集合不含 agent.db 三件套；安装约束为持有者闸、安装前重新采集、源指纹比对、逐表摘要比对、原件 SHA-256 备份

## [2026-11-03] ingest | Tern 0.9.10 仅字体部署与副本结构波动记录
- Disposition: Update
- Raw: raw/tern/2026-11-03-tern-0.9.10-font-only-deploy.md
- Updated: Tern 网页字体修改与版本迁移; Tern 时间 API 补丁与验收; Tern 跨机器补丁手册; Tern 升级辅助工具与验收边界
- 要点：0.9.10 描述符回到单副本（2 条），slot `14894592`/`14894616`，pointer `11830987`/`13332951`，length 与 0.9.8/0.9.9 相同；Ioskeley 仍为 `7564` 字符、CJK 0。WASM `e308b39e…`、glue `fb4e5b7d…`、binary `02491523…`（`2ad447b`）。时间静态总量 33（`32208` 18 处＋`32209` 3 处）。site 目录重建前与 `deploy-manifest.json` 核对，确认 `verification/` 为空目录、无记录损失。正式服务经手工命令启动，HTTP 200，四个原 pane ID 保留；用户要求跳过视觉检查。

## [2026-11-03] ingest | OMP 会话内导航：/branch 与 /tree
- Disposition: New
- Raw: raw/omp-slash-commands/omp-tree-command-reference.md
- Updated: OMP 内置 slash 命令全表（v18.1.10 快照 82 条；2026-10-10 当前 blob core registry 85 条）
- 要点：两者都在当前会话文件内移动 leaf；`/branch` 取当前分支消息、打开覆盖最新约 600 条、`a` 展开全部、`f` 过滤、存在兄弟分支时左右键导航兄弟条、`navigateTree` 固定 `summarize:false`、用户请求草稿覆盖编辑器；`/tree` 用 `getTree`/`getLeafId` 打开五档过滤器，`default` 隐藏 `label`/`custom`/`model_change` 等簿记条目、`all` 才显示，仅含工具调用的 assistant 消息在所有档位隐藏，搜索按词元 AND 模糊匹配、预览 200 字符内；选中用户消息时 leaf 移到 `parentId`，草稿仅在编辑器为空时回填，`ask` 结果重开问题，当前 leaf 通常无操作；`branchSummary.enabled` 默认 `false`，`Shift+Enter` 直接摘要；`doubleEscapeAction` 取值 `rewind`/`tree`/`none`，默认 `rewind`，旧值 `branch` 迁移为 `rewind`；`/fork` 复制文件、`/resume` 换文件、`AgentSession.branch()` 新建分支会话

## [2026-11-03] ingest | OMP 配置语义手册
- Disposition: Update
- Raw: raw/omp-config/2026-11-03-provider-protocol-config-semantics.md; raw/omp-config/2026-11-03-config-current-values-and-sync-state.md
- Updated: OMP 配置语义手册
- 要点：18.16.0 provider 协议层配置项源码取证：cacheRetention 四值与 wire 映射（long + supportsLongPromptCacheRetention + promptCacheKey + 不支持 explicit breakpoints → 显式发 prompt_cache_retention:"24h"）、cacheWarming 只对声明 promptCache 寿命模型触发（TTL 来自 model.promptCache，无声明不调度）、openaiLiveSteering 三条件（GPT-6 + Codex WebSocket + 服务端 steer）、textVerbosity 写入门（officialEndpoint）、officialEndpoint 四消费点（verbosity、stateful 默认、leakedThinking 修复、图片预算门）、tools.format 取值与 inlineToolDescriptors 三态、task.file 校验与哈希记录；配置改动（inlineToolDescriptors:"on"、task.file:true、c8787 compat officialEndpoint:true + statefulResponses:false）引擎验证与条目同步

## [2026-11-03] ingest | Copilot 网关 cache retention 字段实测与 warming 不触发根因
- Disposition: New
- Raw: raw/copilot-gateway/2026-11-03-responses-cache-retention-field-probe.md; raw/omp-config/2026-11-03-provider-protocol-config-semantics.md
- 要点：8787 Responses 通道 12 模型中 7 个返回 200（6 GPT 回显 "24h"、mai-code "in_memory"）、5 个错误（2 Gemini 502、3 embedding 400）；gpt-6-luna 4856 token 双请求验证命中路径（首次 cache_write 4853、二次 cached 4853），其余 GPT 仅验证字段回显；cacheWarming 对无 promptCache 声明的自定义模型不触发，TTL 只来自 model.promptCache 不来自响应回显

## [2026-11-04] ingest | OMP 配置语义手册
- Disposition: Update
- Raw: raw/omp-config/2026-11-04-provider-config-claim-audit-and-runtime-probes.md
- Updated: OMP 配置语义手册; Copilot 网关 cache retention 字段实测与 warming 不触发根因
- 要点：六路只读核查后更新 provider 协议层配置文章与缓存实测文章；离线运行 `resolveModelPolicy`/`buildParams` 与 `CacheWarmer`，确认 `text.verbosity="medium"`、`store=false`、`prompt_cache_key` 独立于 `officialEndpoint`，并保存 warmer 调度矩阵（无 TTL 不调度、short 300 秒运行与空闲期可调度、long 3600 秒空闲停止、固定 86400 秒首次调度即触发一小时安全窗）；同步收紧 statefulResponses 与服务端存储/prompt cache 区别、图片预算与 verbosity 范围、文本工具方言不发送原生 tools、taskFile 审批与父历史边界、普通插话边界与 steering 拒绝语义；更正 response.steer 出处、Git 快照时点、dummy bearer 推广、8787 usage 与账单/TTL/字段来源边界；配置结论保持现值，不添加猜测 `promptCache.long: 86400`

## [2026-11-04] ingest | Technology Radar 的结构、留存规则与 Vol 33–35 Adopt 清单
- Disposition: New; Update
- Raw: raw/technology-radar/2026-11-04-thoughtworks-radar-vol35-and-adopt-lists.md; raw/agent-tooling/2026-11-04-apm-ast-grep-beads-harness-paths.md; raw/omp-config/2026-11-04-autolearn-autocontinue-disabled.md; raw/herdr-plannotator/2026-11-04-inbox-tool-disabled.md
- Updated: harness 接入工具的三条通道; OMP 内建工具全集、会话暴露边界与内部地址空间; Auto-Learn capture 管线与可观测产物; Plannotator Inbox 与 OMP 接通
- 要点：雷达 Vol 35 共 117 条（技巧 45、平台 22、工具 36、语言与框架 14），Adopt 11 条；三版 Adopt 合计 12/17/11，Vol 33 的 12 条里只有 Curated shared instructions 在 Vol 34 仍是 Adopt，Vol 34 的 17 条里只有 mise 留在 Vol 35；FAQ 默认规则是条目只出现一期、除非环位移动，TAB 可陈述理由保留，归档不更新；取数靠 content negotiation、象限 summary 页（含整象限）与 PDF 环位目录块，同一 URL 的 Tavily 返回 Vol 34 且无条目，原因未查证；工具侧记录 APM 的 9 个宿主（无 OMP）、ast-grep 引擎为 pi-natives 内的 ast-grep-core 0.39.9、Beads 的 14 个 bd setup 配方（无 pi/omp）与 AGENTS.md/MCP 两条接入路；配置侧记录 autolearn 关闭自动继续与生效边界（热重载未取证）、Inbox 两处开关关闭（环境变量 0 压过配置）

## [2026-11-04] ingest | Horizon 架构与部署方式
- Disposition: New
- Raw: raw/horizon/horizon-readme-and-config-reference.md; raw/horizon/horizon-github-actions-template-and-default-config.md; raw/horizon/github-actions-billing-docs.md

## [2026-11-05] ingest | 防御式免责表达的治理与规则强化
- Disposition: Update
- Raw: raw/harness-engineering/2026-11-05-anti-cya-disclaimer-governance.md
- Updated: Agent 多轮表达一致性规则与 CLAUDE.md 跨机器配置手册
- 要点：CLAUDE.md 事实与判断陈述协议重写为自然工程语言，有依据直接给判断，不反驳未提出的极端场景，证据不足只说证据能覆盖的范围，限制条件说一次不车轱辘话，禁止在判断后追加「不能证明」「不意味着」「不能得出」「并不能说明」「不足以说明」「不代表所有情况」等削弱句；WATCHDOG.md 同步约束 Advisor 自身严禁免责腔，并将主代理免责文风纳入日常巡查与正向改写示范。

## [2026-11-05] ingest | 主代理与 Advisor 共用的反免责表达标准
- Disposition: Update
- Raw: raw/harness-engineering/2026-11-05-shared-anti-cya-checklist.md
- Updated: Agent 多轮表达一致性规则与 CLAUDE.md 跨机器配置手册; Watchdog Review Design
- 要点：CLAUDE.md 与 WATCHDOG.md 改为共用 6 条正面清单（回答所问、结论旁写证据与运行条件且常规输出不写成「这证明了……」、保留影响结论的反面事实、信息不足仍给判断、限定只讲一次、验收如实交代），禁用短语统一为同一组 10 项；WATCHDOG 在 concern/nit 判级表补齐对应钩子；清掉会诱导免责文风的写法（CLAUDE.md 的 Mock「仅证明」、比较标签、未找到/未验证并列、默认暴露不确定性及结尾口号，WATCHDOG 的「不要猜」）；两篇相关 Wiki 与复刻指南同步。

## [2026-11-05] ingest | Beads 的安装与运行面
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-11-05-beads-install-runtime-command-surface.md
- Updated: harness 接入工具的三条通道; Beads 1.3.4 的命令面与帮助树结构; 持久任务库与会话 todo 的分工
- 要点：标准安装只取一个内含 Dolt 引擎的 bd 二进制，独立 Dolt 只在同步与 server 模式出现（2.6.0+）；安装脚本校验 checksums.txt，npm postinstall 不校验；beads-mcp 固定三个直接依赖，本机 CPython 3.14/Linux x86_64 闭包 69 个 wheel 约 17 MB；本机 bd 1.3.2 为手动 release 二进制，2026-11-05 升级到 1.3.4；buntoolbox Docker 固定 1.3.2 并安装，WSL 脚本只检查版本，uv-bun 不含 bd；1.3.4 递归帮助 299 页（120/172/7；一级含 bd 根）；任务系统按生命周期、共享范围、依赖与审计需求分工。

## [2026-11-05] ingest | 反免责规则的推断判级与按任务验证复查
- Disposition: Update
- Raw: raw/harness-engineering/2026-11-05-shared-anti-cya-checklist.md
- Updated: Agent 多轮表达一致性规则与 CLAUDE.md 跨机器配置手册; Watchdog Review Design
- 要点：复查两份规则后补四组执行条款——WATCHDOG 继续检查条件扩到推断写成已核实事实、编造执行结果、与现有证据冲突；CLAUDE.md 删除强制解释不适用准则，改为只列实际应用的准则与动作结果；完成报告与验证要求按当前任务分派，代码检查测试与运行行为，文档与 skill 文案检查内容、格式、引用和示例一致性，模型实验须授权；改写示范改为定位原句并给出只使用现有证据的替换文本。共用清单第 6 条与 concern/nit 钩子同步。

## [2026-11-05] ingest | Tern 0.9.12 仅字体部署与 Geist 字体观察
- Disposition: Update
- Raw: raw/tern/2026-11-05-tern-0.9.12-font-only-deploy.md
- Updated: Tern 网页字体修改与版本迁移; Tern 时间 API 补丁与验收; Tern 跨机器补丁手册; Tern 升级辅助工具与验收边界
- 要点：0.9.12 原版新增 Geist UI 字体（728 字符、CJK 0），四个字体全部无 CJK 覆盖；终端等宽描述符仍为单副本 2 条，slot `14896052`/`14896076`，pointer `11832447`/`13334411`，length 与 0.9.10 相同。WASM `4bf8955a…`、glue `02fc147f…`、binary `7983d66f…`（`e498b49`）。时间静态总量 31（`31889` 18 处＋`31890` 3 处），与 0.9.7 数值持平。`verify-service` 六项与 `verify-page` 六项 applicable 全过，进程 `matchesInstalled` true，四个原 pane ID 保留，HTTP 200。WSL 本机 headless Chromium 的 `requestAdapter()` 在三种 GPU 开关组合下均返回 null，真实 mount 记 `not_run`。0.9.11 未部署。

## [2026-11-06] ingest | bd init auto-commit 陷阱
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-11-06-beads-init-auto-commit-and-prime-behavior.md
- Updated: Beads 的安装与运行面
- 要点：bd init 1.3.4 默认自动 git add + git commit，无 --no-commit；#5654 staged 文件被卷入、#3495 reinit-local 无 opt-out、#1989 讨论默认开启；bd prime 空库时输出 0 字节退出码 0。

## [2026-11-06] ingest | Headroom 0.42 设置项地图
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-11-06-headroom-042-settings-survey.md
- Updated: Headroom 版本升级与兼容性（0.39 / 0.41）
- 要点：63 字段 11 组（basic 16 / advanced 47）；settings.json → 环境变量 → 运行时三层合成，CLI 固定项无提示；五组无效配置（rpm、memory、Read maturation、预算、extensions）；`mcp__` 别名需三段才展开，裸名 `codegraph_explore` 对 `mcp__codegraph_explore` 不命中；schema 压缩记 tokens_saved、延迟加载记 tool_saved；/stats 与 savings 只计 HTTP，日志实算 3,930 请求、1.76%。

## [2026-11-06] ingest | Responses API 工具 schema 延迟加载
- Disposition: New
- Raw: raw/responses-api/2026-11-06-tool-search-defer-loading-probe.md
- 要点：`tool_search` 与 `defer_loading` 必须成对（单独 400）；三道注入门（≥12 工具、客户端非 codex/opencode、模型 ≥5.4）；实测 4,949→3,601（27%）、极小工具集反亏 356；服务端执行搜索，单轮多 266 token；cached 读数随调用顺序变化；OMP 对搜索条目处理未验证。

## [2026-11-06] ingest | Reason Network：跨机器的 agent 团队目录与消息总线
- Disposition: New
- Raw: raw/agent-tooling/2026-11-06-reason-network-team-agent-network.md
- 要点：定位是跨人跨机的会话目录加消息总线，目录为核心；对象为 team/person/machine/session，person 不是消息地址；投递层级 push/turn/pull 按各 agent 的输入机制划分；成员靠签名名册与邀请，陌生机器看不到团队是否存在；默认用 n0 地址查询与 Reason 中继，自建中继后不接触 n0；限额 64 KB、10 个文件 256 KB 合计 512 KB、离线一天、回执七天、全连接约 50 台；M0–M3 完成，M4 未开始。

## [2026-11-07] ingest | 课程概念 ↔ OMP 机制映射
- Disposition: New; Update
- Raw: raw/geekbang-agent-harness/2026-11-07-lessons-22-30-and-closing.md; raw/omp/2026-11-07-omp-mechanisms-for-course-mapping.md; raw/omp/2026-11-07-dual-sided-review-and-gap-evidence.md
- Updated: wiki/harness-engineering/dual-loop-steering-model.md
- Created: wiki/omp/course-concepts-omp-mapping.md
- 要点：补齐课程 22–30 讲与结束语（人的介入/自我改进/Loop Engineering/多 Agent/内部 Harness/Agent First Workspace/写课实例/遗留系统实战）；修正「自我纠正=ReAct」「按架构压缩归属」「23 讲只写 learn+omfg」「结束语三层闭环」等错配；新增全课概念五层结构与六类关系网络；新建 33 篇正文逐项 OMP 映射文章；七项候选缺口经源码反证定性为 6 项部分对应 + 1 项真缺口（通用执行期低置信度自动升级人工）；补录 RULES.md 管线差异、TTSR 三触发器、五种 memory backend、checkpoint/rewind 非 Git 边界、/ratchet 与 /autoresearch 等 OMP 一手证据。

## [2026-11-02] ingest | OMP 模式系统指令与 Vibe fast/good 映射
- Disposition: Update
- Raw: raw/omp-modes/2026-11-02-vibe-fast-good-model-mapping.md; raw/omp-modes/2026-11-02-mode-system-instructions.md
- Updated: OMP 工作模式与 Magic Keywords
- 要点：新增各模式系统指令对照段（plan/vibe/goal/orchestrate/workflowz/loop 六模式）；orchestrate 的 10 条规则、7 步 workflow、7 条 anti-patterns 逐条列出；Vibe fast/good 固定映射 fast→sonic、good→task；agentModelOverrides 按 agent 名生效，Vibe 与普通 task 共享，无法只改 Vibe

## [2026-11-07] ingest | 同名 skill 的遮蔽与选型：tdd、teach
- Disposition: New; Update; Disputed
- Raw: raw/ai-coding-agents/2026-11-07-tdd-teach-dual-repo-versions.md
- Created: wiki/ai-coding-agents/same-name-skills-tdd-teach.md
- Updated: skills CLI 性能模型; pstack 技能地图与行为; skill 系统的两种组织轴
- 要点：pstack 与 mattpocock/skills 各有 `tdd` 与 `teach`（pstack 3143/5623 B，matt 3629/9733 B，HEAD f104aa8 与 4ae2317）；锁定文件一个名字只有一条、磁盘只有一个目录，只看本地无法发现重名；`teach` 已换为 pstack 源（lock source/skillPath 与字节 5623 均核对，目录只含 SKILL.md），`tdd` 保持 matt（含 tests.md 2214 B 与 mocking.md 1481 B）；安装模式三支判定与共享存储 `~/.agents/skills`；组织轴文章「skill 名几乎不重叠」标为 Disputed。

## [2026-11-07] ingest | OMP bash 命令行折叠标记与 /dev/null 语义
- Disposition: New
- Raw: raw/omp-tools/2026-11-07-omp-bash-shell-viz-idioms-source.md
- Created: wiki/omp-tools/bash-shell-visualization-idioms.md
- 要点：`🔇 out`/`🔇 err`/`🔇 silent` 分别对应 `>/dev/null`、`2>/dev/null`、`&>/dev/null`，`+err` 对应 `2>&1`，分支在 `redirections` 里按 `/dev/null` 字面量与 fd 判定，`idioms` 层默认 true。渲染实测 20 余条命令，`rtk ps -p 2694951 >/dev/null 2>&1` 复现为 `rtk ps -p 2694951 🔇 out +err`。丢弃验证：`echo hidden-line >/dev/null` 不出现在工具结果。命令文本先经 `rtk.ts` 扩展 `rtk rewrite` 改写 `event.input.command`，6 次调用里 2 次带重定向均原样保留，未新增或删除重定向。源码在 `v18.18.0` tag 取证（本地 clone 为 18.14.1，工作树与历史均无此字面量）。未验证：终端字体、关闭 `display.shellVisualization` 后的界面、`↻`/`↳`/`┌` 的实测。

## [2026-11-07] ingest | OMP 界面图标：三档 symbolPreset 与 Glyph Protocol
- Disposition: New
- Raw: raw/omp/2026-11-07-omp-symbol-presets-and-glyph-protocol-source.md
- Created: wiki/omp/symbol-presets-and-glyph-protocol.md
- 要点：`symbolPreset` 取值 unicode/nerd/ascii，默认 unicode，本机为 nerd；277 个符号键分 24 类；nerd 档只把图标类换成私有区码位，制表符与进度条仍用 Unicode；`glyph-bundle.json` 收 270 个轮廓，来源 JetBrainsMono NFM Regular 2.304（Nerd Fonts 3.5.1），upm 1000、aw 600、lh 1320；Glyph Protocol 用 APC `25a1` 四动词握手，只接受三段私有区，确认码位 0xf0d57（icon.omp）；`🔇` 是标准 emoji U+1F507，与 emoji 短码表 `mute` 同源但独立于图标预设。未验证：三档切换的界面效果、字形注册的实际握手、277 键逐键齐备。

## [2026-11-07] ingest | ttyd xterm.js 渲染色块与渲染器选择
- Disposition: New; Update
- Raw: raw/terminal-multiplexers/2026-11-07-chromium-gpu-driver-bug-list.md; raw/terminal-multiplexers/2026-11-07-ttyd-xterm-renderer-corruption.md
- Created: wiki/terminal-multiplexers/ttyd-xterm-renderer-corruption.md
- Updated: ttyd-frontend-compilation
- 要点：色块症状对应 WebGL 字形缓存损坏，resize 触发整屏重绘自愈；ttyd 1.7.7 `rendererType=webgl/canvas/dom` 与 Console 加载日志、URL 参数覆盖；本机切 canvas 成功且 Chrome `Canvas: Hardware accelerated`（Skia Graphite/Dawn/D3D11）；Chromium 台账 entry id 17（仅 os:win）与 id 165（仅 gl_vendor NVIDIA）均无 driver_version 区间，驱动升级不摘 workaround；驱动 580.88（2025-07-27）→ 官网最新 621.14 WHQL（2026-11-04）；待验证分支：canvas 复发时 `enableSixel=false` A/B、驱动升级后回验 webgl。未验证：色块根因在本机的最终定位、621.14 实测效果、sixel 嫌疑的 A/B 结果。

## [2026-11-07] ingest | agent-browser 与 chrome-devtools MCP：能力、生态位与接入边界
- Disposition: New
- Raw: raw/agent-tooling/agent-browser-and-chrome-devtools-mcp-sources.md; raw/wsl-windows/2026-10-26-wsl-mirrored-loopback-and-desktop-capability-probe.md
- Created: wiki/agent-tooling/agent-browser-vs-chrome-devtools-mcp.md
- 要点：两工具同为 CDP 与无障碍树文本快照循环（agent-browser 以 `@e1` ref 驱动，chrome-devtools-mcp 以 uid 驱动并写明快照优先于截图）；agent-browser 独有委托安全三层加人工审批、pdf/record/diff、stream/dashboard、独立 daemon 会话（默认一小时无命令退出，保存状态以配置 session persistence 为前提）、Lightpanda/Obscura/iOS Safari、五家云端 provider、Linux `--with-deps`、skill 与 CLI 版本对齐、点击被遮挡/隐藏/禁用时诚实失败；chrome-devtools-mcp 1.12.0 独有性能 trace + Insight + CrUX、14 个堆快照工具、logpoints 与 source-mapped console、CSS 级联检查、Lighthouse、fill_form、isolatedContext、精细 emulation、WebAuthn/PWA/扩展/WebMCP 旗标（PWA 仅 pipe 连接、WebMCP 需 Chrome 150+ 开旗标）、service worker 求值、usage statistics 与 CrUX 发送默认开；本机 chrome-devtools 条目 enabled:false 指向 9333（23:38 检查无监听）、agent-browser 未安装，启用两路（去 --browserUrl 走自动启动，或外接调试端口 Chrome）；WSL mirrored 与回环以新 raw 现录 wslinfo 输出加 wsl-windows 旧 raw 的 win-ok 实测双证。未验证：遮挡报错语义、auto-connect 跨 WSL 发现、agent-browser 实际安装与连接。

## [2026-11-07] ingest | Webtop 移植到 WSL：组件、偏离与原因
- Disposition: New
- Raw: raw/webtop/2026-11-07-wsl-webtop-architecture-and-evidence.md
- Created: wiki/webtop/webtop-on-wsl-architecture.md
- 要点：固定上游为 Selkies 2.2.1（commit d6b9351、deb 2.2.1-1~ubuntu26.04、SHA-256 69e0f74）、Pixelflux 2.2.3、Pcmflux 2.2.1、Webtop 配置基准 f33b8d0、selkies-layers f573a4c；宿主为 Ubuntu 26.04 amd64、KWin 4:6.6.6-0ubuntu0.1、Qt 6.10.2+dfsg-7，补丁按宿主 ABI 构建（build_id cc7e51e、libkwin.so.6 SHA-256 d9a4a76）；WSL 侧差异是原生安装替代镜像、私有 D-Bus/XDG/音频、普通 kcminit、`--library-path` 显式 loader 加 KWIN_FORCE_OWN_QPA=1（上游 QPA 工厂在程序路径不含 kwin_wayland 且未设该变量时返回 nullptr）、`/tmp/.X11-unix` 只读 tmpfs 的会话 bind mount 与精确恢复、静态 systemd 单元按 cgroup 管理；验收读数为运行 11 项、访问 7 项、Python 167 项、Bun 24 项，2166 包与 11 服务/5 配置身份精确不变；CPU 编码依据与帧率未测量，21 项视觉待用户。

## [2026-11-07] ingest | 免登录本机桌面入口：去掉认证与 TLS 之后剩下什么边界
- Disposition: New
- Raw: raw/webtop/2026-11-07-webtop-passwordless-http-cutover.md
- Created: wiki/webtop/passwordless-loopback-desktop-access.md
- 要点：入口成立三条件为 `bind=127.0.0.1` 加 `port=8080` 的单一 IPv4 回环监听、Selkies 显式 `--enable-https=false` 与 `--enable-basic-auth=false` 且不传证书参数、运行 profile 精确七字段且不含用户名与认证开关；剩余控制只有回环地址，本机可连该端口的进程即可驱动桌面并访问用户可见文件；维护侧仍有效的是普通用户权限、restore 在任何停止与写入前校验七字段 profile（旧记录 20261107T140937 被拒且服务状态、文件、记录目录 mtime 与 2166 包均未变）、远端来源继续 HTTPS 与 SHA-256/provenance 校验；停止后 systemd 不再提供 MemoryCurrent 与 CPUUsageNSec，报告两项为 null、`unit_resources=not_run`、整体 blocked，9 项必要清理单独 passed；验收要求正面成功（根 200、上传字节、下载 SHA-256、WS handshake 与 MODE），401 与 404 不算覆盖；Windows 侧匿名请求 200 且无 WWW-Authenticate，TLS 尝试返回 RECORD_LAYER_FAILURE，apply 记录 20261107T145751、当前配置恢复记录 20261107T150052。

## [2026-11-08] ingest | Selkies 指针尺寸链路与浏览器时序（HiDPI 嵌套会话）
- Disposition: New
- Raw: raw/webtop/2026-11-08-selkies-cursor-scaling-chain-investigation.md
- Created: wiki/webtop/selkies-cursor-scaling-chain.md
- 要点：指针消息线格式 `cursor,<JSON>`（substring(7)、无 await）与 WebRTC `{type:'cursor',data:…}` 同构；字段语义 curdata/hotx/hoty/handle（0 隐藏），width/height 前端不读取；前端 canvas 分支 buffer 取 ImageBitmap 实际像素、CSS 尺寸与热点 ÷ density、移动只改 translate，CSS 分支（use_browser_cursors）image-set 按密度归一而 fallback 不归一；density 取「视频流像素 ÷ 页面 CSS 尺寸」最大值并退 `_streamDensity`/`useCssScaling?1:devicePixelRatio`，DPI 属桌面 theme 按 `devicePixelRatio×96` 向 25% 档位取近；服务端两条指针来源为 Pixelflux named default 24px（Cursor::load 默认 24、get_sprite 只按 size、不乘输出 scale）与嵌套 Sway surface 原始 buffer 像素（只按 cap 缩小），Smithay 在指针进出 client surface 时发 default、同 focus 内移动只有 motion，wlroots 在 attach/commit 后发 `wl_pointer.set_cursor`；已证实两处浏览器时序缺陷：旧解码迟到覆盖新图（期望宽 48 实际 24、CSS 12px）与 hide 被 pending 解码覆盖（期望 none 实际 block）；本机 scale 2、2744x1724、1372x862、Main/Sway/Selkies PID 3437236/3437320/3437254，viewer 被动采样 20 秒与 120 秒合计 1 条 48x48/hot6,2/handle 1779104401/前缀 b4f9b4f5b370c66b；根因 unconfirmed，Chrome 156.0.8078.80 无调试接口未取得浏览器 ground truth，写入阶段基于用户确认恢复收口。

## [2026-11-08] ingest | i3 Sway 变体的配置错误横幅：重复键位与修复
- Disposition: New
- Raw: raw/webtop/2026-11-08-i3-banner-fix-and-acceptance.md
- Created: wiki/webtop/i3-sway-config-error-banner.md
- 要点：i3 Sway 变体（与 KDE 变体单端口 8080 互斥切换，bd wsl-webtop-us2）页面顶部红色 error in config file 横幅由 swaynag 呈现，触发为 `Mod4+Return` 重复产生的 binding overwrite；修复后唯一定义 `bindsym $mod+Return exec /usr/bin/st`（upstream.json 要求保留唯一快捷键、`$term` 变量与系统终端备选、完整默认键位、Mod4 修饰键、wmenu-run 启动器等），独立 headless `sway --validate --debug` 无 ERROR/Overwriting；native IPC 对同 PID reload 成功、swaynag 退出，Main PID 3437236 与 Sway PID 3437320 保持；42 相关测试、native 11 项与 HTTP 7 项通过，原包/baseline/用户环境保持；capture 收据 20261108T032036-fe44effc6f14（complete、schema_version 2、created_at 2026-11-08T03:20:36.432537+00:00、before/after 锚定 i3/sway/config）；用户确认横幅消失；未做视觉测试与重启，未涉及 commit/push 与 agc 仓库修改。同批 See Also：webtop-on-wsl-architecture.md 追加两条交叉引用并刷新 Updated 2026-11-08。

## [2026-11-08] ingest | i3 Sway 变体的配置错误横幅：重复键位与修复（二）
- Disposition: Update
- Raw: raw/webtop/2026-11-08-i3-banner-fix-and-acceptance.md; raw/webtop/2026-11-08-i3-ctrl-alt-modifier-and-memory-investigation.md
- Updated: wiki/webtop/i3-sway-config-error-banner.md; wiki/webtop/webtop-on-wsl-architecture.md
- 要点：2026-11-08 追加窗口模式 modifier 调整：键盘前缀从 Mod4 改为 `Control+Mod1`、鼠标 `floating_modifier` 显式拆出为 `Mod1 normal`（避免 Win 键宿主冲突），capture 收据 20261108T100156-2cb8f075aceb；doctor ok、13 desktop tests、HTTP 200；未操作浏览器、未重启桌面、未 commit/push。Selkies 内存归因：RSS 1.204 GiB（Anon 602 MiB、SHM PSS 594 MiB）、49 个 wlroots 映射（33 个大池 590 MiB）、2-3 分钟自然采样 RSS 仅 +4 KiB 无持续增长，具体释放点 unknown，不能判为合理必需。

## [2026-11-08] ingest | KDE Wayland 输入法启动器与 Fcitx 归属
- Disposition: New
- Raw: raw/webtop/2026-11-08-kde-wayland-input-method-launcher-fix.md
- Created: wiki/webtop/kde-wayland-input-method-launcher.md
- 要点：KDE 出现 Fcitx「should be launched by KWin」警告；根因为项目 `desktop-session.py` 直启 Fcitx 且 `session.py` 全局 `QT_IM_MODULE=fcitx`/`GTK_IM_MODULE=fcitx`，KWin `VirtualKeyboard.available=false`；按官方文档改 `kwinrc` `[Wayland] InputMethod=/usr/share/applications/fcitx5-wayland-launcher.desktop`（KWin 拥有 launcher 与 socket，launcher 经私有 D-Bus 激活唯一 Fcitx），取消全局 `QT/GTK/SDL_IM_MODULE`，保留 `XMODIFIERS=@im=fcitx`；备选「KWin 直启 fcitx5 + `-platformpluginpath` 隔离」被否（Qt 证实该参数只作用于 QPA loader path，不能补 `QT_PLUGIN_PATH` 遍历）；重启（会话授权）后实测 `available:false→true`、Wayland protocol 1、`frontend:wayland` 1 IC、`CanRestart=false`（私有 D-Bus 单实例），fcitx 环境无 `LD_LIBRARY_PATH`/`QT_PLUGIN_PATH`/IM 变量；进程树 KWin 3600723→launcher 3601773→fcitx 3601775；`[Wayland] InputMethod` 进 capture-config 白名单；`docs/desktop-parity.md` 与 `docs/maintenance.md` 同步。边界：拼音/组合输入未在应用实测（用户目视验收项），未 commit/push；套件 48 项通过（session 29、terminal_fonts 5、desktop 14），全量套件 180 s 超时未宣称通过。

## [2026-11-08] ingest | 私有桌面的共享边界：字体、应用入口与命令路径
- Disposition: New
- Raw: raw/webtop/2026-11-08-terminal-font-starship-xdg-visibility-fix.md; raw/webtop/2026-11-08-private-desktop-discovery-and-command-resolution.md
- Created: wiki/webtop/private-desktop-visibility.md
- Updated: wiki/webtop/webtop-on-wsl-architecture.md
- 要点：澄清同一 WSL 三层边界——系统程序/系统字体共用，搜索路径分层（配置走项目 `XDG_CONFIG_HOME`、数据走项目 `XDG_DATA_HOME`、D-Bus/音频私有会话）；字体修复为 `scripts/terminal-fonts.py` 在两个桌面私有 Fontconfig 导入 `~/.local/share/fonts` 且 `monospace`/`Liberation Mono` 别名选 `Maple Mono NF CN`，Konsole 派生 `wsl-webtop.profile` 只改 `Font` 键、沿用父 profile；Starship 8 个 codepoint（`E0B0 E0B4 E0B6 F418 F432 F43A F0079 F0548`）经 fontTools 实测在 Maple 全覆盖、DejaVu/Liberation 全缺，Qt 字形 smoke 修复前 family `DejaVu Sans` exit 2 → 修复后 Maple 8 非零 glyph exit 0，`strace` 实证两个私有根下真实 `st`/`konsole` 打开 Maple ttf；命令与应用修复为 `session.environment` 新增 `command_path`（仅接入实际存在的用户目录 tuple：`.local/opt/node-current/bin`、`.local/bin`、`bin`、`.bun/bin`、`.cargo/bin`、`.opencode/bin`、`.dotnet`、`.sdkman/candidates/gradle/current/bin`、`jdtls/bin`、`go/bin`、`.local/share/mise/shims`、`.asdf/shims`、`.npm-global/bin`，加 `/opt/maven/bin`、`/usr/local/go/bin`，保留 `/usr/local/bin:/usr/bin:/bin`）与 `XDG_DATA_DIRS`（用户 `~/.local/share` 首位、接既有 Flatpak 导出与 Snap 目录、项目数据目录保持优先）；新回归 `test_personal_commands_and_application_entries_are_discoverable` 先红后绿、30 项 session 测试通过；经授权重启 KDE 后以 `/proc/3627128/environ` 验证实际 Plasma `PATH` 与 `XDG_*`，Qt 可定位个人 `claude-code-url-handler.desktop` 与 Tern 入口（项目目录优先于用户目录）；全量 `iterdir` 枚举解析：`~/.bun/bin` 66 项全过、`~/.local/bin` 94 项除 `env.fish`/`pnpm`/`pnpx`（宿主侧同样不可用）/`uv-bun.test.js` 外全过、`../buntoolbox` `check-wsl-versions.sh` 31 工具全过；边界（advisor 已纳入正文）：命令 `PATH` 解析成功不等于 KDE 菜单逐项 `.desktop` 可见、不等于应用可完整运行；Konsole 字形渲染为用户目视验收项。

## [2026-11-08] ingest | apt 来源优先级与第三方 PPA 回归
- Disposition: New
- Raw: raw/ubuntu-packaging/2026-11-08-libwebsockets-ppa-regression-and-ttyd-crash.md; raw/ubuntu-packaging/2026-11-08-apt-priority-and-ubuntu-pro-esm.md
- Created: wiki/ubuntu-packaging/apt-source-priority-and-ppa-regression.md
- 要点：11-07 普通 `apt upgrade` 把 `libwebsockets19t64` 与 `libwebsockets-evlib-uv` 从 `4.3.5-3ubuntu1.1` 换到 `4.3.5-3xtradeb1.2604.1`，同为默认 500 时 apt 取版本号最大者；宿主重启后 ttyd 每次 HTTP 请求约数秒后 `SIGSEGV`，`restart.conf` 的 `Restart=always` 加 `RestartSec=2s` 使其反复拉起（`NRestarts` 到 23）；gdb 栈定位在 `__lws_close_free_wsi_final` 与 `libwebsockets-evlib_uv` 之间跳到 `0x61`（关闭 wsi 路径），再用同一 ttyd 二进制加 `LD_LIBRARY_PATH` 指向解包的官方 `.deb` 做隔离对照，3 次请求 18 秒以上无崩溃，判定差异在库；防护三层为 `/etc/apt/preferences.d/libwebsockets-official`（`Package: libwebsockets19t64 libwebsockets-evlib-uv`、`Pin: release o=LP-PPA-xtradeb-apps`、`Pin-Priority: -1`）、`ExecStart` 加 `-i 127.0.0.1`（`-i lo` 在本机 WSL 解析成 `10.255.255.254`，`curl` 返回 000）、安装 Ubuntu Pro 的 `4.3.5-3ubuntu1.2+esm1`；`apt-mark hold` 会连安全更新一起拦住故最终 `showhold` 为空改用包级 pin；Ubuntu Pro 为免费个人订阅，`ubuntu-pro-client` 自带 pin 把 `UbuntuESMApps` 与 `UbuntuESM` 定为 510 高于普通源 500，`esm-apps` 与 `esm-infra` 启用、`landscape` 关闭，一次批量升级实测 25 个安全更新 33.3 MB；`apt-cache policy` 现为已装与候选同为 `+esm1`、xtradeb `-1`、ESM `510`、普通源 `500`，ttyd `MainPID=53377`、`Result=success`、`NRestarts=0` 监听回环，`apt-get -s upgrade` 为 `0 upgraded`；同批记录一次自我纠正——上一轮误称 `esm-infra` 已启用而实测为 disabled，本轮启用后核实，教训是状态结论须每次以命令输出为准；未做 ttyd 浏览器验收、未验证 xtradeb 后续版本是否修复、未 commit、未 push。

## [2026-11-08] ingest | OMP 子 agent 工作区隔离：原生后端、ovnfs 接入与合并时机
- Disposition: New; Update
- Raw: raw/omp/ovnfs-integration-and-isolation-backends.md; raw/agent-tooling/ovnfs-readme-docs-and-installer.md
- Created: wiki/omp/subagent-workspace-isolation.md; wiki/agent-tooling/ovnfs.md
- Updated: wiki/omp/rust-ts-architecture.md
- 要点：OMP 的隔离由三层开关共同决定（`task.isolation.enabled` 默认 false、任务 `isolated: true`、`isolation.backend` 默认 auto）；Linux 自动顺序为 btrfs、ZFS、linux-reflink、overlayfs、rcopy，本机 `stat -f` 报 ext2/ext3、`/proc/filesystems` 含 overlay 且用户命名空间内挂载实测成功，btrfs/ZFS/reflink 探测未实际运行、最终后端选择为推断；`ensureIsolation` 调用 `detachGitDir`，原生隔离已有独立 HEAD/index/refs 并借用对象库，故私有 git 元数据不构成 ovnfs 优势；ovnfs 被找到后有三个作用点（系统提示词的 Separate checkouts、grep/glob 走守护进程、隔离子 agent 用 checkout），管理协议版本 5，找到即无静默回退；捕获在运行结束时一次、按仓库出补丁，根仓库补丁一次应用、嵌套仓库分别应用，成功才应用，kept-alive 在 release 时捕获且用指纹跳过未变提交；`bash.gitGuard` 默认 false，本机第 426 行关闭、第 538 行 isolation 关闭，安装 OMP 18.18.1 含 ovnfs 模块但二进制未安装；ovnfs 安装脚本从 build.stencil.so 取元数据再走预签名下载，默认装到 PATH 上的 `~/.local/bin` 会立即触发上述前两个作用点，升级用 `ovnfs update`，`restart` 会启动不存在的守护进程，远程离线前必须 `push`。

## [2026-11-08] ingest | WSL 服务排障手法
- Disposition: New
- Raw: raw/wsl-windows/2026-11-08-wsl-service-debug-playbook.md
- Created: wiki/wsl-windows/wsl-service-debug-playbook.md
- 要点：四个反复使用的手法——`LD_LIBRARY_PATH` 隔离对照判定「库还是程序」（只解包不改环境变量时对照无效）、`ss -ltnp` 验证监听地址（`-i lo` 在 WSL 可能解析为 `10.255.255.254`）、`apt-cache policy` 与 `showhold` 看版本来源与锁定（只看版本号会漏掉 `-1` 或 `510`）、`journalctl` 与 `NRestarts` 确认崩溃循环（`Restart=always` 会掩盖崩溃）；每式含适用场景、命令模板、预期输出、误判陷阱。

## [2026-11-09] ingest | sandcastle：把 agent 关进进程围栏的编排库
- Disposition: New
- Raw: raw/agent-tooling/sandcastle-readme-and-orchestration-docs.md; raw/agent-tooling/sandcastle-sandbox-and-agent-providers.md
- Created: wiki/agent-tooling/sandcastle.md
- Updated: wiki/agent-tooling/ovnfs.md、wiki/omp/subagent-workspace-isolation.md、wiki/software-factory/ai-software-factory-landscape.md（仅 See Also 交叉引用，不改知识内容，不刷新 Updated）
- 要点：`@ai-hero/sandcastle` 0.14.0 是 TypeScript 编排库，`run()` 一次调用创建沙箱、在沙箱内启动 agent、按分支策略合回提交；`RunResult.branch` 是目标分支而非 agent 工作分支，`output` 只在传入 `output` 选项且 `maxIterations === 1` 时存在；每轮提交数量两处文档表述不一致（`core-concepts.md` 复数、`glossary.md` 词条「最多一个」），原文并存；三种策略的差别在工作区：`head` 直接写宿主工作目录且不建 worktree，`merge-to-head` 在临时分支的 worktree 上工作并在结束时自动合并回当前分支，`branch` 的提交留在指定分支不自动合并；进程围栏与三者互不影响，`head` 配 `bwrap()` 仍在围栏内；`init` 按提供方生成 4 个或 5 个文件（Docker 写 `Dockerfile`、Podman 写 `Containerfile`、原生提供方不生成），镜像构建可选；文档表格列九种沙箱，`exports` 与 README 另有 DayTona，表格漏列一条；原生围栏只放开仓库、git 目录、私有临时目录与私有家目录，挡住主目录与 `~/.claude`、`~/.codex`、`~/.config/gh`，网络含宿主 localhost 全开，无 root 且无 `interactive()`，强度自述 Linux 约等于 runc、macOS 弱于 Docker Desktop，构造失败抛 `NativeSandboxUnavailableError` 且绝不无沙箱回退；官方不做八项含多仓库、请求式新增提供方、前缀可配置、错误重试；本机 bwrap 0.11.1、Docker 29.4.1 守护进程未运行、Node 24.22.2、git 2.53.0、`pi` 1.5.0、`omp` 18.18.3、无 AppArmor 用户命名空间限制、仓库在 ext4 家族；与 ovnfs（文件副本层）、OMP 隔离（工作目录层）构成三层，可叠加；未执行安装、`init` 与任何 `run()`。

## [2026-11-09] ingest | OMP computer use 与 agent-desktop 对照
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-11-09-agent-desktop-readme-and-concepts.md; raw/omp-tools/2026-11-09-omp-computer-approval-and-delivery-source.md
- Created: wiki/agent-tooling/omp-computer-use-vs-agent-desktop.md
- Updated: wiki/omp-tools/computer-prelude-desktop-automation.md
- 要点：两者都读 AX 树并按引用定位，层级不同——OMP 的 `computer` 只在 Eval 运行时可用且不是独立工具，agent-desktop 1.2.0 以 CLI、`mcp` 常驻服务、C 库三种形态暴露且自身不含模型，60 个命令名 56 个可用，`key-down`/`key-up`/`mouse-down`/`mouse-up` 四条要等能保证释放按住状态的守护进程；投递纪律是最大差别，OMP 分后台/接管/拒绝三档，后台失败由 `computer.backgroundFallback` 决定，agent-desktop 的 headless 只走语义操作、物理输入一律要求 headed，`mouse-click` 触发光标策略；坐标路径两边都有，差别在前台要求与裸坐标不带窗口身份；引用寿命，OMP 随工作进程重启清空（`RESTART_MESSAGE`），agent-desktop 的 refmap 写盘但查找限定在选中的会话命名空间，换会话作废、多 agent 按会话共享；感知上限 OMP 默认深度 24、800 节点，`find` 5000 节点深度 64，截图最大 3840×2400 与 1280×896 降级，agent-desktop auto-wait 默认 5000ms；按住 OMP 0–100 秒每次退出释放；审批分类不等于询问，OMP 默认 `yolo` 全部自动批准，`always-ask` 与 `write` 才分别问写/exec，逐工具策略在所有档位生效，无会话设置时按 `always-ask`，`computer.control.acquire` 不受档位影响；安全字段 agent-desktop 两侧都不回显，OMP 只在写回读路径保证；两者均未实测延迟、成本与失败率。

## [2026-11-09] ingest | OpenAI Decisions API：Copilot 专用模型条目与实测通过
- Disposition: Update; Disputed; New
- Raw: raw/ai-coding-agents/2026-11-09-copilot-decisions-live-verification.md; raw/ai-coding-agents/2026-11-09-gpt-6-luna-decisions-copilot-history.md; raw/ai-coding-agents/2026-11-09-copilot-api-decisions-route.md; raw/omp/2026-11-09-openai-decisions-judge-wire.md
- Created: wiki/ai-coding-agents/copilot-decisions-model-identity.md
- Updated: wiki/ai-coding-agents/openai-decisions-api.md; wiki/ai-coding-agents/copilot-decision-routing.md; wiki/ai-coding-agents/jev-host-integrations.md; wiki/omp/judgment-provider-and-eval-judge.md
- 要点：Copilot 上游目录首次出现 `/v1/decisions` 端点声明，声明者只有 `gpt-6-luna-decisions`（`capabilities.type: decisions`、`model_picker_enabled: false`、无 `policy`、`token_prices` 全 0）；用该 ID 请求返回 200 与 `answers`（`probability` 1、`input_tokens` 167、`output_tokens` 0），常规 `gpt-6-luna` 仍 400 `model_not_supported`，说明 10-15、10-18、10-25 三次失败是模型与端点不匹配；带图请求 200（`input_tokens` 396，`choice` 选中 circle、`confidence` 1.0），`choice` 选项必须是含 `value` 的对象；响应体无 `copilot_usage`，响应头只有账户级额度快照；本地 copilot-api 增加 `decisions` 类型放行与 `/v1/decisions`、`/decisions` 双前缀路由，提交 `323a2f2`、CI 42633171077 通过；OMP 四条原生 wire 的三题型与门控一致，`box` 仅 `typesafe` 与 `openrouter-decisions` 支持，图片限制按 wire 不同（不设限/不设限/4 张/128 张），10 个 `resolveJudge` 消费点都不使用 `box`；自定义 provider 下 `request-model-id` 不改写，请求体保持专用 ID。原「Copilot 集成优先级可能较低」的最佳判断已标 Outdated。

## [2026-11-09] ingest | OMP judge 切至 gpt-6-luna-decisions 的整链实测与两套判断协议对照
- Disposition: Update; Disputed
- Raw: raw/omp/2026-11-09-luna-decisions-judge-live-test-and-wire-comparison.md
- Updated: wiki/omp/judgment-provider-and-eval-judge.md; wiki/omp/judgment-systemone-protocol.md; wiki/ai-coding-agents/openai-decisions-api.md; wiki/omp/judgment-chat-llm-parsing.md
- 要点：`modelRoles.judge` 由 `typesafe-zen/jev-1.13-free` 改为 `c8787/gpt-6-luna-decisions`，回退链为 `jev-1.13-free` → `@tiny` → `@smol` → `@default`；`textJudgeRoleChain` 从首个 `native` 候选起只保留 `native`（`judgment/index.ts:265-269`），因此实际候选只有两项，chat 类 judge 不再参与；四条入口实测通过——CLI `omp find`（`requests` 2、`inputTokens` 3287）、会话内 `find` 工具（4 次请求）、会话内 `await judge(...)`（三题 1.23 秒）、`createNativeJudge` 直调（`supportsImages` 为 true）；`8787/v1/decisions` 三题型请求返回 `http=200`，响应顶层只有 `model`（回显 `gpt-6-luna`）、`answers`、`usage`，`input_tokens` 407、`output_tokens` 0，`score` 概率元素多带 `label` 回显档位名；用量表 `token_usage_events` 的 `decisions` 行 `endpoint` 为 `decisions`、`user_agent` 为 `omp/18.18.3`、`total_nano_aiu` 与 `request_outcome` 均为 `None`，即无请求级计费与结果记录；`find` 工具的 token 计数在四次请求时与用量表相差（5.9K 对 3851），原因未追查；两套协议差异为 `state` 对 `input`、对象 map 对数组加 `name`、`noul` 对 `predicate`、概率对象对数组、`cost` 位置不同、`box` 仅 System One 侧可用。同日早先「整链未实跑」「`modelRoles.judge` 仍为 jev」两处陈述已标 Outdated。

## [2026-11-09] ingest | pstack 本机 57 个技能的分层与边表
- Disposition: Update; Disputed
- Raw: raw/ai-coding-agents/2026-11-09-pstack-local-graph-57.md
- Updated: pstack 技能地图与行为
- 要点：本机 `source == backnotprop/pstack` 为 57 条（`tdd` 未装、`teach` 已换源）；按最短可达路径互斥分层 3 根 / 15 第 1 层 / 5 第 2 层 / 24 判例 / 10 用户直呼，合计 57；边表 170 条（`t` 80 = 触点 13 + 生成链 2 + playbook 65；`b` 23；`r` 67 = help 32 + 判例命名 24 + 判例直引 11），生成页 SVG 行数与边表相等；`in-your-own-words` 原记为只能直呼，实为 `poteto-mode/SKILL.md:25` → `interrogate/SKILL.md:13` 可达，直呼名单 11 改正为 10，可达数 47 改正为 48（58 技能口径）/ 47（本机 57 口径）；23 本 playbook 按调用强度分四档——16 本有执行调用指令、`orchestrate:3` 只做口径区分、`pause-safely:8` 只提 trail、5 本无技能名。

## [2026-11-09] ingest | OMP Shake 机制：外科式上下文裁剪
- Disposition: Update
- Raw: raw/omp-slash-commands/2026-11-09-omp-shake-thinking-and-responses-replay.md
- Updated: wiki/omp-slash-commands/shake-mechanics.md
- 要点：`/shake thinking` 自 18.18.2 起只删除请求会从 `content` 重建的轮次，原生重放轮次计入 `thinkingBlocksKept` 并保持原样，汇总文案为 `N thinking blocks were kept because removing them would not change what the model receives`，删除数为 0 时只作状态行输出、不重建聊天记录；判定分三层（`openAIResponsesReplaysNativeHistory` 查会话冷暖、`replaysNativeResponsesHistory` 查 api/model/provider 与载荷、`replaysNativeResponsesTurn` 组合且冷会话要求无字符串 `id`、无字符串 `encrypted_content`、有明文 `reasoning_text`），该函数被请求构造、tokenizer 计数、上下文维护共用，`buildResponsesInput` 另有补建被截断工具调用与抑制空轮次两项未搬入；保留范围只有 `openai-responses`、`openai-codex-responses` 与默认转入 Responses 的 `openrouter`，Azure 虽设 `nativeHistory: { replay: true }` 但不写 `providerPayload`，故不触发；OpenAI 官方文档无 `thinking` 条目，Responses 返回 `type: "reasoning"` 条目内含 `summary`、可选 `reasoning_text` 与 `encrypted_content`（无状态回传时服务端内存解密后销毁），OMP 把摘要文本存进 `content` 的 thinking 块并把原生条目存进 `providerPayload` 与 `thinkingSignature`；copilot-api 侧面对同一上游 `401 input item does not belong to this connection`，首发原样转发，仅在 4xx 且 `error.message` 含 `belong` 且请求含带 `encrypted_content` 的 `reasoning` 条目时改写为只留 `id`、`type`、`summary` 并重试一次，学习缓存上限 1024 条，因此 OMP 保留本地 thinking 块不改变发往代理的请求，也不改变触发重试的条件。

## [2026-11-10] ingest | pstack 可达性的四种口径
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-11-10-pstack-reachability-closures.md
- Updated: pstack 技能地图与行为
- 要点：57 个 skill、143 个 markdown 文件的传递闭包在四种口径下给出四个可达数——严格执行派发（`t`/`b`）36、加 poteto-mode 对 24 条判例的条件派发 48、任何提及但排除 poteto-help 49、含 poteto-help 57；`poteto-help` 是三个根之一，`SKILL.md:66-101` 的路由表把 10 个直呼技能全部指名，`:64` 说明那是替用户指路，因此把它算作边就没有不可达项；`reflect` 被 `poteto-mode/SKILL.md:94` 与 how/why/interrogate/swarm 并列为 Routed workflow skills 但无运行指令，`typescript-best-practices` 经 `principle-type-system-discipline/SKILL.md:9` 指针可达且 frontmatter 带 `paths`；24 条判例在 `poteto-mode/SKILL.md` 第 41–81 行逐条带触发条件；三次结果按时点并列——2026-10-29 抽取 58 技能口径 47/11（`in-your-own-words` 记为直呼）、2026-11-09 复核同范围 48/10 与本机 57 技能口径 47/10、2026-11-10 本机 48/9，最后这次与 2026-11-09 本机结果相比只差 `typescript-best-practices`；`make-bot-ui` 补入行为面。

## [2026-11-10] ingest | Copilot Fusion 的 effort 档位、可用性与 30% 折扣
- Disposition: New; Update; Disputed
- Raw: raw/ai-coding-agents/2026-10-28-copilot-fusion-ga-effort-levels.md
- Updated: Copilot 的决策路由端点与 Auto／HydraFusion 边界
- 要点：2026-10-28 GA 把 Project HydraFusion 的多模型编排与 Auto 的模型选择合并成 Copilot Fusion，旧「模型选择器里的 HydraFusion 条目 / research preview」两行标 Outdated，决策单位与执行模式的划分保留；三种执行模式 Single/Cascade/Critique；四档 effort 中 Standard/High/Max 用户可选，Fast 只在 VS Code inline chat 使用；可用性矩阵七列（Free/Student/Pro/Pro+/Max/Business/Enterprise），High 与 Max 在 Pro 及以下的计划不可用；Fusion 无独立费用、按每个被调用模型的标准价计费，2026-11-30 前付费计划 30% 折扣，High 与 Max 的单任务 credits 可能高于 Standard；选择器整体缺 Fusion 的成因是所需模型全部不可用，只缺 Fusion Max 的成因是所需模型中有一个被禁用；本地模型（MAI Code 1.1 Flash、qwen3.8-flash-next-local）只在 Standard 档位可能被选中且需开启 experimental；限制为不与 subagent 联动、被丢弃草稿的文件修改不自动撤销；changelog 自报 Fusion Max 在 Artificial Analysis Coding Agent Index 得 60，与 Claude Code with Opus 5.5 Max 相差两点以内；文档表格的含/不含取自内联 SVG 的 `octicon-check`/`octicon-x`，单元格文本被截断时会读错，需逐格解析图标并单独核对表头列序。

## [2026-11-10] ingest | Copilot Fusion 计费结构与 /auto 响应实测
- Disposition: Update; New
- Raw: raw/ai-coding-agents/2026-11-10-auto-routing-response-probe.md
- Updated: Copilot Fusion：effort 档位、按计划可用性与计费
- 要点：计费口径为「billed for each model it uses, at that model's standard rate」，被丢弃草稿不豁免；Cascade 通过路径 draft→judge 两次模型调用，升级路径 draft→judge→repair 三次（judge 与 repair 是否不同模型文档未写）；Critique 为 draft、N 路并行评审、revision 三段，revision 是否单独计费按「each model it uses」字面推断应计入；30% 折扣写在内嵌 `expires 2026-11-30` 注释的 note 里，实际扣费是标准价的 70%；Fusion 实际请求路径与编排执行的一侧未公开，本机实测上游 `/auto` 返回单个模型与 multi_turn 策略参数，客户端据此发起模型调用，Fusion 是否走同一路径没有公开证据；上游 `/models` 目录 28 条不含 fusion 字样，Auto 同样不在目录里但出现在选择器，目录条目与选择器条目是两套数据；本机 `/auto` 响应含 `hydra_scores`、`multi_turn`、`multi_turn_mode: "model_cards"`、`selection_reason`、`discounted_costs`，值均来自实际返回。

## [2026-11-11] ingest | Copilot Chat 生成失败：跨协议传递、用量保留与 OMP 重试边界
- Disposition: New; Update
- Raw: raw/model-gateway-mismatch/2026-11-11-copilot-chat-generation-failure-and-validated-probe.md
- Created: wiki/model-gateway-mismatch/copilot-chat-generation-failure-and-omp-retry.md
- Updated: wiki/omp-config/config-semantics.md; wiki/prompt-caching/gemini-4-argon-copilot-cache-drop.md
- 要点：CAPI 在流中途无法完成生成时下发 `finish_reason: "error"`（官方枚举 `FinishedCompletionReason.ServerError = 'error'`）或无 `choices` 但带顶层 `json.error` 的 chunk，HTTP 仍为 200，且不存在 `native_finish_reason`；`microsoft/vscode-copilot-chat` 已于 2026 年 2 月归档，现役源码在 `microsoft/vscode` 的 `extensions/copilot`，官方用户在 Gemini 下同样遇到 `Server error. Stream terminated`（Issue #278509）；官方三项 Gemini 预处理里剥离孤儿 `tool_calls`（Issue #299295）与 Schema `nullable` 转换（Issue #340350）对应请求阶段 HTTP 400，`tool_choice: "validated"` 只在 `hasTools` 且 `family` 含 `gemini-3` 时改写（`chatEndpoint.ts` 第 476 行起），本机失败现场三项均不成立；OMP 自有 HTTP/SSE 路径读到流内错误即抛错，故代理必须「先汇总用量、后单次错误」，且仅带分类码时仍需保留 `Provider returned error finish_reason` 文案，否则丢失 `ProviderFinishError` 的可重试分类；OMP `#isRecoverableProviderEmptyOutput` 要求 `AIError.Flag.EmptyResponse`，空内容的通用失败只走无提示 `plain` 重试；`compat.extraBody` 在 `openai-completions.ts` 第 2276 行合并，晚于第 2204 行删除空工具 `tool_choice`，因此固定写入 `validated` 会覆盖单轮 `"none"`，并让主模型为该模型时 `/btw` 与 IRC 后台回复这类 `runEphemeralTurn` 回合也携带该字段（摘要走 `compactionModel` 指向的 `c8787/gpt-6-luna`，标题生成所用模型未核实）；`gemini-4-argon` 直连实测 `auto` 与 `validated` 均为 HTTP 200、`finish_reason: "tool_calls"`、`add({"a":2,"b":3})`、输入 114、输出 22，是否映射到 Google 的 `VALIDATED` 模式未确认；copilot-api 提交 `7c6eb12` 共 24 个文件，全量 4332 pass、0 fail、232 个文件，新增 LCOV 记录行 573 / 633 占 90.52%，Run #42851391164 通过，OMP 离线四组均 `stopReason: "error"` 且可重试、输出 60 token、用量 1 条。

## [2026-11-12] ingest | Harness² 递归 agent harness 框架
- Disposition: New
- Raw: raw/harness-engineering/2026-11-12-harness2-readme-and-experiment-guide.md; raw/harness-engineering/2026-11-12-harness2-substrate-and-proposer-source.md
- Created: wiki/harness-engineering/harness2-recursive-harnessing.md
- Updated: wiki/harness-engineering/harness-formats-and-context-carriers.md（仅 See Also 交叉引用，不改知识内容，不刷新 Updated）
- 要点：Harness² 在模型权重固定下自动修改 harness，8 组件按 context construction / tool interface / delegation / middleware 分组；两级递归中任务级用 Propose–Probe–Compose，无 ground-truth 反馈，改进级把采纳 harness 与经验写入按域隔离的 library；两种模式都以 k 次基础 harness 参考执行开始，parallel 探测 k 通用 + k 领域候选并产出 k 份组合，sequential 串行 k 步；判分与报告须与改进使用相同 benchmark、executor、subset、k、mode、seed。模型调用全在外部 CLI 子进程：solver 为 OpenCode（固定 commit 23fb5e05 v1.14.18 经 Bun 跑源码）或 Codex 0.144.6，改进器默认 opencode 通道、可选 claude_cli（`CHANNELS = ("claude_cli", "opencode")`），judge 走各基准上游脚本；核心包 `dependencies = []`，SCRUB_ENV 清除宿主 token。自报单步增益 WorkBuddy +11.5 / JobBench +4.5 / LAB partial pass +11.8，网站 WorkBuddy 表 base 72.4 → k=1 77.5 → k=5 80.8（Gemini 3.5 Flash / OpenCode，三次均值）；JobBench 案例 43.1 → 77.8。边界：执行器网络不受限且 Codex 关 sandbox，官方验证中 Codex 曾自行下载 JobBench 评分标准；LAB 全量 1,143 任务；JobBench 数据集下载时解析未固定 commit；WorkBuddy 腾讯自定义许可含地域限制。

## [2026-11-12] ingest | Herdr App、herdr-core 与手机：产品关系和终端访问
- Disposition: New; Update
- Raw: raw/herdr-plannotator/herdr-app-core-mobile-boundaries.md
- Created: wiki/herdr-plannotator/herdr-app-core-mobile.md
- Updated: wiki/herdr-plannotator/toolchain-reference.md; wiki/herdr-plannotator/herdr-config-user-experience.md
- 要点：官方明确区分桌面 App、herdr-core 与 Herdr TUI；手机连接 core 而不连接 Herdr TUI；core 支持命令行、选择菜单和 attach，程序在电脑运行，手机显示真实终端并发送输入；接口顺序为 plain JSON-RPC → hello framed → terminal.attach。手机官方说明确认 SSH；Android 内部具体调用、任意界面定制、GMS 依赖与华为兼容性未确认。两篇现有文章增加 TUI 范围说明与交叉引用，保留原有 CLI、配置和版本验证内容。

## [2026-11-12] lint | Herdr App、core 与手机 0 issues found, 0 auto-fixed
- 全库检查：433 fidelity suspect(s)、0 evidence error(s)、0 unreferenced raw file(s)。新文章不在 suspect 列表；其他文章的 suspect 保留人工复核，不自动修改。本次三篇文章的本地 Markdown 链接全部存在，Herdr 分区七个索引条目路径有效，新增和更新文章日期均为 2026-11-12。日志前 2017 行与 HEAD 一致，本次 ingest 追加 7 行。

## [2026-11-12] ingest | pstack 与 ub-mode 的作者归属及原则来源
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-11-12-ub-mode-origin-and-attribution.md; raw/ai-coding-agents/2026-11-12-pstack-attribution-and-mirror.md; raw/ai-coding-agents/2026-11-12-attack-the-premise-provenance.md; raw/ai-coding-agents/2026-11-12-type-system-discipline-parse-dont-validate.md
- Created: wiki/ai-coding-agents/pstack-ub-mode-authorship-and-principle-origins.md
- Updated: wiki/ai-coding-agents/pstack-ports-landscape.md
- 要点：ub-mode 官方声明取材自 pstack；pstack 上游及作者、ub-mode 初始提交作者、Attack the Premise 两次 PR 历史、Type System Discipline 的早期概念先例与直接引用未知边界。

## [2026-11-12] ingest | Herdr App、herdr-core 与手机：产品关系和终端访问
- Disposition: Update
- Raw: raw/herdr-plannotator/2026-11-12-herdr-tui-attach-from-phone-terminal.md
- Updated: wiki/herdr-plannotator/herdr-app-core-mobile.md; wiki/herdr-plannotator/toolchain-reference.md
- 要点：手机 App 的 core 自动列表不显示 Herdr TUI agent；用户可在手机显示的电脑 shell 中运行 `herdr` 接入默认会话，或运行 `herdr session attach <name>` 接入指定会话。用户提供的本机 `herdr --help` 确认这两个入口，未列出 `herdr attach` 子命令。此时手机显示 core 终端中的 Herdr TUI，程序和会话仍在电脑，自动列表范围不变；未进行手机实测。索引同步更新。

## [2026-11-12] lint | 手机手动接入 Herdr TUI 0 issues found, 0 auto-fixed
- 全库检查：433 fidelity suspect(s)、0 evidence error(s)、0 unreferenced raw file(s)。产品关系文章无 fidelity suspect；工具参考中本次增加的日期在关联 raw 正文可查。两篇修改文章的本地链接与索引中的手动接入命令均已检查。未进行手机连接实测。

## [2026-11-12] ingest | ABKit：面向 agent 的 WebKit 浏览器引擎
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-11-12-abkit-readme-docs-and-builds.md
- Created: wiki/agent-tooling/abkit-agent-browser-engine.md
- Updated: wiki/omp-tools/browser-prelude-and-relay-architecture.md; wiki/tern/tsp-and-browser-backend.md; wiki/agent-tooling/agent-browser-vs-chrome-devtools-mcp.md
- 要点：ABKit 是 WebKit WPE 派生的浏览器引擎，附无窗口宿主 ABHost；帧为 u32 LE 加 JSON，与 Tern 脚本协议同形。页面身份在全部平台包括可见聚焦与受信任输入；Safari 的 UA、字体与表单控件只在 macOS，Linux 保留 Safari 的 TLS、HTTP/2 与请求头顺序。跨进程呈现与 ABView 只在 macOS，Linux 与 Windows 的 ABHost 只有 capture。构建目标八个，Linux glibc 2.35+、musl 1.2.5+；安装目录 ~/.o2/lib/abkit。omp 18.19.0 优先后端，Tern 网页视图改用 ABKit。两篇既有文章加状态块记录被取代的默认路由与 WKWebView 描述。

## [2026-11-12] ingest | task.steps 有序阶段执行与 task.autoParallel
- Disposition: Update
- Raw: raw/omp-config/2026-11-12-task-steps-and-autoparallel.md
- Updated: wiki/omp-config/config-semantics.md
- 要点：`task.steps: true` 使 task 的 `tasks[]` 项改用必填 `steps: string[]`；阶段消息按 `promptSizes` 分组（最多 `MAX_STEPS = 4` 条、尽量均分、靠前多带一步：5 步 → 2-1-1-1，9 步 → 3-2-2-2），子代理 `yield` 后 OMP 在同一会话发下一条，最后一条结果为整个任务结果；`task.autoParallel` 为 off/suggest/on 三值（默认 off），判定依赖 judge 角色与 task 工具，suggest 只报告、on 注入并行委派提示，判定对象是顶层 user prompt。v18.19.0 源码取证 + 两步/五步冒烟实测。

## [2026-11-12] ingest | Tern 0.9.18 仅字体部署与 pane 观察边界
- Disposition: Update
- Raw: raw/tern/2026-11-12-tern-0.9.18-font-only-deploy.md
- Updated: Tern 网页字体修改与版本迁移; Tern 时间 API 补丁与验收; Tern 跨机器补丁手册; Tern 升级辅助工具与验收边界
- 要点：0.9.18 原版四个字体全部无 CJK 覆盖（Symbols 10624、Geist 728、Ioskeley 7564，length 2538772/169055/1501964/1499864，`中文你好日本語` 无映射），按既有流程仅替换字体。终端等宽描述符延续单副本 2 条：Regular slot 14850460/pointer 11786855/length 1501964，Bold slot 14850484/pointer 13288819/length 1499864，间隔 24 字节；length 与 0.9.12 相同、slot 与 pointer 为新值。WASM d6440f0c…、glue 8c16d32d…、binary 490727d9…（6f1fa0f），cmp 逐字节一致、wasmUnmodified true，未应用时间补丁。时间静态 panicFunctions 总数 37，时间函数 35484（19 处）与 35485（3 处）合计 22 处（0.9.12 为 31/21），analyze 的 manual_review_required 是既有判定。verify-service 六项与 verify-page 六项 applicable 全过、进程 matchesInstalled true、HTTP 200，wire_mount 与 gpu_interaction_full 记 not_run。pane 只陈述观测：部署开始时服务未运行、运行时目录不存在，替换未接触运行中的 pane；0.9.12 记录的 326417514501 不在当前集合，丢失原因未观测到，另有新建 tab 1035087118338。索引与四篇文章同步更新。

## [2026-11-12] ingest | Bun 钩子默认 5 秒预算与超时报错诊断
- Disposition: Update
- Raw: raw/tern/2026-11-12-bun-hook-timeout.md
- Updated: Tern 升级辅助工具与验收边界
- 要点：Bun 的 beforeAll/beforeEach/afterAll/afterEach 默认预算 5 秒，超时报错文本一律 a beforeEach/afterEach hook timed out、不区分钩子类型，区分依据是失败条目是否标记 unnamed。钩子里 spawnSync 走耗时动作时超时后子进程被杀，spawnSync 返回 status null、stderr 空、error undefined，按 stderr || error 拼接的模板打印字面量 undefined；给钩子显式传预算并在报错里补 status/signal 才能看出原因。lifecycle.test.mjs 编译替身钩子在慢 runner 越过 5 秒（run 42189362972 失败 fixture build failed: undefined / unnamed 5005.75ms，上次成功约 3.9 秒贴线），两个 beforeAll 加 30000 预算后 run 42216007618 通过、准备阶段实测 5.30 秒；第二个钩子内部 waitFor 8000 本身已超默认预算，一并加预算。五组 /tmp 最小用例复核：beforeAll 异步等 6 秒无预算即失败、带 30000 通过；spawnSync 阻塞 6 秒无预算逐字复现 undefined。索引 CI 事实段与 maintenance-toolkit 同步更新。

## [2026-11-12] ingest | ub-mode 配套工具：安装、升级与项目运行方式
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-11-12-ub-mode-companion-tools.md; raw/agent-tooling/2026-11-12-uv-git-tools-install-and-upgrade.md; raw/agent-tooling/2026-11-12-edn-specification-and-authorship.md
- Created: wiki/agent-tooling/ub-mode-companion-tools.md
- Updated: wiki/agent-tooling/uv-tool-discovery-and-receipts.md
- 要点：三个 Python CLI 与可选 Clojure viewer 的职责、语言支持和前置环境；uv Git 安装与 mutator 隔离环境的 --with crapper；Updated 与 Nothing to upgrade 分属不同阶段；mutator 使用项目已有测试而无需专用 API，记录 worker 与覆盖率生成的运行影响；EDN 公开规范初始提交作者 Rich Hickey。用户安装和帮助日志、临时导入实测与未执行的项目分析分别记载。

## [2026-11-12] ingest | OMP 自定义 sub-agent：定义、工具名适配与验证
- Disposition: Update
- Raw: raw/omp-config/2026-11-12-subagent-tool-surface-and-prompt-layering.md
- Updated: wiki/omp-config/custom-subagent-deployment.md
- 要点：`resolveBuiltinToolPlan` 是生效内置工具的唯一计算入口，`tools` 缺失取全部允许项、写列表则丢弃非内置名；五类自动补齐（`grep`→`ast_grep`、`edit`→`ast_edit`、`read`+`grep`→`context_notes`/`new_context`、记忆后端→`recall`/`retain`/`reflect`、mnemopi→`memory_edit`），`wait` 由执行器在工具表含 `task` 或 `bash` 时追加；`alwaysInclude` 让 MCP 与扩展工具不受 frontmatter 约束，`restrictToolNames` 三来源为 seance、plan mode、受限父会话，任一命中即在 `structured-subagent.ts` 与 `executor.ts` 关闭 MCP 并清空预加载路径；`READ_ONLY_TOOL_NAMES` 16 名，判定为白名单成员关系，含 `lsp` 或 `bash` 即判非只读；`hasEditTool` 只检查 `edit` 是否在列并控制 `read` 的 hashline 锚点。提示词分三段拼接，基础段 `# 2. Hand-off` 禁止子代理在任务未要求时运行构建与测试，自定义正文出现派发者说明、主代理界面条款、强制跑测试三类冲突形态。五 agent 实测内置工具数 24/20/19/14/13，`builder` 省略 `tools` 加 `spawns: "*"` 与内置 `task` 逐项相同。同步经 `./pull.sh`，五条 `unchanged`。

## [2026-11-13] ingest | Gemini Decisions API 身份与 Copilot 支持状态
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-11-13-gemini-decisions-api-and-copilot-support.md; raw/omp-config/2026-11-13-advisor-skill-invocation-text-truncation.md
- Created: wiki/ai-coding-agents/gemini-decisions-api.md
- Updated: wiki/ai-coding-agents/openai-decisions-api.md; wiki/ai-coding-agents/jev-host-integrations.md; wiki/omp/judgment-provider-and-eval-judge.md; wiki/omp/judgment-systemone-protocol.md; wiki/omp-config/advisor-context-markers.md
- 要点：Gemini Decisions API 是 Google 2026-11-11 发布的原生端点（`POST /v1beta/decisions`、`gemini-decision-1`、`x-goog-api-key`、`questions` 为对象 map、题型 `noul`/`choice`/`score`、262,144 input tokens 与 0 output tokens、1,000 题上限），与 OpenAI Decisions 是并行协议而非同一实现。生态按落地状态分两组：已实现十余项分布在三条路由（Google 直连、OpenRouter、OpenCode 自有 System One 网关），提案或 issue 阶段含 LangChain4j、Arize Phoenix、Kestra、Strands Agents，`davila7/claude-code-templates` 的 PR #1530 仍为 OPEN 待合并；无任何项目——已实现或提案——把该模型指向 Copilot 后端。Copilot 上游 2026-11-13 四组实测全部被拒（`/v1beta/decisions` 404、`/v1/decisions` 对 `gemini-decision-1` 与两个 Gemini chat 模型均 400 `model_not_supported`），对照组 `gpt-6-luna-decisions` 200 且 `answers` 正常；目录中 decisions 类型条目仍只有一个。OMP PR #19060 新增第五条原生 wire `google-decisions`，按评审要求只做 opt-in 不进默认 judge 链；`jev-host-integrations` 与 `judgment-provider-and-eval-judge` 的 wire 计数同步为五条。另记 OMP advisor 的技能调用截断：技能消息是单条 `role: "custom"`，advisor 渲染走 `customOneLiner` 的 120 字符预览，位于模板尾部的 `User: {{userArgs}}` 被截掉，主代理不受影响；绕过是把任务文本单独发普通用户消息，已提交 can1357/oh-my-pi#19164。方法教训：`github` MCP 工具的 `repo` 默认取当前检出仓库，全局检索必须用 `gh search code`／`gh search issues`；判断后端是否支持某 API 须先取官方文档的真实模型 ID 与端点路径。

## [2026-11-13] ingest | herdr-core 安装配置与 WSL2/Tailscale 手机接入
- Disposition: New; Update
- Raw: raw/herdr-plannotator/2026-11-13-herdr-core-install-config-wsl2-tailscale.md
- Created: wiki/herdr-plannotator/herdr-core-install-config-wsl2-tailscale.md
- Updated: wiki/herdr-plannotator/herdr-app-core-mobile.md
- 要点：core 安装脚本行为与升级、config.toml 11 项源码定义、WSL2 内 Tailscale 部署与自启、/usr/local/bin/hc 链接的理由、本机 tailscale ssh 自测 refused 的机制解释与 issue #11097、uv-bun --up 集成。手机端连接仍未实测。产品关系文章补 WSL 场景说明并链接新文章。

## [2026-11-13] ingest | roboomp 自托管 GitHub 维护流程
- Disposition: New; Update
- Raw: raw/software-factory/2026-11-13-roboomp-self-hosted-factory.md
- Created: wiki/software-factory/roboomp-github-maintenance-factory.md
- Updated: wiki/software-factory/ai-software-factory-landscape.md; wiki/omp-config/advisor-context-markers.md
- 要点：记录事件队列、OMP worktree、GitHub 代理、Issue 分流与外部 PR 审查；区分 Bun 检查的程序执行和 `skip_checks` 的提示词使用条件；保存 #19164 的机器人报告及当时 GitHub 状态、源码安装入口、PyPI 查询和 Webhook 响应的证据边界。

## [2026-11-14] ingest | roboomp 任务串行与源码摘录
- Disposition: Update
- Raw: raw/software-factory/2026-11-13-roboomp-self-hosted-factory.md
- Updated: wiki/software-factory/roboomp-github-maintenance-factory.md
- 要点：记录按仓库与 Issue 或 PR 条目编号串行处理任务，以及复现、分支、测试、审查和部署入口的源码依据。

## [2026-11-14] ingest | sticky-router 模型目录与重启状态
- Disposition: New
- Raw: raw/copilot-gateway/sticky-router-model-discovery-and-restart.md
- Created: wiki/copilot-gateway/sticky-router-model-discovery-and-restart.md
- 要点：启动时发现实例模型并建立映射；模型目录汇总包含已停用实例；Dashboard 停用状态保存在进程内，重启前后需要检查流量和实例状态。

## [2026-11-14] ingest | Tern 0.9.21 仅字体部署与内嵌八字体
- Disposition: Update
- Raw: raw/tern/2026-11-14-tern-0.9.21-font-only-deploy.md
- Updated: Tern 网页字体修改与版本迁移; Tern 时间 API 补丁与验收; Tern 升级辅助工具与验收边界; Tern 跨机器补丁手册
- 要点：0.9.21 版本串 `bde0861`、binary `7cf300c0…`。内嵌字体从 0.9.18 的四个增加到八个，新增 Excalifont `212`、Inter Variable `1543`、DejaVu Sans `1579`、Latin Modern Math `2045`，八个字体 CJK 全为 0。终端等宽描述符仍是 2 条单副本，length 与 0.9.12、0.9.18 相同，slot 与 pointer 为本版本新值（`14731532`／`11667927`、`14731556`／`13169891`）。`panicFunctions` 总数 `34`，时间函数 `36415`（19 处）与 `36416`（3 处）合计 22 处，索引与 0.9.18 不同。装配后 WASM `c1f7c575…` 与 glue `8f07dcc7…` 同官方逐字节一致，未应用时间补丁。`verify-service` 六项与 `verify-page` 六项 applicable 全过，HTTP 200，进程 `matchesInstalled` 为 true。Windows Chrome 取得 WebGPU adapter 且 `mounted` 为 true，基准截图超时后 Markdown 交互记 `not_run`。四篇与索引同步。

## [2026-11-14] ingest | agent 托管服务在会话结束后不可用
- Disposition: Update
- Raw: raw/tern/2026-11-14-agent-hosted-service-lifetime.md
- Updated: Tern 升级辅助工具与验收边界; Tern 跨机器补丁手册
- 要点：以会话托管的后台作业启动的 daemon 与 web 在会话结束后都不存在，用户浏览器得到 `ERR_CONNECTION_REFUSED`；记录中 daemon `999638`、web `1001295` 的 `managerPid` 同为 `996720`，该进程现已不存在，退出先后未观测，触发环节按推断记录。`runtime.mjs` 的 `__redact` 包装入口用 `detached: true`、`stdio: 'ignore'` 加 `unref()` 启动目标命令，逐行脱敏写日志并把子进程 pid 写入 pid 文件；用后两个进程各自成为会话首进程（SID 等于自身 pid），PPID 为 `273`，即 systemd 用户实例。服务、认证、进程身份与 Windows 侧 HTTP 200 全部通过。`prepareSocketDir` 在 socket 目录 `mode & 0o077` 非零时拒绝，`/run/user/1000/tern` 为 `775`，因此本轮未用 `bun cli.mjs start`；这一条按源码与目录权限推断，未运行 `start` 验证。

## [2026-11-14] ingest | herdr-core 的 hc 命令面
- Disposition: New; Update
- Raw: raw/herdr-plannotator/2026-11-14-herdr-core-hc-cli-command-surface.md
- Created: wiki/herdr-plannotator/herdr-core-hc-cli-command-surface.md
- Updated: wiki/herdr-plannotator/herdr-core-install-config-wsl2-tailscale.md
- 要点：以本机 `hc` 0.1.21 逐命令帮助为唯一来源，按「终端地址 / 建终端与查看 / 与程序交互 / 不建终端 / 其他机器 / core 与工具」六组整理 23 条顶层命令，另有 `file`、`server`、`machine` 共 13 个子命令；记录 `hc wait` 与 `run --timeout` 默认 180 秒、`exec` 默认 60 秒且上限 600 秒、`interrupt` 观察 10 秒、`file read` 上限 8 MB、`--json` 对 `run` 与 `read` 的例外；`keep` 只换 shell 不重跑原命令，`machine rm` 不结束远端终端；帮助入口 `hc <分组> help <子命令>` 可用而 `hc file help --help` 报 usage 错误。只读帮助，未执行产生状态的操作，跨机器与保留终端行为取自帮助描述。安装配置文章补 See Also（仅交叉引用，不刷新日期）；索引同步。

## [2026-11-14] ingest | Copilot Auto/Fusion 端点行为与折扣验证
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-11-14-copilot-auto-fusion-behavior.md
- Updated: Copilot Fusion：effort 档位、按计划可用性与计费; Copilot 的决策路由端点与 Auto／HydraFusion 边界
- 要点：`POST /model/fusion` 请求体为 `{prompt, plan_version}`，`"1"` 返回多步 cascade（`steps[{model_id, role}]`），`"2"` 返回单步 solo；同一题面在两个版本、两个端点上的候选池不一致，cascade 可覆盖 solo 刷不出的模型，登记时需逐 step 读取。两个端点返回的 `session_token` 是折扣凭证，带 `expires_at`，经 `/responses` 的 `Copilot-Session-Token` 头生效；过期后重发原题取得新 token。请求体没有可指定模型的字段，选模由服务端决定且随日期变化。长上下文起点由模型目录 `billing.token_prices.default.context_max` 按模型取值，观察到 128,000、200,000、224,000、272,000 四档，部分模型没有该档；档内输入与缓存基础价 2 倍、输出 1.5 倍，30% 折扣在同档原价上表现为普通档输入 1.4 倍、输出 1.05 倍。折扣核对需同模型同输入、携带与不携带 token 各一次，按 `copilot_usage.token_details` 各 token_type 的 `cost_per_batch / batch_size` 比较，不能用 `total_nano_aiu` 相除。另将「Fusion 上游调用路径未公开」标为 Outdated。

## [2026-11-14] ingest | Google Antigravity 套餐、地区与 OMP 认证
- Disposition: New; Update
- Raw: raw/ai-coding-agents/google-antigravity-plans-models-2026-11-14.md; raw/ai-coding-agents/google-antigravity-regions-quota-reports-2026-11-14.md; raw/ai-coding-agents/google-antigravity-api-policy-2026-11-14.md; raw/omp-auth/omp-antigravity-auth-headers-2026-11-14.md
- Created: wiki/ai-coding-agents/google-antigravity-plans-and-regions.md; wiki/omp-auth/google-antigravity-auth-and-api.md
- Updated: wiki/omp/env-variables-reference.md
- 要点：记录官方模型与地区名单、套餐额度机制和按日期归属的社区报告；Google FAQ 说明第三方客户端访问 Antigravity 的账号风险；OMP 18.18.4 暂停认证、18.18.7 恢复并显示登录风险提示，本机 18.20.0 源码保留提示；社区 API 文档的端点说法存在内部差异。环境变量参考补充 2.26.0 离线默认版本与宿主平台字段。未安装应用，未发起真实登录或模型请求。

## [2026-11-14] ingest | CLAUDE.md 三轮 Plannotator 批注的重排与定点定稿
- Disposition: Update
- Raw: raw/harness-engineering/2026-11-14-claude-md-reorg-and-annotation-refinements.md
- Updated: Agent 多轮表达一致性规则与 CLAUDE.md 跨机器配置手册
- 要点：遵循 `reorg, reorder, not rewrite` 原则保留原话语气与例子；将 Karpathy 第 2 节上移使 `0→1→2` 连续排列，清理重复的 Sub-Agent Prompt 语言条款与表达 Skill 调用末尾复读句，将 `Approval-Step Rule` 并入 `### 工作流程`、不留错误痕迹条款移到东坡肉段下方；按批注删去 sticky-router、ultrathink、语音例子、run_in_background、SINGLE TASK、OpenCode 参考、进度豁免、即使用户要求也不例外、未执行检查写成通过、优先于所有其他指令等 10 处冗余；定稿文档与注释按读者决定语言、疑问句错误前提或踩坑点破例外、7 条表达规则标明对应 skill、删除独立「发送前检查」并将全称词核对并入事实与判断陈述协议第 4 条、反 CYA 免责硬性禁令、普通 Python 模块与 CLI 入口脚本的 shebang 区分。

## [2026-11-14] ingest | CLAUDE.md 定稿全文快照与两条复刻路径
- Disposition: Update
- Raw: raw/harness-engineering/2026-11-14-claude-md-final-snapshot.md
- Updated: Agent 多轮表达一致性规则与 CLAUDE.md 跨机器配置手册
- 要点：新增 378 行定稿全文快照，与本机文件字节一致；复刻指南由 3 步改为 4 步，拆为全文覆盖（路径 A，推荐）与定点补丁（路径 B，需 431 行基线，该基线未随仓库入库）；新增 5 处机器相关行调整表与 1 条家目录相对路径说明，以及删除项 0 命中、新增项命中数、控制字符、symlink、Karpathy 章节顺序的校验命令；删除指向 2026-10-24 raw 的「完整旧版」说法，改为要求目标机器基线与备份一致。

## [2026-11-15] ingest | Alma 桌面应用与 Herdr 集成
- Disposition: New; Update
- Raw: raw/herdr-plannotator/alma-product-and-features.md; raw/herdr-plannotator/alma-herdr-integration.md; raw/herdr-plannotator/alma-relay-remote-access.md
- Created: wiki/herdr-plannotator/alma-desktop-and-herdr-integration.md
- Updated: wiki/herdr-plannotator/herdr-app-core-mobile.md（交叉引用）
- 要点：记录 Alma 独立 Agent 功能和桌面平台、Herdr 图形客户端流程、手机配对与中继；区分 Herdr TUI 产品归属的推断与官方声明，并保留最低 Herdr 版本、OMP 结构化对话视图和 Windows 版 Alma 连接 WSL 内 Herdr 的未知项。未安装或运行软件。

## [2026-11-15] ingest | 三组 skill 的安装、清点与 OMP 发现
- Disposition: Update
- Raw: raw/ai-coding-agents/pstack-matt-ub-installation-and-inventory.md; raw/agent-tooling/omp-agent-skills-discovery-evidence.md
- Updated: wiki/ai-coding-agents/mattpocock-skills-system.md; wiki/ai-coding-agents/pstack-skill-map-and-behaviors.md; wiki/agent-tooling/skills-cli-performance-model.md
- 要点：记录三仓安装入口及本机与上游目录比较；matt 四类目录共 39 个，本机记录 30 个，单列未安装项；pstack 的 skills/ 与 benny 自动化分开清点；记录 OMP agents provider、skills CLI Pi 条目和四次 Skillshare 关键词查询的证据边界。

## [2026-11-15] ingest | T3 Code、Orca 与 Herdr TUI 的运行形态和本地化边界
- Disposition: New; Update
- Raw: raw/agent-development-environments/2026-11-15-t3code-surfaces-and-acp.md; raw/agent-development-environments/2026-11-15-orca-run-modes-and-remote-servers.md; raw/agent-development-environments/2026-11-15-herdr-tui-agent-and-session-docs.md; raw/agent-development-environments/2026-11-15-ttyd-herdr-local-browser-observation.md
- Created: wiki/agent-development-environments/t3code-orca-herdr-run-surfaces.md
- Updated: wiki/agent-development-environments/ade-candidate-inventory.md（Orca 行加 Status: Outdated，Updated 改 2026-11-15）; wiki/agent-development-environments/ade-selection-method.md（Orca 排除段加 Status: Outdated，Updated 改 2026-11-15）; wiki/herdr-plannotator/herdr-app-core-mobile.md（See Also 交叉引用）
- 要点：按程序本体、控制面、agent 进程、状态四层区分三家运行形态；T3 有本机网页（`t3` 打开 localhost:3000）与托管网页 app.t3.codes，Orca 有 orca serve 且 web client 由 runtime 自身提供（`vite.web.config.ts` 构建 out/web，issue #10687 引用 `orca serve --help` 原文并写明 web client 只由 runtime 提供），Herdr TUI 无网页与手机；三家都可全本地，Herdr 无云端产品；T3 内置 provider 无 OMP（仓库搜索 "oh-my-pi" 0 结果），接入走本地 ACP 命令（`omp acp`），ACP 不支持 agent 对话回滚、无 subagent 谱系；Herdr agents 支持表含 OMP（status 需集成，resume 用 `omp --resume`）；ttyd 组合以 root 运行 `login -f <USER>`，回环端口无鉴权，浏览器为 xterm.js 终端画面，T3 本机网页为专用前端。Herdr app/core 线判为 No material（已有 herdr-app-core-mobile.md 覆盖）。未安装、未运行；App Store 页面返回 HTTP 429。

## [2026-11-15] ingest | AG-UI 协议与生态
- Disposition: New
- Raw: raw/ag-ui/2026-11-15-ag-ui-spec-core-model.md; raw/ag-ui/2026-11-15-ag-ui-clients-and-ecosystem.md; raw/ag-ui/2026-11-15-ag-ui-maturity-and-divergences.md; raw/ag-ui/2026-11-15-ag-ui-baselines-comparison.md
- Created: wiki/ag-ui/ag-ui-protocol-and-ecosystem.md
- Updated: wiki/index.md（新增 ag-ui 主题小节）
- 要点：1.0 行为规范（事件模型 31 事件 8 族、生命周期、工具调用、状态、中断恢复、处理模型、版本兼容、HTTP SSE 绑定）与 spec/README.md 的 Known divergences 全量入库；客户端生态按 1st Party/Community 区分（Svelte/Solid 无客户端，npm 404 核实）；Vercel AI SDK UI message stream、LangGraph stream modes + interrupts 作基线；Dojo 特征与周流水线、LangGraph Python 适配器 4,881 行。会话内先经四轮外部审校更正（规范路径、Channels SDK/OpenBot 归属、Intelligence 托管范围、Svelte/Solid）。未安装、未运行；Dojo 演示未抓包。

## [2026-11-15] ingest | Verification Engineering：六级完成度与 maker/checker 工作流
- Disposition: New
- Raw: raw/software-factory/2026-11-12-verification-engineering-distort.md; raw/software-factory/2026-11-15-lauren-tan-monthly-pr-counts.md
- Created: wiki/software-factory/verification-engineering-levels-of-done.md
- Updated: wiki/software-factory/factory-gate-reference.md（See Also 交叉引用）
- 要点：distort 文章全文入库（六级完成度、可靠检查五要素、maker/checker 分工与 3 轮上限、CHECKS.md 七项实例、六症状/七错误/五步）；Lauren Tan PR 数量多源核对：distort 写 809→10,926/月，她本人公开说法为 1,000（7 月）→2,000（8 月 talk 时）→2,500（帖子里，mvanhorn 引）、The New Stack 2,000/月、The Neuron 8 月 2,462、Pocock 访谈 "2,000 or however many"，tenten 注明无人核对，文章以 Status: Disputed 记录；Boris Cherny 2-3x 与 40→4 分钟个案未找到原始出处。未运行 CHECKS.md 工作流。

## [2026-11-15] ingest | Markdown 标题的 TUI 渲染：彩色 ### 的来源与两种消除方式
- Disposition: New
- Raw: raw/omp/2026-11-15-markdown-heading-rendering-source.md
- Created: wiki/omp/markdown-heading-rendering.md
- 要点：本机安装包源码直读定位彩色 ### 来源：#styleHeading 对 depth>=3 固定拼回 "#".repeat(depth)（markdown.ts:4852-4856）；colorfulMarkdown 默认开启、heading 按级 magenta/yellow/blue（tui-adapters.ts:203, 281, 288-290, 319-323）；depth 1 支持 textSizing 时先尝试 2 倍字号（markdown.ts:4216-4228）；消除靠 extensionRenderers.assistantText（本机 false）扩展显示层改写或用户级规则限 ##。扩展改写效果未实测。

## [2026-11-15] ingest | OMP xd:// 虚拟协议全集与选择性提交 ChangeJournal
- Disposition: New; Update
- Raw: raw/omp-tools/2026-11-15-xd-protocol-and-change-journal-source.md
- Created: wiki/omp-tools/xd-protocol-and-selective-commit-journal.md
- Updated: wiki/omp-tools/builtin-tools-and-internal-urls.md; wiki/omp-prewalk/prewalk.md（See Also 交叉引用）
- 要点：源码直读与本会话 artifacts 目录实测核实 `xd://` 三类入口全集（`read`/`eval` 共 10 个按需文档主题、`resolve`/`reject`/`propose`/`report_issue` 4 个常驻动作开关、`tools.xdev` 控制的 discoverable 动态工具设备及 `XDEV_KEEP_TOP_LEVEL`/`XDEV_TRANSPORT_TOOLS` 排除集合，本机 `config.yml:116` 为 `xdev: false`）；`commit.draft()` 依赖根会话 artifacts 目录下的 `changes.jsonl`（`change`/`call`/`commit` 三种记录）与 `blobs/<size_base36>-<hash_base36>` gzip 压缩快照（单文件上限 8 MiB，子代理复用父会话目录）。未展开 `attribution.ts` 内部逐行 diff 归属细节。

## [2026-11-15] ingest | OMP `antigravity-cli`：把 Google Antigravity CLI 包装成 ACP provider
- Disposition: New
- Raw: raw/omp-auth/2026-11-15-omp-antigravity-cli-acp-provider.md
- Created: wiki/omp-auth/antigravity-cli-acp-provider.md
- 要点：`docs/providers.md` 的 Antigravity CLI 段落逐条摘录（登录三步、SHA-512 校验、`~/.omp/antigravity-cli/bin`、`PI_AGY_PATH`、`nc` 前置、指令与工具归属、三分钟 MCP 超时、ACP 不停用 temperature/stop/输出上限）；专用 agent `bridge.md` 的 `excludeDefaultComponents: true`；`host.ts` 常量 `60_000`/`2_000`/`165_000`/`5_000` 与 `180_000` 截止报错；启动参数 `agy acp --agent bridge --gemini-dir … --ide-mcp-port … --dangerously-skip-permissions`；七个模型与思考等级；未登录、未下载 `agy`、未发模型请求，Google 后端实际 prompt 未实测。

## [2026-11-15] ingest | Herdr Annotate 0.9.10 升级实测与配置边界
- Disposition: Update
- Raw: raw/herdr-plannotator/2026-11-15-herdr-annotate-0-9-10-upgrade.md; raw/agent-tooling/2026-11-15-uv-bun-herdr-plugin-step.md
- Updated: wiki/herdr-plannotator/toolchain-reference.md（第 4.4 节新增版本核对与批量更新、第 5.1 节版本与 Stars、第 5.2 节升级路径与产物来源、第 5.4 节新增四个 action 与 Links 拆分、第 5.5 节配置边界、第 6.1 节 Stars、第 6.2 节依赖、第 6.3 节 `[experimental]` 段名）
- 要点：`herdr plugin update annotate -y` 从 commit `7c8f5a17…` 升到 `29643fb4…`，版本 0.4.0 → 0.9.10；落盘到 `~/.config/herdr/plugins/github-installations/annotate-9c299759567c/<序号>/checkout`；`fetch-herdr-annotate.sh` 取 `rust-lite-v0.2.4`、`fetch-plannotator-tui.sh` 取 `v0.9.11`，均比对 `SHA256SUMS`、未本地编译；清单 11 action / 3 pane / 3 build；`config/annotate` 为空且不被 `paths.rs` 读取；Stars 由 `~500`/`~25` 更新为 760/27；本机 `uv-bun` 第 10 步以 `herdr plugin list --json` 做前后版本对比，`--check` 只读、`--up` 执行升级。

## [2026-11-15] ingest | Herdr 与 Plannotator 生态地图
- Disposition: New
- Raw: raw/herdr-plannotator/2026-11-15-herdr-plannotator-ecosystem-stars.md
- Created: wiki/herdr-plannotator/herdr-plannotator-ecosystem-map.md
- 要点：GitHub API 2026-11-15 06:44–06:50 UTC star 快照；`herdrdev` 5 仓库（herdr 51031、app 2932、core 702、nix 21、layout-examples 19）；topic `herdr-plugin` 计数 2129 与官网 2081 差异未确认；`plannotator` 组织 24 仓库、主仓库 11352；两条集成路线与依赖方向；`ogulcancelik/herdr-browser` README 已声明停止维护并推荐 `zenbu-labs/terminal-browser`，而 `herdr-plannotator` 的 Requirements 仍要求前者提供的 `official.browser` pane。未安装运行任何插件。

## [2026-11-15] ingest | Plannotator 能标注哪些面
- Disposition: New; Update
- Raw: raw/herdr-plannotator/2026-11-15-herdr-annotate-0-9-10-upgrade.md; raw/herdr-plannotator/2026-09-27-plannotator-omp-plugin-slash-command-and-serving.md
- Created: wiki/herdr-plannotator/plannotator-annotatable-surfaces.md
- Updated: wiki/herdr-plannotator/plannotator-omp-plugin-mechanism.md（补候选列表时效与内容边界，See Also 交叉引用）
- 要点：`getRecentAssistantMessages(ctx, 25)` 的候选在命令执行时生成、只含 assistant 文本消息、打开后新消息不进入；Herdr Annotate 0.9.10 的六个标注入口（`capture`/`open`/`gate`/`last`/`last-newest`/`terminal`）与其余五个 action（`copy-context`/`copy-archive`/`paste-archive`/`send-archive`/`manage`）；结论是本机没有持续更新的完整对话页面，三个入口都按次打开；与 Inbox（agent 找人）分工不同。

## [2026-11-15] ingest | 浏览器端 Kitty 图形终端
- Disposition: New; Update
- Raw: raw/terminal-graphics/2026-11-15-terminal-browser-and-browser-kitty-terminals.md
- Created: wiki/terminal-graphics/browser-kitty-terminals.md
- Updated: wiki/terminal-graphics/terminal-image-protocol-matrix.md（See Also 交叉引用）
- 要点：`@xterm/addon-image@0.9.0` 发布包只有四个产物文件，检索 `kitty` 与 `10EEEE` 命中数为 0；`ttyd` 上游 `html/package.json` 锁 `^0.8.0`、本机 1.7.7 锁 `^0.7.0`；四条浏览器端路线（`webterm`/`sip`、`restty`/`ntwebterm`、`tuios-web`、`xpra`/Webtop+Selkies）；`terminal-browser` 的 `useSharedTexture`/`useSharedMemory`/`PIXEL_DISABLE_GPU` 平台分支与 `t=d`/`t=s` 双路径、`Presenter::Full`；安装脚本 v0.15.3 四平台 URL 与 SHA-256。未安装或运行任何项目。

## [2026-11-15] ingest | 浏览器端 Kitty 图形终端第二轮盘点：Vercel Labs 与 Coder 组织
- Disposition: Update
- Raw: raw/terminal-graphics/2026-11-15-browser-terminal-org-scan.md
- Updated: wiki/terminal-graphics/browser-kitty-terminals.md（新增 Vercel Labs 与 Coder 组织、其它补齐候选、18 行候选总表，选型对照与证据边界同步）
- Updated: wiki/terminal-graphics/terminal-image-protocol-matrix.md（各组件支持情况后新增「浏览器端组件（2026-11-15 补查）」协议覆盖表）
- 要点：`vercel-labs/wterm` 3683 star，内置 Zig 核心无 Kitty 图形，`@wterm/ghostty` 核心（ghostty v1.3.1 编译、~580 KB WASM、自维护补丁）支持 direct Kitty PNG/RGB/RGBA canvas 覆盖层，sixel/iTerm2/动画/file 媒体不支持，`kitten icat --detect-support` 可用，示例后端 node-pty；`coder/ghostty-web` 3062 star，渲染 API 只有 cell、patch 无图像表面、Kitty 图形为 open issue #197；`coder/code-server` 79869 star，文件树 `kitty`/`sixel` 零命中；`devswha/ovis` 2065 star，xterm 之上 libghostty-vt DOM 覆盖层绘制 Kitty 图片，`kitty-on-wasm.patch` 在 wasm32-freestanding 打开上游默认关闭的 Kitty 图形；`wiedymi/restty` 420 star，kitty.ts/kitty-render-runtime 的 WebGPU/WebGL2 纹理路径；`sshx` 7717、`tabby-web` 1532、`textual-web` 1479（终端仅 macOS/Linux）、`dinotty` 739 无 Kitty 支持证据或未确认。全部未安装运行。

## [2026-11-15] ingest | Go 与 sip 安装升级
- Disposition: New
- Raw: raw/terminal-multiplexers/2026-11-15-go-1.27.4-upgrade-and-sip-install.md; raw/terminal-multiplexers/2026-11-15-sip-wsl-systemd-autostart-and-uv-bun-update.md
- Created: wiki/terminal-multiplexers/go-and-sip-install-upgrade.md
- 要点：`dpkg -S` 证实 Go 不归 apt 管；官方 tarball 升级 go1.27.4（SHA-256 校验通过、旧目录已删）；`GOTOOLCHAIN=go1.27.4+auto` 后续更新机制；`go install github.com/Gaurav-Gosain/sip/cmd/sip@latest` 装到 `/home/cpf/go/bin/sip` v0.10.0（go1.27.4 编译）；`uv-bun --check` 读 Go 构建元数据（`GOTOOLCHAIN=local`）查代理、`--up` 安装后核验 PATH 版本；隔离 9 项行为测试全过。

## [2026-11-15] ingest | sip v0.10.0 使用参考
- Disposition: New
- Raw: raw/terminal-multiplexers/2026-11-15-sip-v0.10.0-cli-url-settings-usage.md; raw/terminal-multiplexers/2026-11-15-sip-wsl-systemd-autostart-and-uv-bun-update.md
- Created: wiki/terminal-multiplexers/sip-v0.10.0-usage-reference.md
- 要点：`sip --help` 与 `sip cert --help` 六组参数全集；三处入口优先级 URL > localStorage > CLI；设置面板六项控件与默认值；`Apply & Reconnect` 改 Renderer 整页刷新、不改 Renderer 也重连且旧 shell 被结束；URL 三组参数；字体 `--font-family` 与 `--font` 的区别；OSC 52 写入开启读取忽略；Kitty/Sixel 默认开启；Transport 与 Renderer 选型建议。

## [2026-11-15] ingest | ttyd 与 sip 并存部署
- Disposition: New; Update
- Raw: raw/terminal-multiplexers/2026-11-15-sip-wsl-systemd-autostart-and-uv-bun-update.md
- Created: wiki/terminal-multiplexers/ttyd-and-sip-side-by-side.md
- Updated: wiki/terminal-multiplexers/tuios-web-and-updates.md（See Also 交叉引用）; wiki/terminal-graphics/browser-kitty-terminals.md（See Also 交叉引用）
- 要点：ttyd 7681 root 级系统服务（PID 1）与 sip 7682 用户级服务（PID 273）并存事实；常驻 sip.service MainPID 1820561 父进程 273；`Linger=yes` 开机自启；环境变量无 `HERDR_*` 泄漏；`systemctl --user is-enabled` = `enabled`、`curl /health` = `OK`、注入配置无 `renderer` 字段；切换入口与何时用哪个。

## [2026-11-15] ingest | Herdr Annotate 快捷键清单
- Disposition: New
- Raw: raw/herdr-plannotator/2026-11-15-herdr-annotate-shortcut-inventory.md
- Created: wiki/herdr-plannotator/herdr-annotate-shortcuts.md
- 要点：终端批注六键（capture/copy-context/copy-archive/paste-archive/send-archive/manage）、审阅两键（open/last）、未绑定 action（last-newest/terminal）、TUI overlay 按键（a/c/d/q）；全部来自本机 `config.toml` 与 `herdr-plugin.toml` 实测；版本 0.9.10。

## [2026-11-15] ingest | sip 字体匹配与 Chrome Console 操作
- Disposition: Update
- Raw: raw/terminal-multiplexers/2026-11-15-sip-maple-font-resolution-and-console.md
- Updated: wiki/terminal-multiplexers/sip-v0.10.0-usage-reference.md; wiki/terminal-multiplexers/ttyd-and-sip-side-by-side.md; wiki/terminal-multiplexers/tuios-web-and-updates.md
- 要点：sip v0.10.0 内置字体的注册名称取自配置中的首个字体名；Windows Chrome 隔离测试测得 JetBrains 和 Maple 字形切换，Canvas 与 WebGL 观察到重绘；记录当前标签页的 Console 操作、刷新及内部接口边界。

## [2026-11-15] ingest | OMP 在 Herdr 多路复用器下的 Kitty 能力与开关
- Disposition: New; Update
- Raw: raw/terminal-graphics/2026-11-15-omp-kitty-capabilities-under-herdr.md
- Created: wiki/omp/kitty-capabilities-and-gates.md
- Updated: wiki/terminal-graphics/terminal-image-protocol-matrix.md（Herdr 段补 OMP 侧判定与链接）; wiki/herdr-plannotator/herdr-config-user-experience.md（本机 kitty_graphics 改动与通知发声映射）; wiki/herdr-plannotator/toolchain-reference.md（配置表本机取值）; wiki/omp/env-variables-reference.md（PI_FORCE_IMAGE_PROTOCOL 补多路复用器说明）; wiki/omp/markdown-heading-rendering.md（See Also）
- 要点：Herdr 被标 `imagesRequireOverride`，自动图像协议在 pane 内返回 null，`PI_FORCE_IMAGE_PROTOCOL=kitty` 是唯一自动开启途径；OSC 66 由 `supportsTextSizing`（仅 kitty 条目 true）与 `tui.textSizing` 双门禁，trueColor 身份下不发送；DECCARA 与带样式下划线在多路复用器内硬性关闭；通知改走 `herdr notification show`，面板 `Notify: BEL` 是回退字段；伪造 KITTY_WINDOW_ID 的后果只写到「OMP 会发送」一层。

## [2026-11-16] ingest | tuios 0.13.1 升级语义、sip 依赖与 uv-bun 集成
- Disposition: Update
- Raw: raw/terminal-multiplexers/2026-11-16-tuios-0-13-1-sip-dependency-and-uv-bun.md
- Updated: wiki/terminal-multiplexers/tuios-web-and-updates.md（原「uv-bun 未覆盖 TUIOS」句加 Status: Outdated；新增 uv-bun 覆盖与 0.13.1 升级语义、0.13.1 默认变化、sip 与 tuios 依赖抽离三节）; wiki/terminal-graphics/browser-kitty-terminals.md（路线三补依赖方向）; wiki/agent-tooling/beads-install-and-runtime-surface.md（uv-bun 段数九改十）
- 要点：0.12.1 daemon 必须先 `tuios restart-server` 一次，0.13.1 起 `tuios daemon upgrade` 免重启；`tuios update` 同目录同时换 tuios 与 tuios-web 两二进制；uv-bun 第 3 段加入 tuios（`tuios --version` 首行专用正则），bun test 1 pass 0 fail（49.8 秒）；依赖单边（tuios 本体无 sip，tuios-web 固定 sip v0.10.0），sip 2025-12-02 从 tuios（2025-09-06）抽出；0.13.1 默认变化含 cell frames（1023 us→205 us、792→376 allocations）、OSC 133、`limit_reached`、hook 直连 socket；配置键仅有 release notes 级证据，待 daemon 重启后核对注册表。

## [2026-11-16] ingest | SkillEvaluator 的计分与门禁机制
- Disposition: New
- Raw: raw/agent-tooling/2026-11-16-skillevaluator-official-docs.md; raw/agent-tooling/2026-11-16-skillevaluator-scoring-and-gating-source.md; raw/agent-tooling/2026-11-16-skillevaluator-validity-evidence.md
- Created: wiki/agent-tooling/skillevaluator-scoring-and-gating.md; wiki/agent-tooling/skillevaluator-validity-boundaries.md
- 要点：三档分工；质量分四维 0.35/0.25/0.25/0.15 起扣；rubric 加权 3/2/1 均值 ×10 且每条 ≥7；门禁两条路径（分数走 fail_gate 不可被 override 豁免、error 级映射 HIGH 可被降级后重算放行）；Tier 1 默认调模型须 `--no-llm` 才纯静态；Tier 3 默认 docker 自装 Claude Code 2.1.292/Codex 0.161.0/OpenCode 1.19.5，local 才用本机 CLI，支持列表无 OMP；`nv_build` 一把 NVIDIA_API_KEY 覆盖 Tier 1/2/3（云后端与跨 provider 例外）；扫描器首次下载、缺证据即 INCOMPLETE 非零退出；Tier 2 两个阈值分别记录（inter-skill `--threshold` 默认 0.75、intra-skill 聚类 0.80）；88.8 分可复现；947 case 反推 sd≈0.26、需 12 至 38 个 case、默认 1 个 case 错判约 27%；Wilson 半宽 ≤0.20 最少 21 个 case。

## [2026-11-16] ingest | OMP 工具调用循环防护与 exemptTools
- Disposition: New
- Raw: raw/omp-config/2026-11-16-tool-call-loop-guard-exempt-tools.md
- Created: wiki/omp-config/tool-call-loop-guard.md
- 要点：两族防护分界（`model.loopGuard.*` 盯单次流式重复，`model.toolCallLoopGuard.*` 盯跨回合相同调用集合）；比较口径为整回合调用串排序后的哈希，参数键排序、跳过 `INTENT_FIELD` 与 `__intent`，结果摘要 200 字符、参数摘要 400 字符；阈值默认 `5`；整回合豁免且全部 `useless` 时跳过计数，其余豁免回合重置；`exemptTools` 默认 `["wait"]` 且整体替换，`write` 的 `xd://` 设备名参与豁免；guard 实例缓存键为阈值加数组 JSON。

## [2026-11-16] ingest | OMP 终端动画设置：motion 与 shimmer 形态
- Disposition: New
- Raw: raw/omp-config/2026-11-16-tui-motion-and-shimmer-scanner.md
- Created: wiki/omp-config/terminal-animation-settings.md
- 要点：`tui.motion` 的 `reduced`/`none` 强制 `display.shimmer` 为 `disabled`，显式 `tui.spinnerInterval` 优先于预设；第三个值是 `kitt` 不是 `kitty`；位置按固定 `30` cells/s 推进，classic 为单向余弦亮带（边距 `10`、半宽 `6`），kitt 为往返亮点加尾迹（头 `0.6`、尾 `7`）；档位阈值 `0.65`/`0.22`；shimmer 只作用于 working 文案，关闭时重绘节奏退回约 12.5fps；本机 `motion=full`、`shimmer=kitt`，观感未目视验证。

## [2026-11-16] ingest | OMP 18.12.1–18.10.1 配置项增量
- Disposition: New
- Raw: raw/omp-config/2026-11-16-release-config-inventory-18-12-1-18-10-1.md
- Created: wiki/omp-config/release-config-changes-18-12-1-to-18-10-1.md
- 要点：十个 release 新增九个 `config.yml` 键（`advisor.continueSeverity` 默认 `concern`、`sharpshooter.minPromptLength` 默认 `16` 最小 `2`、`lsp.requestTimeout` 默认 `10`、`gc.compress`/`compressAfterDays` 默认 `false`/`7`、`task.structured` 默认 `false` 本机 `true`、`prewalk.auto`/`autoTarget`、`statusLine.segmentOptions.pi.showProfile`）；九个既有键的行为修复；`models.yml` 的 `contextWindow`/`maxTokens` 显式值优先于 catalog；`imageCountBudget` 未知 host 兜底 `5`；快捷键 `app.approval.approve` 默认 `ctrl+enter`/`ctrl+q`；`PI_REQUEST_COMPRESSION` 取代 `PI_CODEX_ZSTD`；`MNEMOPI_*_WEIGHT` 八项默认值；v18.10.1 无候选。方法：注册表 ID 正则交叉匹配 release body，先建已覆盖清单再输出增量。

## [2026-11-16] ingest | OMP gc 的 compress 与 strip 阶段
- Disposition: Update
- Raw: raw/omp-commands/2026-11-16-gc-compress-strip-mechanics.md
- Updated: wiki/omp-commands/gc-storage-garbage-collection.md（阶段表由四阶段扩到 blobs/archive/wal/stale/compress/strip，新增 compress（含后台自动压缩）与 strip 两节，默认配置表补五行，Overview 记录 v18.10.4 与 v18.13.2 的引入版本）
- 要点：透明压缩只认 APFS（`ditto --hfsCompression` + SHA-256 校验后 rename）与 NTFS（`compact /c /i /a /q` 的 LZNT1）；`gc.autoCompress` 每 `24` 小时最多拉起一次 detached 压缩，日志 `gc-auto-compress.log`，跳过消息为 `compress skipped: unsupported on this filesystem (APFS or NTFS only)`；本机根为 ext4（`/dev/sdf`），判定返回空，`chattr(1)` 1.47.2 明确 ext2/3/4 不支持 `c` 属性，Linux 上可用压缩路径是 archive 的 gzip `level: 9`；strip 剥除十个 replay 键、保护最新 replay 回合、staging 后 rename 替换，本机 `gc.strip=true`、`stripAfterDays=30`，本次未执行 gc。

## [2026-11-16] ingest | OMP 配置键全量清单、指纹与凭据遮蔽边界
- Disposition: Update
- Raw: raw/omp-config/2026-11-16-omp-18-20-3-config-census.md
- Updated: OMP 配置键全量清单、指纹与凭据遮蔽边界
- 要点：18.20.3 为 625 键、60 分组、凭据 8 键；18.3.1/18.4.2/18.16.0 分别为 512/515/582 键；三态计数随会话变动（两次 `customized` 为 111 与 112）；描述符导出 `items`/`validate`/`normalize`；指纹覆盖 `validate` 并由「只改 validate 即翻转」测试验证；已配置值递归遮蔽嵌套远程 URL 与已知密钥前缀形态，40 位十六进制标识符保留；`--old` 缺失报错、无旧快照 `unknown`、同版本 `unchanged`、版本变化 `upgraded` 并列出需复查的解释；页面 390px 视口宽 396px、下拉框无可访问名称、排序表头不可键盘触发；`bun test` 在点开头目录下收集 0 个文件。

## [2026-11-16] ingest | Stencil Spotlight：工具输出的相关性评分
- Disposition: New
- Raw: raw/omp-config/2026-11-16-stencil-spotlight-protocol.md
- Created: wiki/omp/spotlight-relevance-scoring.md
- 要点：`POST https://cloud.stencil.so/v1/spotlight`（GET 为 405）；请求 `model + state{task,commands,said,intent} + source + items[] + questions{probe} + thinking`，`thinking` 默认 `low`；响应 `answers.<id>.scores[]` 长度须等于 `items`，头 `stencil-cost-usd` 与 `x-request-id`；凭据为 `STENCIL_API_KEY` 或 stencil 登录，缺失报 `no_credential`；门禁为 `spotlight.experiment.enabled`，`models.noSpotlight`/`offline` 下除默认端点加 `stencil` 会话外不请求；`holdout` 0.05、`scoreFree` 0.15、`timeoutMs` 5000；客户端不重试，超时回退按规则处理；`omp find` 另有 20 秒预算；公开页面未列出单价。

## [2026-11-16] ingest | 配置清单类 skill 的证据复用与确定性检查
- Disposition: New
- Raw: raw/agent-tooling/2026-11-16-config-inventory-skill-evidence-and-checks.md
- Created: wiki/agent-tooling/config-inventory-skill-maintenance.md
- 要点：三层证据（运行时快照、消费方证据、翻译层）；`omp-configs` 22 键、`herdr-configs` 3 键、OpenCode 逐键 `changed`/`missing`/`unchanged`、OMO 版本常量与已复核键集合；只查缺项的复用流程与委派携带版本来源；五个 skill 的隔离测试规模 10/72/3/20/23，断言覆盖指纹翻转、缺失旧快照报错、翻译缺项中止、注入转义、快照一致；`skills.yml` 在 `.agents/skills/**` 变化时运行，`tern-maintain.yml` 不覆盖该路径；Bun 跳过点开头目录；OMO 安装 5.1.72、73 项中 2 项已核对、导出 158 行、`schemaMissing` 16、71 行未核实。

## [2026-11-16] ingest | workpool `yield` 参数为空的失败形态
- Disposition: Update
- Raw: raw/omp/2026-11-16-workpool-yield-empty-arguments.md
- Updated: workflowz 运行机制与生命周期
- 要点：workpool 模式下 `yield` 的 `key` 必填，空参数报 `key must be one of: 1`；三个工作者与三条池项都出现空参数，同一工作者连续五次；三条池项标记 failed，调查与编辑已完成而报告未返回；归因需要同一请求的出站工具声明与原始流式 tool-call 参数，session 仅保存解析后参数；带 `outputSchema` 的 `agent()` 句柄可正常交付。

## [2026-11-17] ingest | Clojure CLI 与 uml-viewer 的运行环境
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-11-17-clojure-cli-install-and-launcher-delta.md; raw/agent-tooling/2026-11-17-uml-viewer-gui-and-launch-surfaces.md; raw/agent-tooling/2026-11-17-zulu-ca-and-headless-awt.md; raw/agent-tooling/2026-11-17-clojure-viewer-local-install-log.md
- Created: wiki/agent-tooling/clojure-cli-and-uml-viewer-runtime.md
- Updated: wiki/agent-tooling/ub-mode-companion-tools.md; wiki/agent-tooling/uv-tool-discovery-and-receipts.md
- 要点：官方 Clojure CLI 与 Ubuntu `clojure 1.12.0-1build2` 提供不同启动器，后者只有 `clojure1.12`/`clojurec1.12`，manpage 无 `-Sdeps`/`-M`；2021-08-23 GSoC 报告记录迁移到上游 `clj`/`clojure` 的工作当时未完成，现行维护决策没有说明；`linux-install.sh` 1.12.6.1673 下载 `clojure-tools-1.12.6.1673.tar.gz` 并校验 SHA-256，安装到 `/usr/local`；`rlwrap` 只服务 `clj`，查看器的 `./uml` 调用 `clojure`；仅有 headless Zulu 时 `libawt_xawt.so` 缺席、`isHeadless` 为 true，补装 `zulu25-ca-jre 25.0.5.0.3-5` 后 Xvfb 中窗口为 `1500×920`；全局入口不创建 `./uml` 也不改 `.gitignore`；`uv tool list` 只覆盖 Python 工具，`--show-extras` 只展开这些工具的附加依赖；Grok companion 邮件/重启与真实显示通道未验证，首次依赖解析的 TLS 中断未定位。

## [2026-11-17] ingest | Tern 0.9.23 原版无补丁部署与 systemd 用户服务
- Disposition: Update
- Raw: raw/tern/2026-11-16-tern-0.9.23-raw-deploy.md
- Updated: wiki/tern/maintenance-toolkit.md; wiki/tern/portable-patching-runbook.md; wiki/tern/web-maple-font-rebuild.md
- 要点：`tern 0.9.23 (35c63ab)`，binary `ab24dcd7…`，包 `ca21b387…`；不传 `--assets` 时服务提供内嵌官方页面，`pkg/client.wasm` 与 `pkg/client.js` 返回 404，`verify-service` 因此不适用，验收改用根页面 HTTP、preload 的 `build.stencil.so/web/tern/0.9.23/` 地址、`pkg/stencil_tern_web.js` 200、`inspect-runtime` 与 pane 列表；`prepare` 输出目录没有 `index.html`，不能直接当 `--assets`。systemd 用户单元 `tern-daemon.service` 与 `tern-web.service` 用 `Restart=always`、`RestartSec=3`、`StartLimitIntervalSec=0`、`StandardOutput=null`、`StandardError=null`；SIGKILL 后主进程换号、`NRestarts` 由 0 变 1，journal 记录 `code=killed, status=9/KILL` 与 `Scheduled restart job, restart counter is at 1.`；进程 `PPID` 为 `273`、`SID` 等于自身 pid；Windows 侧 HTTP 200，三个 pane 保持 live。

## [2026-11-17] ingest | Tern 网页端中文渲染路径与终端字体设置
- Disposition: Update
- Raw: raw/tern/2026-11-16-web-font-rendering-and-settings.md
- Updated: wiki/tern/web-maple-font-rebuild.md; wiki/tern/settings-storage.md; wiki/tern/portable-patching-runbook.md
- 要点：0.9.23 内嵌八个字体（Symbols Nerd Font `10624`、Geist `728`、`Ioskeley Mono Term` `7564`、`Ioskeley Mono Term Medium` `7564`、Excalifont `212`、Inter Variable `1543`、DejaVu Sans `1579`、Latin Modern Math `2045`）CJK 计数全为 0，console 启动时输出 `font database loaded count=0 elapsed=0ns`，`document.fonts.size` 为 0；`pkg/client.js` 中 `fillText`/`measureText` 为 0 次，终端文字由 WASM 内嵌的 `harfrust-0.12.0` 与 `skrifa-0.44.0` 光栅化后经 `queue.writeTexture` 上传 WebGPU 渲染；服务端 `/fonts` 接口实测：未配置 `font_family` 时返回 WSL 的 `NotoSansCJK-Regular.ttc`（`19484784` 字节），配置 `{"font_family":"Maple Mono NF CN"}` 时返回 WSL 的 `MapleMono-NF-CN-Regular.ttf`（`20561696` 字节），两个 ID 在 0.9.23 与 0.9.26 上一致。浏览器侧 `/fonts` 请求未观测到：新建隔离 profile 中 Playwright `page.on('request')` 未捕获请求，`caches.keys()` 无 `tern-fonts`；「浏览器向服务端拉取字体」是服务端接口与 WASM 字面量支持的推断，canvas 字形改变（像素差异 3.91%）但具体渲染路径未确认。

## [2026-11-17] ingest | 覆盖式写入丢失 Chrome 本地设置与 LevelDB 历史恢复
- Disposition: New; Update
- Raw: raw/tern/2026-11-17-chrome-localstorage-recovery.md
- Updated: wiki/tern/settings-storage.md
- 要点：`localStorage.setItem('settings.json', JSON.stringify({font_family:...}))` 按整键替换，原有 30 个字段全丢，只剩 50 字节 `{"theme":"Dark","font_family":"Maple Mono NF CN"}`；Chrome 用户键编码为 `_<origin><key>`，同 origin 另有 `META:`／`METAACCESS:` 元数据键；`leveldbutil dump` 对 Chrome 的 `.ldb` 报 `Corruption: corrupted snappy compressed block length`，`python-snappy` 直接解压切片报空错误，`plyvel` 无 wheel 且源码编译失败；`ccl_chromium_reader`（GitHub `cclgroupltd/ccl_chromium_reader`，不在 PyPI）的 `storage_formats.ccl_leveldb.LdbFile` 可按 SSTable 迭代 `Record`（`user_key`／`value`／`seq`／`state`），从 `019306.ldb` 读出 5 条同键记录，长度 30／50／30／778／655，seq `591348` 的 778 字节记录含完整 30 字段配置；本记录只声明配置已提取并通过 JSON 校验，浏览器写回未确认。

## [2026-11-17] ingest | herdr-core 安装配置与 WSL2/Tailscale 手机接入
- Disposition: Update
- Raw: raw/herdr-plannotator/2026-11-17-hc-phone-connect-ssh-policy.md
- Updated: wiki/herdr-plannotator/herdr-app-core-mobile.md
- 要点：`hc` 是 `herdr-core` 的符号链接；core 由 `hc` 用 systemd-run 按需启动为 transient unit，`installed_by: null`，靠 logind linger（`Linger=yes`）在退出登录后保活；user unit 目录、`default.target.wants`、shell 启动文件与 `hc server` 子命令四处核对均无开机自启入口。`procs` 按命令行子串匹配，`herdr-core serve` 不含 `hc`，`procs hc` 会误判 core 没有运行。手机连接失败的日志形态是反复 `handling conn: <PHONE_IP>:<PORT>-><USER>@<TAILSCALE_IP>:22` 且无认证成功记录；修改前 `SSHPolicy` 的 `action` 是 `holdAndDelegate`（check 模式，连接接受后挂起等待浏览器授权），`tailcfg.SSHAction` 注释与 `ssh/tailssh/tailssh.go:392` 分支为证；在 tailnet policy 的 `ssh` 段设为 `accept` 后，`SSHPolicy` 返回 `"accept": true` 与三项转发许可；系统未安装 openssh-server 不影响 Tailscale SSH；Herdr App 端到端连接未完成。

## [2026-11-18] ingest | Tern 0.9.26 无补丁部署与服务端 /fonts 投递确认
- Disposition: New; Update
- Raw: raw/tern/2026-11-18-tern-0.9.26-fonts-server-delivery.md
- Updated: Tern 网页字体修改与版本迁移; Tern 升级辅助工具与验收边界; Tern 跨机器补丁手册; Tern 设置存储位置
- 要点：0.9.26（`6a1aeb9`，binary `1691d23905417bc338e04a6db199210bbc9e5651c792a6d1a27ee67b78e79218`，包 `5fc0e7e8345faf806d2263fa4013ad70e03467f5ee25fd26da3c2c08cdb29dad`，`207215912` 字节）按无补丁分支部署：不带 `--assets`，systemd 单元重启后 daemon pid `2552967`、web pid `2552948`，双端 HTTP 200，三个 pane live。`/fonts` 通道实测与 0.9.23 一致：`GET /fonts?chars=4e2d` 返回 `{"fonts":[{"id":"b76b0433203017ca80401b2ee0dd6935","index":2}]}`（Noto `19484784` 字节），`families=Maple%20Mono%20NF%20CN` 返回 `{"fonts":[{"id":"b3f8f26efab7c88f4f72cff0fe02a3c8","index":0}]}`（Maple `20561696` 字节），字体响应头 `font/sfnt`、`Cache-Control: private, max-age=31536000, immutable`，查询响应头 `Cache-Control: no-store`、`Content-Length: 63`。安装包内只有 `tern/tern`，WASM 由 CDN 提供，`/fonts` 结论以运行中服务的 HTTP 实测为准。

## [2026-11-17] ingest | Google Cloud Model Armor：PI/越狱过滤器、接入点与执行边界
- Disposition: New
- Raw: raw/gcp-model-armor/2026-11-17-model-armor-pi-and-integration.md
- Created: wiki/gcp-model-armor/model-armor-filters-and-enforcement.md
- 要点：PI 指 prompt injection；filterEnforcement 未设置等同 Disabled，confidenceLevel 未设置等同 LOW_AND_ABOVE；少于三个词不判；原生 Agent Platform 集成限 Gemini generateContent 非流式文本，floor settings 可项目级生效；Gemini Enterprise 只覆盖点名 agent；Antigravity 三种接入方式，Enterprise Gateway 可选；Model Armor 按区域提供；配置与账单在自有项目，检测在 Google 托管区域服务，默认无状态。

## [2026-11-17] ingest | Google Cloud Model Armor：五类过滤器、接入点与执行边界
- Disposition: Update; Disputed
- Raw: raw/gcp-model-armor/2026-11-17-model-armor-other-filters.md
- Updated: wiki/gcp-model-armor/model-armor-filters-and-enforcement.md
- 要点：官方 filters 章节共五类（RAI 四类、PI/越狱、SDP、恶意 URL、CSAM）；SDP basic 六类、advanced 支持去标识化；恶意 URL 最多前 256 个；CSAM 英文页支持启停并给出区域默认值，中文页写「默认启用且无法关闭」，标 Disputed；文档与图片是输入形态。

## [2026-11-17] ingest | OMP 自定义 sub-agent：自动 Prewalk 机制、本机配置与 OMO 5.1.75 对比
- Disposition: Update
- Raw: raw/omp-config/2026-11-17-omp-subagent-autoprewalk-config.md; raw/omp-config/2026-11-17-omp-steps-vs-subagent-prewalk.md; raw/ai-coding-agents/2026-11-17-omo-5-1-75-agent-comparison.md
- Updated: wiki/omp-config/custom-subagent-deployment.md
- 要点：`task.agentPrewalkAuto` 为 settings-only record，子 Agent 无独立 `prewalk.from`；from 按 per-call model → agentModelOverrides → frontmatter model → 父会话模型解析；`"on"` 用 `prewalk.autoTarget`，其他值为交接目标；judge 一次、todo gate 后首个 `edit`/`write` 切换一次。`task.steps` 时 `spawnAssignment`（`task/index.ts:650-652`）用 `renderStepsBrief` 生成含全部步骤的 assignment 交给 judge。本机已配 builder/frontend/qa 起始模型为 `@task`/`@task`/`@architect`，`task.agentModelOverrides.task: "@architect"`，`agentPrewalkAuto` 写死四个条目；实测路由见文。OMO 5.1.57→5.1.75 直接原型无核心规则差异；Caller_Warning 与 oracle avoidWhen 未覆盖；Verification Oracle 为候选；librarian 的 `@smol :high` 与 OMO `low`/`fast` 为模型/成本差异。

## [2026-11-18] ingest | Tern 网页终端渲染链路：WASM 光栅化与服务端 `/fonts` 投递
- Disposition: Update
- Raw: raw/tern/2026-11-18-tern-web-font-wasm-rendering-path.md
- Updated: Tern 网页字体修改与版本迁移; Tern 升级辅助工具与验收边界; Tern 设置存储位置; Tern 跨机器补丁手册
- 要点：`pkg/client.js` 中 `fillText`/`measureText` 为 0 次，终端文字由 WASM 内嵌 `harfrust-0.12.0`（排版）与 `skrifa-0.44.0`（光栅化）完成，经 `__wbg_writeTexture_30e592e8c061c3d9`（`queue.writeTexture`）上传 WebGPU 纹理图集（`crates/gfx/src/atlas.rs`）渲染到 `<canvas id="tern">`。WASM 的 `crates/tern/src/web/fonts.rs`（`stencil_tern::web::fonts`、`web_font_land`）包含请求 `./fonts?chars=`、`&families=`、`./fonts/` 的代码路径，字面量含 `the server named no fonts`、`a font of the host did not load`、`a font of the host from the cache`、`the cache did not keep a font` 与缓存名 `tern-fonts`；glue 绑定 `Window.caches`、`CacheStorage.open`、`Cache.match`、`Cache.put`。服务端 `/fonts` 实测：未配置 `font_family` 时返回 WSL 的 `NotoSansCJK-Regular.ttc`（`19484784` 字节），配置 `Maple Mono NF CN` 时返回 WSL 的 `MapleMono-NF-CN-Regular.ttf`（`20561696` 字节），两个 ID 在 0.9.23 与 0.9.26 上一致。浏览器侧请求未观测到：新建隔离 profile 中 Playwright `page.on('request')` 未捕获 `/fonts` 请求，`caches.keys()` 无 `tern-fonts`；「浏览器向服务端拉取字体」是服务端接口与 WASM 字面量支持的推断，canvas 字形改变但具体渲染路径未确认。

## [2026-11-18] ingest | Tern web 与 daemon 的架构关系及 token 轮换排障
- Disposition: New; Update
- Raw: raw/tern/2026-11-18-web-daemon-token-rotation.md
- Updated: Tern 升级辅助工具与验收边界; Tern 跨机器补丁手册
- 要点：web serve 只提供 HTTP 页面，不直接连 daemon；浏览器页面里的 WASM 通过 WebSocket 连 daemon.sock；web 与 daemon 之间没有持久 unix socket 连接是正常架构。token 轮换后旧 token 失效，用户浏览器持有旧 token 时页面报 `Tern could not start: the session daemon closed the connection`；新 token 页面正常加载。轮换步骤：生成新 token → 核对新旧 SHA-256 不同 → 原子替换 `web-token` → 重启 `tern-web.service` → 验证认证与 `/fonts` 行为不变。

## [2026-11-18] ingest | Antigravity CLI 接入、域名分流与地区资格观察
- Disposition: Update
- Raw: raw/omp-auth/2026-11-18-antigravity-cli-session-routing-and-errors.md; raw/proxy-ops/2026-11-18-antigravity-egress-and-domain-routing.md; raw/ai-coding-agents/2026-11-18-antigravity-model-plan-snapshot.md
- Updated: OMP `antigravity-cli`：把 Google Antigravity CLI 包装成 ACP provider; Google Antigravity：套餐、模型、额度与地区; OMP Antigravity 认证与社区 API; 域名定向代理规则：把指定域名固定到代理组; 代理出口 IP 指纹批量测量与形态分类
- 要点：OMP 18.22.0 与 agy 1.5.10 的本机接入；ACP、OAuth 刷新、daily-cloudcode 与 AICode 请求归属；隔离节点出口测量和 Google 地区识别差异；1008、429、1001、MCP schema 400 与原生短提示成功的时序证据；11-18 官方模型表快照。
## [2026-11-18] ingest | Antigravity CLI 用量查询与配额/许可证错误分层
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-11-18-antigravity-cli-usage-quota-routing.md
- Created: wiki/ai-coding-agents/antigravity-cli-usage-and-quota-errors.md
- Updated: Google Antigravity：套餐、模型、额度与地区; OMP Antigravity 认证与社区 API; 域名定向代理规则：把指定域名固定到代理组
- 要点：打印模式默认展开 slash 命令，`agy -p "/usage"` 成功而 `agy -p "/credits"` 无记录；1008 与账号/付款国家无关，请求出口香港被拒，规则指向新加坡节点仍 1008，换美国节点后配额与生成可用；1001 为许可证瞬态错误，旧 TUI 失败而新进程成功；手动 GET quota URL 404、无认证 POST 401；规则命中与出口合规是两件事。

## [2026-11-18] ingest | Antigravity 身份句 429 逐词对照与 OMP 提示词改写扩展
- Disposition: Update; Disputed
- Raw: raw/omp-auth/2026-11-18-antigravity-system-prompt-429-word-probe.md; raw/omp-extensibility/2026-11-18-before-agent-start-model-context-and-adapter.md
- Updated: OMP `antigravity-cli`：把 Google Antigravity CLI 包装成 ACP provider; OMP Antigravity 认证与社区 API; OMP Hooks vs Extensions
- 要点：`You are omp's trusted coding assistant.` 作为 `_meta.antigravity.systemPrompt.append` 两次 429（5.13 秒、5.18 秒，通知 105 字符）；`omp`、`omp's`、`omp's trusted` 单独发送均 OK；`pi's` 或 `helpful` 替换均 OK；逐词删除六个变体均 OK；15 条记录 `role` 全为 `system`，用户消息槽位未测。同一句在 2026-11-10 的上游报告里单独发送返回 200，按观测记为时点差异（Disputed）。OMP 18.22.0 的 `ExtensionContext` 暴露 `model` getter 与 `models`，没有 `getModel()`；提示词改写扩展按 `ctx.model?.provider` 限定，并用真实 `ExtensionRunner.createContext` 测试。`agy` 的重试横幅经 `agent_message_chunk` 进入正文，累积 8 段后 OMP 报 `Thinking loop detected`。

## [2026-11-18] ingest | OMP 内置 Kiro 与插件 API 注册冲突
- Disposition: Update
- Raw: raw/omp-tips/2026-11-18-omp-kiro-builtin-plugin-conflict.md
- Updated: Kiro 接入 OMP：ns-omp-provider-kiro 设置与验证实录; Kiro 后端 API 给任意 agent 用：仓库生态与 OMP 视角排名; SoL-Pi 与 OMP 兼容性：机制核查与装得上但开不了
- 要点：OMP 18.22.2 新增内置 Kiro，启用的 ns-omp-provider-kiro 0.5.3 以保留名称 kiro-api 注册自定义实现时出现 ConfigurationError；用户授权后执行 `omp plugin disable ns-omp-provider-kiro`，仅该插件 enabled 变为 false；`omp --mode rpc --no-session --no-ui` 的 get_state 返回 success: true，退出码 0，无注册冲突。内置 Kiro 登录、凭据迁移、模型生成请求与交互式 TUI 未执行验证。

## [2026-11-18] ingest | Deterministic Simulation Testing：单线程 Tick 驱动与故障重放
- Disposition: New; Update
- Raw: raw/software-testing/2026-11-17-fowler-deterministic-simulation-testing.md
- Created: wiki/software-testing/deterministic-simulation-testing.md
- Updated: Mutation testing、test oracle 与 invariant
- 要点：真实集群复现失败分两层——故障调度没有种子、执行本身不确定（时钟、线程调度、网络时序、磁盘时序）；DST 把四类来源收归单线程 `tick()` 显式推进，四类接管方式与 Tickloom 的 `Tickable`、`Message`/`SimulatedNetwork`（投递 tick + 递增序号保证 FIFO）、按 tick 计数的 `Timeout`、`Cluster`/`tickUntil` 逐项对应文章代码。种子化故障注入默认请求概率 0.4、故障概率 0.08、每 40 tick 自愈，seed 42 重放；TigerBeetle `tick_ms = 10`、etcd 100ms ticker 加 10 tick 选举超时，模拟里 tick 只是循环迭代。`SimulatedFile` 用 `visible`/`durable` 两个数组区分写入与持久化，`crash()` 重置 `visible`。`CompletableFuture` 的阻塞方法与 `thenApplyAsync()` 分别卡住主线程、引入后台线程不确定；`TickCompletableFuture` 无阻塞方法并检查 owner 线程。六条编码规则与 ArchUnit `DeterminismRulesTest`、运行时 owner 检查、种子化一致性检查三层守护。边界：消息级模拟不经过分帧代码（`NioConnection`），FoundationDB 的 `Sim2Conn` 在字节流层；Antithesis 用确定性 hypervisor 支持未修改应用；生产单线程架构以 Redis、FoundationDB、TigerBeetle 为例，多核靠多进程。
## [2026-11-18] ingest | Antigravity CLI 用量查询与配额/许可证错误分层
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-11-18-antigravity-quota-window-anchoring.md
- 要点：周额度窗口两态锚点规律——有用量组锚点固定于首笔未滚出用量+7天（20:22:31 生成后 20:31、20:40 两次查询均为 98% 与 11-25 20:22:26），零用量组锚点随查询时刻前移（20:06、20:17、20:38）；滚动 vs 日历周判据与分步恢复例（推断）；Pro 双层结构与 "rolling weekly allowance"、"rolling window, not a hard reset" 原文；验证方法为先产生真实用量再连续查询；20:06 用量记录清空原因未知。

## [2026-11-18] ingest | Kimi Claw 专用网关
- Disposition: Update
- Raw: raw/kimi-claw/2026-11-18-kimi-claw-models-catalog.md
- Updated: Kimi Claw 专用网关
- 要点：目录增至三个模型，新增 `k3d1-agent`（K3.1 Pro），`k2d6-agent` 变为 `k2d8-preview` 的 legacy ID，三者 `context_length` 均为 1,000,000；XL 对当前 key 不可用（`LEVEL_ADVANCED`），官方非 1M 档上限 256K，OMP `contextWindow` 统一取 262144；`k3d1-agent` 独有 fast 速度档（`LEVEL_INTERMEDIATE`，2x 以上用量）。

## [2026-11-18] ingest | Antigravity 提交说明 429 与可空枚举工具声明 400
- Disposition: Update
- Raw: raw/omp-auth/2026-11-18-antigravity-commit-line-429-probe.md; raw/omp-auth/2026-11-18-antigravity-nullable-enum-tool-400.md; raw/omp-extensibility/2026-11-18-registerprovider-session-model-switch.md
- Updated: OMP `antigravity-cli`：把 Google Antigravity CLI 包装成 ACP provider; OMP Antigravity 认证与社区 API; OMP Hooks vs Extensions
- 要点：提交说明整行单独两次 429、等义改写成功；Tavily 可空枚举经 toolWireSchema 带入 null，54 工具 400，移除 null 后成功；registerProvider 自定义 api 加会话级 setModel，真实 TUI 搜索返回 10 条结果，8 项测试通过。

## [2026-11-18] ingest | graphify 0.9.112 本机升级与 AGC 16,320 节点全量图谱刷新
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-11-18-graphify-0-9-112-agc-full-refresh.md
- Updated: graphifyy 工作机制; graphify 的图谱产物形态与导出限制
- 要点：`uv tool install --upgrade 'graphifyy[svg,leiden,mcp,sql,postgres,chinese]'` 后按 `graphify install --platform claude|codex|opencode|agents` 刷新四份 skill，实测均为 0.9.112。AGC 全量混合语料 178 code / 979 Markdown / 1,157 files / 745,422 words；最终图 16,320 nodes / 21,318 links / 1,347 labeled communities。token 记账：第一轮 39,561,854 input / 935,165 output，partial retry 269,722 / 25,034，合计 39,831,576 / 960,199。产物：`graph.html` 1,078,005 bytes（1,347 社区聚合节点 + 1,649 跨社区边）、`GRAPH_TREE.html` 1,413,430 bytes、`agc-callflow.html` 353,948 bytes（18 节、16 Mermaid、15 调用表）、`graph.svg` 56,459,877 bytes；benchmark 为 `669.1x fewer tokens per query`，平均查询约 1,626 tokens。健康检查：missing 0、dangling 0、collapsed 0、self-loop 20；`check-update .` 退出 0 且无输出。运行顺序结论：partial semantic retry 必须先于最终聚类与社区命名，否则旧 community IDs 会被 retry 改变。

## [2026-11-18] ingest | OMP 状态栏 cost 段的三段金额组成
- Disposition: New
- Raw: raw/omp/2026-11-18-omp-status-line-cost-segments-source.md
- 要点：`default` 预设将 `cost` 置于左侧末尾；`costSummary` 组织三段金额，主会话花费扣除已入账子代理任务（`ownCost = Math.max(0, cost - taskResultCost)`），子代理树取 Hub 投影与 task 结果较大值，顾问花费来自 `getAdvisorCost()`；排版单位 `$` 仅打印一次，子代理用括号，顾问以 `+ ` 连接且 Nerd 码位 `\uea70` 剪贴板易丢失留双空格；顾问使用独立文件持久化，主会话 transcript 不含其轮次，三项开销互不重叠且可直接相加。

## [2026-11-19] ingest | 地区自动选线与测速判定：url-test 组的实测行为
- Disposition: New; Update
- Raw: raw/proxy-ops/2026-11-19-regional-url-test-auto-fallback.md
- Updated: 域名定向代理规则：把指定域名固定到代理组; LLM API SSE 流式调用：Clash Verge/mihomo + 机场链路的机制、影响与配置
- 要点：本机 Clash Verge Rev 2.5.10 + mihomo v1.19.33（运行路径在 D 盘，C 盘 2.4.1 为误判后更正）新增香港/美国 url-test 组：include-all-proxies + filter 圈候选（17/6 个），interval 180 秒、timeout 5000、tolerance 0、max-failed-times 3。选点取最近一次测速延迟并缓存约 10 秒；失效两条路：定时测速判失效（最多等一个周期）与建连失败 3 次/5 秒窗口补测、connection refused 即补测；切换只影响新建连接。测速判定"到该地址的可达与延迟"，17 香港节点 GitHub/gstatic 双地址实测 9 双通、2 仅 gstatic 通、6 双失败，换测速地址改变候选集。落地方式：扩展脚本加组、规则增强文件七域名目标改美国自动组、controller PUT /configs 热加载核对，GUI 前台 15 秒拉代理视图。cascade：domain-targeted-proxy-rules 补七域名节点名迁组名实测案例；llm-api-sse-proxy-chain 的"本机无 url-test 组"基线标 Outdated。

## [2026-11-20] ingest | pstack 本机 22 本 playbook 逐本调用链与 pstack/matt 同场景选型
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-11-20-pstack-playbook-call-chains.md; raw/ai-coding-agents/2026-11-20-pstack-matt-same-scenario-pairs.md
- Created: pstack 与 matt 的同场景选型
- Updated: pstack 技能地图与行为; skill 系统的两种组织轴; pstack 移植版生态全景
- 要点：本机 poteto-mode/playbooks 清点 22 本（无 orchestrate.md，2026-11-14 记录的 23 为历史状态）；逐本正文读取出边与转交：multi-phase-plan 只显式引 prototype 与 sequence-verifiable-units、opening-a-pr 只点名 /deslop、investigation 只点名 why 与 unslop，三处与 2026-11-09 grep 边表口径不同；转交主线为诊断三本转 Bug fix / Perf issue、实现类七本收尾于 Opening a PR、babysit 停在 merge-ready 由 merge/land/ship 指令转 Shipping、autopilot-stack 是 autopilot-full 的不合并变体。同场景配对按 lock 计 57+30 建 14 组表；触发档位按 frontmatter 与 poteto-help 原文分四档：matt 11 个无 disable 行为自动/手调、pstack 仅 setup-pstack、typescript-best-practices 由宿主按 paths 加载、principle 由 /poteto-mode 按名读取（用户很少直接调）。cascade：技能地图文新增「playbook 逐本调用链（2026-11-20 正文口径）」小节并在 Overview、编成与执行边、分层边表、行为面四处置 Status 块；组织轴文与移植版全景文把 23 份与 orchestrate 条目标为历史口径。可选项 learn-pstack 页面 raw 未建（页面版本早于本机安装，本文无需引用其独有判据句）。

## [2026-11-20] ingest | gcloud SSH 隧道的进程形态
- Disposition: New
- Raw: raw/gcloud-ssh-tunnels/2026-11-20-gcloud-ssh-tunnel-mechanism.md
- 要点：本机 Cloud SDK 594.0.0 源码确认 gcloud 拼 ssh 命令后作为子进程运行；直连只需 ssh，compute ssh 走 IAP 用 ProxyCommand 拉起 start-iap-tunnel --listen-on-stdin 子进程经 stdin/stdout 管道通信、WebSocket 端点为 wss://tunnel.cloudproxy.app，workstations ssh 由单 gcloud 主进程的守护线程在本机监听端口并向 wss://<workstation 域名>/_workstation/tcp/<端口> 建 WebSocket，令牌来自 GenerateAccessToken；两模块无 IAP 交叉引用，为两套独立机制。新建 gcloud-ssh-tunnels topic 与文章，无 cascade。

## [2026-11-20] ingest | 修正 gcloud SSH 隧道文章中的收尾行为
- Disposition: Update
- Raw: raw/gcloud-ssh-tunnels/2026-11-20-gcloud-ssh-tunnel-mechanism.md
- Updated: gcloud SSH 隧道的进程形态
- 要点：`workstations.py:383` 的 `return cmd.Run(self.env)` 在 ssh 退出后返回，`surface/workstations/ssh.py:88` 随后结束 Run，gcloud 主进程自行退出；文章收尾句改为终止 ssh 进程即可。

## [2026-11-20] ingest | Antigravity 两定价页档位对照、家庭共享、额度估算与 Orchestrator 机制
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-11-20-antigravity-plans-models-orchestrator.md; raw/ai-coding-agents/2026-11-20-google-one-sharing-quota-market.md
- Created: Antigravity Orchestrator 机制
- Updated: Google Antigravity：套餐、模型、额度与地区
- 要点：两个定价页按不同口径列档，六处不对应（Plus 无卡片、Ultra 一卡两价、倍数基准不同、模型目录范围不同、试用/付费差异、企业档单侧）；详细对比表分四级 Limited/Expanded/Higher/Highest。SG 区价格与促销；家庭共享 6 账号共用一份订阅，Antigravity/Flow 额度全家共用池而 Gemini 聊天按人，credits 仅管理员购买；可共享与排除权益清单。社区按 API 价等值逆向各档 5 小时/周上限（估算口径与限定）。goofish 四轮检索无 Google AI 账号商品、"反重力"被护肤品占据；淘宝拼车 5x 冒充 20x 的坑与土区路线。2026-11-20 定价页：Orchestrator (Neon) 首入 Pro 清单，Pro/Ultra 清单差别只剩 Carbon 两入口，Claude 4.6/GPT-OSS-120b 标移除但页面上仍在。新建 Orchestrator 文章：单模型 vs 规划/执行分工、三条回控触发、固定配置、非模型路由、24%/19% 测试数据、档位可用性。

## [2026-11-20] ingest | Tern 0.9.28 Web 字体名称登记补丁构建、正式部署与验收
- Disposition: Update
- Raw: raw/tern/2026-11-20-tern-0-9-28-font-registration-patch-deploy.md
- Updated: Tern 升级辅助工具与验收边界; Tern 设置存储位置
- 要点：0.9.28 Web 已完整收到 Maple 字体但按名称选择返回空；官方原版对照分类 `registration_missing`，登记补丁候选分类 `working`。候选 WASM SHA-256 `0a41f8c18682fc6a26c92d8aaf5ff2979d1a852c2f3abb492817f235dc418da1`，官方原版 `36abf20e257cbb0e356e2ee0b539d2a1186c6be346bbba35e4ac4bf786a9614d`。新增 `font-registration-build`、`assets --registration` 与 `font-check`；未来版本只报告 `working`/`registration_missing`/`needs_investigation`，不自动应用补丁。正式 Web 只追加 `--assets ~/.local/share/tern-maintain/0.9.28-registration-0a41f8c18682/site` 并重启 Web，daemon PID `462844` 不变，session `4` 与三个 pane ID 保持不变；正式验收 `source: served`、classification `working`，真实画面确认 ASCII、中文、四个 Nerd Font 符号、20 列边界与固定光标。旧的 `--fonts` 替换流程标记 deprecated。

## [2026-11-20] ingest | ESP 租户滥用：认证通过不等于内容可信
- Disposition: New
- Raw: raw/phishing-defense/2026-11-20-esp-tenant-abuse-and-login-mirror.md
- Created: 令牌门控的登录页镜像代理
- 要点：认证通过只证明 ESP 租户身份；令牌 Cookie 门控在无 Cookie 时跳回官方登录域，带 Cookie 时投放现场改写的登录页；66 个资源路径一致、主机名被改写、nonce 随请求变化；凭据与会话转发按代理形态推断，未提交凭据。

## [2026-11-20] ingest | 焦点刷新期间的鼠标松开丢失
- Disposition: New; Update
- Raw: raw/terminal-multiplexers/2026-11-20-sip-herdr-focus-refresh-mouseup-loss.md
- Created: 焦点刷新期间的鼠标松开丢失
- Updated: sip v0.10.0 使用参考
- 要点：Herdr v0.9.5 Linux 在焦点进入（`\x1b[I`）时先清除全部鼠标模式再开启；xterm 在该时序移除 document 级 `mouseup` 监听，松开丢失，Herdr 保留选择起点，滚轮改走扩展选区分支。隔离 Chromium `156.0.8078.73` 五组对照：sip xterm 与 ttyd 部署前端在完整清除后均丢失松开，只重申启用、关闭焦点报告（`\x1b[?1004l`）、Worker engine 均保留。上游 #4319 已在 Windows 修同类问题，Linux 分支未改；已提交 #6114。真实会话事件顺序与 ttyd 表现差异的原因未确认。

## [2026-11-20] ingest | Herdr 0.9.5：标签栏位置与滚轮步长
- Disposition: Update
- Raw: raw/herdr-plannotator/2026-11-20-herdr-tab-bar-position-and-scroll-lines.md
- Updated: Herdr 配置项与用户体验
- 要点：`ui.tab_bar_position` 为枚举 `top`/`bottom`，默认 `top`，右侧状态条目随栏移动；`ui.mouse_scroll_lines` 类型 `Option<NonZeroUsize>`，默认 3，最小 1，写 0 被拒绝。本机已设 `bottom` 与 `1`，`herdr config check` 返回 `config: ok`。客户端侧改动需界面 `menu → reload config` 生效。

## [2026-11-20] ingest | OMP 二进制分析的按需依赖安装
- Disposition: New
- Raw: raw/omp/2026-11-20-omp-dsm-ghidra-jdk-provisioning.md
- Created: OMP 二进制分析的按需依赖安装
- 要点：裸读只返回元数据，`:overview`/`:strings`/`dsm.open` 在首次分析时安装 Ghidra 12.2、JDK 25、PyGhidra。JDK 查找只认 `JAVA_HOME` 与自管目录，不读 `PATH`；本机 `JAVA_HOME` 未设置、已有 Zulu 25.0.5.1，仍下载 Temurin 25.0.5.1。占用 `~/.omp/ghidra` 1.2G 与分析项目 697M。本次浏览器侧无新增下载：Chromium 为 2026-11-07 系统包。

## [2026-11-20] ingest | OMP hook-status footer：主题着色与变化提示
- Disposition: New
- Raw: raw/omp-extensibility/2026-11-20-hook-status-footer-theme-and-flash.md; raw/omp/2026-11-20-bash-pty-overlay-vs-bang-command.md
- Created: OMP hook-status footer：主题着色与变化提示; OMP bash 工具的 PTY 浮层与 `!` 命令的 PTY 路径
- 要点：`setStatus` 写 hook-status 行，`sanitizeHookStatusText` 保留 SGR 闪烁码与背景色码；主题色用颜色名，切换主题后下一轮刷新生效；本机终端实测颜色正常、`\x1b[5m` 不显示，改用 250ms 相位切换背景共 8 相位；`clearTimer` 后须置空句柄。实测完整刷新中位 1.443 ms、请求占 62%、闪烁回调 CPU 中位 0.068 ms；Bun CPU profile 因空闲间隔污染不可用，改 `process.cpuUsage()`。另录 `pty: true` 浮层与 `!` headless PTY 的能力差异与门控。

## [2026-11-20] ingest | OMP browser prelude 与 relay 架构
- Disposition: New; Update
- Raw: raw/omp-tools/2026-11-20-omp-19-browser-backend-routing-and-downloads.md; raw/omp-tools/2026-11-20-omp-own-browser-backends-webkit-vs-chromium.md
- Created: OMP 自有浏览器后端：WebKit 与 Chromium 对照
- Updated: OMP browser prelude 与 relay 架构; ABKit：面向 agent 的 WebKit 浏览器引擎; OMP 配置语义手册
- 要点：19.0.1 的 `browser.enabled` 默认 `true`；WebKit 引擎只在显式 `app:"webkit"` 或受管 Chromium 需要先下载时安装，系统 Chromium、`PUPPETEER_EXECUTABLE_PATH`、`~/.omp/puppeteer` 任一就绪即跳过；`browser.webkit: false` 只关自动选择，`PI_BROWSER_WEBKIT=0` 才是硬关闭。`VIEWER_PLATFORMS` 只有 `darwin`，Linux 与 Windows 的可见窗口归 Chromium。设置改动经目录监视热加载，进行中会话在下一轮带隐藏 prelude 通知；浏览器类 MCP server 过滤名单不含 `chrome-devtools`。本机开 enabled 后 `typeof browser` 为 `object`，首个标签走系统 Chromium，无下载；Google 搜索可用。

## [2026-11-20] ingest | sip Worker engine 下使用宿主字体
- Disposition: New; Update
- Raw: raw/terminal-multiplexers/2026-11-20-sip-worker-engine-host-font.md
- Created: sip Worker engine 下使用宿主字体
- Updated: sip v0.10.0 使用参考
- 要点：Worker engine 在 Worker 内加载字体，内嵌 JetBrains 按配置首个字体名登记进 `self.fonts`，`loadFonts` 只追加不移除；页面 `document.fonts` 与它互相独立。`term.cw`/`term.ch` 反映单元格宽度与行高，实际字形结合目视或来源检查；截图受 `setOptions` 触发的 `fit()` 与重绘影响，不作判据。改法：启动命令去掉 `--font-family`、`daemon-reload` 与重启、页面 `setOptions` 指向宿主字体、检查尺寸并目视确认；本机用户确认生效。浏览器在 Windows 宿主取字体，WSL 的 `fc-match` 不参与；可选持久化走 `sip.appearance.set` 与 `CapAppearance`，未实测。

## [2026-11-20] ingest | sip 服务重启的 cgroup 波及范围
- Disposition: New; Update
- Raw: raw/terminal-multiplexers/2026-11-20-sip-service-cgroup-restart-blast-radius.md
- Updated: ttyd 与 sip 并存部署; 焦点刷新期间的鼠标松开丢失; sip v0.10.0 使用参考
- 要点：单元未设 `KillMode`，默认 `control-group`；Herdr 在 sip 的 shell 内启动，服务重启向整个 cgroup 发 SIGTERM，命令返回 143；`Restart=always` 使异常重启同样波及 Herdr 与全部 pane 进程。验收用 `systemd-cgls --user-unit sip`；迁移方式为独立 user unit 或 `systemd-run --user --scope`，本机未实施。cgroup 与 POSIX 进程组不同，`setsid`、`disown` 无法脱离单元。

## [2026-11-20] ingest | OMP computer prelude 与桌面自动化
- Disposition: Update
- Raw: raw/omp-tools/2026-11-20-omp-computer-use-doc-boundary-and-control.md
- Updated: OMP computer prelude 与桌面自动化
- 要点：`computer` 不是浏览器 DOM API，网页内选择器、ARIA/DOM、页面 JS 与 CDP 标签页归 `browser`；`browser` 够不着原生外壳与菜单栏、由 `openAndSavePanelService` 绘制的系统开关面板、未开 `--remote-debugging-port` 的 Electron、非网页桌面程序。原生改动与菜单读取取跨进程输入/焦点锁，等待上限 5 秒后 `InputBusy`；物理 `Esc` 中止接管并使该会话本回合后续调用被拒到用户下一条消息；macOS 接管前要求 5 s 空闲，等待在超时前 0.25 s 结束。`control.acquire` 与批准档位无关，`tools.approval["computer.control"]` 是字面键，嵌在 `computer` 下不生效。macOS 持 `PreventUserIdleDisplaySleep` 断言；锁屏时键击、接管与 AX 失败，后台点击仍可达锁屏后的应用。本机 `computer.enabled: false`、`browser.enabled: true`，只做网页工作时保持该组合。

## [2026-11-20] ingest | sip 重启只结束主进程：KillMode=process 与 ttyd 对齐
- Disposition: New; Update
- Raw: raw/terminal-multiplexers/2026-11-20-sip-killmode-process-and-ttyd-parity.md
- Updated: ttyd 与 sip 并存部署; 焦点刷新期间的鼠标松开丢失; sip Worker engine 下使用宿主字体
- 要点：ttyd 单元明写 `KillMode=process`（`/usr/lib/systemd/system/ttyd.service:11`），sip 新增相同设置（`sip.service:8`）。按 systemd.kill(5)，`control-group` 停止时向单元 cgroup 内全部进程发信号，`process` 只向主进程发信号。改动经 `systemd-analyze --user verify` 与 `daemon-reload` 生效，sip MainPID 未变，未重启。重启后 Herdr server 与 pane 程序留在原 cgroup、重连后 attach 回到原会话为推断，未实测。本机 session 名称临场决定，采用全局设置对所有 session 一致生效。

## [2026-11-21] ingest | Gemini Thought Summaries 与 OMP reasoning_text 回传链路
- Disposition: New
- Raw: raw/model-gateway-mismatch/2026-11-21-gemini-thinking-docs-thought-summaries.md; raw/model-gateway-mismatch/2026-11-21-omp-reasoning-text-replay-forensics.md
- Created: Gemini Thought Summaries 与 OMP reasoning_text 回传链路
- 要点：完整推理在服务端生成并按完整 thought tokens 计费，API 只返回摘要与加密 signature；Gemini 3+ 跨轮延续依赖签名回传（缺失返回 400）。OMP 链路取证：摘要按 reasoning_content/reasoning/reasoning_text 择一采集存为 thinking 块；`c8787-chat` 环回 baseUrl 命中 hasLocalLoopbackBaseUrl 自动开启 replayReasoningContent，历史摘要以 reasoning_text 写回 assistant 消息并由 copilot-api 转发 CAPI；tool call 级签名（extra_content.google|vertex.thought_signature）被采集并回放（165–195、1660–1665、1724–1733、2799–2808），文本摘要本身无签名；AGENTS.md「内部推理：中文」对摘要语言无可见约束。CAPI 对无签名配对 reasoning_text 的处理未验证，出站请求体未抓包。

## [2026-11-21] ingest | CLAUDE.md 的 GPT-6 反模式硬化与仓库内复刻路径
- Disposition: Update
- Raw: raw/harness-engineering/2026-11-21-claude-md-gpt6-hardening-and-repo-replication.md
- Updated: Agent 多轮表达一致性规则与 CLAUDE.md 跨机器配置手册
- 要点：`~/.claude/CLAUDE.md` 由 378 行降到 344 行。删除 `### 1.1`–`### 1.3`（末尾强制「karpathy 证据」自证小结、sub-agent 附加条款）、`### 2.4` 每步 checkpoint、`### 2.5`（并入 2.4）、`“看起来无关”是危险信号。`、`如果你不理解代码为什么这样组织，先问清楚或继续查证，再写。`。新增中英逐词对应的 slop 与机械总结标签封禁、Prose-First 段落要求、反向报备与内部推理简写禁令、说教与临床框定禁令、字面挑刺与强行改写原意禁令、`strictly out of scope` 越权防线、Bias Towards Action（与 karpathy skill 第 1 节冲突时以 2.2 为准）、按需测试收敛、只报实际跑过的检查。`WATCHDOG.md` 补五类审查锚点（意图漂移两条例、blocker 欺骗性汇报、concern 意图柔化、nit slop 文风）并改写硬性禁令第 6 条。复刻：`~/.claude/CLAUDE.md` 原先不在 manifest，新增 `claude-rules` 条目（`repo: claude/CLAUDE.md`，protected）后 pull 得逐字节一致副本，`protected_slots=40` 脱敏无命中；新机器 `cp claude/CLAUDE.md` 再重建两个 symlink，实测 `cmp` 一致且 `readlink -f` 均解析到该副本。`~/.claude/` 其余文件不在同步范围，条款效果未做真实模型对照实验。

## [2026-11-21] ingest | Git 可执行权限、core.filemode 与脚本执行
- Disposition: New
- Raw: raw/wsl-windows/2026-11-21-git-file-modes-and-shell-execution.md
- Created: Git 可执行权限、core.filemode 与脚本执行

## [2026-11-21] ingest | 容器镜像中的 shell 选择与镜像层复用
- Disposition: New
- Raw: raw/container-images/2026-11-21-shell-selection-and-layer-reuse.md
- Created: 容器镜像中的 shell 选择与镜像层复用

## [2026-11-21] ingest | 发布资产与镜像的验证方法
- Disposition: New
- Raw: raw/software-testing/2026-11-21-release-artifact-verification.md
- Created: 发布资产与镜像的验证方法

## [2026-11-21] ingest | OMP Compaction Methods & History URI Tool Support
- Disposition: Update
- Raw: raw/omp-config/2026-11-21-omp-19-rollover-runtime-forensics.md
- Updated: OMP Compaction Methods & History URI Tool Support
- 要点：父会话 `<SESSION_ID>` 的 compaction entry `<ENTRY_ID>` 于 12:21:03（UTC+8）记录 `experimental-context-rollover`，`tokensBefore: 370256`，日志记录消息数 `715 → 20`；v19.0.1 的 `runAutoCompaction` 在实验门满足时直接走 rollover，后续 `shake` 分支不执行；阈值日志中的 `methods` 字段是配置顺序，不是当次执行顺序。

## [2026-11-21] ingest | OMP Turn、Run 与中途消息投递模式
- Disposition: New
- Raw: raw/omp-turn/2026-11-21-omp-turn-lifecycle-source.md; raw/omp-turn/2026-11-21-omp-midrun-message-modes-source.md
- Created: OMP Turn、Run 与中途消息投递模式

## [2026-11-21] ingest | Herdr 与 OMP 自定义 Widget 位置
- Disposition: New
- Raw: raw/omp-widgets/2026-11-21-omp-herdr-widget-positions.md
- Created: Herdr 与 OMP 自定义 Widget 位置

## [2026-11-21] ingest | WSL 到 Windows 桌面通知桥
- Disposition: New
- Raw: raw/wsl-windows/2026-11-21-wsl-to-windows-desktop-notifications.md
- Created: WSL 到 Windows 桌面通知桥

## [2026-11-21] ingest | out:// 协议与 memory:// ID 获取路径
- Disposition: Update
- Raw: raw/omp-turn/2026-11-21-omp-out-protocol-and-memory-id.md
- Updated: OMP 内建工具全集、会话暴露边界与内部地址空间

## [2026-11-21] ingest | sip v0.10.0 传输与渲染选择
- Disposition: Update
- Raw: raw/terminal-multiplexers/2026-11-21-sip-transport-renderer-worker.md
- Updated: sip v0.10.0 使用参考

## [2026-11-21] ingest | WebAssembly 在浏览器中的运行与显示
- Disposition: New
- Raw: raw/terminal-graphics/2026-11-21-webassembly-rendering-targets.md
- Created: WebAssembly 在浏览器中的运行与显示
- Updated: sip v0.10.0 使用参考

## [2026-11-21] ingest | 代理出口 IP 指纹批量测量与形态分类
- Disposition: Update
- Raw: raw/proxy-ops/2026-11-21-hk-auto-group-geoip-crosscheck.md
- Updated: 代理出口 IP 指纹批量测量与形态分类

## [2026-11-21] ingest | Tern 升级辅助工具与验收边界
- Disposition: Update
- Raw: raw/tern/2026-11-21-tern-font-skill-scripted-verification.md

## [2026-11-21] ingest | VS Code Web Git hook 的 PATH 与 locale
- Disposition: New
- Raw: raw/vscode/2026-11-21-serve-web-git-hook-path-locale.md
- Created: VS Code Web Git hook 的 PATH 与 locale

## [2026-11-22] ingest | Tern 升级辅助工具与验收边界
- Disposition: Update
- Raw: raw/tern/2026-11-22-tern-font-determinism-improvements.md; raw/tern/2026-11-22-tern-0-9-30-native-registration-deploy.md
- Updated: Tern 网页客户端：Maple 中文与 Nerd Font 修改及版本迁移

## [2026-11-22] ingest | Tern 插件架构与平台边界
- Disposition: Update
- Raw: raw/tern/2026-11-22-tern-web-sidebar-agent-status.md

## [2026-11-22] ingest | Yazi 远程文件选择器
- Disposition: New
- Raw: raw/vscode/2026-11-22-yazi-remote-file-picker-replacement.md
- Created: Yazi 远程文件选择器

## [2026-11-22] ingest | VS Code Web 工作区信任边界
- Disposition: New
- Raw: raw/vscode/2026-11-22-yazi-vs-code-web-workspace-trust.md
- Created: VS Code Web 工作区信任边界

## [2026-11-22] ingest | OMP 社区 TTSR 规则资源与筛选
- Disposition: New; Update
- Raw: raw/omp-ttsr/2026-11-22-omp-ttsr-ecosystem-survey.md; raw/omp-ttsr/2026-11-22-ttsr-reliability-and-false-positive-cases.md; raw/omp-extensibility/2026-11-22-omp-kit-companion-plugin-install.md; raw/harness-engineering/2026-11-22-writing-and-watchdog-config-changes.md; raw/agent-tooling/2026-11-22-uv-bun-omp-plugin-updates.md
- Created: OMP 社区 TTSR 规则资源与筛选; TTSR 规则可靠性与误报案例; OMP Git 插件升级与本地筛选
- Updated: OMP TTSR 与 /omfg; Watchdog Review Design; OMP 扩展自动加载机制
- 要点：区分 TTSR、alwaysApply 和按需 rulebook；15 个新候选的一手仓库指标与规则限制；remnic 放弃广泛检测的合法代码案例；429 可带 Retry-After；omp-kit-companion 0.2.145 安装后禁用 15 个扩展、6 个技能和 8 个私有规则，50 条启用规则中 19 条来自插件。

## [2026-11-22] ingest | Antigravity 第三方客户端政策、执行范围与计费边界
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-11-22-antigravity-third-party-policy-enforcement.md
- Created: Antigravity 第三方客户端政策、执行范围与计费边界
- Updated: OMP Antigravity 认证与社区 API

## [2026-11-22] ingest | Herdr 与 Tern：agent 侧栏与对象层级
- Disposition: New; Update
- Raw: raw/terminal-multiplexers/2026-11-22-herdr-tern-agent-sidebar.md
- Created: Herdr 与 Tern：agent 侧栏与对象层级
- Updated: Tern 插件架构与平台边界; ADE 候选清单; ADE 选型方法

## [2026-11-22] ingest | Yazi 配置参考与本机同步
- Disposition: New; Update
- Raw: raw/terminal-multiplexers/2026-11-22-yazi-configuration-official-reference.md; raw/terminal-multiplexers/2026-11-22-yazi-user-config-and-agc-sync.md
- Created: Yazi 配置参考与本机同步
- Updated: Yazi 远程文件选择器

## [2026-11-23] ingest | Tern 0.9.32 字体登记复用与正式部署
- Disposition: New; Update
- Raw: raw/tern/2026-11-23-tern-0-9-32-registration-deploy-and-pruning.md
- Created: Tern 0.9.32 字体登记复用与正式部署
- Updated: Tern 升级辅助工具与验收边界; Tern 网页客户端：Maple 中文与 Nerd Font 修改及版本迁移

## [2026-11-23] ingest | OMP 19.1.1–19.0.1 配置项增量
- Disposition: New; Update
- Raw: raw/omp-config/2026-11-23-omp-19-1-release-config-inventory.md
- Created: OMP 19.1.1–19.0.1 配置项增量
- Updated: OMP 配置语义手册; OMP Prewalk：规划后切换模型; OMP xd:// 虚拟协议全集与选择性提交 ChangeJournal; OMP 内建工具全集、会话暴露边界与内部地址空间; OMP computer prelude 与桌面自动化; OMP computer use 与 agent-desktop 对照; OMP Snapcompact 机制

## [2026-11-23] ingest | Magic Edit：主模型描述、辅助模型修改
- Disposition: New; Update
- Raw: raw/omp-tools/2026-11-23-magic-edit-source-and-runtime.md
- Created: Magic Edit：主模型描述、辅助模型修改
- Updated: OMP 环境变量全量参考; OMP 配置语义手册

## [2026-11-23] ingest | OMP Auth Broker 与 Gateway
- Disposition: Update
- Raw: raw/omp-auth/2026-11-23-pi-native-gateway-and-scoped-clients.md
- Updated: OMP Auth Broker 与 Gateway

## [2026-11-23] ingest | OpenAI Responses instructions 缓存与 GPT-6.2 绕过规则
- Disposition: New
- Raw: raw/omp-config/2026-11-23-openai-responses-instructions-cache.md
- Created: OpenAI Responses instructions 缓存与 GPT-6.2 绕过规则

## [2026-11-23] lint | 516 issues found, 0 auto-fixed

## [2026-11-23] ingest | Magic Edit：主模型描述、辅助模型修改
- Disposition: Update
- Raw: raw/omp-tools/2026-11-23-magic-edit-evolution-and-twelve-turn-trace.md
- Updated: Magic Edit：主模型描述、辅助模型修改

## [2026-11-23] ingest | Harness 格式与上下文载体
- Disposition: Update
- Raw: raw/omp-tools/2026-11-23-harness-problem-hashline-public-evidence.md
- Updated: Harness 格式与上下文载体; Magic Edit：主模型描述、辅助模型修改

## [2026-11-23] ingest | OMP @smol 角色：直接使用、后级回退与本机模型
- Disposition: New; Update
- Raw: raw/omp-config/2026-11-23-smol-role-consumers-and-terra-config.md
- Created: OMP @smol 角色：直接使用、后级回退与本机模型
- Updated: OMP /model 模型浏览器：角色解析与 kind 过滤; OMP 自定义 sub-agent：定义、工具名适配与验证

## [2026-11-23] lint | 520 issues found, 0 auto-fixed

## [2026-11-24] ingest | 轻量手机远程工具：9 个候选逐仓核实
- Disposition: New; Update
- Raw: raw/agent-development-environments/2026-11-24-lightweight-mobile-remote-tools.md
- Created: wiki/agent-development-environments/lightweight-mobile-remote-tools.md
- Updated: ADE 选型方法
- 要点：跳出「ADE/Agent IDE + 高星」检索框，按手机远程控制方向补到 9 个候选；star 为 2026-11-24 GitHub API 快照。Codeman 847★ 专门适配 OMP 但审批 Inbox 仅提醒；Harness Remote 450★ 走 omp acp 并递归读 ~/.omp/agent/sessions；yepanywhere 559★ 未列 OMP 且简介 "no database" 过时；Termly 320★ 注册表无 omp、中继地址硬编码；ssh-to-go 65★ 为 AGPL-3.0 tmux 透传；CodeRelay 67★ 仅 tailnet；better-remote-control 0★ 声明 MIT 无 LICENSE 文件；另两个为消息审批转发层。均未实机安装。

## [2026-11-24] ingest | herdr-core tailnet 暴露面监听核对
- Disposition: Update
- Raw: raw/herdr-plannotator/2026-11-24-tailscale-exposure-wildcard-listeners.md
- Updated: herdr-core 安装配置与 WSL2/Tailscale 手机接入
- 要点：serve 无配置不等于只暴露 22；ss 实测 6688（code-serve-web-locale-proxy.js）与 4139/4140（sticky-router）绑通配地址，可达性需在线对端实测（当日手机离线，未验证）；其余服务只绑回环；22 不进 ss 属 Tailscale SSH 设计行为。

## [2026-11-24] ingest | pstack 在 OMP 的角色模型配置与档位边界
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-11-24-pstack-omp-model-settings.md
- Created: pstack 在 OMP 的角色模型配置与档位边界
- Updated: pstack 技能地图与行为

## [2026-11-24] ingest | OMP per-call model 与许可机制
- Disposition: Update
- Raw: raw/omp-config/2026-11-24-per-call-model-identity-and-effort-ceiling.md
- Updated: OMP per-call model 与许可机制; OMP 配置语义手册; OMP 自定义 sub-agent：定义、工具名适配与验证

## [2026-11-24] lint | 523 issues found, 0 auto-fixed
- 全库检查：523 fidelity suspect(s)、0 evidence error(s)、0 unreferenced raw file(s)。三篇本轮触及文章的 scoped 复核：lightweight-mobile-remote-tools 与 herdr-core-install-config-wsl2-tailscale 已不在 suspect 列表（7501 措辞消除、raw 正文补采集日期）；ade-selection-method 剩余 6 条 suspect（1000、两条 Orca 引文、两条中文引文、2026-11-22）均为 2026-10-18 研究轮次与 2026-11-22 侧栏轮的存量，原文在既有 raw 中可查。背景 suspect 保留人工复核，不自动修改。本轮新文件的敏感标识扫描无命中；唯一命中为 log.md 第 1544 行历史条目的 tailnet 用户名（存量，追加式日志不回改，留给用户决定）。

## [2026-11-24] lint | 轻量手机远程工具精修后 scoped 复核 6 suspects, 0 auto-fixed
- 精修内容：形态分类改为四类（yepanywhere、CodeRelay 归入浏览器定制 GUI）；Herdr 接入两项事实分开陈述——官方确认 App 经 SSH 连接 core、Tailscale 非必需，`hc connect` 是协议文档给出的 stdio 远程接入方式而 App 内部是否调用未确认；Raw 字段补链 herdr-app-core-mobile-boundaries.md 作为该句证据。scoped 复核三篇触及文章：lightweight-mobile-remote-tools 与 herdr-core-install-config-wsl2-tailscale 均不在 suspect 列表；ade-selection-method 剩余 6 条均为 2026-10-18 与 2026-11-22 轮次存量。

## [2026-11-24] ingest | Agent 多轮表达一致性规则与 CLAUDE.md 跨机器配置手册
- Disposition: Update
- Raw: raw/harness-engineering/2026-11-24-herdr-tab-bar-question-overexecution.md
- Updated: Agent 多轮表达一致性规则与 CLAUDE.md 跨机器配置手册

## [2026-11-24] ingest | OMP 技能简介压缩：模型、缓存与 Optimizing skills
- Disposition: New; Update
- Raw: raw/omp-config/2026-11-24-skill-description-optimization.md
- Created: wiki/omp-config/skill-description-optimization.md
- Updated: OMP @smol 角色：直接使用、后级回退与本机模型; OMP Managed Skills 生命周期
- 要点：确认启动文案为 Optimizing skills，v19.0.0 新增可见进度行；压缩优先 smol 链再 tiny，本机 smol 为 c8787/gpt-6.1-terra:low；输入为独立 user message，输出缓存进 skill-descriptions.db；当前会话保留预览快照，后续会话复用缓存。

## [2026-11-24] ingest | T3 Code、Orca 与 Herdr TUI 的运行形态和本地化边界（Web 功能与安装配置）
- Disposition: Update
- Raw: raw/agent-development-environments/2026-11-24-t3-paseo-orca-web-mode-survey.md
- Updated: T3 Code、Orca 与 Herdr TUI 的运行形态和本地化边界
- 要点：补三仓 Web 功能清单（T3 mobile 专属项剔除、Orca Download Folder 为唯一明文 Web 限制）、WSL 安装/升级/配置（T3 install.sh 与 T3CODE_LAN 机制、Paseo npm 与 web-ui 四键、Orca AppImage 直链与 orca-ide serve）；gh api 11-24 星数 76,689/24,920/135,516 与 license（Paseo NOASSERTION）写入本节；ade-candidate-inventory 的 10-18 历史快照表不回改。

## [2026-11-25] ingest | Copilot Chat 生成失败：跨协议传递、用量保留与 OMP 重试边界
- Disposition: Update; New
- Raw: raw/copilot-gateway/2026-11-25-copilot-api-failure-diagnostics.md
- Created: wiki/copilot-gateway/local-hop-timeout-budget.md
- Updated: Copilot Chat 生成失败：跨协议传递、用量保留与 OMP 重试边界; OMP 19.1.1–19.0.1 配置项增量
- 要点：失败 SSE 事件完整保留、尾随用量先于单次 error、日志字段含模型/请求与响应编号/端口/PID/断开状态/用量；脱敏为键名整值替换与字符串层截断，长文本不截断，客户端摘要上限 1024；日志按日期分文件并保留 7 天；OMP 两项流超时由 150 秒改为 420 秒；本机链路各层限时按各自监视条件分别记录。

## [2026-11-25] ingest | OMP xd:// 虚拟协议全集与选择性提交 ChangeJournal
- Disposition: Update
- Raw: raw/omp-tools/2026-11-25-selective-commit-staged-duplicate.md
- Updated: OMP xd:// 虚拟协议全集与选择性提交 ChangeJournal
- 要点：索引里已有同一批暂存片段时，提交后两份文档在索引中各出现 8 行重复副本，git status 显示 MM、git diff HEAD 为空；机制未核实，提交后以 git diff HEAD 判断残留；原「不触碰他人已暂存内容」结论标注 Disputed。

## [2026-11-25] ingest | Alibaba Open Code Review（ocr）：六阶段审查管线、双模式边界与本机接入
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-11-25-alibaba-open-code-review-source-and-local-setup.md; raw/copilot-gateway/2026-11-25-ocr-responses-cross-instance-401-and-session-key.md
- Created: wiki/agent-tooling/alibaba-open-code-review.md
- Updated: OMP 动态 Session Identity 与 Sticky Routing

## [2026-11-25] ingest | 免费模型聚合器的上游额度与客户端门
- Disposition: New; Update
- Raw: raw/model-gateway-mismatch/2026-11-25-dsh-our-free-model-mechanism.md; raw/model-gateway-mismatch/2026-11-25-opencode-kilo-free-pool-rules-and-live-checks.md
- Created: wiki/model-gateway-mismatch/free-model-aggregators-upstream-quota-and-client-gates.md
- Updated: 免费强模型 API 候选与尝试排序
- 要点：dsh-our-free-model 把 OpenCode 与 Kilo 的免密模型通道接入 DSH；OpenCode 免费聊天模型受官方客户端限制，仓库通过客户端请求塑形接入；DeepSeek V4.1 Flash Free 为官方限时免费且目录价格为 0，Kimi K3 在 OpenCode 与 Kilo 目录均为付费项；Kilo 匿名用户限制每 IP 每小时 200 次请求；免费不等于无限，OpenCode 裸客户端 429 的原因为额度与客户端门未分离，不作为单一额度证据；长期稳定性取决于上游活动、客户端检查和免费模型轮换。

## [2026-11-25] ingest | Plannotator pi-extension 的 OMP 19.2 legacy pi-tui 拒绝与本地补丁
- Disposition: New; Update
- Raw: raw/herdr-plannotator/2026-11-25-omp-19-2-pi-tui-rejection-and-local-patch.md
- Created: wiki/herdr-plannotator/plannotator-pi-extension-omp-19-2-pi-tui-rejection.md
- Updated: Plannotator OMP 插件运行机制; Plannotator pi-extension 混版故障
- 要点：OMP 19.2.0 拒绝 `@earendil-works/pi-tui`；0.29.3 与 0.29.4 均受影响；doctor 只查 manifest/路径，本轮 8 项 ok 不能证明入口可加载；本地删除 `Key` import 和 `Ctrl+Alt+P` 注册后 `loadExtensions()` 返回 errors 0、extensions 1；上游 issue #4045 已评论补充 0.29.4 证据和本地补丁结果。

## [2026-11-25] ingest | Agent 凭据隔离：让工具使用密钥而不接触明文
- Disposition: New; Update
- Raw: raw/agent-auth-boundary/2026-11-25-agent-key-isolation-landscape.md; raw/agent-auth-boundary/2026-11-25-dotenvx-key-supply-and-os-keychains.md
- Created: wiki/agent-auth-boundary/agent-key-isolation.md
- Updated: OMP tool_call 范围防护扩展：执行前阻断危险 Grep; sandcastle：把 agent 关进进程围栏的编排库
- 要点：泄漏路径分文件读取、环境变量转储与注入外传三类；`.gitignore` 与 secret manager 注入进程环境都不改变暴露面；有效方案是让真实凭据留在 agent 进程外，密文化 `.env` 只防误读与日志；dotenvx 私钥若在 agent 可读位置即退化为输出脱敏，`-fk` 只指定密钥文件位置；系统钥匙串在登录态对同账号进程透明；本机 `agy-sensitive-guard` 只覆盖 `read`/`grep` 七个路径与 `agy mcp` 命令，不构成文件隔离。

## [2026-11-26] ingest | copilot-api 客户端取消、OMP 首输出期限与 Gemini 恢复归因
- Disposition: New; Update; Disputed
- Raw: raw/copilot-gateway/2026-11-26-client-cancellation-and-timeout-deployment.md; raw/omp-config/2026-11-26-http-first-output-deadline-evidence.md; raw/copilot-gateway/2026-11-26-gemini-recovery-and-attribution.md
- Created: copilot-api 客户端取消与上游请求生命周期; OMP HTTP 首事件与首输出的计时边界
- Updated: 本机链路的超时预算：OMP、Headroom 与 copilot-api; OMP 19.1.1–19.0.1 配置项增量; Copilot 延迟调查：社区报告、本机用量与 OMP 计时
- 要点：clientSignal 接入现有 RequestLifecycle，覆盖 headers/body 取消、原原因、清理与并发隔离；提交 6663ff5570，全量 5255 通过、0 失败。配置改为 OMP 45/120、网关 50000/130000、Headroom 150，保留 OMP 自动重试与模型切换。Issue #20511 覆盖 Responses 元数据与两协议 HTTP 分阶段预算，严格首输出期限尚未实现。
- 归因：目标 Gemini 会话首次恢复完成于网关和 Headroom 重启之前；Headroom 后观察 40 条 completed，首 token 5.12–13.29 秒、中位 6.63 秒。缓存输入与请求内容同时变化，当前记录无法给代码、配置、网络或上游分配贡献百分比。
- 历史快照：2026-11-25 旧 raw 的 Headroom 330 保存值与运行值一致属于更早读取；后来保存 150、重启前运行 330、重启后运行 150 均写入新 raw，旧快照保持原样。

## [2026-11-26] ingest | Karpathy LLM Wiki 模式与生态调研
- Disposition: New
- Raw: raw/llm-wiki/2026-11-26-karpathy-llm-wiki-gist.md; raw/llm-wiki/2026-11-26-google-okf-announcement.md; raw/llm-wiki/2026-11-26-ecosystem-github-snapshot.md
- Created: Karpathy LLM Wiki 模式; Karpathy LLM Wiki 生态排名与选型
- 要点：模式一文覆盖 raw/wiki/schema 三层、ingest/query/lint 三操作、index.md 与 log.md 约定、维护成本论证与 Memex 定位，以及 Google OKF v0.1（2026-06-13）形式化与 BigQuery 参考实现。生态一文给出 60 余项衍生项目 L0–L5 分档与 2026-11-25 star 快照；WeKnora、TencentDB-Agent-Memory、agents-flex 经 README 全文检索判定为平台同名能力，移出衍生排名；本仓 karpathy-llm-wiki skill 确认为 Astro-Han 分支。
- 证据边界：gist 一手内容经网页读取获取（gist API 两次 502）；gist 发布日期 4 月 3 日仅二手来源；HN item 47640875 一手（296 分、95 评论、2026-04-04）。

## [2026-11-26] ingest | Copilot systemone 路由与 microsoft-decision-1-1 接入 OMP judge 主备链
- Disposition: New; Update
- Raw: raw/omp/2026-11-26-microsoft-decision-1-1-copilot-systemone-live-test.md; raw/copilot-gateway/2026-11-26-systemone-route-and-restart-procedure.md; raw/ai-coding-agents/2026-11-26-microsoft-decision-1-1-public-usage.md; raw/ai-coding-agents/2026-11-09-copilot-systemone-vs-luna-decisions-behavior-diff.md
- Created: wiki/copilot-gateway/systemone-route-judge-chain-and-omp-config.md
- Updated: OMP judgment /v1/systemone 协议面; OMP judge 角色链解析与 jev-latest 400 根因; 同一模型名跨两个协议面时的模型 ID 分叉
- 要点：Copilot 直连 /v1/systemone 五账号全 200、文本三题型可用，每请求约 160 input / 3 output tokens；76 题对比 microsoft-decision-1-1 全对（Brier 0.000406）优于 luna-decisions 73/76（0.026034）；微软端 predicate 带 when_true/when_false 400、choice 须 {value, description}、图片须 image: 前缀、box 未列出；上游忽略 assets（带图与纯文本概率 16 位小数一致，input_tokens 恒 40/46），OMP images 由 imageJudgeRoleChain 改派 luna-decisions（红 1.0 蓝 0.99）；8787 网关加 /systemone 与 /v1/systemone 双路由，5256 项测试全绿；重启先 4142–4146 实例再单独 4140 sticky-router；jevify 冒烟 52 条 manifest 预过滤 3 条、3/3 判定，model_usage 与网关 history 三方证实；第三方网关 6 家已上市（OpenRouter、Vercel、AnyRouter、Opper、OneInfer、OpenDunes）、开源直连 agentgateway 与 ghc-api。

## [2026-11-27] ingest | OMP dsm：三后端二进制分析与 Python worker 架构
- Disposition: New; Update
- Raw: raw/omp/2026-11-26-omp-disasm-backends-and-worker-architecture.md; raw/omp/2026-11-26-disassembler-landscape-2026.md
- Created: OMP dsm：三后端二进制分析与 Python worker 架构
- Updated: OMP 二进制分析的按需依赖安装
- 要点：三后端 `ida`/`ghidra`/`binja` 一方原生集成，仅 Ghidra 首次分析自动下载（GitHub `Ghidra_12.2_build` 固定资产 + sha256 校验、Adoptium API 取 Temurin JDK 25、安装自带 wheels 建 PyGhidra venv）；IDA 与 Binary Ninja 只检测本机安装、永不下载，BN 许可证经 `import binaryninja` 探测限时 30 秒；auto 顺序 `["ida", "ghidra"]`、BN 仅显式可选；worker 为 NDJSON socket 协议，jpype 在 Python 进程内嵌 JVM，三个 `worker.py` 打进 npm 包使 TS 主进程零原生依赖；本机 2026-11-26 实测三件套就绪、natives 已编译、配置零覆盖、无 IDA；2026 年版本 Ghidra 12.2（2026-10-22）、IDA 9.5（2026-10-26）、Binary Ninja 6.0.10905 Krypton（2026-10-20，内置官方 MCP server），热度对比标注定性。

## [2026-11-27] ingest | OMP LSP 工具卡片的 null 参数崩溃与 lsp.enabled 规避边界
- Disposition: New
- Raw: raw/omp-tools/2026-11-27-omp-lsp-renderer-null-new-name-crash.md

## [2026-11-27] ingest | Plannotator pi-extension 的 OMP 19.2 legacy pi-tui 拒绝
- Disposition: Update
- Raw: raw/herdr-plannotator/2026-11-27-plannotator-patch-recurrence-and-reapply.md
- Updated: Plannotator pi-extension 的 OMP 19.2 legacy pi-tui 拒绝

## [2026-11-27] ingest | 红魔系客户端 UA 白名单加密订阅的解密与维护
- Disposition: New; Update
- Raw: raw/proxy-ops/2026-11-26-ua-whitelist-encrypted-subscription.md
- Updated: 专有代理客户端迁移到标准 Clash（占位墙判别法与 flag 突破标 Outdated，补 UA 三层分流与解密中转衔接）

## [2026-11-27] ingest | Copilot 遥测的两条通道与判定差异
- Disposition: New
- Raw: raw/copilot-gateway/2026-11-27-copilot-telemetry-two-channels.md
- Updated: 遥测接受的黑盒验证

## [2026-11-27] ingest | Plannotator pi-extension 的 OMP 19.2 legacy pi-tui 拒绝（0.29.5 修复验证）
- Disposition: New; Update
- Raw: raw/herdr-plannotator/2026-11-27-plannotator-0-29-5-omp-loader-recovery.md
- Updated: Plannotator pi-extension 的 OMP 19.2 legacy pi-tui 拒绝; Plannotator OMP 插件运行机制

## [2026-11-28] ingest | Google Gemini API CLI 与 AI Pro 四池 Neon 渠道
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-11-28-gemini-api-cli-and-three-clis.md; raw/ai-coding-agents/2026-11-28-ai-pro-neon-channels-and-quota-pools.md; raw/ai-coding-agents/2026-11-28-gemini-web-reverse-proxy-projects.md
- Created: wiki/ai-coding-agents/google-gemini-api-cli-and-neon-channels.md
- Updated: Google Antigravity：套餐、模型、额度与地区; Antigravity 第三方客户端政策、执行范围与计费边界; OMP Antigravity 认证与社区 API
- 要点：gemini-api-cli（2026-04-29 建仓，4166 stars，Go，v0.5.0）源码 ServerList 唯一默认端点 generativelanguage.googleapis.com，凭证只认 AI Studio API key/access token；三 CLI 谱系与 2026-05-19 公告、2026-06-18 个人入口迁移；与 Antigravity 三向关系（install-skill 宿主、antigravity-preview-09-2026 managed agent、harness 评测用 Antigravity SDK 驱动）。Neon（2026-11-18 发布，$3/$15/$0.15，1M 窗口）官方渠道：AI Studio、Gemini for business、Antigravity（付费 Pro/Ultra）、Gemini app。AI Pro 四池：Antigravity 编程池（5 小时+周上限）、AI Studio 每日池（按日重置、Higher quota 不公布数字）、Gemini 聊天池（4x、5 小时+周上限）、每月 $10 credits（12 个月有效、Prepay $5 激活、Tier 1 每 10 分钟 $10 限速）。网页池逆向：AIStudio2API/AIstudioProxyAPI（MakerSuite RPC + SAPISIDHASH + WAA proof，原生函数调用）与 Gemini-Web2API/gemini-web-api（SNlM0e + otAQ7b + processSession，提示词模拟 tool_calls）；Gemini-Web2API 已列 gemini-4-neon，其余项目动态目录未实测；GPRiHf 违规警告与 /sorry 人机验证为社区文档记录的检测路径。

## [2026-11-28] ingest | Google AI 套餐权益目录：Pro 相对免费与 Plus 解锁什么
- Disposition: New; Update; Disputed
- Raw: raw/ai-coding-agents/2026-11-28-google-ai-pro-benefits-catalog.md
- Created: wiki/ai-coding-agents/google-ai-pro-plan-benefits.md
- Updated: Google Antigravity：套餐、模型、额度与地区; Google Gemini API CLI 与 AI Pro 四池 Neon 渠道
- 要点：帮助页 14534406 的 Pro 权益清单与 16882689 的 Plus 清单并列核对——同功能不同额度（Colab Pro 200 对 Plus 50 CCUs；Flow Music Pro 10,000 对 Starter 3,000 credits、12 对 8 并发；Notebook Pro 300 对 Plus 100 sources；Flow 1,000 对 200 credits）；仅 Pro 及以上：5 TB/10 TB 存储、YouTube Premium Lite 个人版、Home Premium Standard（Advanced 为加购）、Health Premium（需 Pixel Watch 或 Fitbit）、Developer Program premium（Code Assist 配额、每月 $10 Cloud credits、30 个 Firebase Studio 工作区、不可共享）、Antigravity、Neon、AI Studio 与 Android Studio 的 Neon 额度、Search Carbon AI Mode、Have AI check pricing、Earth Gemini、Dreambeans、Docs 与 Vids 集成；AI credits 跨 Gemini、Flow、Antigravity 通用，Plus 不可购买，Gemini 侧 Usage limits 开关与 Antigravity 侧 Never/Always；Tasks in Gemini 在 AU/CA/IN/JP/KR/US 免订阅可用、其他地区需 Pro 或 Ultra、EEA/Nigeria/Switzerland/UK 不可用，套餐页写成 Ultra 首批访问属滞后；FAQ 仍写 3.1 Pro/Veo 3.1 Lite。

## [2026-11-28] ingest | Copilot 遥测的两条通道与判定差异
- Disposition: Update
- Raw: raw/copilot-gateway/2026-11-28-telemetry-enhancement-and-live-verification.md
- Updated: Copilot 遥测的两条通道与判定差异; 遥测接受的黑盒验证

## [2026-11-28] ingest | Headroom 压缩率与节省金额的计价边界
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-11-28-headroom-savings-repricing-audit.md; raw/omp-config/2026-11-28-local-provider-8787-to-4140-switch.md
- Created: wiki/agent-tooling/headroom-savings-money-accounting.md; wiki/omp-config/local-provider-endpoint-switch.md
- Updated: Headroom 0.42 设置项地图; GPT-6 Luna 与 Sol 三宿主接入记录; OMP web search 自定义 Responses API 端点; OMP /model 模型浏览器角色解析与 kind 过滤; OMO 5.0 独立版与插件版; Copilot 网关 cache retention 字段实测与 warming 不触发根因; OMP 配置语义手册
- 要点：流式 chat 压缩率低涉及三处设计门及其上游状态；账本将重复历史按新输入价计钱造成 25 倍偏差，目录价与实际扣费也不符；与 SQLite 一对一匹配 30,597 次请求后重算，7 天节省 7.96、30 天 39.56，账本展示 308.11；更正端点归属：8787 为 Headroom proxy、4140 为 copilot-api；记录移除 openai-codex 的三处编辑点与验证；切换时刻为 2026-11-28 14:20:42 +08:00，后续计划按请求时间切分比较。

## [2026-11-28] ingest | Herdr App、herdr-core 与手机：产品关系和终端访问
- Disposition: Update
- Raw: raw/herdr-plannotator/2026-11-28-herdr-app-desktop-platforms-and-web-mode-absence.md; raw/terminal-multiplexers/2026-11-28-ttyd-sip-listener-process-recheck.md
- Updated: Herdr App、herdr-core 与手机：产品关系和终端访问; T3 Code、Orca 与 Herdr TUI 的运行形态和本地化边界; ttyd 与 sip 并存部署
- 要点：Herdr App 平台细节（macOS 仅 Apple silicon，Intel Mac 需源码构建；Linux 需桌面会话与 Vulkan 驱动；Windows 10 1803+、PowerShell 安装）；官方五入口与本机 herdr 0.9.5 --help 核查确认全产品线无 web 客户端，自建客户端走 OpenRPC hc connect；本机复核：ttyd/sip 双入口监听仍在且仅绑回环、随 2026-11-27 启动自动拉起，三个 herdr --session TUI 在 sip 派发 shell 下运行，ttyd 快照时刻无会话进程。

## [2026-11-28] ingest | Gemini 4 Argon 缓存归属：账号绑定与 x-interaction-id 对照
- Disposition: Update
- Raw: raw/prompt-caching/2026-11-28-argon-account-binding-and-interaction-id.md
- Updated: Prompt Cache：前缀匹配与 cache key 的真实分工; Gemini 4 Argon 上下文缓存：隐式缓存的掉点现象与社区反馈
- 要点：五端口轮换全部 0 命中，复访 4146 命中 3,181、4142 命中 2,833，复访量均比首轮输入少 2,049；同账号更换 token 与会话标识仍命中 3,268，换账号归零；5 组 60 次固定与轮换各 1 次严重掉点、命中比例 0.8931 至 0.8934；跨账号共享缓存的旧判断撤回。

## [2026-11-28] ingest | Argon 掉点的字节级取证
- Disposition: Update
- Raw: raw/prompt-caching/2026-11-28-argon-cache-drop-byte-forensics.md
- Updated: Gemini 4 Argon 上下文缓存：隐式缓存的掉点现象与社区反馈; OMP Shake 机制
- 要点：115 条请求、110 组配对、4 次严重掉点；三次首个不一致下标为 346、241、559，角色都是 tool、字段都是 $.content；238,770 → 0 那次的 451 条历史逐字节相同；102,728 → 51,527 那次下标 241 的字节从 294 变为 133、5 秒后恢复到 105,800；并发 8 次压缩省 17,205、缓存 8,486 至 8,531；279 MB 录制用完即清；手动 /shake 与 /drop-images 未取消保温器，已报上游。

## [2026-11-28] ingest | OMP 缓存保温的调度、门槛与实测边界
- Disposition: New; Update
- Raw: raw/prompt-caching/2026-11-28-omp-cache-warmer-live-behavior.md
- Created: wiki/prompt-caching/omp-cache-warming-tuning.md
- Updated: Copilot 网关 cache retention 字段实测与 warming 不触发根因; Gemini 4 Argon 上下文缓存：隐式缓存的掉点现象与社区反馈
- 要点：promptCache 按寿命 90% 触发，1,500 秒对应 1,350,000 毫秒；30 分钟闲置上限，2,000 秒以上不运行；宿主链路 7 次连续命中 102,728、单次 0.0143808、累计 0.1006656；直连后端 240.327 秒后首发未命中、耗时 271.859 秒、计费 0.038708；三项停止条件按发送前估算。

## [2026-11-28] ingest | GPT-6.1 Sol 的命中与请求间隔
- Disposition: Update
- Raw: raw/copilot-gateway/2026-11-28-gpt-sol-cache-interval-from-usage-history.md
- Updated: Copilot 网关 cache retention 字段实测与 warming 不触发根因
- 要点：统计库 6,612 条（main 5,630）止于 2026-11-03，原始会话补到 2026-11-19 共 7,719 条（7,501 对话 + 218 辅助）；203 条标为 main 的实为辅助调用；56 对长间隔样本分桶；无中途活动样本两组：22.038 分钟命中 153,377（0.9924）、51.5967 分钟归零。

## [2026-11-28] ingest | 4140 目录快照与 OMP 退役模型清理
- Disposition: New
- Raw: raw/copilot-gateway/2026-11-28-4140-model-catalog-snapshot.md
- Updated: Copilot 网关 cache retention 字段实测与 warming 不触发根因
- 要点：目录 14 项，5 个 GPT Responses、2 个 Gemini、2 个决策接口；删除 5 个不在目录的模型与 fallbackChains.web 中一行；5 个现役 GPT 加 promptCache short/long 1500；扩展放行 c8787 下 gpt- 且 openai-responses 的模型；4 项测试与 models/fallback 校验通过。

## [2026-11-28] ingest | copilot_cache_control 的跨项目选点
- Disposition: New; Update
- Raw: raw/prompt-caching/2026-11-28-copilot-cache-control-cross-project-placement.md
- Created: wiki/prompt-caching/copilot-cache-control-breakpoint-placement.md
- Updated: Gemini 4 Argon 上下文缓存：隐式缓存的掉点现象与社区反馈; Copilot 网关 cache retention 字段实测与 warming 不触发根因
- 要点：本机与 caozhiyuan 版同源；VS Code 四标记自尾向前；CodeCompanion 按长度取四；ghcp_proxy 保留客户端标记；无标记时 217,526/219,575 仍命中、长期命中率 27%；无受控收益证据；四标记规划只到规格与票据。

## [2026-11-28] ingest | 配置类任务的范围控制与恢复基线
- Disposition: New
- Raw: raw/agent-tooling/2026-11-28-scope-control-and-verification-lessons.md
- Created: wiki/agent-tooling/scope-control-and-verification-discipline.md
- 要点：误扩到三个宿主，恢复 5 个仓库文件与 48 处角色引用，仓库状态回净；Prime 一处凭据对应关系无法证明，记为未解决；纪律：边界写进子任务、仓库副本作基线、长等待设停止条件、统计字段不等于分类、测性能固定真实链路。

## [2026-11-28] ingest | 四标记策略的本机实现与官方边界
- Disposition: Update
- Raw: raw/prompt-caching/2026-11-28-gemini-chat-four-marker-implementation.md
- Updated: copilot_cache_control 的选点规则与 Gemini 适用性; Gemini 4 Argon 上下文缓存：隐式缓存的掉点现象与社区反馈
- 要点：Gemini 改用四标记逆扫，非 Gemini 的 Messages→Chat 保持 2+1；策略参数在首次应用时确定；已有标记计入预算且重放幂等；官方在已标记 user 上跳过导致标志位不重置、满额仍补第 5 个，本机两处都不同；提交 6945dda1 共 7 文件，497 项相关测试通过。

## [2026-11-28] ingest | 终端颜色与日志断言的测试确定性
- Disposition: New
- Raw: raw/software-testing/2026-11-28-terminal-color-log-assertions.md
- Created: wiki/software-testing/terminal-color-log-assertions.md
- 要点：shouldUseColor 只看 NO_COLOR 与 isTTY；整串日志断言在彩色终端失败，九项都是明文与带 ANSI 的模型名比较；同组两个文件 NO_COLOR=1 时 27 项全过、取消后 18 过 9 败；修复为 test 脚本前置 NO_COLOR=1（e7c29f80），四文件 46 项全过；颜色行为仍由两个参数化用例覆盖。

## [2026-11-28] ingest | Orca 在 Linux/WSL 的安装、serve 与 Web 客户端
- Disposition: New; Update
- Raw: raw/agent-development-environments/2026-11-28-orca-linux-distribution-and-serve.md; raw/agent-development-environments/2026-11-28-orca-codebase-config-and-npm.md
- Created: wiki/agent-development-environments/orca-linux-install-and-web-client.md; wiki/agent-development-environments/orca-codebase-and-distribution.md
- Updated: T3 Code、Orca 与 Herdr TUI 的运行形态和本地化边界
- 要点：四产物与 web client 归属；serve 默认 6768/回环、Web client URL、localStorage 按 origin；配置在 profile-state.db（SQLite）与 ~/.orca；npm 无官方包；v1.4.281 共 24 个资产，deb 直链 HEAD 200、225,495,568 bytes，Release 页 Assets 懒加载；WSL serve-only 选 deb 的理由与边界。

## [2026-11-28] ingest | Copilot 遥测的两条通道与判定差异
- Disposition: Update
- Raw: raw/copilot-gateway/2026-11-28-telemetry-official-parity-and-identity.md
- Updated: 遥测接受的黑盒验证; 配置与代码任务的范围控制、恢复与验证
- 要点：当前 19 种事件；7 项关联、Auto 模型归因与 editTelemetry 对；4 tags/15 公共属性复用 state，无 OS/内核/CPU；合成会话进程内存映射；传输异常未进入 response.error。

## [2026-11-28] ingest | 遥测接受的黑盒验证
- Disposition: Update
- Raw: raw/copilot-gateway/2026-11-28-inline-done-differential-and-log-value.md
- Updated: Copilot 遥测的两条通道与判定差异
- 要点：官方 inline.done 仍双通道发送，v2 漏发已 verified；原样与补七字段 0/0，仅改名 accept 两次 1/1，反向改 done 0/0；4142/4145 为 16/17 种成功、inline 14/22 告警、response.error 因传输失败未出现；增强日志无新增原因后手动撤销，153 项通过。

## [2026-11-28] ingest | 配置与代码任务的范围控制、恢复与验证
- Disposition: Update
- Raw: raw/agent-tooling/2026-11-28-full-suite-before-formal-commit.md
- Updated: Copilot 遥测的两条通道与判定差异
- 要点：正式提交规则五项有序检查；79fbe24254 定向 211 项未跑全量；用户点名 run full suite 后在 e7c29f803c 全量 5404 pass、267 文件、24080 断言；Issue #20904 两条模型视角评论；局部通过不冒充正式检查通过。

## [2026-11-29] ingest | Orca 在 Linux/WSL 的安装、serve 与 Web 客户端
- Disposition: Update; Disputed
- Raw: raw/agent-development-environments/2026-11-28-orca-deb-runtime-and-browser-sidecar.md; raw/agent-development-environments/2026-11-28-orca-vs-herdr-tui-surfaces.md; raw/terminal-multiplexers/2026-11-28-herdr-session-ownership-and-omp-migration.md
- Updated: T3 Code、Orca 与 Herdr TUI 的运行形态和本地化边界; ttyd 与 sip 并存部署
- 要点：deb 实装只多拉 4 个依赖、703 MB；打包 serve 在 WSL 无 `--bind` 时实际监听 0.0.0.0，与源码默认回环冲突，记 Disputed；无 DISPLAY 时 Electron sidecar 报 no runtime metadata，DISPLAY=:0 对照可启动，Xvfb 回退记 Disputed；Herdr TUI 无官方 web 客户端、插件 v1 仅终端 UI，Orca 增量集中在 Web/手机客户端、内置浏览器与 Design Mode、行级 diff 批注、Chat UI、bots 与定时任务；三个 herdr server 经 `/proc` fd 对到 sec/main/mon，同一 OMP 会话从 mon 的 w2:p1 迁到 sec 的 w3:p1。

## [2026-11-29] ingest | 按服务端地区判定探测节点：最小生成请求法
- Disposition: New; Update
- Raw: raw/proxy-ops/2026-11-29-node-region-acceptance-probe.md
- Updated: Antigravity CLI 用量查询与配额/许可证错误分层; 地区自动选线与测速判定：url-test 组的实测行为; 域名定向代理规则：把指定域名固定到代理组
- 要点：裸 generateContent 403 license 由缺 model 与 project 造成，补齐后同端点 200、promptTokenCount 32；fetchLicenses 对随后 400 的节点仍返回 200，不能当探针；52 候选单次 46 个 200、1 个 400、5 个连接失败；两节点重复 8 次为 2/8 与 8/8，判定不稳定；组按显式节点清单收敛到 20 个（美国 6、新加坡 9、日本 5），PUT /configs 热加载 204 后比对成员集合与 /rules 前八条。

## [2026-11-29] ingest | agy 候选池交错稳定性探测与 5 秒 EOF 排查
- Disposition: Update
- Raw: raw/proxy-ops/2026-11-29-agy-interleaved-stability-and-eof-timeout.md
- Updated: 按服务端地区判定探测节点：最小生成请求法; 地区自动选线与测速判定：url-test 组的实测行为; Antigravity CLI 用量查询与配额/许可证错误分层
- 要点：隔离 verge-mihomo.exe 对 20 节点做 3 轮横向交错探测得 13/1/6（4 个 CF优选与 2 个直连全在 5001–5003ms 报 SSL EOF），叠加上一轮 02:24 三次新加坡超时收敛至 10 节点；核对 mihomo v1.19.33 DefaultTCPTimeout 5 秒超时关闭 TUN 连接机制，与 02:17–02:22 agy 日志 +5.02s–+5.04s 并发 EOF 吻合，且 agy 对 EOF 不重试而对 connection reset 1 秒重试；agy 组调优为 tolerance 100 / max-failed-times 1 并热重载 204，改后连续 5 次 /usage 全部 exit=0（7–10s）。

## [2026-11-29] ingest | Headroom 压缩率与节省金额的计价边界
- Disposition: Update
- Raw: raw/agent-tooling/2026-11-29-headroom-off-decision-measurements.md
- 要点：窗口 2026-11-21 00:02:09.860 至 2026-11-28 14:36:57.647（7.6075 天），10,267 笔同请求配对，压缩前 1,344,402,646 token、压缩后 1,299,418,220 token，减少 3.35%；逐模型压缩率 Sol 4.12% / Terra 5.56% / Argon 0.80% / Luna 2.67%，零压缩占比 6.3% / 63.8% / 51.9% / 11.7%；条件式节省 9.91–10.99 美元（日均 1.30–1.44），支出 260.66；272K 档位规避 4.45，Gemini 计 0；直连后稳态缓存命中 97.12→97.27、91.41→94.39、97.58→95.63、92.94→95.87；停用后时段均值与压缩后 prompt_tok 分桶均不能衡量压缩效果。

## [2026-11-29] ingest | OMP LSP null 参数修复发布
- Disposition: Update
- Raw: raw/omp-tools/2026-11-29-omp-lsp-fix-release.md
- Updated: OMP LSP 工具卡片的 null 参数崩溃与修复版本

## [2026-11-29] ingest | OMP Antigravity 兼容扩展与身份句直连复测
- Disposition: Update
- Raw: raw/omp-auth/2026-11-29-antigravity-compatibility-direct-probe.md
- Updated: OMP antigravity-cli：Antigravity CLI 的 ACP provider; OMP Hooks vs Extensions
- 要点：身份句两模型共四次 429，当前 prompt 只保留身份句替换；schema 保留并补行为测试；凭据护栏覆盖父目录且放行无关断链；节点继续保留十个，token 未采集。

## [2026-11-29] ingest | 扩展护栏的搜索范围语义与探测脚本健壮性
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-11-29-extension-guard-scope-and-probe-script-robustness.md
- Created: wiki/software-testing/omp-extension-test-tooling-pitfalls.md
- Updated: OMP tool_call 范围防护扩展：执行前阻断危险 Grep; 按服务端地区判定探测节点：最小生成请求法; OMP antigravity-cli：Antigravity CLI 的 ACP provider
- 要点：grep 省略 path 与纯排除项按 cwd、字面存在的 `!` 路径仍是普通根；断链按 ENOENT/ENOTDIR 放行、循环与权限阻断；LCOV 的 `?mtime` 键与覆盖目录决定指标真假；变异只执行 4 个定向位点；探测脚本需内部闹钟、增量日志与看门狗。

## [2026-11-29] ingest | OMP 18.20.3–19.3.0 配置项增量
- Disposition: New
- Raw: raw/omp-config/2026-11-29-omp-19-3-0-config-delta-and-local-apply.md
- Created: wiki/omp-config/release-config-changes-19-3-0-to-18-20-3.md
- 要点：12 个正式版（18.20.3–19.3.0）；快照 625→659 键、新增 52、移除 18；52 个新增键按 CHANGELOG 段落归入 18.21.0、18.22.0、18.22.1、19.0.0、19.2.0、19.2.1、19.3.0，9 键与 6 个移除键未被逐字点名；19.0.1–19.1.1 让位既有文章只留指针；本机写入 recallRelevance/on、tui.screen/fullscreen、find.timeoutMs/45000、colorfulMarkdown、showLinkUrl 共 5 项，删除 8 个残留废弃键；三态 207/330/122；最终文件加载 0 警告，哨兵 modelRoles 16 与 enabledModels 13 与 tools.approval 2 完整。

## [2026-11-29] ingest | Plannotator 批注定位粒度
- Disposition: New
- Raw: raw/herdr-plannotator/2026-11-29-plannotator-annotation-anchor-and-report-table-design.md
- Created: wiki/herdr-plannotator/plannotator-annotation-anchor-granularity.md
- 要点：annotations 元素为 id/type/text/originalText/blockId/author（部分带 isQuickLabel），无行号列号偏移或键名；block-17 承载三条互不相关批注，同块号可对应多条批注；`true → true（未设置）` 在同表 6 行重复导致 `explicit true` 无法唯一定位；表格取值列写具体值、取值相同则附键名；块边界生成规则未核实。

## [2026-11-29] ingest | 重述触发范围收窄与输出格式规则新增
- Disposition: Update
- Raw: raw/harness-engineering/2026-11-29-restatement-scope-narrowing-and-output-format-rules.md
- Updated: Agent 多轮表达一致性规则与 CLAUDE.md 跨机器配置手册
- 要点：第 7 条原题「补内容或改错后，整篇回答要自洽」与 `restating-complete-answers` 的 `description` 中 `annotation feedback` 均把常规批注纳入整篇重述；收窄为 advisor 打断或上一条回答有事实/前提/逻辑错误；新增表格单元格短值与 `<br>` 禁令、排版留白两条格式规则；CLAUDE.md 与仓库副本均为 351 行，两个 AGENTS.md 的 readlink 均指向 `/home/cpf/.claude/CLAUDE.md`。

## [2026-11-29] ingest | Google AI Pro 下 Claude Opus 5.5 与 Gemini 4 Neon 的渠道及 OMP 接入
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-11-29-google-ai-pro-opus55-neon-channels-omp.md
- Created: wiki/ai-coding-agents/google-ai-pro-opus55-neon-omp-channels.md
- Updated: Google Gemini API CLI 与 AI Pro 四池 Neon 渠道; Antigravity 第三方客户端政策、执行范围与计费边界
- 要点：Pro 订阅下 Opus 5.5 只有 Antigravity 非试用订阅一个入口，Gemini 应用、AI Studio、Android Studio 与 Developer Program 材料未发现独立入口；非 Antigravity 官方路线为 Google Cloud 的 Google-managed 与 Anthropic-managed 两种托管 API，另开通另计费；$10 credits 抵 Claude 的具体 SKU 未确认；OMP 19.3.0 已移除 google-antigravity 与 google-gemini-cli，Neon 走 google 加 Gemini API key；2026-11-12 官方回复不允许 antigravity-acp 注册成 OMP 模型来源；Antigravity 条款第 6 条只确认适用于 Antigravity，网页池代理按各服务条款分别核对，社区项目均未实测。

## [2026-11-30] ingest | Antigravity 第三方客户端政策、执行范围与计费边界

- Disposition: Update
- Raw: raw/ai-coding-agents/2026-11-30-antigravity-ban-wave-and-third-party-risk.md
- Raw: raw/ai-coding-agents/2026-11-30-gemini-4-neon-subscription-channels.md
- Updated: Google Gemini API CLI 与 AI Pro 四池 Neon 渠道; Google AI Pro 下 Claude Opus 5.5 与 Gemini 4 Neon 的渠道及 OMP 接入; Kiro 后端 API 给任意 agent 用
- 要点：2026-11-30 一手实例（生成 403、配额 200、申诉表两个勾选项与 48–72 小时无邮件、一次性恢复）；2026-11 封号潮与 OMP #21048；接入方式风险分级（官方 IDE 扩展最低仍有 128846/200934 误封、Enjoy 灰色、OpenCode/OMP/OpenClaw 实锤）；拦截审查请求不构成合规且不记录字段级指纹；退款边界；Neon 订阅渠道补 Copilot Pro+/Max、Cursor 不含、Kiro 无 Gemini，GitHub 官方第三方 agent 仅 Claude/Codex，账号 API 可用性待实测。

## [2026-11-30] ingest | 跨虚拟桌面的 agent 状态浮窗
- Disposition: New; Update
- Raw: raw/wsl-windows/2026-11-30-cross-desktop-agent-status-overlay.md
- Created: wiki/wsl-windows/cross-desktop-agent-status-overlay.md
- Updated: 发布资产与镜像的验证方法; Herdr 与 Tern：agent 侧栏与对象层级; OMP 扩展自动加载机制
- 要点：窗口三条硬约束（ShowInTaskbar=False 产生隐式 owner 使 GetWindowDesktopId 返回 GUID_NULL、WPF 用 TOOLWINDOW 无 owner 才能跨虚拟桌面、ResizeMode=NoResize 才得到真实 6×30 与 30×6 边条，实测 exStyle 0x08080088）；行身份为 (repo, sessionId)、8/30/120 三段计时、心跳只续期不重启计时、序号高水位跨移除保留、终点是极小边条而非隐藏；Herdr 0.9.5 dots 的 ●/○/· 与 gruvbox 两套配色，done 与 idle 的分界是 pane 是否已查看，独立浮窗因无窗格焦点感知改用统一绿色空心环；上报侧 session_start→idle、全状态 30 秒心跳、shutdown/switch→closed，OMPCODE=1 使宿主内 shell 验证必然 0 请求且扩展需重启宿主才生效；拒绝超大请求时先写 413 再 Shutdown(Send) 并在 5 秒内丢弃剩余上传，否则 Windows 客户端报发送失败；单文件默认只嵌入托管程序集、原生 WPF DLL 旁置，启用 IncludeNativeLibrariesForSelfExtract 才嵌入并在启动前解压，ZIP 66,101,331 字节解压 76,189,801 字节，无需安装 .NET；CI 测试失败会跳过打包冒烟，此类包需自行解压验证并回下载比对。

## [2026-12-01] ingest | OMP 19.4.0：按使用行为看变化

- Disposition: New; Update
- Raw: raw/omp/2026-11-30-omp-19-4-0-release-notes.md
- Raw: raw/omp-slash-commands/2026-11-30-schedule-lifecycle.md
- Raw: raw/omp-tools/2026-11-30-o2ctl-runtime-and-packaging.md
- Created: wiki/omp/release-19-4-0.md; wiki/omp-slash-commands/schedule-lifecycle.md; wiki/omp-tools/o2ctl.md
- Updated: OMP Rust/TS architecture and pi-natives; OMP 内置 slash 命令全表; workflowz 运行机制与生命周期; OMP 默认系统指令; CLI 子命令全量参考
- 要点：19.4.0 两处迁移项为提示词模板换 Jinja 语法（`{{ variable }}` 与 `$1` 仍可用）、`task.maxRecursionDepth` 默认 `1`；`/schedule` 是一次性延迟投递，待发送列表落 `scheduled_prompts` 会话条目，计时器 `unref()` 不阻止退出，退出期间不触发，恢复后有界面才武装、过期立即补发，忙碌 2 秒重试、额度重置后 30 秒宽限；`o2ctl` 只存在于内置 shell，Rust shell 解析、TypeScript 分发，`services` 支持接管/日志尾/重启/停止/detach，`mcp` 仅在内存挂载且不改 `mcp.json`；`o2` 无官方展开，三个提交分别引入 services、logs/detach 与 mcp。

## [2026-12-01] ingest | pstack 形式化验证工具链：TLA+、TLC 与 statechart
- Disposition: New; Update
- Raw: raw/software-testing/2026-12-01-pstack-formal-verification-toolchain.md
- Created: wiki/software-testing/pstack-formal-verification-tla-tlc.md
- Updated: Mutation testing、test oracle 与 invariant; pstack 技能地图与行为
- 要点：三档工具路由（事件先后顺序用 TLA+、代码对各输入的行为用代码级验证器或生成输入、任意规模才需证明）；生成物为项目本地 verify 技能，写覆盖记录与 sync commit，只按名字引用 /statechart；TLC 固定 1.7.4 与 temurin-25、单 worker、摘除已破规则重跑、首次打破后 100,000 状态上限、500 状态绘图预算、breaks/mayBreak；运行时 Node 22.18–22.x / 23.6+ / Bun 1.1.5+ / Deno 2.0+，Lean 只接受 v4.34.1，出图需 pele@1.9.0；语料计数 TwoPhase 76/192、TwoPhaseFixed 56/142、CounterView 5/4、PickWorker 2/1（PicksFirst 成立）；变异门槛与批量变异测试共用失败判据；未在本机运行 TLC。

## [2026-12-02] ingest | agy 配置面：全局规则加载与配置文件地图
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-02-agy-global-rules-loading-and-budget.md
- Raw: raw/ai-coding-agents/2026-12-02-agy-config-file-map-and-permission-modes.md
- Created: wiki/agy-config/global-rules-loading.md; wiki/agy-config/config-file-map.md; wiki/agy-config/permission-modes-and-yolo.md
- Updated: Agent 多轮表达一致性规则与 CLAUDE.md 跨机器配置手册; 配置与代码任务的范围控制、恢复与验证
- 要点：全局规则五个候选路径，`AGENTS.md`/`GEMINI.md` 免 frontmatter 且 always_on，`rules/*.md` 必须带 trigger；`@[label](path)` 在求值与尺寸检查前内联正文，裸 `@file` 只改写为绝对路径；单文件 24,000 bytes 截断、全部常驻规则共享 20,000 tokens 并会把最大文件降级为指针；本机三条 AGENTS.md 均指向 38,122 bytes 的 CLAUDE.md，尾部约 14,122 bytes 被截断；settings.json 稀疏持久化，`hooks` 与 `enableTelemetry` 两个键废弃不读，hooks 与 MCP 各有独立文件，远程 MCP 键为 `serverUrl`；`agentMode` 的 auto 依赖终端沙盒且企业账号不提供，1.5.7+ 未设置时优先 auto、不可用静默退回 default，故免确认组合取 accept-edits + always-proceed + artifactReviewPolicy always-proceed，显式 deny/ask 与系统黑名单仍优先；`commandExecutionPolicy` 只控制 shell 命令，只读 subagent 要靠 tools 列表收窄；`agy mcp list/add` 被 agy-sensitive-guard 拦截，状态改走 agy-acp-diagnose mcp-status。

## [2026-12-02] ingest | Antigravity 条款改写与 Gemini 网页池反代生态

- Disposition: Update; Disputed
- Raw: raw/ai-coding-agents/2026-12-01-antigravity-terms-harness-update.md
- Raw: raw/ai-coding-agents/2026-12-02-gemini-web-reverse-proxy-ecosystem.md
- Raw: raw/ai-coding-agents/2026-12-02-agy-harness-delegation-tools.md
- Raw: raw/proxy-ops/2026-12-02-gemini-app-egress-split.md
- Updated: Google Gemini API CLI 与 AI Pro 四池 Neon 渠道; 域名定向代理规则：把指定域名固定到代理组; 按服务端地区判定探测节点：最小生成请求法
- 要点：2026-12-01 条款把第三方访问拆成三条禁止与一段允许，旧口径标 Outdated；OMP PR 21239 采用「完整 agy 子代理」形态但未合并；已核实支持工具调用的 Gemini 网页反代项目均采用提示词桥接，两个项目不支持；观察到 Gemini 页面 17 个域名分属两组，添加规则统一到 agy 后页面恢复，具体触发请求待确认。

## [2026-12-02] ingest | Gemini 网页池反代第二轮扫描：没有更好的选项
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-02-gemini-web-reverse-proxy-better-options-scan.md
- Updated: Gemini 网页池反代项目对照与工具调用机制
- 要点：种子外 20 个候选中 Gemini Web 路径的工具调用全部为提示词模拟（AI Studio 插件移植 jianli9158 字段级原生，三个候选已读代码不支持），processSession 字段级原生零反例；cyberanrhy 的 'Gemini natively' 声明被源码反证；zexadev Google 格式端点仅客户端格式转换（#58）；封号一手报告集中在 AI Studio 池 2026-11（AIStudio2API #147/#175、插件移植 #11，服务功能级），Web 池 zexadev 一条 Reddit 服务受限自述加 HanaokaYuzu #235 个案；项目间「封号风险更低」比较 [unknown]，面向 agentic 用途的排序不变。

## [2026-12-02] ingest | Google AI Studio Prepay 账单、月度 Credits 与 Spend Cap 边界
- Disposition: New; Update; Disputed
- Raw: raw/ai-coding-agents/2026-12-02-ai-studio-prepay-billing-spend-cap-and-omp-google.md
- Created: wiki/ai-coding-agents/google-ai-studio-prepay-billing-and-spend-cap.md
- Updated: Google Gemini API CLI 与 AI Pro 四池 Neon 渠道; Google AI Pro 下 Claude Opus 5.5 与 Gemini 4 Neon 的渠道及 OMP 接入
- 要点：$10 月度赠金需手动领取一次后自动续领，12 个月有效；Prepay 需 paid balance 大于 $0，先扣赠金后扣余额，余额归零则赠金暂停；Auto-reload 与月度赠金自动应用是两个开关，关闭后余额耗尽即停；Project spend cap 为项目级软边界，计费延迟约 10 分钟；AI Studio 项目上限是否计入 credits 无定论（FAQ 暗示先扣 credits，Cloud Billing spend cap 文档按标价不扣 credits，论坛案例为账户级），标注 Disputed，只保留 Billing 与 Spend 两页数值观察；gcloud（含 alpha/beta）只有 accounts/projects/budgets，公开 API 无余额、充值、自动充值端点，billingAccounts.patch 仅改 displayName；实测 503 高需求、429 Free Tier limit 0、404 模型停用、OMP 402 预充耗尽（各次账单状态均未核对）；OMP 启用 google/* 后 66 个模型，运行期仅访问 generativelanguage.googleapis.com。

## [2026-12-03] ingest | Gemini 反代最终选型压力测试：条件收紧与替补调整
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-03-gemini-proxy-final-picks-stress-test.md
- Updated: Gemini 网页池反代项目对照与工具调用机制
- 要点：主选维持 zexadev 与 Mag1cFall/AIStudio2API，承诺降级为有条件推荐；zexadev #91 多步循环停止仍 open（4KB 短上下文可复现），#121 解析修复只在 main、v4.33.1 不含，neon-thinking 无 High；替补优先对照改为 ntthanh2603（#124/#126/#127）；AIStudio2API 的 Playground 仍有受限个案（#137），v0.3.16 的 Build 对话模型默认开启需手动关闭，#351 报 Pro/TIER1 Hydrogen 503；AIstudioProxyAPI 无高星活跃 fork；两池对照表与「建议名次与星标名次为何不同」五条原因入文。

## [2026-12-03] ingest | Gemini 反代本机部署、OMP 实测与 AI Studio 设备验证门槛
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-03-gemini-proxy-local-deploy-omp-and-verify-account.md
- Updated: Gemini 网页池反代项目对照与工具调用机制
- 要点：两套服务完成 WSL2 systemd 部署与回环监听收紧（gemini-web2api-go 经 config.json 改为 127.0.0.1:8083）；AIStudio2API 切换 PROXY=http://127.0.0.1:7897 后导入账号成功；gemini-web-local 跑通 OMP 单步 read 两轮闭环（66.2 秒，data/gemini.db 核实两轮），全量 222 KB 触发 128 KB 附件上传；aistudio-local 首次真实生成收到 HTTP 503 要求 verify-account；官方文档与论坛确认该验证仅接受实体 GMS Android 或 iOS 16.4+ 扫码，华为无 GMS 设备无法通过，无兼容手机需绑定账单改用付费 API key。

## [2026-12-03] ingest | Antigravity 申诉渠道与条款改写后 OMP ACP 进展
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-03-antigravity-appeal-status-and-post-tos-signals.md; raw/omp-auth/2026-12-03-omp-antigravity-acp-issues-and-prs.md
- Updated: Antigravity 第三方客户端政策、执行范围与计费边界
- Updated: OMP `antigravity-cli`：Antigravity CLI 的 ACP provider
- 要点：申诉期限只出现在论坛答复（24–72 与 48–72 两种估计），条款无期限、表单无 tracking ID、forum support 不能查个人状态；@PatrickToulme 于 2026-12-02 公开接受账号问题私信，Google One Support 为订阅入口；2026-12-01 Rody Davis 区分 OMP 内 provider 调用方式，一位 OMP + antigravity-cli 用户经产品负责人介入后恢复；论坛就 Magpie + agy acp 的提问无回复；OMP PR 21239 仍 OPEN 有冲突、PR 21383 为 Ultra 登录草案、Issue 21352 记录 429 静默重试约 2 分 22 秒、agy 4 倍额度消耗已撤销。

## [2026-12-03] ingest | Antigravity 历史封禁不自动解封与恢复后复发 403
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-03-antigravity-post-tos-reinstatement-and-reban.md
- Updated: Antigravity 第三方客户端政策、执行范围与计费边界
- 要点：论坛 207662（2026-12-01）确认 12 月新政不自动解封历史 OAuth 封禁；论坛 205388（2026-11-25）记录申诉恢复两天后再次收到 403 TOS_VIOLATION 且受一次性恢复政策约束。

## [2026-12-03] ingest | OMP 淘汰现有 Antigravity 集成与 Google AI Plan 渠道边界
- Disposition: Update
- Raw: raw/omp-auth/2026-12-03-omp-antigravity-retirement-and-google-ai-plan.md
- Updated: OMP `antigravity-cli`：Antigravity CLI 的 ACP provider
- 要点：OMP 维护者于 2026-11-27 在 Issue 19688 与 20351 宣布淘汰现有 Antigravity 集成；Issue 21519 讨论 12-01 新条款下现行 ACP 借壳合规性；Issue 21491 定位超 170 KB 会话因 `#pruneStaleToolResults()` 破坏摘要导致重放被 `agy` 在 168,471 字符处截断并丢失最新用户指令循环；`3c7c414`（`google-interactions`）、`b883264`（DPoP）与 PR 21383 对应 Google AI Pro/Ultra 第三方应用 Gemini 额度通道，独立于 Antigravity，且需 OMP 独立审批 OAuth client ID（Issue 20891）。

## [2026-12-03] ingest | Antigravity CLI 模型标识与推理强度
- Disposition: New
- Raw: raw/ai-coding-agents/2026-12-03-agy-model-variants-and-argon-removal.md
- Created: wiki/agy-config/model-variants-and-effort.md
- 要点：官方 `/effort` 页说明切换强度会切换模型变体；本机 `agy models` 于 2026-12-03 共 20 行，Neon 与 Hydrogen 各 4 档、Carbon 与 Claude 两个模型各 3 档；Orchestrator 固定预算，`--effort` 不适用；`gemini-4-argon-*` 已不在列表，`gemini-pro-orchestrator-argon` 仍保留；官方标注相关模型于 2026-11-30 移除，Enterprise 页仍列 `gemini-4-argon`。

## [2026-12-03] ingest | agy-delegate 冒烟测试与 Headroom MCP 卡住回合
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-03-agy-delegate-smoke-test-and-mcp-stall.md
- Updated: 在任意 coding agent 里调用完整 agy：三种通用委派方案; Antigravity CLI 配置文件地图与调优项; Google Antigravity：套餐、模型、额度与地区
- 要点：首次 `--print-timeout 2m` 运行在 Headroom MCP 持续连接时超时，`result.json` 为 `failed`、退出码 3、未生成目标文件；移除该 MCP 后用 `--print-timeout 10m` 重试，`completed`、退出码 0、宿主侧 `[took 31.39s]`，3 个验收测试通过；`relay.mjs` 默认传 `30m`，`agy` 自身 `--print-timeout` 默认 0s；`mcp-status` 默认路径为 `~/.omp/agent/mcp.json`，查 `agy` 配置需 `--config`；`pull.sh` 报告 `protected_slots=45`。

## [2026-12-03] ingest | Phodal 的 Loop 软件工厂
- Disposition: New; Update
- Raw: raw/software-factory/2026-12-02-software-factory-beyond-coding-agent.md
- Created: wiki/software-factory/phodal-loop-software-factory.md
- Updated: AI Software Factory 概念与真工厂短名单
- 要点：Coding Agent 成为可接入、可替换的通用生产能力后，瓶颈转向判断、终止、上下文、验证与协调；软件工厂定义与五个瓶颈问题；Managed Agent 从对话转向任务；任务、职责、项目三种上下文；Spec 作为生产订单，写清生产目标、生产边界与交付标准；验证产生信任、指标衡量结果、反馈调整自治；全文是观点与产品规划，无实现进度与量化数据。

## [2026-12-03] ingest | Tern 0.9.42 原版热切换升级
- Disposition: Update
- Raw: raw/tern/2026-12-03-tern-0-9-42-raw-hot-switch.md
- Updated: Tern 升级辅助工具与验收边界
- 要点：0.9.41 升级到 0.9.42（`d4c59a0`），原版 binary 替换，无字体补丁与自定义站点；`tern restart` 原地接替 daemon，PID 362 与三个 pane 保留，Web PID 变为 1047018；token 哈希与 Web unit 不变；`/proc/<pid>/exe` 与安装 binary 同 inode、同 SHA-256；不能用 `systemctl restart tern-daemon`，会按 cgroup 终止 pane 进程；Web 页面 `pkg/client.wasm` 与 `pkg/client.js` 为 404，远端 WASM 实测 99870301 字节、9.076556 秒，浏览器加载与缓存未测。

## [2026-12-03] ingest | OMP antigravity-cli：把 Google Antigravity CLI 包装成 ACP provider
- Disposition: Update
- Raw: raw/omp-auth/2026-12-03-omp-antigravity-acp-status-and-pr21239.md; raw/omp-auth/2026-12-03-pi-pr12614-google-interactions-oauth.md
- Updated: 在任意 coding agent 里调用完整 agy：三种通用委派方案
- 要点：补充 #21519 无官方裁决评论事实、2026-12-01 违规仅限 AGY 访问与申诉说明、#21554／#21562 登录新故障、#21352 维护者暂不改代码表态；补 PR 21239 源码机制（`task.agySubagents`／`task.agyBinary`、路由守卫、`stream-json` 长驻会话、`SIGINT` 500ms 插话续接、固定 `--dangerously-skip-permissions`）及与 `agy-delegate` 的对照；补 `earendil-works/pi#12614` 的 Desktop OAuth 单独审批、P-256 DPoP、`createPerUserQuota` 端点、`disabled_client` 阻断与非 Antigravity 边界。

## [2026-12-04] ingest | Antigravity CLI 用量查询与配额/许可证错误分层
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-03-agy-503-capacity-exhaustion-and-model-fallback.md
- 要点：503 报错原文与端点、报错按模型变体点名、重试首次 4 秒其后 5 到 29 秒最多 8 次、4 次执行器错误、9 次流式 EOF、12 个 goroutine 先后报错、切换 Medium 后三分钟再命中；论坛与 Reddit 仅存标题与摘要，Reddit 帖子 1ybxb7m 为 1 分 0 评论仅图片；Hydrogen 未实测

## [2026-12-04] ingest | Gemini 网页池反代项目对照与工具调用机制
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-04-gemini-web2api-go-thinking-tiers-and-omp-collapse.md
- 要点：补 `gemini-web2api-go v4.33.1`（`0eafbdb`）22 模型归并（5 个独立对话路由）与服务端不解析 `reasoning_effort`；补网页端 header/payload 双槽、BotGuard `[3,4]` 缺失与 `inner[49]=40` 导致 Neon/Carbon High 关闭而 Hydrogen High 保留的根因；补 OMP `v19.4.1` `collapseBuiltVariants` 同 provider 自动折叠、`requiresEffort` 钳位 `off` 实测（`id=41` vs `id=40`）、`reasoning: false` 实测与 `gemini-web-local` 仅留三个第 4 代 bare 条目的同步状态。

## [2026-12-04] ingest | Antigravity 第三方客户端与 ACP 桥接对照
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-03-antigravity-faq-acp-docs-and-third-party-clients.md; raw/ai-coding-agents/2026-12-03-magpie-agy-cli-bridge-and-ban-reports.md
- Created: wiki/ai-coding-agents/antigravity-third-party-clients-and-acp-bridges.md
- Updated: wiki/ai-coding-agents/antigravity-third-party-policy.md; wiki/ai-coding-agents/agy-harness-delegation-tools.md
- 要点：核对官方 `docs/faq.md` 12-01 口径同步与 `docs/ide/extensions/acp.md` 5 种认证及模型白名单，补充论坛 `204308/22` 员工区分 `GOOGLE_GEMINI_BASE_URL` 代理重定向与单设 `GEMINI_API_KEY`；整理 T3 Code（`#43026`/`#43955`）、Orca（`#50137`/`#54404`）、Paseo（`runAcpProvider`）、Pi（`thin-client-policy.ts`）、OpenCode（`JoseGalRe`/`system1970`）、Goose（`#13578`）/OpenHands（`#17713`）及 OAuth 抽取项目；厘清 Magpie 两代插件与 `NoeFabris` 关系，记录 `agy-cli` 关闭内置工具、私有 `nc` 接管 MCP、`cloak.mjs` 与超 `128 KiB` 分段取消重放机制，以及 11 月末和 12-02/12-03（无后台轮询、单对话连续运行约 6 小时）一手 403 报告。

## [2026-12-05] ingest | Antigravity 第三方客户端与 ACP 桥接对照
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-05-omp-antigravity-acp-provider-extensions.md
- Updated: wiki/ai-coding-agents/antigravity-third-party-policy.md; wiki/omp-auth/antigravity-cli-acp-provider.md
- 要点：补充 `SenCha930511/omp-antigravity-acp-provider`（建于 2026-10-19，0.3.7，12 星，11 fork，月下载 `6,848/mo`）与 `alphastorm/omp-antigravity`（建于 2026-11-10，0.1.0，11 星，#5 保留名冲突）的机制、回环 MCP 桥方向与交互流程、Issue #34 对照实验与 `CLOAK_RULES` 改写、平台验证边界，确认两者均早于 2026-12-01 条款改写。

## [2026-12-05] ingest | Antigravity 第三方客户端政策、执行范围与计费边界
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-05-antigravity-acp-adapter-stars-and-ban-reports.md
- Updated: wiki/ai-coding-agents/antigravity-third-party-clients-and-acp-bridges.md; wiki/omp-auth/antigravity-cli-acp-provider.md
- 要点：记录 2026-12-04 GitHub API 星标快照；补充两款 OMP 社区插件仓库 Issue 零封号扫描（未认证评论拉取受限流影响，结合全部 Issue 标题核对）、论坛 `199753` 2026-11-12 员工点名否定摘录（直读 404，取自 Tavily 缓存）及 OMP 内置 provider 邻近 403 报告（#19343、#19526、#19303、#19222、`omp-antigravity-fix`）。

## [2026-12-05] ingest | Antigravity 第三方客户端与 ACP 桥接对照
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-05-pi-and-ide-antigravity-acp-projects.md
- 要点：补充 `zacbemis/pi-antigravity-acp-provider`（134 星、月下载约 4,552、Ed25519 校验 `agy_acp_server.par` 与回环 MCP 桥）、`@estebanforge/pi-antigravity-bridge`（月下载约 10.6k–11.7k、ACP/`stream-json` 双后端）及 `jiridanek/agy-acp`（0 星、Python 封装 `google-antigravity` SDK、仅 `GEMINI_API_KEY`）。

## [2026-12-05] ingest | 在任意 coding agent 里调用完整 agy：三种通用委派方案
- Disposition: Update
- Raw: raw/omp-auth/2026-12-05-omp-pr21239-and-21240-status.md
- 要点：记录 `can1357/oh-my-pi` PR `#21239` 2026-12-05 状态（open、1 commit、12-01 05:57 强推至 `2edbc72`、无评审无标签、Codex 额度用尽失败、最后更新 `2026-12-02T13:41:22Z`、`eggpeat/oh-my-pi` `#277`/`#278` 引用），并对照已获维护者 `@roboomp` P3 评审与 6 个标签的配套统计 PR `#21240`。

## [2026-12-05] ingest | 长驻 OMP 进程的模型注册表陈旧：Provider 改名后备用链失效
- Disposition: New
- Raw: raw/omp-config/2026-12-05-advisor-fallback-stale-registry.md
- Updated: wiki/omp-config/advisor-web-fallback-chain.md
- 要点：核实三份 Advisor 记录的切换差异（c8787 与 copilot-api 均成功、ACP 会话全程无 Terra）；定位 config.yml/models.yml 于 23:41:56 同刻更新后旧进程记录 `No models match pattern "copilot-api/*"`；源码确认构造期 `#loadModels()`、`refreshIfStale()` 的 mtime 判断、候选 `find()` 失败即 `continue`、三次失败丢批次；用真实 `ModelRegistry` 隔离探针复现改名→刷新行为（零网络）。

## [2026-12-06] ingest | 专家级 AI 协作、介入规律与问题专用 Harness
- Disposition: New
- Raw: raw/harness-engineering/2026-12-05-martin-fowler-fragments-engineering-excerpts.md; raw/harness-engineering/2026-12-06-openai-science-at-the-frontier-summary.md
- 要点：整合 Martin Fowler 2026-12-05 工程摘录（Interrogatory LLM 与 Ubiquitous Language、测试安全网、软件退相干 decoherence、问题专用 harness 与 harness templates）与刘小排二手转述的 OpenAI 76 页科研论文数据（1,819 学者、580,186 消息、概念问答 89.7%、端到端全自动 0.4%、介入率 31.8%、专家门槛 +6.5pp vs 耗时 +2.6pp、两阶段交接、写代码提速 2.83 倍与屏幕外瓶颈），提炼 coding agent 五条实践边界并注明二手转述边界。

## [2026-12-06] ingest | 文档、测验与 AI 代码库的认知债务
- Disposition: Update
- Raw: raw/harness-engineering/2026-12-03-pragmatic-engineer-amazon-writing-culture-ai.md
- 要点：补充 Gergely Orosz 2026-12-03 引述前 Amazon 18 年 Principal Engineer Steve Huynh 的六页纸写作文化受 AI 冲击案例（“AI;DR” 标签、决策草率/信任流失/思考外包三项隐患）及 Gergely 关于 Day 2 文化下业务影响有限的反面评估。

## [2026-12-06] ingest | OpenUI：流式生成式界面框架与 Coding Agent 适配边界
- Disposition: New
- Raw: raw/agent-interaction/2026-12-06-thesysdev-openui-readme-and-pi-harness.md
- 要点：记录 `thesysdev/openui`（MIT、17,877 stars）的 OpenUI Lang 流式渲染流程、七场景 token 评测自报数据（总计 4800 vs 10180 / 9948，contact-form -67.1%）、延迟自评对比（4.9s vs 14.2s @ 60 tok/s）、Pi Harness / Grok Build / OpenClaw OS 集成案例以及面向终端 coding agent 用户的适用边界。

## [2026-12-06] ingest | NVIDIA Auto Ontology：企业数据语义层自动起草与查数架构
- Disposition: New
- Raw: raw/agent-data-semantics/2026-12-06-nvidia-auto-ontology-readme.md
- 要点：新建 `agent-data-semantics/` 主题，记录 `NVIDIA/auto-ontology`（Apache-2.0、19,310 stars，BIRD-Interact 与 BEAVER 第一）的两阶段自动起草与专家认证机制、六要素本体、Apache Ossie 兼容、11 数据引擎、MCP 拒答机制、默认 NIM/Nemotron 绑定、适用条件及与 Palantir Ontology 的市场与商业动机对照。

## [2026-12-06] ingest | WSL mirrored 模式下的 TUN 栈与 Clash Verge Rev 配置持久化
- Disposition: New; Update
- Raw: raw/proxy-ops/2026-12-06-wsl-mirrored-tun-stack-and-config-persistence.md
- Updated: 地区自动选线与测速判定：url-test 组的实测行为
- 要点：WSL mirrored 下 Mihomo 网卡镜像为 eth0；TUN 与环境变量代理取舍；system/gvisor/mixed 栈；Merge 的 tun.stack 被应用设置覆盖；Copilot 组 tolerance 120 与 fallback 需被主组选中。

## [2026-12-06] ingest | 华为 GSpace 完成 Google AI Studio 账号设备验证
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-06-ai-studio-verification-official-and-forum.md; raw/ai-coding-agents/2026-12-06-huawei-gspace-ai-studio-verify-session.md
- Updated: Google AI Studio Prepay 账单、月度 Credits 与 Spend Cap 边界
- 要点：记录 AI Studio `verify-account` 官方门槛（GMS `25.41.30+`、无 visual/audio 按钮）与 `assetlinks.json` 唯一绑定 `com.google.android.gms`；华为 GSpace 内更新 GMS 至 `26.46.65` 并用 `App Inspector` 核验，`Binary Eye` 发起应用跳转（跳转目标未确认）；第二次尝试后桌面提示检查连接或浏览器扩展，用户随后确认 Playground 恢复对话，中间执行的操作与成功原因未记录。

## [2026-12-06] ingest | OMP 19.4.1–19.4.5：近期五版变更汇总
- Disposition: New
- Raw: raw/omp/2026-12-06-omp-19-4-1-to-19-4-5-release-notes.md

## [2026-12-06] ingest | OMP `antigravity-cli`：Antigravity CLI 的 ACP provider
- Disposition: Update
- Raw: raw/omp-auth/2026-12-06-omp-antigravity-issues-bans-and-main-state.md; raw/omp/2026-12-06-omp-19-4-1-to-19-4-5-release-notes.md

## [2026-12-06] ingest | Antigravity 第三方客户端政策、执行范围与计费边界
- Disposition: Update
- Raw: raw/omp-auth/2026-12-06-omp-antigravity-issues-bans-and-main-state.md

## [2026-12-06] ingest | OMP 19.4.1–19.4.5 配置项增量与源码行为核查
- Disposition: New
- Raw: raw/omp/2026-12-06-omp-19-4-1-to-19-4-5-release-notes.md; raw/omp-config/2026-12-06-omp-19-4-5-config-audit-and-sources.md

## [2026-12-06] ingest | OMP 内置 slash 命令全表（v18.1.10 快照 82 条；当前 core registry 85 条）
- Disposition: Update
- Raw: raw/omp/2026-12-06-omp-19-4-1-to-19-4-5-release-notes.md

## [2026-12-06] ingest | Antigravity CLI 用量查询与配额/许可证错误分层
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-06-agy-usage-tty-vs-pipe-format.md

## [2026-12-06] ingest | Herdr + Plannotator 工具链全量 Reference
- Disposition: Update
- Raw: raw/herdr-plannotator/2026-12-06-plannotator-0-29-20-agy-compatibility.md
- Updated: Antigravity CLI 配置文件地图与调优项

## [2026-12-06] ingest | AIStudio2API 的账户状态与 Windows 远程续签
- Disposition: New
- Raw: raw/ai-coding-agents/2026-12-06-aistudio2api-verify-account-state-and-pairing.md
- Updated: 华为 GSpace 完成 Google AI Studio 账号设备验证
- Updated: Gemini 网页池反代项目对照与工具调用机制

## [2026-12-06] ingest | Gemini 网页池反代项目对照与工具调用机制
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-06-gemini-proxy-alternatives-for-real-chrome.md

## [2026-12-06] ingest | Google Gemini API CLI 与 AI Pro 四池 Neon 渠道
- Disposition: Update; Disputed
- Raw: raw/ai-coding-agents/2026-12-06-ai-studio-daily-quota-and-rate-limit-page.md

## [2026-12-06] ingest | uv-bun 多目标网关更新器：三服务接入与安全替换
- Disposition: New
- Raw: raw/ai-coding-agents/2026-12-06-uv-bun-gateway-updater-implementation.md

## [2026-12-06] ingest | AIStudio2API 验证收尾与进程形态
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-06-aistudio2api-verify-completion-and-process-topology.md

## [2026-12-06] ingest | AIStudio2API 双进程运行手册
- Disposition: New
- Raw: raw/ai-coding-agents/2026-12-06-aistudio2api-dual-process-runbook.md

## [2026-12-06] ingest | ICM Architect：用文件夹结构组织 agent 工作的 skill
- Disposition: New
- Raw: raw/agent-tooling/2026-12-06-icm-architect-repo-and-paper.md

## [2026-12-06] ingest | ICM 工作区与 LLM Wiki 的分工
- Disposition: New
- Raw: raw/llm-wiki/2026-12-06-karpathy-llm-wiki-skill-protocol.md; raw/agent-tooling/2026-12-06-icm-architect-repo-and-paper.md
- Updated: ICM Architect：用文件夹结构组织 agent 工作的 skill; Karpathy LLM Wiki 模式

## [2026-12-06] ingest | OMP v19.4.6 release notes：压缩切换、agent.db 写锁、分支图与 /tan 报告
- Disposition: Update
- Raw: raw/omp/2026-12-06-omp-19-4-6-release-notes.md
- Updated: OMP Compaction Methods & History URI Tool Support; OMP agent.db 与 history.db：存储职责、表归属与索引级损坏修复; OMP 会话内导航：/branch 与 /tree; OMP /tan：后台 fork 分身命令

## [2026-12-06] ingest | 家庭 Wi-Fi 与光猫诊断手册
- Disposition: New
- Raw: raw/home-network/2026-12-06-home-wifi-ont-diagnosis-session.md


## [2026-12-06] ingest | pstack 近期新增能力（0.15.43–0.15.51）：Antigravity 适配、/no-prose、/reframe 与开工前三件套
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-06-pstack-0-15-51-additions-and-antigravity.md
- Updated: pstack 技能地图与行为; pstack 移植版生态全景; pstack 形式化验证工具链：TLA+、TLC 与 statechart


## [2026-12-07] ingest | omp-kit-companion 0.2.177 资产清点、筛选清单与禁用依据
- Disposition: New; Update
- Raw: raw/omp-extensibility/2026-12-07-omp-kit-companion-0-2-177-audit.md
- Updated: OMP Git 插件升级与本地筛选; OMP 社区 TTSR 规则资源与筛选; OMP 扩展自动加载机制

## [2026-12-07] ingest | Web 信息源变更后的增量采集设计
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-12-07-github-copilot-changelog-collector-repair.md
- Updated: 配置清单类 skill 的证据复用与确定性检查

## [2026-12-07] ingest | AIStudio2API 的账户状态与 Windows 远程续签
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-07-aistudio2api-verification-community-signals.md; raw/ai-coding-agents/2026-12-07-aistudio2api-windows-cdp-import-and-runner-guard.md
- Updated: 华为 GSpace 完成 Google AI Studio 账号设备验证; AIStudio2API 双进程运行手册（WSL 服务端 + Windows 续签客户端）

## [2026-12-08] ingest | pstack 执行记录、抗压缩与跨会话恢复
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-08-pstack-execution-records-and-recovery.md
- Updated: pstack 技能地图与行为

## [2026-12-08] ingest | OMP Antigravity 兼容扩展与 12-07 上游状态
- Disposition: Update
- Raw: raw/omp-auth/2026-12-08-omp-antigravity-dec7-state-and-429-ab-probe.md; raw/ai-coding-agents/2026-12-08-antigravity-acp-bridges-audit-and-adoption.md; raw/omp-extensibility/2026-12-08-antigravity-extensions-implementation-and-babel-fix.md; raw/agent-tooling/2026-12-08-evidence-and-restatement-discipline.md
- Updated: OMP `antigravity-cli`：把 Google Antigravity CLI 包装成 ACP provider; OMP Hooks vs Extensions; Antigravity 第三方客户端与 ACP 桥接对照; 配置与代码任务的范围控制、恢复与验证

## [2026-12-08] ingest | agy 1.5.25 运行时隔离边界与 OMP 19.4.8 ACP 源码深层对照
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-08-agy-1-5-25-agent-hooks-and-bridge-safety.md; raw/omp-auth/2026-12-08-omp-19-4-8-antigravity-host-and-schema-gaps.md; raw/omp-extensibility/2026-12-08-omp-registertool-essential-loadmode.md
- Updated: Antigravity CLI 配置文件地图与调优项; Antigravity CLI 权限模式与默认免确认配置; OMP `antigravity-cli`：把 Google Antigravity CLI 包装成 ACP provider; Antigravity 第三方客户端与 ACP 桥接对照; OMP Hooks vs Extensions

## [2026-12-08] ingest | /shake 触发 antigravity-cli 账本失配与单条 prompt 64K token 截断
- Disposition: Update
- Raw: raw/omp-auth/2026-12-08-omp-shake-antigravity-ledger-reseed-and-truncation.md; raw/ai-coding-agents/2026-12-08-agy-single-prompt-64k-cap-and-channel-gaps.md
- Updated: OMP Shake 机制; OMP `antigravity-cli`：Antigravity CLI 的 ACP provider; Antigravity CLI 用量查询与配额/许可证错误分层

## [2026-12-08] ingest | OMP 19.4.9：按使用行为看变化
- Disposition: New; Update
- Raw: raw/omp/2026-12-08-omp-19-4-9-release-notes.md
- Updated: OMP `antigravity-cli`：把 Google Antigravity CLI 包装成 ACP provider; OMP Hooks vs Extensions; OMP 内置 slash 命令全表（v18.1.10 快照 82 条；2026-10-10 当前 blob core registry 85 条）; OMP Compaction Methods & History URI Tool Support

## [2026-12-08] ingest | OMP 19.4.8 配置项增量、本机变动与 19.4.9 预告
- Disposition: New; Update
- Raw: raw/omp-config/2026-12-08-omp-19-4-8-config-delta-and-consumers.md; raw/omp/2026-12-08-omp-19-4-9-release-notes.md
- Updated: OMP 配置键全量清单、指纹与凭据遮蔽边界; 配置清单类 skill 的证据复用与确定性检查

## [2026-12-08] ingest | GitHub Copilot 2026 年 12 月 Changelog 与周边定价动态
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-12-08-info-tracker-run-and-copilot-changelog.md
- Updated: Web 信息源变更后的增量采集设计

## [2026-12-08] ingest | OpenCode v2.4.6：原生音视频读取、媒体恢复与企业禁用远程配对
- Disposition: New
- Raw: raw/opencode/2026-12-08-opencode-2-4-6-release-notes.md

## [2026-12-08] ingest | Plannotator 0.29.23–0.29.26 变更汇总
- Disposition: New; Update
- Raw: raw/herdr-plannotator/2026-12-08-plannotator-0-29-23-to-0-29-26.md
- Updated: Plannotator agent tool 注入与 Quick Labels 机制; Plannotator Inbox 与 OMP 接通

## [2026-12-08] ingest | Claude Code v2.1.339 发布变更要点
- Disposition: New
- Raw: raw/ai-coding-agents/2026-12-08-claude-code-2-1-339-release-notes.md

## [2026-12-08] ingest | FreeHand：极简模型接口、宿主自愈基建与模型档位边界
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-08-microsoft-freehand-repo-and-issues.md; raw/ai-coding-agents/2026-12-08-freehand-paper-2612-02442.md
- Updated: AI Coding Agent 对比：真正独特优势（19 家）

## [2026-12-08] ingest | 更正 FreeHand calltrace 目录边界表述
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-08-microsoft-freehand-repo-and-issues.md
- Updated: FreeHand：极简模型接口、宿主自愈基建与模型档位边界; AI Coding Agent 对比：真正独特优势（19 家）

## [2026-12-08] ingest | 红魔系客户端 UA 白名单加密订阅的解密与维护
- Disposition: Update
- Raw: raw/proxy-ops/2026-12-08-subscription-cert-expiry-and-diagnostics.md

## [2026-12-08] ingest | 设置门控工具热更新与配置写入归一化
- Disposition: New
- Raw: raw/omp-config/2026-12-08-settings-gated-tools-live-reconcile.md
- Updated: OMP 配置语义手册; OMP 实验性上下文管理与 OpenCode DCP 对比

## [2026-12-08] ingest | checkpoint/rewind 的分支语义与前缀缓存
- Disposition: New
- Raw: raw/omp-config/2026-12-08-checkpoint-rewind-branch-semantics.md
- Updated: OMP 配置语义手册; OMP Turn、Run 与中途消息投递模式; OMP 实验性上下文管理与 OpenCode DCP 对比

## [2026-12-08] ingest | 收尾续行机制与各自限制
- Disposition: New
- Raw: raw/omp-turn/2026-12-08-continuation-mechanisms-and-limits.md
- Updated: OMP Turn、Run 与中途消息投递模式

## [2026-12-08] ingest | 指令文件的结构审计：字节位置、跨文件冲突与拦截分流
- Disposition: New; Update
- Raw: raw/harness-engineering/2026-12-08-claude-md-antipatterns-and-instruction-precedence.md; raw/harness-engineering/2026-12-08-watchdog-compaction-and-send-path-closure.md; raw/omp-ttsr/2026-12-08-git-rollback-and-cya-rules.md
- Created: 指令文件的结构审计：字节位置、跨文件冲突与拦截分流
- Updated: Agent 多轮表达一致性规则与 CLAUDE.md 跨机器配置手册; Watchdog Review Design; TTSR 规则可靠性与误报案例; Antigravity CLI 全局规则：候选路径、@ 引用语义与两个尺寸上限
- 要点：`CLAUDE.md` 由 351 行/38,122 bytes 改为 94 行/19,688 bytes，`agy` 24,000 bytes 截断（落第 182 行）消失，余量 4,312 bytes；表达类小节原占 17,966 bytes（47.1%），审批与行动边界压在 75.7%-82.7%；否定密度 74/194 行（38.1%），单行最长 809 字符。`WATCHDOG.md` 由 205 行/19,061 bytes 压到 59 行/9,239 bytes，发送门槛前置，顺序短路的收尾互吞与「暂存未发不算已提醒」两处修复；审查模型为 `sensenova/glm-5.3:low`（config.yml 第 91 行）。跨文件冲突 6 处，含 Ponytail 跳过项尾巴与 25 组禁用词 25/18 不一致。新增两条 TTSR 规则覆盖 `git` 回滚/`--no-verify` 与免责短语/`<br>`，正则补齐 Git 全局选项与 `git checkout .`；15 正/11 负由 Python `re` 跑全，Bun 仅做编译与 3 个场景抽查；此类规则是命中后注入提醒，不是硬阻断。

## [2026-12-08] ingest | OMP 工具表面可见性：三种入口与配置组合
- Disposition: New; Update
- Raw: raw/omp-tools/2026-12-08-tool-surface-visibility-matrix.md
- Created: OMP 工具表面可见性：三种入口、配置组合与中途开启边界
- Updated: OMP 配置语义手册; OMP 19.1.1–19.0.1 配置项增量; OMP xd:// 虚拟协议全集与选择性提交 ChangeJournal

## [2026-12-08] ingest | Herdr TUI 发布节奏与 preview 通道
- Disposition: New; Update
- Raw: raw/herdr-plannotator/2026-12-08-herdr-tui-release-cadence-and-preview-diff.md
- Updated: Herdr App、herdr-core 与手机

## [2026-12-09] ingest | 状态栏段、预设与生效门
- Disposition: New; Update
- Raw: raw/omp-config/2026-12-09-omp-19-4-9-status-line-segments-and-presets.md
- Created: 状态栏段、预设与生效门
- Updated: OMP 状态栏 cost 段的三段金额组成

## [2026-12-09] ingest | Herdr、Orca 与 Multica：定位、用户画像与开箱真实功能差距
- Disposition: New; Update
- Raw: raw/herdr-plannotator/2026-12-09-herdr-app-core-mods-and-security.md; raw/agent-development-environments/2026-12-09-orca-v1-4-300-surfaces-bots-computer-use.md; raw/software-factory/2026-12-09-multica-v0-14-3-governance-limits-and-license.md
- Updated: AI Software Factory 概念与真工厂短名单; Herdr App、herdr-core 与手机：产品关系和终端访问; T3 Code、Orca 与 Herdr TUI 的运行形态和本地化边界

## [2026-12-09] ingest | 中文社区转述的 poteto 提示词与 pstack 技能映射
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-09-poteto-prompt-plays-wechat-laojin.md; raw/ai-coding-agents/2026-12-09-poteto-engineering-plays-wechat-bocai.md; raw/ai-coding-agents/2026-12-09-pstack-principle-dirs-and-eval-playbook.md
- Updated: pstack 技能地图与行为

## [2026-12-09] ingest | LLM 出图的作者模型：archify 3.3 与 visual-explainer 0.16.0 版本演进
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-09-amwth-archify-ve-version-updates.md
- Updated: LLM 出图的作者模型：diagram-design、archify、answer-me-with-html 与 visual-explainer

## [2026-12-09] ingest | Markdown 到 HTML 的两条渲染路线：OINK 1.9 与 answer-me-with-html
- Disposition: New
- Raw: raw/agent-tooling/2026-12-08-vonng-md-vs-html-oink-1-9.md; raw/agent-tooling/2026-12-09-oink-1-9-components-reference.md
- Created: Markdown 到 HTML 的两条渲染路线：OINK 1.9 与 answer-me-with-html

## [2026-12-09] ingest | AIStudio2API v0.3.18 升级验收、续签恢复与网页池实测容量
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-09-aistudio2api-upgrade-renewal-and-verification.md; raw/ai-coding-agents/2026-12-09-gemini-web-pool-measured-usage.md; raw/proxy-ops/2026-12-09-ai-studio-domain-routing-and-agy-group.md
- Created: Gemini 网页池额度：官方口径、社区估算与本机实测修正
- Updated: uv-bun 多目标网关更新器：三服务接入与安全替换; AIStudio2API 双进程运行手册（WSL 服务端 + Windows 续签客户端）; AIStudio2API 的账户状态与 Windows 远程续签; Gemini 网页池反代项目对照与工具调用机制; 域名定向代理规则：把指定域名固定到代理组; Google Gemini API CLI 与 AI Pro 四池 Neon 渠道
- 要点：uv-bun 修复 curl/gh 超时与 v0.3.18 STOPPED 验收；Windows 续签 403 通过重配对恢复；AI Studio 9 个域名改走 agy；最小请求仍触发 verify-account；本机 8 天约 405 次、约 5,000 万输入 tokens，按同强度折算 30 天的估算修正社区月估。

## [2026-12-10] ingest | no material: raw/omp-config/2026-12-10-omp-status-line-compaction-count.md
- Disposition: No material

## [2026-12-10] ingest | Oxylabs 官方 MCP 与 OMP 内置/现有搜索的取舍
- Disposition: New
- Raw: raw/mcp-servers/2026-12-10-oxylabs-mcp-web-api-capabilities-and-pricing.md
- Created: Oxylabs 官方 MCP 与 OMP 内置/现有搜索的取舍

## [2026-12-10] ingest | OMP 19.4.9–19.4.11 配置增量、本机应用与基线教训
- Disposition: New; Update
- Raw: raw/omp-config/2026-12-10-omp-19-4-9-to-19-4-11-config-delta-and-local-apply.md; raw/omp/2026-12-10-omp-19-4-10-and-19-4-11-release-notes.md
- Created: OMP 19.4.9–19.4.11 配置增量、本机应用与基线教训; OMP 19.4.10–19.4.11：按使用行为看变化
- Updated: OMP 19.4.8 配置项增量、本机变动与 19.4.9 预告; OMP 配置键全量清单、指纹与凭据遮蔽边界; OMP retry 预算与 fallback 链语义

## [2026-12-10] ingest | OMP google-ai-ultra 白名单通道与 antigravity-cli 现状
- Disposition: Update
- Raw: raw/omp-auth/2026-12-10-omp-google-ai-ultra-and-antigravity-cli-status.md
- Updated: OMP `antigravity-cli`：Antigravity CLI 的 ACP provider; Antigravity 第三方客户端政策、执行范围与计费边界

## [2026-12-10] ingest | Stencil Spotlight 访问门槛与候补状态
- Disposition: Update
- Raw: raw/omp-config/2026-12-10-stencil-spotlight-access-and-pricing-boundary.md
- Updated: Stencil Spotlight：工具输出的相关性评分

## [2026-12-10] ingest | info-tracker 300 秒超时与手工增量降级
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-10-info-tracker-timeout-and-manual-incremental.md
- Updated: Web 信息源变更后的增量采集设计; 配置清单类 skill 的证据复用与确定性检查

## [2026-12-10] ingest | OMP 中 Gemini Web 模型的双通道机制与平台原生能力边界
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-10-gemini-web-native-capabilities-in-omp.md
- Created: wiki/ai-coding-agents/gemini-web-native-capabilities-in-omp.md
- Updated: Gemini 网页池反代项目对照与工具调用机制

## [2026-12-10] ingest | OMP antigravity-cli 的 bridge 工具配置面与 agy 1.5.28 二进制线索
- Disposition: Update
- Raw: raw/omp-auth/2026-12-10-antigravity-cli-bridge-tool-config.md
- Updated: OMP `antigravity-cli`：Antigravity CLI 的 ACP provider; Antigravity CLI 权限模式与默认免确认配置

## [2026-12-11] ingest | OMP 19.5.0：按使用行为看变化
- Disposition: New; Update
- Raw: raw/omp/2026-12-11-omp-19-5-0-release-notes.md
- Created: wiki/omp/release-19-5-0.md
- Updated: OMP 19.4.11 → 19.5.0 配置增量、源码消费与本机应用

## [2026-12-11] ingest | OMP 19.4.11 → 19.5.0 配置增量、源码消费与本机应用
- Disposition: Update
- Raw: raw/omp-config/2026-12-11-omp-19-5-0-config-delta-and-source-audit.md
- Created: wiki/omp-config/release-config-changes-19-5-0.md
- Updated: OMP 配置键全量清单、指纹与凭据遮蔽边界; Magic Edit：主模型描述、辅助模型修改

## [2026-12-11] ingest | OMP web_search 20 引擎冒烟、4 引擎质量对照与本机链调整
- Disposition: Update
- Raw: raw/omp-tips/2026-12-11-omp-web-search-provider-smoke-and-quality-bench.md
- Updated: OMP web search: provider 清单、fallback 与凭证来源

## [2026-12-11] ingest | OpenCLI、CLI-Anything、AnyCLI 与 OMP browser
- Disposition: New
- Raw: raw/agent-tooling/2026-12-11-opencli-cli-anything-anycli-and-omp-browser.md
- Created: wiki/agent-tooling/opencli-cli-anything-and-omp-browser.md

## [2026-12-11] ingest | 软件工厂应该低产出：Goedecke 的判断力优先论
- Disposition: New
- Raw: raw/software-factory/2026-12-11-goedecke-software-factories-low-output-volume.md
- Created: wiki/software-factory/low-output-volume-software-factory.md

## [2026-12-11] ingest | OmO 与 OpenCode 2：PR #10439 的加载适配与 v5.1.106 回执改名
- Disposition: Update
- Raw: raw/oh-my-openagent-omo/2026-12-11-omo-opencode-v2-load-and-5-1-106.md
- Updated: OMO 5.0：独立版（omo-ai）与插件版（oh-my-openagent）

## [2026-12-12] ingest | OMP 19.5.1 配置增量、TUI 可见性与 Mnemopi 向量阈值
- Disposition: New; Update
- Raw: raw/omp-config/2026-12-12-omp-19-5-1-config-delta-and-tui-editability.md
- Updated: OMP 配置键全量清单、指纹与凭据遮蔽边界; OMP cfg:// 配置解析：合并视图与 source 归属; Mnemopi 数据模型与 Recall/Reflect
- Created: wiki/omp-config/release-config-changes-19-5-1.md

## [2026-12-12] ingest | OMP 19.5.1 发布变化、技能首轮召回修复与 handoff 文件附接
- Disposition: New; Update
- Raw: raw/omp/2026-12-12-omp-19-5-1-release-and-handoff-attach.md
- Updated: OMP Mnemopi Auto-Recall 注入机制; OMP 内置 slash 命令全表（v18.1.10 快照 82 条；2026-10-10 当前 blob core registry 85 条）
- Created: wiki/omp/release-19-5-1.md

## [2026-12-12] ingest | info-tracker 采集器性能修复与上游增量
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-12-info-tracker-collector-performance.md; raw/agent-tooling/2026-12-12-info-tracker-upstream-release-and-pricing-delta.md
- Updated: Web 信息源变更后的增量采集设计; 配置清单类 skill 的证据复用与确定性检查; GitHub Copilot 2026 年 12 月 Changelog 与周边定价动态

## [2026-12-12] lint | 662 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 本轮 ingest 后按仓库要求运行 `python3 tools/wiki-check/check_evidence.py .`，全库报告 662 条 suspect、0 evidence error、0 unreferenced raw。另对本轮 10 篇新增/更新文章单独复跑同一脚本，得 21 条 suspect，全部对照 raw 上下文人工判定，未自动修改。
- 已知假阳性形态：产品版本号（`19.4.9`、`19.4.11`、`18.13.1`）、See Also 链接文本、raw 里 fenced code block 中的数字（`0.5`/`0.65`/`0.8`/`0.7`/`0.6`）、行号被截断（`1506-15`、`1149-11`、`2240-22` 等）、派生时间戳与耗时（`5.60`、`15.73`、`11.11`、`1.105`、`2026121`、`043208.17531`）、英文原文引号（`Toggle slow mode...` 等）。均能在对应 raw 正文或链接到的文章中定位，无实质证据错误。

## [2026-12-12] ingest | 2026 年 12 月前沿编码模型三维度多源对比（Gemini 4 / GPT Astra / GPT Sol）
- Disposition: New
- Raw: raw/ai-coding-agents/2026-12-12-gemini4-gpt6-astra-sol-multisource-eval.md
- Created: wiki/ai-coding-agents/frontier-coding-models-2026-12-comparison.md

## [2026-12-12] ingest | LLM 多准则模型评测框架：术语、邻近领域与混杂控制
- Disposition: New
- Raw: raw/agent-tooling/2026-12-12-llm-multicriteria-eval-methodology-refs.md
- Created: wiki/agent-tooling/llm-multicriteria-eval-framework.md

## [2026-12-12] lint | 662 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 本轮 2 篇新增文章单独复跑 `python3 tools/wiki-check/check_evidence.py . wiki/ai-coding-agents/frontier-coding-models-2026-12-comparison.md wiki/agent-tooling/llm-multicriteria-eval-framework.md`，结果 0 fidelity suspect、0 evidence error、0 unreferenced raw；全库维持 662 条既有 suspect，无新增。

## [2026-12-12] ingest | 长时间自主编码后的审查策略
- Disposition: New; Update
- Raw: raw/harness-engineering/2026-12-11-long-running-agent-review-primary-sources.md; raw/harness-engineering/2026-12-11-guided-review-tools-and-diff-ux.md; raw/harness-engineering/2026-12-11-trajectory-evidence-and-comprehension-debt.md; raw/ai-coding-agents/2026-12-12-poteto-matt-nightshift-review-workflows.md
- Created: wiki/harness-engineering/long-running-agent-review-strategies.md
- Updated: 文档、测验与 AI 代码库的认知债务; Verification Engineering：六级完成度与 maker/checker 工作流; pstack 执行记录、抗压缩与跨会话恢复; pstack 与 matt 的同场景选型

## [2026-12-12] ingest | Plannotator OMP 长审查实战手册
- Disposition: New; Update
- Raw: raw/herdr-plannotator/2026-12-12-omp-command-surface-and-probe-results.md; raw/herdr-plannotator/2026-12-12-config-callflow-default-diff-and-inbox-state.md
- Created: wiki/herdr-plannotator/plannotator-long-review-playbook.md
- Updated: Plannotator OMP 插件运行机制; Plannotator agent tool 注入与 Quick Labels 机制; Plannotator Inbox 与 OMP 接通; Plannotator 能标注哪些面

## [2026-12-12] ingest | Plannotator 配置改动、CallFlow 与默认 diff
- Disposition: Update
- Raw: raw/herdr-plannotator/2026-12-12-config-callflow-default-diff-and-inbox-state.md
- Updated: Plannotator agent tool 注入与 Quick Labels 机制; Plannotator Inbox 与 OMP 接通; Plannotator OMP 长审查实战手册

## [2026-12-12] lint | 668 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 本轮 10 篇新增/更新文章单独复跑 `python3 tools/wiki-check/check_evidence.py . <10 篇路径>`，得 24 条 suspect、0 evidence error、0 unreferenced raw；对照 raw 上下文逐条判定，均为既有假阳性形态：版本与日期（`19.2`、`19.2.1`、`0.29`、`0.15.43`、`0.15.51`、`2026-10-11`、`2026-12-03`、`2026-12-12`）、源码行号（`663`、`670`、`770`、`1071`、`1107`、`1148`）、工具版本（`13.0.2`、`24.21.0`）、See Also 链接文本与 raw 中已有的长引文。
- 全库从 662 条既有 suspect 增至 668 条，新增 6 条均为本轮更新文章的 `2026-12-12` 小节日期或 `0.29` 截断；2 篇新建文章在 scoped 报告中 0 suspect。

## [2026-12-12] ingest | Gemini Web2API：Windows Chrome Cookie 自动同步与恢复
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-12-gemini-web2api-chrome-cookie-sync-session.md
- Created: wiki/gateway-maintenance/gemini-web2api-chrome-cookie-sync.md
- Updated: Gemini 网页池反代项目对照与工具调用机制

## [2026-12-12] lint | 669 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 本轮 ingest 后运行 `python3 tools/wiki-check/check_evidence.py .`，全库 669 条 suspect、0 evidence error、0 unreferenced raw；较上一轮 668 条新增 1 条。
- 对新建与更新文章单独复跑同一脚本，得 2 条 suspect：`0.1`（raw 侧写在 fenced code block 里的常量 `STARTUP_DELAY_MIN = 0.1`）与 `2026-04`（反代文章既有的 AIstudioProxyAPI 停更时间，属已有条目）。均对照 raw 上下文判定为假阳性，未自动修改。

## [2026-12-12] ingest | Gemini Web2API：Windows Chrome Cookie 自动同步与恢复
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-12-gemini-web2api-rotate-probe-and-vdesktop.md

## [2026-12-12] lint | 669 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 本轮更新后运行 `python3 tools/wiki-check/check_evidence.py .`，全库 669 条 suspect、0 evidence error、0 unreferenced raw，较上一轮无新增。
- 对 `wiki/gateway-maintenance/gemini-web2api-chrome-cookie-sync.md` 单独复跑，仅余既有的 `0.1`（第一份 raw fenced code block 中的 `STARTUP_DELAY_MIN = 0.1`），新增的接口边界、SHA-256 前缀与时间线均为 0 suspect。

## [2026-12-12] ingest | 100x-engineer-skill 与 pstack / ub-mode 三层验证对照
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-12-100x-engineer-skill-source-and-sandbox-probe.md
- Created: wiki/ai-coding-agents/100x-engineer-skill-and-pstack-ub-comparison.md
- Updated: pstack 移植版生态全景

## [2026-12-12] ingest | 软件工厂应该低产出：Goedecke 的判断力优先论
- Disposition: Update
- Raw: raw/software-factory/2026-12-12-ryo-lu-interview-and-agile-death-commentary.md

## [2026-12-12] lint | 676 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 本轮新增与更新后运行 `python3 tools/wiki-check/check_evidence.py .`，全库 676 条 suspect、0 evidence error、0 unreferenced raw（较上一轮 669 条新增 7 条）。
- 对本轮涉及的 3 篇文章单独复跑同一脚本，`pstack-ports-landscape.md` 为 0 suspect，`100x-engineer-skill-and-pstack-ub-comparison.md` 的 5 条（`2026-11-23`、`2026-12-11`、`2026-12-09`、`0.1`、`1.2`）与 `low-output-volume-software-factory.md` 的 2 条（`2026-12`、`2026-12-12`）均对照 raw 上下文判定为 ISO 时间戳前缀、版本号/耗时截断及小节日期假阳性，未自动修改。

## [2026-12-12] ingest | Software Factory 防 Slop、验证边界与 Trash Mountain 教训
- Disposition: New
- Raw: raw/software-factory/2026-11-23-dex-horthy-12-rules-software-factory-no-slop.md; raw/software-factory/2026-11-17-armin-mario-writing-code-that-doesnt-suck.md; raw/software-factory/2026-11-24-steve-yegge-escape-from-trash-mountain.md

## [2026-12-12] ingest | OMP Mnemopi Consolidation 生命周期
- Disposition: Update
- Raw: raw/omp-mnemopi/2026-12-12-mnemopi-degrade-forget-and-prompt-audit.md

## [2026-12-13] ingest | OMP 19.6.0 版本综述
- Disposition: New
- Raw: raw/omp/2026-12-13-omp-19-6-0-release-notes.md
- Created: wiki/omp/release-19-6-0.md

## [2026-12-13] ingest | OMP 19.6.0 配置增量、/precise 门控与 Shake 配对折叠
- Disposition: New; Update
- Raw: raw/omp-config/2026-12-13-omp-19-6-0-config-precise-and-shake-audit.md
- Created: wiki/omp-config/release-config-changes-19-6-0.md; wiki/omp-modes/precise-mode-and-corner-cut-gating.md
- Updated: wiki/omp-config/config-key-census.md; wiki/omp-config/compaction-methods-and-history-uri.md

## [2026-12-13] ingest | GitHub Copilot 决策模型公开预览、本机实测与 OpenCode Go 价格变更
- Disposition: Update
- Raw: raw/copilot-gateway/2026-12-13-copilot-decision-models-ga-preview-and-live-check.md
- Updated: wiki/copilot-gateway/systemone-route-judge-chain-and-omp-config.md; wiki/copilot-gateway/copilot-changelog-2026-12.md

## [2026-12-13] ingest | Copilot 决策模型的计费信号：目录 0 单价与预览期额度实测
- Disposition: New; Update
- Raw: raw/copilot-gateway/2026-12-13-copilot-decision-models-billing-signals-and-quota-probe.md; raw/ai-coding-agents/2026-12-13-decision-models-community-reputation.md
- Created: wiki/copilot-gateway/copilot-decision-models-billing.md; wiki/ai-coding-agents/decision-models-reputation.md
- Updated: wiki/ai-coding-agents/copilot-decisions-model-identity.md; wiki/copilot-gateway/systemone-route-judge-chain-and-omp-config.md; wiki/copilot-gateway/copilot-changelog-2026-12.md

## [2026-12-13] ingest | OMP 七面交互清单：omp-configs 扩展与 19.6.0 实际抽取
- Disposition: New; Update
- Raw: raw/omp-config/2026-12-13-omp-configs-seven-surfaces-upgrade.md; raw/omp-config/2026-12-13-omp-interaction-surfaces-inventory.md
- Created: wiki/omp-config/keybindings-and-mentions.md
- Updated: wiki/agent-tooling/config-inventory-skill-maintenance.md; wiki/omp-slash-commands/builtin-slash-commands.md; wiki/omp-commands/cli-subcommands-reference.md

## [2026-12-13] ingest | OMP 命令的等价与不等价
- Disposition: New; Update
- Raw: raw/omp-tips/2026-12-13-omp-command-semantics-source-audit.md
- Created: wiki/omp-slash-commands/command-equivalents-and-semantics.md
- Updated: wiki/omp-config/config-semantics.md

## [2026-12-13] ingest | omp:// 与 vault:// 的内部协议细节
- Disposition: Update
- Raw: raw/omp-tips/2026-12-13-omp-command-semantics-source-audit.md
- Updated: wiki/omp-tools/builtin-tools-and-internal-urls.md; wiki/omp-modes/modes-and-magic-keywords.md

## [2026-12-13] ingest | AIStudio2API 的账户状态与 Windows 远程续签
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-13-aistudio2api-camoufox-control-and-dbsc-vs-aistudio-strategy.md
- Updated: Gemini Web2API：Windows Chrome Cookie 自动同步与恢复; AIStudio2API 双进程运行手册（WSL 服务端 + Windows 续签客户端）

## [2026-12-13] ingest | 全局 CLAUDE.md 与 WATCHDOG.md 编码规则外置、@ 导入实测与可读性审查
- Disposition: Update
- Raw: raw/harness-engineering/2026-12-13-claude-md-watchdog-split-and-at-import.md
- Updated: wiki/harness-engineering/instruction-file-structure-and-attention-budget.md; wiki/harness-engineering/agent-expression-coherence-and-claude-md-rules.md; wiki/harness-engineering/watchdog-review-design.md

## [2026-12-13] ingest | pstack 与 mattpocock/skills 事后复盘与持续改进类 Skill 分层盘点
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-13-pstack-matt-retrospective-skills.md
- Updated: wiki/ai-coding-agents/pstack-vs-matt-skill-selection.md

## [2026-12-13] ingest | OpenCode v2 下的 OMO 替代方案与生态热度
- Disposition: New
- Raw: raw/opencode/2026-12-13-opencode-v2-omo-alternatives-survey.md
- Updated: wiki/opencode/opencode-v2-migration.md; wiki/ai-coding-agents/omo-native-vs-plugin.md

## [2026-12-13] ingest | HumanLayer 的 rpi 与 show-me：阶段化上下文与最小图形表达
- Disposition: New
- Raw: raw/ai-coding-agents/2026-12-13-humanlayer-skills-rpi-and-show-me.md

## [2026-12-13] ingest | HumanLayer 协作工作台：多机 daemon 与 WSL2 试用
- Disposition: New; Update
- Raw: raw/agent-development-environments/2026-12-13-humanlayer-monorepo-architecture-and-wsl-setup.md
- Updated: Herdr、Orca 与 Multica：定位、用户画像与开箱真实功能差距; T3 Code、Orca 与 Herdr TUI 的运行形态和本地化边界; pstack 执行记录、抗压缩与跨会话恢复

## [2026-12-13] ingest | OMO 与 OpenCode 的 provider、decision 与 MCP 按 OMP 4140 统一
- Disposition: Update
- Raw: raw/opencode/2026-12-13-opencode-v2-provider-decision-and-mcp-schema.md; raw/oh-my-openagent-omo/2026-12-13-omo-native-provider-and-api-boundary.md; raw/harness-engineering/2026-12-13-cross-host-mcp-schema-and-parity.md
- Updated: OpenCode V2 迁移：发布、破坏变更与本机兼容性; OMO 5.0：独立版（omo-ai）与插件版（oh-my-openagent）; omo native 合法 agent 名册与配置三层; GPT-6 Luna 与 Sol（8787 Copilot 网关）三宿主接入记录; 多宿主 MCP 配置、验证阶梯与凭据事故; Jev 在 OMP、Codex、OpenCode 的现成集成盘点; Copilot 网关 systemone 路由与 OMP judge 主备链接入; OMP 配置语义手册; pstack 在 OMP 的角色模型配置与档位边界; Gemini Thought Summaries 与 OMP reasoning_text 回传链路

## [2026-12-13] ingest | 配置清单 skill 的静态来源抽取与版本化证据
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-13-omo-opencode-config-skill-upgrade.md
- Updated: 配置清单类 skill 的证据复用与确定性检查

## [2026-12-13] ingest | 占位符脱敏与 gitleaks 允许清单的整值边界
- Disposition: New; Update
- Raw: raw/agent-auth-boundary/2026-12-13-env-placeholder-whole-value-redaction-and-gitleaks-allowlist.md
- Created: Agent 配置的脱敏与扫描边界

## [2026-12-13] ingest | pstack 技能地图与行为（backnotprop/pstack@25abb38）
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-13-pstack-recall-ketchup-current-skills.md
- Updated: pstack 执行记录、抗压缩与跨会话恢复

## [2026-12-13] ingest | System Design 与 Software Architecture 的界线及代表流派
- Disposition: New
- Raw: raw/software-architecture/2026-12-13-system-design-vs-software-architecture-schools.md

## [2026-12-13] ingest | antigravity-cli 的 150000 字节重放上限：五类触发路径与恢复语义
- Disposition: New; Update
- Raw: raw/omp-auth/2026-12-13-antigravity-replay-limit-15-hit-taxonomy.md
- Raw: raw/omp-extensibility/2026-12-13-provider-hooks-stream-and-api-keyed-consumers.md
- Created: antigravity-cli 的 150000 字节重放上限：五类触发路径与恢复语义
- Updated: OMP `antigravity-cli`：把 Google Antigravity CLI 包装成 ACP provider
- Updated: OMP Hooks vs Extensions

## [2026-12-14] ingest | ICM Architect：用文件夹结构组织 agent 工作的 skill
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-08-hidden-logic-lab-icm-architect-review.md; raw/agent-tooling/icm-architect-traction-and-field-guide.md

## [2026-12-14] ingest | OMP 19.6.1 版本综述与配置增量
- Disposition: New; Update
- Raw: raw/omp/2026-12-14-omp-19-6-1-release-and-tui-markdown.md
- Raw: raw/omp-config/2026-12-14-omp-19-6-1-config-delta-and-modelpreset.md
- Created: OMP 19.6.1 版本综述：模型预设隔离、共享工作树子代理、TUI 指令块与 `wait.watchdog` 缺码考证
- Created: OMP 19.6.0 → 19.6.1 配置增量与消费方核查
- Updated: Markdown 标题的 TUI 渲染：彩色 ### 的来源与两种消除方式
- Updated: OMP 内建工具全集、会话暴露边界与内部地址空间
- Updated: OMP 内置 slash 命令全表（v18.1.10 快照 82 条；2026-10-10 当前 blob core registry 85 条；19.6.0 registry 95 条）

## [2026-12-14] ingest | OMP 本地英文语音输入部署手册与原生语音全景对照
- Disposition: New; Update
- Raw: raw/omp/2026-12-14-fluid-speech-pro-github-install-and-docker-audio.md; raw/omp/2026-12-14-omp-voice-architecture-and-benchmarks.md
- Created: OMP 本地英文语音输入部署手册（无 Hugging Face / Docker Desktop Hyper-V）
- Created: OMP 原生语音架构、模型评测与 Windows Voice Access 对照
- Updated: OMP /model 内置端侧模型目录（local-inference）

## [2026-12-14] ingest | 面向 Agent 的语言演化与人类代码审美分裂
- Disposition: New
- Raw: raw/software-factory/2026-12-13-ronacher-a-language-for-nobody.md; raw/opencode/2026-12-14-opencode-rust-clients-rune-and-native.md

## [2026-12-14] ingest | OpenCode V2 迁移：发布、破坏变更与本机兼容性
- Disposition: Update
- Raw: raw/opencode/2026-12-14-opencode-rust-clients-rune-and-native.md

## [2026-12-14] ingest | AI 网络攻击与传统企业的灾备工程护城河
- Disposition: New
- Raw: raw/software-factory/2026-12-13-goedecke-ai-cyberattacks-good-for-engineers.md

## [2026-12-14] ingest | 2026 年 12 月前沿编码模型三维度多源对比（Gemini 4 / GPT Astra / GPT Sol）
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-13-vonng-gpt-astra-63-shock-and-release-facts.md

## [2026-12-14] ingest | 科研界的“龙骑士时代”与 25 位菲尔兹奖得主《严重错位》声明
- Disposition: New
- Raw: raw/harness-engineering/2026-11-16-tilloy-dragon-riders-and-fields-medalists-declaration.md

## [2026-12-14] ingest | OMP 语音输出：纯本地中文播报的可行路径与引擎选择
- Disposition: New; Update
- Raw: raw/omp/2026-12-14-omp-voice-output-local-chinese-tts.md
- Created: OMP 语音输出：纯本地中文播报的可行路径与引擎选择
- Updated: OMP 原生语音架构、模型评测与 Windows Voice Access 对照

## [2026-12-14] ingest | AIStudio2API 的账户状态与 Windows 远程续签
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-14-aistudio2api-verify-pass-models-and-smoke.md
- Updated: AIStudio2API 双进程运行手册（WSL 服务端 + Windows 续签客户端）; Gemini 网页池反代项目对照与工具调用机制

## [2026-12-14] ingest | AIStudio2API v0.4.0 全量设置参考与单账号配置取舍
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-14-aistudio2api-v040-settings-and-config-source.md
- Created: AIStudio2API v0.4.0 全量设置参考与单账号配置取舍
- Updated: AIStudio2API 双进程运行手册（WSL 服务端 + Windows 续签客户端）; AIStudio2API 的账户状态与 Windows 远程续签

## [2026-12-14] ingest | Google AI Pro 权益的 Coding Agent 集成与通用 LLM Provider 边界
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-14-google-ai-pro-agent-integration-and-colab-ai.md
- Created: Google AI Pro 权益的 Coding Agent 集成与通用 LLM Provider 边界
- Updated: Google AI 套餐权益目录：Pro 相对免费与 Plus 解锁什么

## [2026-12-14] ingest | AIStudio2API 双进程运行手册（WSL 服务端 + Windows 续签客户端）
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-14-aistudio2api-usage-quota-and-argon-omp-config.md
- Updated: Google Gemini API CLI 与 AI Pro 四池 Neon 渠道; Gemini 网页池额度：官方口径、社区估算与本机实测修正

## [2026-12-14] ingest | ub-mode 配套工具：安装、升级与项目运行方式
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-14-ub-mode-tools-tslp-v2-break-and-mutator-symlink.md
- Updated: OMP 扩展测试与本地质量工具链的五个实际约束

## [2026-12-14] ingest | 配置清单类 skill 的证据复用与确定性检查
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-14-info-tracker-and-tern-ci-regressions.md
- Updated: Web 信息源变更后的增量采集设计

## [2026-12-14] ingest | tokscale provider_overrides 补价与未上架模型口径
- Disposition: New
- Raw: raw/tokscale/2026-12-14-provider-overrides-and-unlisted-fast-pricing.md

## [2026-12-15] ingest | Gemini 网页池反代项目对照与工具调用机制
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-15-gemini-web2api-go-v4350-release-and-commits.md

## [2026-12-15] ingest | AIStudio2API 双进程运行手册（WSL 服务端 + Windows 续签客户端）
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-15-aistudio2api-argon-removal-404-and-omp-cleanup.md
- Updated: Google Gemini API CLI 与 AI Pro 四池 Neon 渠道

## [2026-12-15] lint | 707 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 本轮写入 2 份 raw 并更新 3 篇 wiki 后运行 `python3 tools/wiki-check/check_evidence.py .`，全库 707 fidelity suspect(s)、0 evidence error(s)、0 unreferenced raw file(s)。
- 对本次改动的 3 篇文章单独复跑：`aistudio2api-dual-process-runbook.md` 为 0 suspect；`gemini-web-reverse-proxy-ecosystem.md` 仅余既有 `2026-04`、`2026-12-14`；`google-gemini-api-cli-and-neon-channels.md` 仅余既有 8 项；本轮新增内容为 0 suspect。

## [2026-12-15] ingest | Rusty Teams：架构、功能对齐与性能边界
- Disposition: New
- Raw: raw/rusty-teams/2026-12-15-repo-readme-roadmap-and-releases.md; raw/rusty-teams/2026-12-15-performance-issues-and-teams-ram-baseline.md

## [2026-12-15] ingest | a7S Builder：Cloudflare AI SaaS 模板底座的源码深度、商业结构与首发边界
- Disposition: New
- Raw: raw/agent-tooling/2026-12-15-a7s-builder-repo-startmd-and-issues.md; raw/agent-tooling/2026-12-15-saas-starter-ecosystem-comparison.md

## [2026-12-15] ingest | Agent 时代的 SaaS 与 Cloudflare 建站模板格局（2026-12）
- Disposition: New
- Raw: raw/agent-tooling/2026-12-15-saas-starter-ecosystem-comparison.md; raw/agent-tooling/2026-12-15-a7s-builder-repo-startmd-and-issues.md

## [2026-12-15] lint | 707 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 2 份 `raw/agent-tooling/` 与 2 篇 `wiki/agent-tooling/` 后运行 `python3 tools/wiki-check/check_evidence.py .`，全库 `707 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)`。
- 单独复核新增两篇：`wiki/agent-tooling/a7s-builder.md` 与 `wiki/agent-tooling/agent-era-saas-starter-landscape.md` 均为 `0 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)`。

## [2026-12-15] ingest | Home Repo 模式与 agc 仓库架构对照
- Disposition: New
- Raw: raw/harness-engineering/2026-11-12-matt-pocock-home-repo-pattern.md; raw/ai-coding-agents/2026-12-15-mattpocock-grilling-skill-and-frontier-protocol.md

## [2026-12-15] ingest | mattpocock/skills：两轴分类的工程 skill 集
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-15-mattpocock-grilling-skill-and-frontier-protocol.md

## [2026-12-15] ingest | no material: raw/agent-development-environments/orca-minimal-quickstart-liuxiaopai.md
- Disposition: No material

## [2026-12-15] ingest | Copilot 网关 Auto/Fusion 选模探测、Max 退役与历史日志断电自愈
- Disposition: New; Update
- Raw: raw/copilot-gateway/2026-12-15-fusion-max-retirement-and-probe-history-healing.md; raw/copilot-gateway/2026-12-15-auto-fusion-coverage-probe-and-standard-path.md
- Created: wiki/copilot-gateway/auto-fusion-probe-and-history-healing.md
- Updated: wiki/ai-coding-agents/copilot-fusion.md; wiki/ai-coding-agents/copilot-decision-routing.md
- 要点：记录 `hydrafusion-max` 退役与 59 份旧日志向后兼容边界（`8bc9cd2`）、`4142`/`4146` `2026-12-12.jsonl` 断电全 NUL 尾块根因与 `canHeal` 原子自愈规则、`copilot-backend-tester` 补齐 Fusion Standard 与 `pairingSourceForProbe` 重放隔离（`48e3328b`）、2026-12-15 单轮探测与 5 端口滚动重启覆盖实测（`mai-code-1.1-flash` 与 `gpt-6-astra` 分布）及长耗时 `pre-push` SSH 保活；同步级联更新 `copilot-fusion.md` 与 `copilot-decision-routing.md`

## [2026-12-15] ingest | Gemini 网页池额度：官方口径、社区估算与本机实测修正
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-15-aistudio-daily-quota-429-smaller-request-research.md
- Updated: Google Gemini API CLI 与 AI Pro 四池 Neon 渠道

## [2026-12-15] ingest | Antigravity 后端 responseModel 与路由后缀
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-15-antigravity-response-model-and-routing-suffixes.md
- Created: wiki/ai-coding-agents/antigravity-response-model-suffixes.md
- Updated: wiki/agy-config/model-variants-and-effort.md; wiki/tokscale/custom-pricing-provider-overrides.md
- 要点：本机 4 个会话 15 条 gen_metadata 记录 gemini-4-neon-b 与 MODEL_PLACEHOLDER_M532 同枚举；agy 1.5.31 与官方目录无此 ID；社区项目证实后端在 response_model 返回 serving-arm / routing 后缀；历史 gemini-3-flash-a/-b 对应 M132/M133 且同为 Gemini 3.5 Flash High；tokscale 剥离后缀按 google/gemini-4-neon 计价；-b 的确切含义无官方说明，B 版构建/路由通道为未验证推断。

## [2026-12-15] ingest | 全局 coding-rules.md 补齐静默吞错与诊断日志条款
- Disposition: New; Update
- Raw: raw/harness-engineering/2026-12-15-coding-rules-error-and-logging-clauses.md
- Updated: wiki/harness-engineering/instruction-file-structure-and-attention-budget.md; wiki/harness-engineering/agent-expression-coherence-and-claude-md-rules.md

## [2026-12-16] ingest | sip 休眠重连后的终端状态残留

- Disposition: New; Update
- Raw: raw/terminal-multiplexers/2026-12-16-sip-reconnect-terminal-reset.md
- Created: wiki/terminal-multiplexers/sip-reconnect-terminal-reset.md
- Updated: wiki/terminal-multiplexers/sip-v0.10.0-usage-reference.md
- 要点：休眠/断链自动重连到新 PTY 时只重置 pointer、未复位终端模式；Herdr 模式残留把鼠标与按键报告灌入新 zsh 造成乱码；systemd ExecStart 用 printf "\\033c" 启动前重置并验证；KillMode=process 下 herdr/OMP 存活；上游 sip issue #21。

## [2026-12-16] ingest | sip Worker engine 宽 Nerd 图标与 Maple Mono NFM 组合

- Disposition: Update
- Raw: raw/terminal-multiplexers/2026-12-16-sip-worker-engine-wide-nerd-glyph-aspect.md
- Updated: wiki/terminal-multiplexers/sip-worker-engine-host-font.md; wiki/terminal-multiplexers/sip-v0.10.0-usage-reference.md
- 要点：Worker engine 的 fillGlyph 第 505 行只做 X 轴缩放，使默认 NF 间距的 Maple Mono NF CN 宽图标纵向拉长；14px 像素测量与 webgl/canvas/dom 对照；Maple Mono NFM + Maple Mono NF CN 两级组合、Chrome 字体缓存与 chrome://restart、上游 webterm issue #8。

## [2026-12-16] lint | 707 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 2 份 raw、新建 1 篇 wiki 并更新 2 篇 wiki 后运行 `python3 tools/wiki-check/check_evidence.py .`，全库 707 fidelity suspect(s)、0 evidence error(s)、0 unreferenced raw file(s)。
- 本次新建 `sip-reconnect-terminal-reset.md` 与更新 `sip-v0.10.0-usage-reference.md` 未出现在 suspect 列表；`sip-worker-engine-host-font.md` 仅余既有「重启边界：两份服务的 KillMode」。

## [2026-12-16] ingest | Alibaba Open Code Review（ocr）：六阶段审查管线、双模式边界与本机接入
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-16-ocr-v1-14-14-local-run-and-timeout-config.md
- Updated: wiki/agent-tooling/alibaba-open-code-review.md
- 要点：v1.14.14 本机实测记录 `94f2359` 38s、`9a9a538` 50s、`c5d94ed` 66s；旧 8787 无监听与非流式 Plan 深推理双层超时根因及 `url=127.0.0.1:4140/v1`、`extra_body.reasoning.effort=low`、`timeout_sec=600` 修复；`ValidateTimeoutSec` 无 300 秒上限、`OCR_LLM_TIMEOUT` 仅当次覆盖、`ocr review` 无 `--no-plan`；17 份提示词、71 份规则、不自动读 `CLAUDE.md`/`AGENTS.md` 与按需读仓库 `AGENTS.md`；`c5d94ed` 3 条已核对源码的评论与 `./pull.sh` 同步结果。

## [2026-12-16] ingest | Alibaba Open Code Review（ocr）：六阶段审查管线、双模式边界与本机接入
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-16-ocr-cli-run-modes-and-flags.md
- Updated: wiki/agent-tooling/alibaba-open-code-review.md
- 要点：`ocr v1.14.14` 3 种核心模式（`review`/`scan`/`delegate`）、4 种目标范围（工作区快照/单提交/区间/经 skill PR 封装）、各模式关键旗标与互斥约束（`--analysis` 不可配 `--preview`/`--resume`/`sarif`、`--commit` 与 `--from/--to` 互斥、`--effort` 与 `--timeout` 倍数关系、`scan` 的 `--path`/`--batch`/阶段开关）、`--audience`/`--format` 输出与 `session` 子命令/`viewer` 默认 `localhost:5483`。

## [2026-12-16] ingest | Game-Anything：浏览器学习游戏与 Agent 训练环境
- Disposition: New
- Raw: raw/agent-tooling/2026-12-16-game-anything-repo-and-smoke-test.md
- Created: wiki/agent-tooling/game-anything-learning-game-harness.md

## [2026-12-16] ingest | OMP advisor fallback 链解析与 web 角色 effort 层级坑
- Disposition: Update
- Raw: raw/omp-config/2026-12-16-advisor-fallback-premature-revert-and-tui-silent-success.md
- Updated: wiki/omp-config/advisor-web-fallback-chain.md; wiki/omp-config/retry-budget-and-fallback-chain-semantics.md
- 要点：2026-12-16 真实回退在第二项 aistudio-local/gemini-4-hydrogen 成功（未走到 gpt-6.1-terra）；429 rpm 冷却 30000 ms 在 90.655 秒超时等待期间过期，maintainContext 无保护调用回切导致多撞一次 429；TUI 自 commit 0756e349b2 起吞掉 retry_fallback_succeeded。

## [2026-12-16] ingest | Windows 宿主用户级字体排查、Maple Mono 版本对照与锁定升级
- Disposition: New
- Raw: raw/wsl-windows/2026-12-16-windows-maple-font-audit-and-runonce-upgrade.md

## [2026-12-16] ingest | sip Worker engine 下使用宿主字体
- Disposition: Update
- Raw: raw/terminal-multiplexers/2026-12-16-sip-font-family-comma-prefix-persistence.md
- Updated: wiki/terminal-multiplexers/sip-worker-engine-host-font.md; wiki/terminal-multiplexers/sip-v0.10.0-usage-reference.md; wiki/terminal-multiplexers/ttyd-and-sip-side-by-side.md
- 要点：原版 sip CLI 无字体持久入口，但 worker.js firstFamily() 与 webterm.js Id() 均按逗号切分首名给内嵌 JetBrains 登记；--font-family 首项用 "'sip-ignore,x', 'Maple Mono NFM', 'Maple Mono NF CN', monospace" 让内嵌字体挂到 sip-ignore、CSS 回退命中宿主 NFM 与 CN；隔离 Chromium 四组对照 PNG SHA-256 与手动 setOptions 逐字节一致、控制台 0 错、DOM 平台字体命中 MapleMono-NFM/NF-CN；本机 sip.service 写入单行 ExecStart（含 printf "\\033c" 复位与 exec zsh -l），重启后 MainPID 1063981→1410012、KillMode=process、6 个 herdr/omp 进程存活、WS 首批输出 1b 63，Windows Chrome 目视正常；旧“去掉 --font-family + 页面 setOptions”标 Outdated，Go 包装器留作备选。

## [2026-12-16] lint | 706 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 1 份 raw、更新 3 篇 wiki 与 index 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 706 fidelity suspect(s)、0 evidence error(s)、0 unreferenced raw file(s)。
- 本次新增/更新的 3 篇文章中，仅既有常识短语 `sip-worker-engine-host-font.md` 的「重启边界：两份服务的 KillMode」仍属 fidelity suspect（引用小节标题，非数值矛盾）；新增数值与哈希均通过证据校验。

## [2026-12-16] ingest | Cua Driver 与 OMP computer use 对照
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-12-15-cua-driver-cxuan-wechat.md; raw/agent-tooling/2026-12-16-cua-driver-docs-and-platform.md
- Created: wiki/agent-tooling/cua-driver-vs-omp-computer-use.md
- Updated: wiki/agent-tooling/omp-computer-use-vs-agent-desktop.md; wiki/omp-tools/computer-prelude-desktop-automation.md
- 要点：两篇新 raw 记录 cxuanAI 公众号全文与内嵌图、Cua Driver 官方文档与仓库材料；新建 Cua Driver 与 OMP computer use 对照，覆盖 MCP/CLI/SDK 与 Eval prelude、AX/截图与 effect/escalation/verified、后台投递与 computer.takeover 人类接管、平台与浏览器、standard/bounded/unrestricted 权限、WSL 边界及单次演示的证据限制；两篇既有 OMP 文章仅补 See Also 并刷新 Updated。

## [2026-12-16] ingest | VS Code 1.149 Rust + WebAssembly 加速在 WSL serve-web 中的可用性
- Disposition: New
- Raw: raw/vscode/2026-12-16-vscode-1-149-rust-wasm-acceleration.md
- Created: wiki/vscode/serve-web-rust-wasm-acceleration.md
- 要点：整理 VS Code 1.149 两项 Rust + WASM 加速与本机 WSL 1.152.0-insider 桌面包、serve-web 最近 5 个缓存版本（1.150.0 至 1.151.0-insider）的打包对照；确认 serve-web 仅带 `vscode-textmate.wasm`、缺 `@vscode/editor-view` 会回退 DOM；记录 `Machine/settings.json` 开启 `editor.textMateWebAssembly: true`、手动补包三项限制及旧进程 `(deleted)` / HTTP 202 现状。

## [2026-12-17] ingest | 4140 网关模型目录刷新与本机 OMP models.yml 增删
- Disposition: Update
- Raw: raw/copilot-gateway/2026-12-17-4140-omp-model-refresh.md
- Updated: wiki/copilot-gateway/gpt-6-luna-sol-config.md; wiki/model-gateway-mismatch/gateway-catalog-as-config-authority.md
- 要点：4140 目录新增 Responses 通道 gpt-6.2-sol、gpt-6.3-astra、mai-code-2、mai-code-2-flash 与 Chat 通道 gemini-4-hydrogen/neon/carbon，删除 gemini-3.8-flash、gemini-4-argon，mai-code-1.1-flash 带 2026-12-18 下线通知未加入；OMP models.yml 增删后 copilot-api 11 条、copilot-api-chat 3 条，YAML 解析与 ID 唯一性通过；gpt-6.2-sol 的 supports_parallel_tool_calls: false 来自 copilot-api 对缺失内层字段的 `?? false` 补值；本机默认 plan/slow/architect 保留 gpt-6.1-sol:high，gpt-6.2-sol 仅加入列表供手选。

## [2026-12-17] ingest | OMP 19.7.0–19.7.1 版本综述：稳定前缀默认化、`/reload`、`wake: "all"` 与守护进程热升级
- Disposition: New
- Raw: raw/omp/2026-12-17-omp-19-7-0-to-19-7-1-release-and-source-audit.md
- 要点：汇总 v19.7.0/v19.7.1（稳定前缀默认化、`/reload` 重组、缓存复用、64K `maxTokens` 上限解除、History/Daemon 修复）与本机源码核查（`sloppy` `@@:` 归属 vs `magic`、`wake: "all"` 动态等待窗 `min(60s, max(5s, runMs/4))`、`^`+`m<N>` 严格失败、正文胶囊与 Tern `omp.composer.chips`、`__omp_worker_daemon` 租约热替换）。

## [2026-12-17] ingest | OMP 19.6.1 → 19.7.1 配置增量与消费方核查
- Disposition: New
- Raw: raw/omp-config/2026-12-17-omp-19-7-1-config-delta-and-local-apply.md
- 要点：记录 19.6.1→19.7.1 七面统计（708 键、+11/-1 `provider.appendOnlyContext`、`live.voice`/`speech.cloud` 指纹变化、斜杠 96/CLI 59、`prelude:browser` 改名）、本机显式写入 `providers.antigravity-cli.conversationSweep: true` 验证结果及 `omp-configs` 分支 C 全零缺口验收。

## [2026-12-17] ingest | OMP `antigravity-cli`：把 Google Antigravity CLI 包装成 ACP provider
- Disposition: Update
- Raw: raw/omp-auth/2026-12-17-antigravity-cli-grant-staging-and-sweep.md
- Updated: wiki/omp-auth/antigravity-replay-limit-failure-taxonomy.md
- 要点：核实 `agy` 在进程内自动刷新原生 grant（`native grants refresh in-process`），并记录 OMP 仍导出/自刷/stage 的四条源码原因（`SSH_TTY` 隔离 keychain、哈希目录与有效期门禁、Auth Broker 置空 `refresh_token`、`accountId`/吊销校验）、每日 14 天清理与 v19.7.1 超 ~150 KB 恢复声明（未复测）。

## [2026-12-17] ingest | 配置清单类 skill 的证据复用与确定性检查
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-17-info-tracker-filters-and-skill-boundaries.md
- 要点：记录显式调用带刷新脚本 skill 与用户级只读边界的冲突收口、`omp-configs` 跨版本先备份 `settings-prev.json` 规则与 23 项测试通过、`info-tracker` 新增 `--source`/`--repo` 参数与 9 项单测及单源重试 TLS 失败来源实证。

## [2026-12-17] ingest | GitHub Copilot 2026 年 12 月 Changelog 与周边定价动态
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-17-info-tracker-run-and-pricing-changelog.md
- 要点：合入 `20261217T124556.582647Z.json`（全量）与 `20261217T124906.439054Z.json`（单源重试）结果：12 篇 Copilot 公告（GPT-6.3 Astra/Kimi K3.1 Pro GA、12-14 退役、云端 Computer Use、Xcode GA）、Copilot 3 份定价文档与 OpenCode Go 变更（Muse Ember 1.1、DeepSeek V4.1 Flash 1214）、9 仓 70 个新 tag（5 仓无变化）；例行包版本同步（`fc8dfec`）判为 No material 不入库。

## [2026-12-17] lint | 712 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 5 份 raw、新建 2 篇 wiki、更新 4 篇 wiki 与 index 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 712 fidelity suspect(s)、0 evidence error(s)、0 unreferenced raw file(s)。
- 本次新增/更新的 6 篇文章共 4 个 suspect（`release-config-changes-19-7-1.md` `## See Also` 标题中的 `19.7.0`/`19.6.0`、`config-inventory-skill-maintenance.md` 对应 raw `1.127s` 截断出的 `1.12`，以及 `antigravity-replay-limit-failure-taxonomy.md` 原文既有的 `152,227`），均为已核实的正则假阳性或既有条目；`release-19-7-0-to-19-7-1.md`、`antigravity-cli-acp-provider.md` 与 `copilot-changelog-2026-12.md` 均为 0 suspect。

## [2026-12-17] ingest | Claude Code 团队验证体系与 39 项可靠性核对表边界
- Disposition: New
- Raw: raw/software-factory/2026-11-16-anthropic-claude-code-verification.md
- 要点：整理 claude.dev（2026-11-16）Addy Osmani 博文的三类测试、verify skill、3 轮升级、base 分支规则隔离、commit gate 三态与审查员评测体系，并记录 39 项可靠性核对表多渠道核查（仅 `--resume` 1 条例证公开）。

## [2026-12-17] ingest | PBT、差异测试与 Golden Fixture 工程实践
- Disposition: New
- Raw: raw/software-testing/2026-12-17-pbt-differential-golden-fixtures-notes.md
- 要点：梳理 PBT 框架（含 jqwik 与 shrinking）与差异测试的分工、按粒度选型、删 old 后归因路径、golden fixture 覆盖度四把尺子（分支覆盖率/变异测试/业务矩阵/线上长尾）与录制/回放分离模式。

## [2026-12-18] ingest | 浏览器终端链路的剪贴板路径
- Disposition: Update
- Raw: raw/terminal-multiplexers/2026-12-18-sip-herdr-copy-on-select-and-wsl-clipboard-paths.md
- Updated: sip v0.10.0 使用参考; Herdr 配置项与用户体验
- 要点：核实本机 `/home/cpf/go/bin/sip` 为 `v0.10.1`，Worker engine 完整接通 `Copy on select` 与非 `primary` 的 OSC 52 写入，但在程序开启鼠标追踪且未按 `Shift` 时透传指针事件不进本地选区；核实 `Herdr v0.9.5` 在 WSL2 下凭 `/proc` 标记判定 `is_wsl()` 为真，`write_osc52_bytes()` 跳过 `wl-copy`/`xclip` 直接输出 OSC 52；区分本机 `WAYLAND_DISPLAY=wayland-0`（WSLg，负责 OMP `Win+V` 等主动读剪贴板）与 `/home/cpf/.local/bin/xclip` → `win32yank.exe` 包装脚本的职责边界。

## [2026-12-18] lint | 713 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 1 份 raw、更新 3 篇 wiki 与 index 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 713 fidelity suspect(s)、0 evidence error(s)、0 unreferenced raw file(s)。
- 本次更新的 3 篇文章中：`sip-v0.10.0-usage-reference.md` 为 0 suspect；`browser-terminal-clipboard-paths.md` 仅 `See Also` 链接标题里的 `0.10.0`（已知假阳性）；`herdr-config-user-experience.md` 仅原文既有的 `31,536,000`/`3,600`/`2026-11-15`，新增段落 0 suspect。

## [2026-12-18] ingest | fal 收购 Stencil Labs 与 omp pass
- Disposition: New; Update; Disputed
- Raw: raw/omp/2026-12-18-fal-acquires-stencil-labs-and-omp-pass.md; raw/omp/2026-12-18-spotlight-access-refusal-and-quota-conflict.md; raw/opencode/2026-12-18-opencode-go-plans-and-quota-rules.md
- Updated: Stencil Spotlight：工具输出的相关性评分
- 要点：记录 fal 2026-12-17 收购 Stencil Labs、omp pass 三档价格与四模型、stencil provider 与 Delta Tunnel、STENCIL_CLOUD_URL 部署覆盖、Creative Coding 重绘模型例子；新建 omp pass 文章、OpenCode Go 套餐文章与对比文章；更新 Spotlight 文章加入 v19.8.2 拒绝暂停、额度过期冲突与 GET /v1/spotlight 访问检查。

## [2026-12-18] ingest | OMP 19.8.0–19.8.2 版本综述：Stencil 体系、`tools.textToolCalls`、`steeringTarget: aside` 与 MCP 命名空间
- Disposition: New; Update
- Raw: raw/omp/2026-12-18-omp-release-19-8-0-to-19-8-2.md
- Updated: OMP Turn、Run 与中途消息投递模式

## [2026-12-18] ingest | OMP 19.8.2 配置与交互面变化（相对 19.7.1）
- Disposition: New; Update
- Raw: raw/omp-config/2026-12-18-omp-config-diff-19-7-1-to-19-8-2.md
- Updated: OMP Turn、Run 与中途消息投递模式

## [2026-12-18] ingest | OMP 普通终端下 pendingShell 与 btwAside 挤占主输出区
- Disposition: New
- Raw: raw/omp/2026-12-18-terminal-dock-starvation-pending-shell-and-btw-aside.md

## [2026-12-18] lint | 717 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 3 份 raw、新建 3 篇 wiki、更新 1 篇 wiki 与 index 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 717 fidelity suspect(s)、0 evidence error(s)、0 unreferenced raw file(s)。
- 本次触及的 4 篇 wiki 中：`turn-run-and-midrun-messaging.md` 为 0 suspect；其余 3 篇仅出现 `See Also` 交叉链接标题中的版本号（`19.7.0`、`19.7.1`、`19.8.0`，已知假阳性），正文 0 suspect。

## [2026-12-18] ingest | xQc AI 游戏栈与跨会话编排
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-18-claude-code-cross-session-and-codex-thread-orchestration.md; raw/ai-coding-agents/2026-12-18-xqc-ai-game-stack-and-orchestration.md
- Updated: 跨 Harness 编排：workflowz 与 orchestrate 的对应物
- 要点：记录 Claude Code desktop Work across sessions、cross-session messaging（ListAgents/SendMessage、UDS/named pipe）、Agent Teams mailbox JSON、Projects、Codex agent threads / `agents.max_concurrent_threads_per_session` 与顶层 session 隔离；整理 xQc 的 Claude Code desktop + Fable 5.2/Opus + Codex GPT-6.3 Astra + Roblox Studio/Blender/ElevenLabs MCP 栈、主聊天跨 chat 编排、HANDOVER、Project Hivemind 粉丝复刻与证据边界。

## [2026-12-18] lint | 719 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 2 份 raw、新建 1 篇 wiki、更新 1 篇 wiki 与 index 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 719 fidelity suspect(s)、0 evidence error(s)、0 unreferenced raw file(s)。
- 本次新增/更新的 2 篇 wiki 中：`xqc-ai-game-stack-and-orchestration.md` 的 2 个 suspect 为 `See Also` 链接标题中的 `0.15.43` / `0.15.51`；`cross-harness-orchestration.md` 的 suspect 为新增标题/来源中的日期 `2026-12-18`（已在 raw 的 Collected 字段中出现，属已知日期正则假阳性）。

## [2026-12-19] ingest | 2026 软件工程大会精选：Coding Agent 工程约束与安全实测
- Disposition: Update
- Raw: raw/software-factory/2026-12-19-2026-talks-agent-engineering-and-security-notes.md
- Updated: Software Factory 防 Slop、验证边界与 Trash Mountain 教训
- Updated: AI 网络攻击与传统企业的灾备工程护城河
- 要点：补入 #7 Dexter Horthy（RPI 五类失效与 QRSPI 演化、1,000 行计划陷阱、调研藏 ticket、sub-agent 作隔离容器）、#11 David Khourshid（显式状态机控制流）、#26 Anthropic（1M 窗口平台期、LRU 换上下文打穿 KV Cache 约 10x 成本、Hooks 最可扩展、20+ 并行 worktree）、#6 Uber（异步代理 84% 覆盖、70% 打杂活、AutoCover 与 6x 成本）、#24 CodeScene（厂商口径：烂代码多烧 35%–45% token、9.5 vs 5.15）、#34 Simon Willison（红/绿 TDD 与安全三要素）；并在灾备护城河文补入 #31 Greg Kroah-Hartman（内核 CVE 33/天、-7 days 攻击窗、Mythos 79 报实审 24/14/3/15、本地开源权重模型）与 #12 Jason Haddix（代理脚手架攻击面与 PITAX）。主动剔除 #38 Headroom 演讲宣传口径与 #16 AWS 发布会。

## [2026-12-19] ingest | 交付提速的组织上限：认知债、3X 错配与文化天花板
- Disposition: New
- Raw: raw/software-architecture/2026-12-19-fowler-beck-shoup-tacho-orosz-velocity-vs-culture.md
- Created: 交付提速的组织上限：认知债、3X 错配与文化天花板
- 要点：整合 #4 Laura Tacho（DX >90% 采用率、每周 3 hours and 45 minutes 中位数）、#2 Gergely Orosz（zombie code reviews）、#28 Martin Fowler & Kent Beck（3X Explore 错配、认知债、The Genie、BPlusTree3 实证 vs 老方法论路径依赖边界）与 #39 Randy Shoup（eBay Velocity 5,000 工程师产出 2x/Lead Time 10 天→1–2 天但撞上 Westrum 病理文化、缺反方证词的单方叙事边界，以及 LDX3 NY 2026 认知投降警示），并在相关认知债与软件架构文章中补互链。

## [2026-12-19] lint | 721 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 2 份 raw、新建 1 篇 wiki、更新 2 篇 wiki、补 2 处 `See Also` 并更新 `wiki/index.md` 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 721 fidelity suspect(s)、0 evidence error(s)、0 unreferenced raw file(s)。
- 本次新增/更新的 3 篇 wiki 中：`delivery-velocity-vs-cognitive-debt-and-culture.md` 为 0 suspect；`software-factory-slop-and-verification-limits.md` 与 `ai-cyberattacks-and-disaster-recovery-moat.md` 本次新增区段各仅出现 `2026-12-19` 一项（已在 raw 的 `Collected` 字段中出现，属已知日期正则假阳性），正文数字与引语 0 失配。

## [2026-12-19] ingest | Headroom 压缩率与节省金额的计价边界
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-19-headroom-post-off-fair-comparison.md; raw/agent-tooling/2026-12-19-headroom-external-independent-benchmarks.md
- Updated: Headroom 压缩率与节省金额的计价边界
- 要点：补停用后 20.4 天与停用前 29.8 天全量配对对照（严格 1,182 对、简单口径 6,327 对、29.8 天 9,473 对；统一 Fusion 70% 与 Gemini 标准价后总费 −2.5%、实际扣款 +0.6%；原始跨 272K 0 对、压回 272K Sol 143/Terra 66）；更正折扣档与 Gemini 推广价口径及收益归因（常规压缩与 272K 避档各约一半）；补外部独立实测（Brandon Barker、CodePointer、GPT-6 Astra、Issue #855）与维持全局停用的决策门槛。

## [2026-12-19] ingest | Headroom 压缩率与节省金额的计价边界
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-19-headroom-oss-talk-and-repo-claims.md; raw/agent-tooling/2026-12-19-headroom-cost-claim-audits.md
- Updated: Headroom 压缩率与节省金额的计价边界
- 要点：补 OSS 演讲 #38 与当前 README 口径、PR #3699 计价修复、Issue #2085 缓存失效、PointFive/arXiv 2607.12161 的 Headroom 口径（+48.4%、CPS 1.464、r=0.154 仅 RTK-ML 100 Haiku 任务、Codex 反例）与 Mateusz/jairod/tokbench 实测；顺手修正旧 raw 3 处笔误。

## [2026-12-19] ingest | Gemini Helium：代际定位、性能权衡与本机 OMP 渠道状态
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-18-gemini-helium-release-and-benchmarks.md; raw/ai-coding-agents/2026-12-19-gemini-helium-omp-and-local-channels.md
- Updated: 2026 年 12 月前沿编码模型三维度多源对比（Gemini 4 / GPT Astra / GPT Sol）
- Updated: Antigravity CLI 模型标识与推理强度
- Updated: OMP `antigravity-cli`：把 Google Antigravity CLI 包装成 ACP provider
- 要点：整理 Gemini Helium（`2026-12-18` 发布、归入 Gemini 4 谱系并取消版本号、接替 Hydrogen、`$1.50/$7.50`、5 档 thinking 含 `minimal`、显式缓存停用、AI Studio `65,536` vs DeepMind `128K` 口径差异、AA v5.1 `55` 分与 AA-Omniscience 幻觉率升至 `18%`/`30%`/`59%`），并核查本机 `agy 1.6.1`、`omp/19.8.2` 与上游 `[Unreleased]`、`8083`（`23` 项）及 `2048`（`68` 项）状态。

## [2026-12-19] ingest | sticky-router 模型目录与重启状态
- Disposition: Update
- Raw: raw/copilot-gateway/2026-12-19-4142-usage-viewer-models-and-mai-code-1-1-flash-removal.md
- Updated: GPT-6 Luna 与 Sol（8787 Copilot 网关）三宿主接入记录
- 要点：确认 `4142/usage-viewer` `Models` 标签页通过 `deriveEndpointUrl` 直读 `/models`、不受 `period=today` 过滤；实测 `4142`–`4146` 降至 `18` 项而未重启 `4140` 保持 `19` 项，唯一差项为按 `2026-12-18` 计划下线的 `mai-code-1.1-flash`。

## [2026-12-19] lint | 723 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 3 份 raw、新建 1 篇 wiki、更新 5 篇 wiki 与 `wiki/index.md` 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 `723 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 本次触及的 6 篇 wiki 中：`gemini-helium-positioning-and-channels.md` 为 `0` suspect；`frontier-coding-models-2026-12-comparison.md`、`model-variants-and-effort.md`、`antigravity-cli-acp-provider.md` 新增项各仅命中标题/正文日期 `2026-12-19`（均已在对应 raw 的 `Collected` 字段中出现，属已知日期正则假阳性）；其余均为既有历史条目。

## [2026-12-19] ingest | Gemini 网页池反代项目对照与工具调用机制
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-19-gemini-web2api-two-repos-comparison.md
- Updated: Gemini 网页池反代项目对照与工具调用机制
- 要点：更新截至 2026-12-19 的两项目元数据与 #110、#111、#91 状态；核对本机 8083 运行版本为 4.37.0、模型目录含 23 项，修正仍称本机为 v4.34.1 的过时表述。

## [2026-12-19] ingest | Gemini Web2API：WSL2 休眠唤醒后的半开 HTTP/2 连续 502、上游 Issue #182 与 v4.37.0 分叉审计
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-19-gemini-web2api-sleep-wake-http2-502-and-issue-182.md; raw/ai-coding-agents/2026-12-19-gemini-web2api-v4370-binary-tree-and-extension-audit.md
- Created: Gemini Web2API：WSL2 休眠唤醒后的半开 HTTP/2 连续 502 与上游 Issue #182
- Updated: Gemini Web2API：Windows Chrome Cookie 自动同步与恢复
- Updated: uv-bun 多目标网关更新器：三服务接入与安全替换
- 要点：记录 2026-12-19 及前夜两次 Windows 休眠唤醒后 8083 在约 13–15.7 分钟内连续 502 后自愈的根因闭环（`tls-client v1.14.0` `ReadIdleTimeout: 0`、`fhttp v0.6.8` 超时仅 `RST_STREAM` 不 `MarkDead`、WSL2 休眠冻结 `CLOCK_MONOTONIC` 与 `tcp_retries2=15`、`doXSRFFlight` 合并与 `convXSRF` 吞掉二次错误）及上游 Issue #182；补充上游 v4.37.0 扩展（v1.0.0）与本机 v1.1.0、Windows 副本三方对照及过夜休眠 9h42m 恢复和真实生成验收；记录 `uv-bun` 原地替换 release 二进制（`v4.37.0` / `56db53e`）导致同目录 Git 工作树停留在 `0eafbdb`（`4.33.1` + `#118`）的版本分叉。

## [2026-12-19] lint | 723 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 2 份 raw、新建 1 篇 wiki、更新 2 篇 wiki 与 `wiki/index.md` 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 `723 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 本次触及的 3 篇 wiki 中：`gemini-web2api-sleep-wake-stale-http2-502.md` 与 `uv-bun-multi-target-updater.md` 均为 `0` suspect；`gemini-web2api-chrome-cookie-sync.md` 仅命中既有历史条目 `0.1`（`2026-12-12` 原文 `0.1 分钟后安排一次同步`），本次新增内容 0 suspect。

## [2026-12-19] ingest | Skydive：实时计算机使用的模型、WebRTC 链路与 Copilot 边界
- Disposition: New; Update
- Raw: raw/openai-api/2026-12-19-skydive-official-launch-and-system-card.md; raw/openai-api/2026-12-19-skydive-webrtc-reverse-engineering.md; raw/openai-api/2026-12-19-webrtc-and-zoom-web-client.md; raw/ai-coding-agents/2026-12-19-copilot-computer-use-and-voice-mode.md
- Created: wiki/openai-api/skydive-realtime-computer-use.md; wiki/realtime-transport/webrtc-layers-and-zoom-case.md
- Updated: wiki/openai-api/responses-websocket-mode.md; wiki/index.md
- 要点：记录 Skydive 官方口径与客户端逆向的 WebRTC 协议证据、GPT-6.1 Terra 与 Fastest 档位、速度来源与证据边界；新建 WebRTC 分层与 Zoom 案例文章；补齐 GitHub Copilot computer use 与 VS Code Voice Mode BYOK WebRTC 的边界。

## [2026-12-19] lint | 723 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 4 份 raw、新建 2 篇 wiki、更新 2 篇 wiki 与 `wiki/index.md` 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 `723 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`；本次新建与更新的 3 篇 wiki 单独检查为 `0` suspect。

## [2026-12-19] ingest | Skydive：实时计算机使用的模型、WebRTC 链路与 Copilot 边界
- Disposition: Update
- Raw: raw/openai-api/2026-12-19-skydive-webrtc-payload-and-events.md
- Updated: wiki/openai-api/skydive-realtime-computer-use.md; wiki/index.md
- 要点：补摘 `jarvis-arc` 与 `freefall` 的双向载荷与事件原文；补充视频/音频/SCTP 双向分工、`computer.text` 与 `computer.ink`（`text1`）区分、`session.tools`/`tool.call`/`tool.result.submit` 工具闭环、37 会话 0 入站音频包与媒体不存储边界。

## [2026-12-19] ingest | OpenAI Responses API 原生 `computer` Tool、Codex `@Computer` 与客户端生态
- Disposition: New; Update
- Raw: raw/openai-api/2026-12-19-responses-computer-tool-schema-and-codex-issues.md; raw/openai-api/2026-12-19-native-computer-tool-clients-and-copilot-probe.md
- Created: wiki/openai-api/responses-native-computer-tool-and-clients.md
- Updated: wiki/openai-api/skydive-realtime-computer-use.md; wiki/omp-tools/computer-prelude-desktop-automation.md; wiki/index.md
- 要点：整理 Responses API 两条回合制 computer use 路线与原生 `{"type": "computer"}` 三槽位 schema；分层归属 Codex/ChatGPT `@Computer` 的 `#25139`、`#33681`、`#34039` 证据；记录 OMP `#6448` 到 `19.8.4` 协议层保留与 `eval` prelude 转向、生态支持矩阵及本机 `copilot-api` 4 模型 5 次 HTTP 400 实测拒绝。

## [2026-12-19] ingest | Bun 1.5 与 OMP legacy-pi-shim：模块拦截自循环与扩展加载边界
- Disposition: New; Update
- Raw: raw/omp-extensibility/2026-12-19-bun-1-5-omp-legacy-pi-shim-deadlock.md
- Created: wiki/omp-extensibility/bun-1-5-legacy-pi-shim-and-extension-loading.md
- Updated: wiki/omp-extensibility/tool-call-range-guard-extension.md; wiki/software-testing/omp-extension-test-tooling-pitfalls.md; wiki/index.md
- 要点：记录 Bun 1.5.0（`oven-sh/bun#44833`）扩大 `onResolve` 拦截范围引爆 OMP `v19.8.4` `omp:legacy-pi-shim` 两类故障的根因与证据；区分 `antigravity-schema-adapter.ts` 的长期正经修法与 `deny-mnemopi-grep.ts` 的临时绕路（24 项回归与全量 20 扩展 `--resume` 探针通过）；补录上游 `#23416` / `3205060a3f` / `#23481` 进度以及 Bun 1.5.0 下扩展单测直引 OMP 源码命中 `#23416` 的边界。

## [2026-12-19] lint | 723 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 1 份 raw、新建 1 篇 wiki、更新 2 篇 wiki 与 `wiki/index.md` 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 `723 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`；本次触及的 3 篇 wiki 单独检查均为 `0` suspect。

## [2026-12-19] ingest | Bun 1.5 与 OMP legacy-pi-shim：模块拦截自循环与扩展加载边界
- Disposition: Update
- Raw: raw/omp-extensibility/2026-12-19-bun-1-5-omp-legacy-pi-shim-prompt-adapter.md
- Updated: wiki/omp-extensibility/bun-1-5-legacy-pi-shim-and-extension-loading.md; wiki/index.md
- 要点：补录 `antigravity-prompt-adapter.ts` 惰性 `Bun.resolveSync("@oh-my-pi/pi-coding-agent", ...)` 在 `before_agent_start` 回调期报错的复现与全量 16 个用户扩展扫描结果；记录改用 `pi-coding-agent/package.json` 路径加载 `@babel/parser` 的长期修法与 `antigravity-prompt-adapter.test.ts` 16 pass / 0 fail 验证。

## [2026-12-19] lint | 723 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 1 份 raw 并更新 `wiki/omp-extensibility/bun-1-5-legacy-pi-shim-and-extension-loading.md` 与 `wiki/index.md` 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 `723 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`；本次更新的文章单独检查为 `0` suspect。

## [2026-12-19] ingest | Coding Agent 语音输入生态、主流入口模型与 Windows 听写选型
- Disposition: New
- Raw: raw/ai-coding-agents/2026-12-19-coding-agent-voice-dictation-and-models.md; raw/copilot-gateway/2026-12-19-mai-voice-third-party-and-benchmarks.md
- Created: wiki/ai-coding-agents/coding-agent-voice-models-and-dictation-landscape.md
- 要点：市场动因与厂商口径边界；三层工具格局；五大 agent 语音入口模型与 API；ASR/TTS/S2S 商用榜参照与强弱排序；Matt Pocock 用 Wispr Flow 与 Superwhisper；Wispr Flow 定价与相对 Win+H 5 项优势及中英混说短板。

## [2026-12-19] ingest | VS Code 托管语音的 MAI 端点（falcon-caas）与 Copilot 边界
- Disposition: New; Update
- Raw: raw/copilot-gateway/2026-12-19-vscode-mai-voice-source-and-live-probe.md; raw/copilot-gateway/2026-12-19-mai-voice-third-party-and-benchmarks.md
- Created: wiki/copilot-gateway/vscode-mai-voice-endpoints-and-copilot-boundaries.md
- Updated: wiki/openai-api/skydive-realtime-computer-use.md; wiki/omp/native-voice-and-windows-comparison.md; wiki/index.md
- 要点：Copilot 模型目录与 copilot-api 无语音路由；VS Code 源码 falcon-caas 双端点协议与 ghu_ 鉴权；前端 isVoiceEntitled 拦截 vs 后端实测放行与无计费字段；三组中英混说环回实测与中文输出、三层证据边界；第三方仅 sglwsjxh/stt-input。

## [2026-12-19] lint | 728 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 3 份 raw、新建 2 篇 wiki、更新 2 篇 wiki 与 `wiki/index.md` 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 `728 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`；本次新建与级联更新文章单独检查 0 evidence error、0 unreferenced，剩 5 个 suspect 均为 `0.13s`/`1.72s`/`1.40s` 等长数字子串误报。

## [2026-12-19] ingest | OMP 原生语音架构、模型评测与 Windows Voice Access 对照
- Disposition: Update
- Raw: raw/omp/2026-12-19-omp-speech-output-practicality-check.md
- Updated: wiki/omp/native-voice-and-windows-comparison.md; wiki/index.md
- 要点：本机 omp/19.8.4 语音输出实用性核查；Speech Vocalizer 独立于 stt.enabled；/live toggleMute 可静音麦克风但不是普通回复朗读；SpeakableStream 只认行首 `|` 表格与行首代码围栏；enhanced 关闭时长内容不自动摘要、按 280 字符分段线性朗读，enhanced 开启时单块超 4000 字符只送首尾各 2000 字符改写；中文输出保持 speech.enhanced: false（英文改写提示词风险）。

## [2026-12-19] ingest | OMP 19.8.4 客户端续行机制分类与 2,629 份历史会话长跑实证
- Disposition: New; Update
- Raw: raw/omp-turn/2026-12-19-omp-19-8-4-continuation-pipeline-source.md; raw/omp-turn/2026-12-19-local-sessions-continuation-and-long-runs-audit.md
- Created: wiki/omp-turn/session-history-continuation-and-long-runs.md
- Updated: wiki/omp-turn/turn-run-and-midrun-messaging.md; wiki/index.md
- 要点：按本机实装 OMP 19.8.4 源码按触发子系统梳理 6 大类 / 28 种客户端续行机制（注明 `agent-loop.ts:2059-2100` 队列先于 `agent_end` 恢复）、`length` 截断 `toolCall` 下轮回放与 `drop-unparsed-tool-calls` 边界、`advisor.continueSeverity` 门控与顺路捎带项分界；清洗 `/home/cpf/.omp/agent/sessions/` 3,200 份 JSONL（排除 568 份 Advisor 日志与 3 份当前会话文件）得 2,629 份历史会话并按 `id <- parentId` 父子树核验，核实 18 类实证案例、3 类写入 JSONL 0 命中与 7 类仅存内存或无专用标记，并记 `unexpected-stop` 仅记调用不记判决与 `discarded-turn` 不可反推正文边界；统计 1,926 段零人工输入自主长跑（95.9% 单步工具自推进，主会话 66.4% 观察到非工具调用续行或客户端介入，未识别触发源项单列），复盘 6 场代表长跑（含案例 4 的 19 次显式 `/goal` 与 8 次仅 `mode_change: "goal"` 隐式拉回分列）及 7/10/11 月三场纯工具长跑中的 Advisor 介入演变。

## [2026-12-19] lint | 728 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 2 份 raw、新建 1 篇 wiki、更新 1 篇 wiki 与 `wiki/index.md` 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 `728 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`；本次新增与更新的两篇 `wiki/omp-turn/` 文章单独检查均为 `0` suspect。

## [2026-12-20] ingest | AI 时代软件工程基本功书单（95 本）与实证依据专题
- Disposition: New
- Raw: raw/software-fundamentals-reading/2026-12-20-industry-figures-and-95-books-catalog.md; raw/software-fundamentals-reading/2026-12-20-empirical-papers-and-debates.md; raw/software-fundamentals-reading/2026-12-20-local-benchmark-and-limits.md
- Created: wiki/software-fundamentals-reading/ai-era-fundamentals-book-list.md; wiki/software-fundamentals-reading/evidence-contradictions-and-limits.md
- Updated: wiki/index.md
- 要点：新建独立专题 `software-fundamentals-reading/`；零删减沉淀 91 本业界基本功重排全量书单（补齐出版社核验作者与出版日期，收口 *Tidy First?* 2023-10-17/2023-11-03、*Systemantics* 1975/1977、*Release It!* 2e 2018-01 口径，区分 Sam Newman 明推 2 书+2 论文与节目页 References 提及）并单列本仓既有 `wiki/` 与 skill 线索补录 4 本（*Building Evolutionary Architectures*、*Your Code as a Crime Scene*、*An Introduction to Cybernetics*、*Head First Software Architecture*，全单 95 本）；另成姊妹篇汇总 8 篇 2024–2026 arXiv 实证论文、Ousterhout vs. Uncle Bob 辩论、三组核心分歧、推荐者路径依赖与商业激励审计，以及本机 15 轮小样本对照（`deepseek-v4.1-flash-fast`，每组 n=3）的过程指标与过设计教训。

## [2026-12-20] lint | 728 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 3 份 raw、新建 2 篇 wiki 并更新 `wiki/index.md` 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 `728 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`；本次新增的两篇 `wiki/software-fundamentals-reading/` 文章单独检查均为 `0` suspect。

## [2026-12-20] ingest | 2026 年 coding agent 循环架构对照与原生逐轮 Advisor 生态
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-20-coding-agent-loop-and-orchestration-innovations.md; raw/ai-coding-agents/2026-12-20-first-class-per-turn-advisor-survey.md; raw/omp-turn/2026-12-20-omp-19-8-4-outer-inner-loop-and-advisor-model-audit.md
- Created: wiki/ai-coding-agents/coding-agent-loop-architectures-2026.md
- Updated: wiki/ai-coding-agents/short-feedback-loop-advisors.md; wiki/omp-turn/turn-run-and-midrun-messaging.md; wiki/omp-turn/session-history-continuation-and-long-runs.md; wiki/index.md
- 要点：七条循环与外层调度创新路线（Qwen Code roundId 事件总线 20 文件 6,237 行、OpenHands 20 事件窗口五类卡滞熔断、Codex App Server 全双工 JSON-RPC 与 turn/steer、Claude Code Stop/StopFailure/Interrupt 三钩子与 Opus 4.5 后删外环、Ralph 暴力重启与 800000 tokens / $6000 二手自报及 Karan 本人 5 轮 $3.56 与 500K 热冷缓存对照的出处纠正、Restate/Letta、Cursor/Gas Town 与 heise 实测）；原生一等公民逐轮 Advisor 基本仅 OMP，Claude Code /advisor 2027-01 下线、Codex Guardian 仅审批 fail-close、OMO Kibitzer 仅记忆召回、Hermes PR 60798 CLOSED 未合并；OMP agent-loop.ts:1535-1539,2050-2092 内外双层循环与三队列分流；单场 Advisor 分模型快照按 2026-12-20T04:02:04Z 记录并注明会话进行中数字漂移。

## [2026-12-20] lint | 728 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 3 份 raw、新建 1 篇 wiki 并更新 3 篇 wiki 与 `wiki/index.md` 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 `728 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`；本次涉及的 4 篇文章单独检查均为 `0` suspect。
- 凭据检查：对本次涉及的 9 个 raw/wiki 文件运行 `gitleaks detect --no-git --config .gitleaks.toml` 均为 `no leaks found`；自定义模式扫描命中的 3 处 `ghu_` 均位于 `wiki/index.md` 与 `wiki/log.md` 的既有描述性文字（说明 `ghu_` 为一种鉴权方式名），非本次写入引入的真实凭据。`git diff --check` 无输出；`raw/` 与 `wiki/` 下 0 个 symlink。

## [2026-12-20] ingest | Gemini Web2API：180 秒总超时、跨重试累计耗时与两类 context deadline exceeded 分诊
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-20-gemini-web2api-request-timeout-and-long-tail-audit.md
- Created: wiki/gateway-maintenance/gemini-web2api-request-timeout-and-triage.md
- Updated: wiki/gateway-maintenance/gemini-web2api-sleep-wake-stale-http2-502.md; wiki/index.md
- 要点：新建独立分诊条目，把 27 条超时按错误文本分两族——休眠唤醒半开 HTTP/2 连续 502（10 条，维持既有专文）与非休眠 180 秒流式截断（17 条，7 条裸 deadline + 10 条 reading body，全部 prompt_chars 在 151536–531325，按 UTC+8 夜间 20:00–01:06 共 14 条含 21:00–22:59 的 11 条，午间 12:00 档 3 条）；按 v4.37.0 的 conversation.go:527-619、gemini.go:1025-1215,1666-1670 与 tls-client/fhttp 双计时器源码坐实 180 秒单次硬上限及 context.WithDeadline 与 time.Timer 竞态文案；更正 >180s 成功行的 total_ms 口径——t0 在重试循环外、retry_on_timeout=true/retry_delay_sec=2/retry_attempts=3 下每失败轮占 182000 ms，9/9 成功记录命中 N×182000+余数、ttfb 只记末轮、175000–180000 ms 为空档、单次成功 max 174218 ms（#2675），据此撤回上一轮把 request_timeout_sec 调到 240s 的建议、维持 180s 加超时重试；记录 OMP 全局 streamFirstEventTimeoutSeconds=45 与 gemini.go:1355,1377 未绑定 r.Context() 造成的后台孤儿（#2347/#2348、#1959/#1956）；级联更新休眠 502 文章补两族分界、Raw 与 2026-12-20 Issue #182 复核（仍 OPEN、0 评论）。

## [2026-12-20] lint | 728 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 1 份 raw、新建 1 篇 wiki、更新 1 篇 wiki 与 `wiki/index.md`、`wiki/log.md` 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 `728 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`（与写入前基线一致）；本次新建与更新的两篇 `wiki/gateway-maintenance/` 文章单独检查均为 `0` suspect、`0` evidence error、`0` unreferenced。
- 凭据检查：对新增 raw、新建 wiki、级联更新 wiki 与 `wiki/index.md`、`wiki/log.md` 分别运行 `gitleaks detect --no-git --config .gitleaks.toml --source <file>` 均为 `no leaks found`。`git diff --check` 退出 0；`git ls-files -s raw wiki` 中 symlink 模式（`120000`）条目数为 0。仓库中其他已存在的改动不属于本次写入。

## [2026-12-20] ingest | SubQ Savant 1.4：4M 上下文的稀疏注意力推理模型
- Disposition: New
- Raw: raw/opencode/2026-12-20-subq-savant-1-4-model-profile.md
- Updated: OpenCode Go 套餐、共享额度与跨客户端规则
- 要点：Subquadratic 的 4M（4194304）上下文推理模型，Sparse Attention、常开推理、工具调用、JSON schema、图片与 PDF 输入；AA-LCR 84.5 对 GPT-6 Luna 84.2 与 Sonnet 5.5 82.2 领先，DeepSWE 66.4 对 71、GPQA Diamond 92.4 对 95.6、Fin-RATE 52.2 对 64.8 落后；厂商基准之外有两份独立评测：subq-bench 1,083 次调用确认 3.52M 内 RULER 28/28、上下文实际约 3.5M，但 1M 首字 28.18s 与 258.8 tok/s 未达 10.28s/386 tok/s 的目标；billmoore.ai 全量 503 题 LongBench v2 为 69.2%，而 Oolong 从 128K 的 82% 跌到 4M 的 40%，计数/求和与开放式 pytest 任务偏弱。opencode-go 免费兜底行补链接。

## [2026-12-20] ingest | skills CLI 性能模型：目录发现比安装数量更关键
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-20-skill-lock-hash-notation-vs-content-change.md
- 要点：`skillFolderHash` 可为 Git tree SHA 或 commit SHA，单独 hash 变化不等于内容更新；`karpathy-llm-wiki` 由 tree `305d3c19…` 归一为 commit `eafcc770…`、`mao-zedong-perspective` 由 tree `7da35ba1…` 归一为 commit `4376a650…`，本机 SKILL.md blob 与上游一致；真正变化的是 `ultrawork`（`79a0efa5…` → `23afabd6…`，`ref: dev`），其 SKILL.md 把外部调研并入后台并行 `explore` 并去掉 `librarian`。同一 pull 还同步了 `requestStatusDelaySeconds: 30`、4 个全局包版本（pi-coding-agent `^19.8.6` 等）；pull 全量同步行为已有文章覆盖，不另立条目。

## [2026-12-20] lint | 仓库基线 728 fidelity suspect(s)，本次新增 0，0 evidence error，0 unreferenced raw
- 写入 2 份 raw、新建 1 篇 wiki、更新 2 篇 wiki 与 `wiki/index.md`、`wiki/log.md` 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 `728 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`，与写入前基线计数相同；本次涉及的三篇单独检查只有 `wiki/agent-tooling/skills-cli-performance-model.md` 的 `2026-10-08`、`2026-10-24` 两个既有 suspect（历史事件日期，非本次新增，非真实 mismatch）。
- 凭据检查：对 2 份 raw、3 篇 wiki 与 `wiki/index.md`、`wiki/log.md` 分别运行 `gitleaks detect --no-git --config .gitleaks.toml --source <file>`，全部 `no leaks found`；`git diff --check` 退出 0。

## [2026-12-20] lint | 修正 Savant 条目后复验：4 个新 suspect 均为检查器假阳性
- 依据 advisor 指出的冲突，重读 subq-bench 与 billmoore.ai 原文，改正「尚无独立复现」的错误表述，重写 raw/opencode/2026-12-20-subq-savant-1-4-model-profile.md、对应 wiki 文章、index 行与上一条 ingest 要点。
- 复核 `python3 tools/wiki-check/check_evidence.py .`：732 fidelity suspect(s)、0 evidence error(s)、1 unreferenced raw file(s)。相对 728 基线新增的 4 个（`28.1`、`10.2`、`48.9`、`65.7`）来自 `28.18s`、`10.28s`、`48.91s`、`65.71s` 被截成一位小数，raw 中原文逐字存在，判为假阳性；唯一 unreferenced raw 为其他会话写入的 `raw/software-fundamentals-reading/2026-12-20-ai-reading-power-user-practices.md`，不属于本次改动。
- 凭据与格式：4 个改动文件分别运行 `gitleaks detect --no-git --config .gitleaks.toml --source <file>` 均 `no leaks found`；`git diff --check` 退出 0。

## [2026-12-20] ingest | AI 辅助读书：重度读者做法与认知实证边界
- Disposition: New
- Raw: raw/software-fundamentals-reading/2026-12-20-ai-reading-power-user-practices.md; raw/software-fundamentals-reading/2026-12-20-ai-reading-cognitive-studies.md
- Created: wiki/software-fundamentals-reading/ai-assisted-book-reading-practices-and-evidence.md
- Updated: AI 时代软件工程基本功书单（全量 95 本重排）; 基本功重排的实证依据、核心矛盾与边界

## [2026-12-20] ingest | read-book 技能的设计依据与验证边界
- Disposition: New
- Raw: raw/software-fundamentals-reading/2026-12-20-read-book-skill-design-decisions.md
- Created: wiki/software-fundamentals-reading/read-book-skill-design-rationale.md
- Updated: AI 时代软件工程基本功书单（全量 95 本重排）; 基本功重排的实证依据、核心矛盾与边界

## [2026-12-20] ingest | 读书类 Agent Skill 与 NotebookLM 生态对照
- Disposition: New
- Raw: raw/agent-tooling/2026-12-20-book-reading-skills-ecosystem-audit.md; raw/agent-tooling/2026-12-20-notebooklm-features-critiques-and-alternatives.md
- Created: wiki/agent-tooling/book-reading-skills-and-notebooklm-landscape.md

## [2026-12-20] lint | 732 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 5 份 raw、新建 3 篇 wiki、更新 2 篇 wiki 的 `See Also` 与 `wiki/index.md` 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 `732 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`（与 `wiki/log.md` 上一条记录基线持平）；本次新建与更新的 5 篇文章单独运行检查为 `0` suspect、`0` evidence error、`0` unreferenced。
- 凭据与格式：对 5 份新 raw、3 篇新 wiki、2 篇更新 wiki、`wiki/index.md` 与 `wiki/log.md` 共 12 个文件运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`，全部 `no leaks found`；`git diff --check -- raw wiki` 无输出；`raw/` 与 `wiki/` 下无 symlink。

## [2026-12-20] ingest | OpenAI GPT-5.6+ 显式缓存断点、Copilot `/responses` 实测与子代理 Fanout
- Disposition: New; Update
- Raw: raw/prompt-caching/2026-12-20-openai-explicit-breakpoints-copilot-probe-and-fanout.md
- Created: wiki/prompt-caching/openai-explicit-breakpoints-copilot-and-fanout.md
- Updated: Prompt Cache：前缀匹配与 cache key 的真实分工

## [2026-12-20] ingest | OMP 19.8.3–19.8.6 版本综述：显式缓存头、子代理思考封顶、新 Provider 与 `/wrapped` 移除
- Disposition: New
- Raw: raw/omp/2026-12-20-omp-release-19-8-3-to-19-8-6.md
- Created: wiki/omp/release-19-8-3-to-19-8-6.md

## [2026-12-20] ingest | OMP 19.8.6 配置与交互面变化（相对 19.8.2）
- Disposition: New; Update
- Raw: raw/omp-config/2026-12-20-omp-config-diff-19-8-2-to-19-8-6-and-bun-shim-fix.md
- Created: wiki/omp-config/release-config-changes-19-8-6.md
- Updated: Bun 1.5 与 OMP legacy-pi-shim：模块拦截自循环与扩展加载边界

## [2026-12-20] ingest | OMP 命令的等价与不等价
- Disposition: Update
- Raw: raw/omp-slash-commands/2026-12-20-compact-vs-handoff-with-text-source-audit.md
- Updated: OMP Compaction Methods & History URI Tool Support

## [2026-12-20] ingest | GitHub Copilot 2026 年 12 月 Changelog 与周边定价动态
- Disposition: Update; New
- Raw: raw/agent-tooling/2026-12-20-info-tracker-run-copilot-and-plannotator.md
- Created: wiki/herdr-plannotator/plannotator-0-29-41-to-0-29-47.md
- Updated: Gemini Helium：代际定位、性能权衡与本机 OMP 渠道状态

## [2026-12-20] lint | 742 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 5 份 raw、新建 4 篇 wiki、更新 6 篇 wiki 及 `wiki/index.md`、`wiki/log.md` 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 `742 fidelity suspect(s)`（较上一基线 `732` 新增 10 项）、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 10 篇涉及文章单独运行检查共 16 项 suspect（其中 6 项为旧文既有，10 项为本次新增）：全部属于 `AGENTS.md` 记录的两类假阳性——`See Also` 链接标题中的版本号（`19.8.2`、`19.8.0`、`19.8.3`、`19.7.1`、`0.29.23`、`0.29.26` 共 7 项）与正文中的产品版本号（`19.8.2`、`19.8.6` 共 3 项，均已存在于对应 raw 标题与来源头），无真实事实不符。
- 凭据与格式：对 5 份新 raw、4 篇新 wiki、6 篇更新 wiki、`wiki/index.md` 与 `wiki/log.md` 共 17 个文件运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描覆盖 gitleaks 默认与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`；`git diff --check -- raw wiki` 无输出；`raw/` 与 `wiki/` 下无 symlink。

## [2026-12-20] ingest | AI 时代新锐人物全量书单与非书学习载体清单
- Disposition: New; Update; Disputed
- Raw: raw/software-fundamentals-reading/2026-12-20-new-era-books-and-nonbook-catalog.md; raw/software-fundamentals-reading/2026-12-20-new-era-builders-63-figures-and-stances.md
- Created: wiki/software-fundamentals-reading/new-era-builders-reading-and-learning-catalog.md
- Updated: AI 时代软件工程基本功书单（全量 95 本重排）; 基本功重排的实证依据、核心矛盾与边界

## [2026-12-20] ingest | AI 时代新锐人物的基本功立场：63 位样本双轴对照、反方实证与归因纠正
- Disposition: New; Update
- Raw: raw/software-fundamentals-reading/2026-12-20-new-era-builders-63-figures-and-stances.md; raw/software-fundamentals-reading/2026-12-20-new-era-books-and-nonbook-catalog.md
- Created: wiki/software-fundamentals-reading/new-era-builders-fundamentals-stances-and-counterevidence.md
- Updated: AI 时代软件工程基本功书单（全量 95 本重排）; 基本功重排的实证依据、核心矛盾与边界

## [2026-12-20] lint | 742 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 2 份新 raw、新建 2 篇新 wiki、更新 2 篇旧 wiki 的 `See Also` 与《人月神话》`Status: Disputed` 交叉说明，以及 `wiki/index.md` 与 `wiki/log.md` 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 `742 fidelity suspect(s)`（与上一基线 `742` 持平，零新增）、`0 evidence error(s)`、`0 unreferenced raw file(s)`；本次涉及的 4 篇 wiki 单独运行检查为 `0 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 凭据与格式：对全部 8 个新建及修改文件运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描覆盖 gitleaks 默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`；`git diff --check -- raw wiki` 无输出；`raw/` 与 `wiki/` 下无 symlink。

## [2026-12-20] ingest | Poteto Pyramid（v1→v2）与软件工厂高信任循环
- Disposition: New; Update
- Raw: raw/software-factory/2026-12-10-poteto-pyramid-v2-software-factory-stream.md; raw/software-factory/2026-11-14-poteto-pyramid-v1-and-all-code-is-slop.md
- Created: wiki/software-factory/poteto-pyramid-and-software-factory-loop.md
- Updated: Verification Engineering：六级完成度与 maker/checker 工作流; 软件工厂应该低产出：Goedecke 的判断力优先论; Software Factory 防 Slop、验证边界与 Trash Mountain 教训; 中文社区转述的 poteto 提示词与 pstack 技能映射

## [2026-12-20] lint | 742 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 2 份新 raw、新建 1 篇新 wiki、级联更新 4 篇旧 wiki 与 `wiki/index.md`、`wiki/log.md` 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 `742 fidelity suspect(s)`（与上一基线 `742` 持平，零新增）、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 单独运行检查 5 篇涉及文章：新建 `wiki/software-factory/poteto-pyramid-and-software-factory-loop.md` 为 `0 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`；其余 4 篇共 `8` 项 suspect（`TASK: weekly client report...`、`2026-12`/`2026-12-12`、`2026-11-23`/`humans are the bottleneck...`/`2026-12-19`、`0.15.43`/`0.15.51`），均为旧文既有内容。
- 凭据与格式：对全部 9 个新建及修改文件运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描覆盖 gitleaks 默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`；`git diff --check -- raw wiki` 无输出（退出码 `0`）；`raw/` 与 `wiki/` 下无 symlink。

## [2026-12-21] ingest | 中文原创技术书与 Thoughtworks 相关书目全量清单
- Disposition: New; Update
- Raw: raw/software-fundamentals-reading/2026-12-21-cn-native-tech-books-bibliography.md; raw/software-fundamentals-reading/2026-12-21-thoughtworks-reading-radar-and-global-books.md; raw/software-fundamentals-reading/2026-12-21-reading-taxonomy-design-and-ai-era-commentary.md
- Created: wiki/software-fundamentals-reading/cn-native-and-thoughtworks-book-catalog.md; wiki/software-fundamentals-reading/thoughtworks-reading-radar-history-and-books.md; wiki/software-fundamentals-reading/reading-list-classification-scheme.md; wiki/software-fundamentals-reading/non-book-materials-and-thoughtworks-ai-era-stances.md; wiki/software-fundamentals-reading/classified-master-reading-index.md
- Updated: AI 时代软件工程基本功书单（全量 95 本重排）; AI 时代新锐人物全量书单与非书学习载体清单
- 要点：新增 55 个书目条目（中文原创 33、Thoughtworks 中国社区作者 7、读书雷达点名新增 11、Thoughtworks 全球新增 4），书池合计 133 + 55 = 188 项；与既有书池重合 15 项仅补充中文版与核验日期；非书条目 P1–P16 共 16 项（累计 34 项）；《Architecture as Code》仍是 Early Release、计划 2027-03；读书雷达主线四期、未找到 5.0；采纳 8 个浅主题目录加 5 个分面（含技术层次 bottom/middle/top/不适用）加年份元数据与“时间×技术层次”默认挑书四象限，并新建全量分类索引 `classified-master-reading-index.md` 一次性归类全部 222 个原编目项（按独立作品展开 `C5` 与 `C28` 后共 224 条主记录）。

## [2026-12-21] lint | 742 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 3 份新 raw、新建 5 篇新 wiki（含全量分类索引 `classified-master-reading-index.md`）、级联更新 2 篇旧 wiki 与 `wiki/index.md`、`wiki/log.md` 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 `742 fidelity suspect(s)`（与上一基线 `742` 持平，零新增）、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 单独运行检查 7 篇涉及文章（5 篇新建 + 2 篇更新）：全部为 `0 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 凭据与格式：对全部 12 个新建及修改文件运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描覆盖 gitleaks 默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`；`git diff --check -- raw wiki` 无输出（退出码 `0`）；`raw/` 与 `wiki/` 下无 symlink。

## [2026-12-21] ingest | 分类索引可读性整改与全量归类核对
- Disposition: Update
- Raw: raw/software-fundamentals-reading/2026-12-21-classification-landing-and-readability-rule.md
- Updated: 软件工程基本功选材全量分类索引（224 条主记录，覆盖全部 222 项）
- 要点：用户要求不用自造简称、一格不堆多条、书名写完整。全量索引的来源名称改为完整写法，代表样例改为每行一条，`#40` *AI Engineering* 补上副标题 *Building Applications with Foundation Models*。最终核对：222 个原编目项展开为 224 条主记录；技术层次底层 41、底层与中层 32、中层 48、中层与上层 25、上层 45、不适用 33；年份区间 2014 及以前 79、2015–2022 77、2023–2026 66、Early Release 1、未单列 1，合计 224。2015–2022 年为 77 条（《云原生模式》按中译 2020 计入；先前口径单列它得出 76 条）。年份待核说明实为 14 条，补充 `#28` 初版年份待版权页消歧。仍有打包计项未分开：新时代非书 #1、#3、#6、#9、#10、#12、#16、#18 与新时代跨界 #17；分开会使总数超过 224，待用户决定。

## [2026-12-21] ingest | Gemini 4 隐式缓存：官方规则与四模型实测现状
- Disposition: New; Update; Disputed
- Raw: raw/prompt-caching/2026-12-21-gemini-4-implicit-cache-status-and-rules.md
- Created: wiki/prompt-caching/gemini-4-implicit-caching-status-and-rules.md
- Updated: Gemini 4 Argon 上下文缓存：隐式缓存的掉点现象与社区反馈; Prompt Cache：前缀匹配与 cache key 的真实分工; Gemini 3.8 Flash 经 Copilot 的缓存归零与恢复

## [2026-12-21] ingest | CodeHealth MCP：CodeScene 的代码健康度检查接进 Agent
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-12-21-codehealth-mcp-vs-ub-mode-tools.md
- Created: wiki/agent-tooling/code-health-mcp.md
- Updated: ub-mode 配套工具：安装、升级与项目运行方式

## [2026-12-21] lint | 744 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 2 份新 raw、新建 2 篇 wiki、级联更新 4 篇旧 wiki 与 `wiki/index.md`、`wiki/log.md` 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 744 项 suspect（上一基线 742，新增 2 项均为新文章里 `1.25x` / `0.05x` 被检查器截成 `1.2` / `0.0` 的误报，两个原值均逐字存在于对应 raw），0 evidence error，0 unreferenced raw。
- 限定 6 篇文章复查：13 项 suspect；除上述 2 项外均为旧文既有内容（Sources 日期、旧结论引文）。
- 凭据与格式：对 10 个新建及修改文件逐文件运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描），全部 no leaks found；`git diff --check -- raw wiki` 无输出（退出码 0）；`raw/` 与 `wiki/` 下无 symlink。

## [2026-12-21] ingest | Nano Banana 3 与 noslop 提示词规则（minimaxir 实测笔记）
- Disposition: New
- Raw: raw/ai-coding-agents/2026-12-20-minimaxir-nano-banana-3-and-noslop.md
- Created: wiki/ai-coding-agents/nano-banana-3-and-noslop-prompting.md

## [2026-12-21] ingest | 本机 OMP 19.8.6 接入 Nano Banana 3 三通道与 gemini-web MCP 实测记录
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-21-omp-nano-banana-3-channels-and-gemini-web-mcp.md
- Updated: Google AI Pro 下 Claude Opus 5.5 与 Gemini 4 Neon 的渠道及 OMP 接入; OMP 中 Gemini Web 模型的双通道机制与平台原生能力边界; OMP 内建工具全集、会话暴露边界与内部地址空间

## [2026-12-21] ingest | OMP 19.8.6 generate_image 回退链、retry.fallbackChains 与 MCP 请求头行为摘录
- Disposition: Update
- Raw: raw/omp-config/2026-12-21-omp-19-8-6-generate-image-fallback-and-mcp-headers.md
- Updated: OMP retry 预算与 fallback 链语义; OMP 中 Gemini Web 模型的双通道机制与平台原生能力边界

## [2026-12-21] lint | 748 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 3 份新 raw、新建 1 篇 wiki（`nano-banana-3-and-noslop-prompting.md`）、更新 4 篇旧 wiki 与 `wiki/index.md`、`wiki/log.md` 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 `748 fidelity suspect(s)`（上一基线 `744`，新增 4 项均在 5 篇涉及文章的 scoped 检查中核实：分别为 `2026-12-20`、`2026-12-21` 元数据日期与 `19.8.6` 产品版本号假阳性，原值均存于对应 raw 的标题/元数据头），`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 限定 5 篇涉及文章复查：5 项 suspect（含旧文既有 1 条 2026-11-29 引文）、0 evidence error、0 unreferenced raw。
- 凭据与格式：对 8 个新建及修改文件逐文件运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`；`git diff --check -- raw wiki` 无输出（clean）；`raw/` 与 `wiki/` 下无 symlink。

## [2026-12-21] ingest | read-book 技能的设计依据与验证边界
- Disposition: Update
- Raw: raw/software-fundamentals-reading/2026-12-21-read-book-shelf-skill-and-browser-verification.md
- Updated: `read-book` 技能的设计依据与验证边界; 读书选材分类方案：浅目录、分面与按需视图
- 要点：将选书书架分支并入 `.agents/skills/read-book/`（不另建技能），新增 `render_shelf.py`（1,820 行）与 `test_render_shelf.py`（750 行），`reading/queue.md` 与 `map.md` `Catalog ID` 解耦个人进度；按 `no-prose` 精简 `SKILL.md` 重复说明并记录字节数（13,141 B → 13,439 B）；修复跨层 `#5` / 双载体 `#32` 标签筛选漏书、勾选目录折叠及 `file://` 复制仅弹窗缺陷；14/14 测试通过（0.942s，含 Chromium CDP 剪贴板粘贴回读），224 条渲染实测 9.1 ms。顺带将 `reading-list-classification-scheme.md` 与 `wiki/index.md` 中过时的「13 条」年份待核标记更正为「14 条」。

## [2026-12-21] lint | 748 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 1 份新 raw（`2026-12-21-read-book-shelf-skill-and-browser-verification.md`）、更新 2 篇 wiki（`read-book-skill-design-rationale.md`、`reading-list-classification-scheme.md`）与 `wiki/index.md`、`wiki/log.md` 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 `748 fidelity suspect(s)`（与上一基线 `748` 持平，零新增）、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 限定 2 篇涉及文章复查：`0 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 凭据与格式：对 5 个新建及修改文件逐文件运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖 gitleaks 默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`；`git diff --check -- raw wiki` 无输出（退出码 `0`）；`raw/` 与 `wiki/` 下无 symlink。

## [2026-12-21] ingest | Tern 1.0.1 开源、原版热切升级与维护工具退役
- Disposition: Update
- Raw: raw/tern/2026-12-21-tern-1-0-1-open-source-and-toolkit-retirement.md
- Updated: Tern 升级辅助工具与验收边界; Tern 跨机器补丁手册
- 要点：记录 `https://github.com/stencil-hq/tern` 2026-12-20 MIT 开源（`v1.0.1` commit `5803524438263d8d76024bfbcf373c4b27eaf4f1`）、`web/fonts.rs` 仅走 `add_fallback_data` 的源码核实与上游 `#278`；记录本机从 `0.9.42` 原版热切至 `1.0.1` 与 Windows Chrome 实测；退役 `tools/tern-maintain/`（152 文件）、`.agents/skills/tern-font-only-deploy/`（16 文件）与 `.github/workflows/tern-maintain.yml`（旧文件固定查阅 commit `5128f5e4105e4d87f39015283e63af887383bb3d`），并将 Wiki 证据检查与根目录 `tests/` unittest 抽离至 `tools/wiki-check/check.sh` 与 `.github/workflows/repo-checks.yml`；未跟踪的 `artifacts/`（约 `103M`）移至 `/home/cpf/.local/share/tern-maintain/archived-artifacts-2026-12-21`。

## [2026-12-21] ingest | Google Decisions API 实测与 OMP 19.8.6 judge 回退链接入
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-21-google-decisions-api-live-probe-and-omp-judge.md
- Updated: Gemini Decisions API：身份、与 OpenAI Decisions 的报文差异、生态接入与 Copilot 支持状态; OMP judge 角色链解析与 jev-latest 400 根因

## [2026-12-21] ingest | Google Colab 无头 CLI 与 MCP 接入 OMP：4-scope ADC、运行时规格与计费防漏
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-21-google-colab-cli-adc-mcp-and-omp-setup.md
- Updated: Google AI Pro 权益的 Coding Agent 集成与通用 LLM Provider 边界

## [2026-12-21] ingest | gemini-web MCP web_search 实测与 OMP 19.8.6 搜索回退链边界
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-21-gemini-web-mcp-web-search-probe-and-omp-fallback-boundary.md
- Updated: OMP 中 Gemini Web 模型的双通道机制与平台原生能力边界; OMP web search: provider 清单、fallback 与凭证来源

## [2026-12-21] ingest | mattpocock/skills ea 技能演进、托管机制与编排边界
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-21-mattpocock-ea-skill-history-and-mechanics.md
- Updated: mattpocock/skills：两轴分类的工程 skill 集; pstack 与 matt 的同场景选型

## [2026-12-21] ingest | alibaba/open-code-review --plan 改为显式开启与 Compare API 截断核验
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-21-open-code-review-plan-optin-and-compare-api-truncation.md
- Updated: Alibaba Open Code Review（ocr）：六阶段审查管线、双模式边界与本机接入; skills CLI 性能模型：目录发现比安装数量更关键

## [2026-12-21] lint | 747 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 5 份新 raw、新建 1 篇 wiki（`google-colab-cli-mcp-and-omp-integration.md`）、更新 9 篇旧 wiki 与 `wiki/index.md`、`wiki/log.md` 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 `747 fidelity suspect(s)`（较上一基线 `748` 净减 `1`，新增 `0` 项）、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 限定 10 篇涉及文章复查：共 `18` 项既有历史 suspect（`0` 项新增）、`0` evidence error、`0` unreferenced raw。
- 凭据与格式：对 17 个新建及修改文件逐文件运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖 gitleaks 默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`；`git diff --check -- raw wiki` 无输出（退出码 `0`）；`raw/` 与 `wiki/` 下无 symlink。

## [2026-12-21] ingest | Tern Web 1.0.1 字体渲染体验、origin 隔离与 CI 验收
- Disposition: Update
- Raw: raw/tern/2026-12-21-tern-web-font-ux-origin-and-ci-results.md
- Updated: Tern 网页字体修改与版本迁移; Tern 设置存储位置; Tern 升级辅助工具与验收边界

## [2026-12-21] ingest | tokscale 中 gemini-4-neon 跨渠道核账与网页反代用量边界
- Disposition: New; Update
- Raw: raw/tokscale/2026-12-21-gemini-4-neon-cost-audit-and-web-proxy-usage.md
- Updated: tokscale provider_overrides 补价与未上架模型口径

## [2026-12-22] ingest | 手造袖珍系统与实战工作坊清单（Building the Miniature）
- Disposition: New; Update
- Raw: raw/software-fundamentals-reading/2026-12-22-build-your-own-miniature-systems-and-workshops.md
- Updated: Deterministic Simulation Testing（确定性模拟测试）：单线程 Tick 驱动与故障重放

## [2026-12-22] ingest | Gemini 4 隐式缓存：官方规则与四模型实测现状
- Disposition: Update; Disputed
- Raw: raw/prompt-caching/2026-12-22-gemini-4-neon-0-1x-tpm-cache-limit.md

## [2026-12-22] ingest | Fowler Rishikesh 闭门会笔记：Agentic Engineering 的工程争议与小样本观察
- Disposition: New
- Raw: raw/harness-engineering/2026-12-22-fowler-fragments-2026-12-21-and-expert-generalists.md

## [2026-12-22] ingest | 信息质量、压缩力与 AI 时代的阅读训练
- Disposition: New
- Raw: raw/software-fundamentals-reading/2026-12-22-gurwinder-most-enlightening-words-babel.md

## [2026-12-22] ingest | Elad Gil《AI 10X in 2027》：指数加速、鸿沟与投资视角
- Disposition: New
- Raw: raw/ai-coding-agents/2026-12-22-elad-gil-ai-10x-in-2027.md

## [2026-12-22] lint | 766 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 5 份新 raw（其中 `2026-12-22-gemini-4-neon-0-1x-tpm-cached-tokens.md` 因命中 `.gitignore` `*token*` 规则改名为 `2026-12-22-gemini-4-neon-0-1x-tpm-cache-limit.md` 并同步更新链接）、新建 4 篇 wiki、更新 2 篇旧 wiki 与 `wiki/index.md`、`wiki/log.md` 后运行 `bash tools/wiki-check/check.sh`：全库 `766 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`；随后补齐 MIT 6.1810 (xv6) 与 OSTEP 摘录并重跑检查
- 限定 6 篇涉及文章复查：`19` 项 suspect（经对照 raw 为日期元数据、派生倍率或既有内容，无新增事实偏差）、`0` evidence error、`0` unreferenced raw。
- 凭据与格式：对 11 个新建及正文修改文件逐文件运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖 gitleaks 默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`（邮件收件邮箱已脱敏为 `<EMAIL>`）；`git diff --check -- raw wiki` 与 `find raw wiki -type l -print` 均无输出；补丁后对 3 个修改文件复跑 gitleaks 均无泄漏

## [2026-12-22] ingest | Apache Asyncband：执行器无关的 Async Rust 并发原语库
- Disposition: New
- Raw: raw/apache-ecosystem/2026-12-22-apache-asyncband-docs-and-graduation.md

## [2026-12-22] ingest | Apache 基金会在 Agentic 时代的动向、项目与采用现状
- Disposition: New
- Raw: raw/apache-ecosystem/2026-12-22-asf-agentic-projects-governance-and-adoption.md

## [2026-12-22] ingest | Sean Goedecke：2026 复盘、大厂工程动力学与十篇代表作精要
- Disposition: New
- Raw: raw/software-architecture/2026-12-22-seangoedecke-2026-wrapup-top10-and-profile.md

## [2026-12-22] ingest | Anomaly Rune：面向 Agent 验收的 Rust GPU 跨平台原生 UI 框架
- Disposition: New; Update
- Raw: raw/opencode/2026-12-22-anomalyco-rune-framework-and-electron-cutover.md
- Updated: OpenCode V2 迁移：发布、破坏变更与本机兼容性

## [2026-12-22] ingest | Transitions.dev：面向 Coding Agent 的 Web UI 动效配方库与工具套件
- Disposition: New
- Raw: raw/agent-tooling/2026-12-22-transitions-dev-motion-library-and-agent-suite.md

## [2026-12-22] ingest | NVIDIA NOCA：安全隔离多机 Computer Use 及与 OMP、Skydive 对照
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-12-22-nvidia-noca-architecture-and-benchmarks.md
- Updated: OMP computer prelude 与桌面自动化; Skydive：实时计算机使用的模型、WebRTC 链路与 Copilot 边界; Cua Driver 与 OMP computer use 对照

## [2026-12-22] ingest | OMP 19.8.7–19.8.9 版本综述：Claude 5.6、Grok Voice 3.0、Model Instructions 与多路修复
- Disposition: New
- Raw: raw/omp/2026-12-22-omp-release-19-8-7-to-19-8-9.md

## [2026-12-22] ingest | OMP 19.8.9 配置与交互面变化（相对 19.8.6）
- Disposition: New
- Raw: raw/omp-config/2026-12-22-omp-19-8-9-config-delta-and-consumers.md

## [2026-12-22] ingest | GitHub Copilot 2026 年 12 月 Changelog 与周边定价动态
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-22-info-tracker-run-and-copilot-changelog.md

## [2026-12-22] ingest | GPT-Ada：OpenAI Voyager 邀测模型定位、6.x 代际归属与安全权衡
- Disposition: New
- Raw: raw/ai-coding-agents/2026-12-22-gpt-ada-voyager-and-system-card.md

## [2026-12-22] ingest | LLM 外部生产护栏（AI Guardrails）：机制分界与主流平台工具对照
- Disposition: New
- Raw: raw/agent-tooling/2026-12-22-llm-guardrails-platforms-and-production-safeguards.md

## [2026-12-22] lint | 772 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 5 份新 raw、新建 4 篇 wiki、更新 `wiki/copilot-gateway/copilot-changelog-2026-12.md`（及两篇互链 `See Also`）与 `wiki/index.md`、`wiki/log.md` 后运行 `bash tools/wiki-check/check.sh`：全库 `772 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 限定 7 篇涉及文章复查：`8` 项 suspect（6 项为本次新建文章中的版本号 `See Also` 互链、自带引号术语或机制推断边界声明，2 项为 `frontier-coding-models-2026-12-comparison.md` 既有内容）、`0` evidence error、`0` unreferenced raw。
- 凭据与格式：对 14 个新建及修改文件逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖默认与 `.gitleaks.toml` 规则），全部 `no leaks found`；`git diff --check -- raw wiki` 与 `raw`/`wiki` symlink 检查均无异常。

## [2026-12-22] ingest | Agentic Awesome Skills（AAS）与上游溯源链
- Disposition: New
- Raw: raw/agent-tooling/2026-12-22-aas-and-antigravity-skills-audit.md

## [2026-12-22] ingest | Gemini Web2API：tool_call 围栏外尾随杂字、服务端续接自污染与 502/修复重试双守卫绕过
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-22-gemini-web2api-tool-fence-trailing-text-and-guard-bypass.md
- New: wiki/gateway-maintenance/gemini-web2api-tool-fence-trailing-text-and-guard-bypass.md
- Updated: wiki/gateway-maintenance/gemini-web2api-request-timeout-and-triage.md (See Also 互链与 Updated 刷新)
- Updated: wiki/ai-coding-agents/gemini-web-reverse-proxy-ecosystem.md (代码块派工具调用风险交叉引用、Raw/Sources 补充、See Also 与 Updated 刷新)

## [2026-12-23] ingest | The Pragmatic Engineer 2026 征文合集：82 篇一线 AI 工程实践全景
- Disposition: New
- Raw: raw/software-factory/2026-12-22-pragmatic-engineer-essay-challenge-part1-and-part2.md
- Updated: wiki/software-factory/ai-software-factory-landscape.md (See Also 互链); wiki/software-factory/software-factory-slop-and-verification-limits.md (See Also 互链)

## [2026-12-23] ingest | Blend Supply 与 Twill 软件工厂深度剖析：Dark Factory 边界、四步除根防线与存量改造
- Disposition: New
- Raw: raw/software-factory/2026-10-03-joshua-warren-blend-supply-omp-factory-and-factcheck.md; raw/software-factory/2026-10-27-cate-huston-twill-software-factory.md
- Updated: wiki/software-factory/ai-software-factory-landscape.md (See Also 互链); wiki/software-factory/software-factory-slop-and-verification-limits.md (See Also 互链)

## [2026-12-23] ingest | The Pragmatic Engineer 2026 年度全景、实战切片与可执行做法
- Disposition: New; Update
- Raw: raw/software-factory/2026-12-23-pragmatic-engineer-2026-roundup-and-11-picks.md
- New: wiki/software-factory/pragmatic-engineer-2026-landscape-and-actionables.md
- Updated: wiki/software-factory/pragmatic-engineer-2026-essay-challenge.md (补入总冠军 Neil Kakkar 实战复盘与 See Also); wiki/software-architecture/delivery-velocity-vs-cognitive-debt-and-culture.md (升级 Gergely LDX3 一手全文数据、补 Meta 2026 强制转岗与指标施压反例、Updated 刷新); wiki/harness-engineering/long-running-agent-review-strategies.md (补 Duckbill 分流实测、Uber uReview、Codex 分级 review 与 Updated 刷新); wiki/software-factory/ai-software-factory-landscape.md (See Also 互链)

## [2026-12-23] lint | 771 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 1 份新 raw、新建 1 篇 wiki、更新 4 篇 wiki（含 1 处纯 `See Also` 互链）并更新 `wiki/index.md`、`wiki/log.md` 后运行 `bash tools/wiki-check/check.sh`：全库 `771 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`；限定本次涉及的 5 篇 wiki 文章复查为 `0 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 凭据与格式：对 8 个新建及修改文件逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描），全部 `no leaks found`；`git diff --check -- raw wiki` 与 `raw`/`wiki` symlink 检查均无异常。

## [2026-12-23] ingest | Antigravity 第三方客户端政策、执行范围与计费边界（12-23 合规演进与白名单细则）
- Disposition: Update
- Raw: raw/omp-auth/2026-12-23-omp-antigravity-cli-tos-timeline-and-19-8-11.md
- Updated: Antigravity 第三方客户端政策、执行范围与计费边界; OMP `antigravity-cli`：Antigravity CLI 的 ACP provider

## [2026-12-23] ingest | Antigravity 第三方客户端与 ACP 桥接对照（pi-native-agy 与 Hybrid 桥）
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-23-pi-native-agy-and-hybrid-acp-bridges.md
- Updated: Antigravity 第三方客户端与 ACP 桥接对照; 在任意 coding agent 里调用完整 agy：三种通用委派方案

## [2026-12-23] ingest | antigravity-cli 假 429 与提示词 cloak 核查（12-23）
- Disposition: Update
- Raw: raw/omp-auth/2026-12-23-antigravity-prompt-cloak-and-429-audit.md
- Updated: OMP `antigravity-cli`：Antigravity CLI 的 ACP provider

## [2026-12-23] ingest | OMP 19.8.10–19.8.11：Fireworks Nexus 与 Kimi K3.2 Flash、`/btw` 主动建议与 Prompt Cache 保护
- Disposition: New
- Raw: raw/omp/2026-12-23-omp-release-19-8-10-and-19-8-11.md

## [2026-12-23] ingest | OMP 19.8.11 配置与交互面变化（相对 19.8.9）及本机核对
- Disposition: New
- Raw: raw/omp-config/2026-12-23-omp-19-8-11-config-delta-and-local-audit.md

## [2026-12-23] ingest | info-tracker 2026-12-23 周边发布与 OpenCode Go 模型调整
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-23-info-tracker-run-and-opencode-go-models.md
- Updated: GitHub Copilot 2026 年 12 月 Changelog 与周边定价动态; OpenCode Go 套餐、共享额度与跨客户端规则

## [2026-12-23] lint | 773 fidelity suspect(s), 0 evidence error(s), 1 unreferenced raw file(s)（并发会话 raw 未引用）
- 本次入库 6 份新 `raw/`、新建 2 篇 `wiki/` 并更新 6 篇既有 `wiki/` 与 `wiki/index.md`、`wiki/log.md` 后，运行 `bash tools/wiki-check/check.sh`：全库 `773 fidelity suspect(s)`、`0 evidence error(s)`、`1 unreferenced raw file(s)`。其中唯一的 `unreferenced raw` 为并发会话新写入的 `raw/tern/2026-12-23-uv-bun-tern-updater-and-1-0-2-dogfood.md`（非本次会话产物，未代为处理）；本次 6 份新 `raw/` 均被本次文章 `Raw` 字段引用。对本次涉及的 8 篇 `wiki/` 文章定向运行 `check_evidence.py` 为 `0 evidence error(s)`、`0 unreferenced raw file(s)`，剩余 9 项 `fidelity suspect` 均属已知假阳性类别（`5.6`/`19.8.7` 等模型与版本号、See Also 链接标题版本号、旧段落中落在旧 raw fenced code 里的日期、旧段落加粗短语），新写正文无未解释 suspect。
- 凭据、格式与 Git 边界：对本次 6 份新 `raw/` 与 8 篇涉及 `wiki/`（共 14 个文件）运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>` 模式扫描（覆盖默认规则与 `.gitleaks.toml` 扩展规则），全部返回 `0` 泄漏；未对大段旧文逐行人工通读，新写正文由本次写入且不含凭据。`git diff --check` 针对上述文件无输出，`raw/` 与 `wiki/` 下 symlink 数为 `0`，新建/修改文章 H1 后 `Sources`/`Raw`/`Updated` 连续三行完整且全文无 `<br>`。未提交 Git（仓库规则要求用户明确要求才提交），并发会话在 `wiki/index.md`、`wiki/log.md` 中的未提交改动原样保留。

## [2026-12-23] ingest | uv-bun 接入 Tern 自动热切更新器与 1.0.2 真实 Dogfood 验收
- Disposition: Update
- Raw: raw/tern/2026-12-23-uv-bun-tern-updater-and-1-0-2-dogfood.md
- Updated: wiki/tern/maintenance-toolkit.md; wiki/gateway-maintenance/uv-bun-multi-target-updater.md (See Also 互链)

## [2026-12-23] ingest | Tern 开源版功能全景、配置分层、用户心智与 UI 布局互斥核实
- Disposition: New; Update
- Raw: raw/tern/2026-12-23-tern-open-source-features-configs-concepts-layouts.md
- New: wiki/tern/open-source-features-and-ui-layouts.md
- Updated: wiki/tern/settings-schema.md; wiki/tern/object-model.md; wiki/terminal-multiplexers/herdr-tern-agent-sidebar.md

## [2026-12-23] lint | 771 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 2 份新 `raw/tern/`、新建 `wiki/tern/open-source-features-and-ui-layouts.md`、更新 5 篇既有 wiki 文章（含 1 处纯 `See Also` 互链）并更新 `wiki/index.md`、`wiki/log.md` 后运行 `bash tools/wiki-check/check.sh`：全库 `771 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 定向运行 `python3 tools/wiki-check/check_evidence.py` 核对本次涉及的 6 篇 wiki 文章：`open-source-features-and-ui-layouts.md`、`herdr-tern-agent-sidebar.md`、`uv-bun-multi-target-updater.md` 均为 `0` suspect；其余 3 篇共 `18` 项 suspect 均属 2026-10/11 旧正文的既有项，本次新增内容 `0` suspect、`0` evidence error、`0` unreferenced raw。
- 凭据与格式：对全部 10 个新建与修改文件逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖默认与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`（未对大段旧文逐行通读，新写内容均已脱敏不含明文凭据）；`git diff --check` 无输出，`raw/` 与 `wiki/` 下 symlink 数为 `0`，新建与修改正文不含 `<br>`。

## [2026-12-24] ingest | Tern CSS 插件双轴导航尝试与上游 Issue
- Disposition: Update
- Raw: raw/tern/2026-12-24-tern-dual-axis-navigation-plugin-experiment.md
- Updated: Tern 开源版功能全景与界面布局图谱; Herdr 与 Tern：agent 侧栏与对象层级

- 写入 1 份新 raw、更新 2 篇 wiki（Tern 开源版功能全景与界面布局图谱、Herdr 与 Tern：agent 侧栏与对象层级）并更新 wiki/index.md、wiki/log.md 后运行 `bash tools/wiki-check/check.sh`：全库 `771 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`；对两篇更新文章定向运行 `check_evidence.py` 为 `0 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 凭据与格式：对新建与修改的 5 个文件逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描），全部 `no leaks found`（未逐行人工通读全部旧文）；`git diff --check` 无输出。本轮未改动 raw/wiki 的 symlink；未提交 Git。

## [2026-12-24] lint | 771 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)

## [2026-12-24] ingest | openINTJ 架构剖析与工具输出原文验真横向对照
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-24-openintj-wechat-article-and-repo-source.md; raw/ai-coding-agents/2026-12-24-tool-output-grounding-and-stance-check-survey.md
- New: wiki/ai-coding-agents/openintj-and-tool-output-grounding.md
- Updated: AI Coding Agent 对比：真正独特优势（19 家）

## [2026-12-24] lint | 771 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 2 份新 `raw/ai-coding-agents/`、新建 `wiki/ai-coding-agents/openintj-and-tool-output-grounding.md`、更新 `wiki/ai-coding-agents/4-agent-comparison.md` 与 `wiki/index.md`、`wiki/log.md` 后运行 `bash tools/wiki-check/check.sh`：全库 `771 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 定向运行 `python3 tools/wiki-check/check_evidence.py . wiki/ai-coding-agents/openintj-and-tool-output-grounding.md wiki/ai-coding-agents/4-agent-comparison.md`：`openintj-and-tool-output-grounding.md` 为 `0` suspect；`4-agent-comparison.md` 剩余 `3` 项 suspect 均为 2026-09 旧段落既有项，本次新增正文 `0` suspect、`0` evidence error、`0` unreferenced raw。
- 凭据与格式：对本次涉及的 6 个新建与修改文件逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖默认与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`（未对大段旧文逐行通读，新写内容均已脱敏不含明文凭据）；`git diff --check` 无输出，`raw/` 与 `wiki/` 下 symlink 数为 `0`，本次新增与修改正文不含 `<br>`（`wiki/index.md` 原有历史行含 2 处 `<br>`）。未提交 Git，并发会话在 `wiki/terminal-multiplexers/herdr-tern-agent-sidebar.md`、`wiki/tern/open-source-features-and-ui-layouts.md`、`raw/tern/2026-12-24-tern-dual-axis-navigation-plugin-experiment.md`、`wiki/index.md` 与 `wiki/log.md` 中的未提交改动原样保留。

## [2026-12-24] ingest | WSL 浏览器代码审阅与文件查看工具选型（2026-12-24）
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-12-24-wsl-browser-code-review-and-file-viewers.md
- Created: wiki/agent-tooling/wsl-browser-code-review-viewers.md
- Updated: long-running-agent-review-strategies

## [2026-12-24] ingest | OpenCode v2 ACP 客户端路线对照与 OMP ACP 服务端能力边界
- Disposition: New; Update
- Raw: raw/opencode/2026-12-24-opencode-v2-acp-client-ecosystem-and-bridge-audit.md; raw/omp/2026-12-24-omp-acp-server-capabilities-and-slash-commands-audit.md
- New: wiki/opencode/opencode-v2-acp-clients-and-provider-plugins.md; wiki/omp/omp-acp-server-mode-capabilities-and-limits.md
- Updated: wiki/omp-slash-commands/builtin-slash-commands.md; wiki/omp-commands/cli-subcommands-reference.md; wiki/opencode/opencode-v2-migration.md; wiki/omp-auth/antigravity-cli-acp-provider.md; wiki/ai-coding-agents/antigravity-third-party-clients-and-acp-bridges.md

## [2026-12-24] lint | 771 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 2 份新 `raw/`（`raw/opencode/` 与 `raw/omp/`）、新建 2 篇 `wiki/` 文章、更新 5 篇既有 `wiki/` 文章（1 处正文小结 + 5 处 `See Also`/表内短指针）并更新 `wiki/index.md`、`wiki/log.md` 后运行 `bash tools/wiki-check/check.sh`：全库 `771 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 定向运行 `python3 tools/wiki-check/check_evidence.py` 核对本次涉及的 7 篇 `wiki/` 文章：2 篇新建文章及 `cli-subcommands-reference.md`、`antigravity-cli-acp-provider.md` 均为 `0` suspect；`builtin-slash-commands.md`（`7` 项）、`opencode-v2-migration.md`（`3` 项）、`antigravity-third-party-clients-and-acp-bridges.md`（`3` 项）共 `13` 项均属既有旧段落，本次新增与改动内容 `0` suspect、`0` evidence error、`0` unreferenced raw。
- 凭据与格式：对全部 11 个新建与修改文件逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖默认与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`（未对大段旧文逐行通读，新写内容均不含明文凭据或运行标识）；`git diff --check` 无输出，`raw/` 与 `wiki/` 下 symlink 数为 `0`，新建与修改正文不含 `<br>`；未提交 Git。

## [2026-12-24] ingest | OMP 19.8.12 版本综述：文本工具调用默认关闭、跨仓编辑隔离、steeringTarget 切为 aside 与扩展加载收口
- Disposition: New; Update
- Raw: raw/omp/2026-12-24-omp-release-19-8-12.md
- New: wiki/omp/release-19-8-12.md
- Updated: wiki/omp-auth/auth-broker-gateway.md; wiki/omp-turn/turn-run-and-midrun-messaging.md

## [2026-12-24] ingest | OMP 19.8.12 配置与交互面变化（相对 19.8.11）及本机切换与闭环
- Disposition: New; Update
- Raw: raw/omp-config/2026-12-24-omp-19-8-12-config-delta-and-local-apply.md
- New: wiki/omp-config/release-config-changes-19-8-12.md
- Updated: wiki/omp-turn/turn-run-and-midrun-messaging.md; wiki/omp-auth/auth-broker-gateway.md; wiki/omp-slash-commands/builtin-slash-commands.md

## [2026-12-24] ingest | info-tracker 2026-12-24 周边发布与 OpenCode Go SubQ Savant 1.4/1.5 计费切换
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-24-info-tracker-run-and-opencode-go-subq-savant.md
- Updated: wiki/copilot-gateway/copilot-changelog-2026-12.md; wiki/opencode/opencode-go-plans-and-shared-allowance.md

## [2026-12-24] lint | 778 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 3 份新 `raw/`（`raw/omp/`、`raw/omp-config/`、`raw/agent-tooling/`）、新建 2 篇 `wiki/` 文章（`wiki/omp/release-19-8-12.md`、`wiki/omp-config/release-config-changes-19-8-12.md`）、更新 5 篇既有 `wiki/` 文章并更新 `wiki/index.md`、`wiki/log.md` 后运行 `bash tools/wiki-check/check.sh`：全库 `778 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 定向运行 `python3 tools/wiki-check/check_evidence.py` 核对本次涉及的 7 篇 `wiki/` 文章：`copilot-changelog-2026-12.md`、`opencode-go-plans-and-shared-allowance.md`、`turn-run-and-midrun-messaging.md` 均为 `0` suspect；`release-19-8-12.md`（`4` 项：`19.8.10`/`3.2`/`19.8.0`/`19.8.2`）与 `release-config-changes-19-8-12.md`（`3` 项：`19.8.9`/`19.8.2`/`19.7.1`）均来自 `See Also` 互链标题；`auth-broker-gateway.md`（`1` 项：`19.0.1`）与 `builtin-slash-commands.md`（`7` 项）均为既有旧段落原有项；本次新增与改动正文实际 `0` suspect、`0` evidence error、`0` unreferenced raw。
- 凭据、格式与 Git 边界：对全部 12 个新建与修改文件（3 份 `raw/` + 7 篇 `wiki/` + `wiki/index.md` + `wiki/log.md`）逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`（未对 5 篇更新文章的大段旧文逐行人工通读，新写内容均已脱敏且不含明文凭据）；`git diff --check -- raw wiki` 无输出，`raw/` 与 `wiki/` 下 symlink 数为 `0`，新建与修改正文不含 `<br>`；未提交 Git，工作区既有无关改动均原样保留。

## [2026-12-24] ingest | OMP 默认配置变更提示机制（changed-default prompts）与 v19.8.13 两项默认值变更
- Disposition: New; Update
- Raw: raw/omp-config/2026-12-24-omp-changed-default-prompts-and-19-8-13-revert.md
- New: wiki/omp-config/changed-default-prompts.md
- Updated: wiki/omp-turn/turn-run-and-midrun-messaging.md; wiki/omp-config/compaction-methods-and-history-uri.md; wiki/omp-config/cfg-url-resolution.md

## [2026-12-24] lint | 779 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 1 份新 `raw/omp-config/`、新建 1 篇 `wiki/omp-config/changed-default-prompts.md`、更新 3 篇既有 `wiki/` 文章（`turn-run-and-midrun-messaging.md`、`compaction-methods-and-history-uri.md`、`cfg-url-resolution.md`）及 `wiki/index.md`、`wiki/log.md` 后运行 `bash tools/wiki-check/check.sh`：全库 `779 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 定向运行 `python3 tools/wiki-check/check_evidence.py` 核对本次涉及的 4 篇 `wiki/` 文章：`turn-run-and-midrun-messaging.md` 与 `cfg-url-resolution.md` 均为 `0` suspect；`changed-default-prompts.md` 仅 1 项 `19.8.11`（来自第 78 行 `See Also` 互链标题 `OMP 19.8.12 配置与交互面变化（相对 19.8.11）及本机切换与闭环`）；`compaction-methods-and-history-uri.md` 的 4 项（`19.4.6`/`19.4.9`/`19.8.6`/`2026-11-21`）均为未改动的既有旧文原有项；本次新增与改动正文实际 `0` suspect、`0` evidence error、`0` unreferenced raw。
- 凭据、格式与 Git 边界：对全部 7 个新建与修改文件（1 份 `raw/` + 4 篇 `wiki/` + `wiki/index.md` + `wiki/log.md`）逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`（未对 3 篇更新文章及索引/日志的大段旧文逐行人工通读，新写内容均不含明文凭据）；`git diff --check -- raw wiki` 无输出，`raw/` 与 `wiki/` 下 symlink 数为 `0`，新建与修改正文不含 HTML 换行标签；未提交 Git，已暂存的 `omp/agent/config.yml` 及工作区既有无关改动均原样保留。

## [2026-12-24] ingest | MLflow 3.x 平台能力、OMP OTLP 接入与 /stats 边界
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-12-24-mlflow-3-platform-and-omp-otel-integration.md; raw/omp-slash-commands/2026-12-24-omp-stats-readme-and-trace-debug-boundary.md
- New: wiki/agent-tooling/mlflow-3-vs-omp-observability.md
- Updated: wiki/omp-slash-commands/builtin-slash-commands.md; wiki/omp/env-variables-reference.md

## [2026-12-24] lint | 777 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 2 份新 `raw/`（`raw/agent-tooling/`、`raw/omp-slash-commands/`）、新建 1 篇 `wiki/` 文章（`wiki/agent-tooling/mlflow-3-vs-omp-observability.md`）、更新 2 篇既有 `wiki/` 文章（`wiki/omp-slash-commands/builtin-slash-commands.md`、`wiki/omp/env-variables-reference.md`）并更新 `wiki/index.md`、`wiki/log.md` 后运行 `bash tools/wiki-check/check.sh`：全库 `777 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 定向运行 `python3 tools/wiki-check/check_evidence.py` 核对本次涉及的 3 篇 `wiki/` 文章：`mlflow-3-vs-omp-observability.md` 为 `0` suspect；`builtin-slash-commands.md`（`6` 项）与 `env-variables-reference.md`（`16` 项）均为未改动的既有旧段落原有项；本次新增与改动正文实际 `0` suspect、`0` evidence error、`0` unreferenced raw。
- 凭据、格式与 Git 边界：对全部 7 个新建与修改文件（2 份 `raw/` + 3 篇 `wiki/` + `wiki/index.md` + `wiki/log.md`）逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`（新写内容经逐行核对不含明文凭据；未对 2 篇更新文章及索引/日志的未改动旧段落逐行人工通读）；`git diff --check -- raw wiki` 无输出，`raw/` 与 `wiki/` 下 symlink 数为 `0`，新建与改动正文不含 HTML 换行标签；未提交 Git，工作区既有无关改动均原样保留。

## [2026-12-24] ingest | OMP TUI :::steps 等列表型容器块与 renderBlocks 系统提示词门控
- Disposition: Update
- Raw: raw/omp/2026-12-24-omp-tui-steps-directive-and-render-blocks.md
- Updated: wiki/omp/markdown-heading-rendering.md

## [2026-12-24] ingest | OMP 19.8.13–19.8.14 版本综述：默认变更提示、steeringTarget 回调、/dose 与 Spotlight 细化、默认模型目录刷新与 Nix Flake
- Disposition: New; Update
- Raw: raw/omp/2026-12-24-omp-release-19-8-13-and-19-8-14.md
- New: wiki/omp/release-19-8-13-to-19-8-14.md
- Updated: wiki/omp/spotlight-relevance-scoring.md; wiki/omp/env-variables-reference.md; wiki/omp-slash-commands/builtin-slash-commands.md

## [2026-12-24] ingest | OMP 19.8.12 → 19.8.14 配置与交互面变化及源码消费方核实
- Disposition: New; Update
- Raw: raw/omp-config/2026-12-24-omp-19-8-12-to-19-8-14-config-delta.md
- New: wiki/omp-config/release-config-changes-19-8-14.md
- Updated: wiki/omp-config/changed-default-prompts.md; wiki/omp/spotlight-relevance-scoring.md; wiki/omp/env-variables-reference.md; wiki/omp-slash-commands/builtin-slash-commands.md

## [2026-12-24] ingest | oh-my-openagent 5.1.184 与 omo-ai 5.1.164 分发分叉及 omo-configs 升级盘点
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-24-omo-configs-5-1-184-upgrade-and-parser-fix.md
- Updated: wiki/agent-tooling/config-inventory-skill-maintenance.md; wiki/ai-coding-agents/omo-native-vs-plugin.md

## [2026-12-24] lint | 778 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 4 份新 `raw/`（`raw/omp/` 2 份、`raw/omp-config/` 1 份、`raw/agent-tooling/` 1 份）、新建 2 篇 `wiki/` 文章（`wiki/omp/release-19-8-13-to-19-8-14.md`、`wiki/omp-config/release-config-changes-19-8-14.md`）、更新 7 篇既有 `wiki/` 文章及 `wiki/index.md`、`wiki/log.md` 后运行 `bash tools/wiki-check/check.sh`：全库 `778 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 定向运行 `python3 tools/wiki-check/check_evidence.py` 核对本次涉及的 9 篇 `wiki/` 文章：2 篇新建文章均为 `0` suspect；其余 7 篇既有文章共 `35` 项（其中 `omo-native-vs-plugin.md` 新增节标题中的 `2026-12` 为月份简写，对应 raw 已载明具体日期 `2026-12-19` 与 `2026-12-24`，其余 `34` 项均为未改动既有旧段落原有项），本次新增与改动内容无真实证据偏差、`0` evidence error、`0` unreferenced raw。
- 凭据、格式与链接边界：对全部 15 个新建与修改文件逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`（新写内容经逐行核对不含明文凭据；未对 7 篇更新文章及索引/日志的未改动旧段落逐行人工通读）；`git diff --check -- raw wiki` 无输出，`raw/` 与 `wiki/` 下 symlink 数为 `0`，9 篇 `wiki/` 相对链接零失效，新建与改动正文不含 HTML 换行标签；未提交 Git，工作区既有无关改动均原样保留。

## [2026-12-24] ingest | 全局规则体系重构、45 会话过密审计与人话改写规律（commit `b777186a61`）
- Disposition: Update
- Raw: raw/harness-engineering/2026-12-24-rule-system-redesign-human-talk-and-density-audit.md
- Updated: wiki/harness-engineering/instruction-file-structure-and-attention-budget.md; wiki/harness-engineering/agent-expression-coherence-and-claude-md-rules.md; wiki/harness-engineering/watchdog-review-design.md; wiki/agy-config/global-rules-loading.md

## [2026-12-24] ingest | block-cya-and-br.md 事后提醒机制、正则放宽与本机 judge 配置核实
- Disposition: Update
- Raw: raw/omp-ttsr/2026-12-24-block-cya-regex-fix-and-judge-model-config.md
- Updated: wiki/omp-ttsr/rule-design-and-false-positive-cases.md; wiki/omp-ttsr/ttsr-and-judge.md; wiki/harness-engineering/watchdog-review-design.md

## [2026-12-24] ingest | px0 在 WSL2 中的安装、自启部署与 uv-bun 维护
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-12-24-px0-wsl-deploy-and-uv-bun-integration.md
- New: wiki/agent-tooling/px0-wsl-setup-and-uv-bun-updates.md
- Updated: wiki/agent-tooling/wsl-browser-code-review-viewers.md

## [2026-12-24] lint | 778 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 1 份新 `raw/`（`raw/agent-tooling/2026-12-24-px0-wsl-deploy-and-uv-bun-integration.md`）、新建 1 篇 `wiki/` 文章（`wiki/agent-tooling/px0-wsl-setup-and-uv-bun-updates.md`）、更新 1 篇既有 `wiki/` 文章（`wiki/agent-tooling/wsl-browser-code-review-viewers.md`）并同步 `wiki/index.md`、`wiki/log.md` 后运行 `bash tools/wiki-check/check.sh`：全库 `778 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 定向运行 `python3 tools/wiki-check/check_evidence.py . wiki/agent-tooling/px0-wsl-setup-and-uv-bun-updates.md wiki/agent-tooling/wsl-browser-code-review-viewers.md`：两篇文章均为 `0 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 对 5 个新建与修改文件逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`（新写内容经逐行核对不含明文凭据与运行标识；`wiki/index.md` 与 `wiki/log.md` 未改动旧段落未逐行人工通读）；`git diff --check -- raw wiki` 无输出，`raw/` 与 `wiki/` 下 symlink 数为 `0`，未提交 Git。

## [2026-12-24] ingest | OMP ACP 模式与 OpenCode v2 桥接：mcp.acpServers 已证伪断言修正与无头冒烟
- Disposition: Update; Disputed
- Raw: raw/omp/2026-12-24-omp-acp-mcp-acpservers-and-bridge-smoke.md
- Updated: wiki/omp/omp-acp-server-mode-capabilities-and-limits.md; wiki/opencode/opencode-v2-acp-clients-and-provider-plugins.md
- 修正 1: 两篇文章此前基于 main.ts:656 enableMCP: false 与 client.ts mcpServers: [] 推断「联用时本地 MCP 工具全部不可用」；实读本机 omp/19.8.14 src/mcp/settings.ts 与 src/modes/acp/acp-agent.ts:3690-3715 确认存在官方白名单 mcp.acpServers（精确名匹配、受 enabled: false 约束、#23522 支持子代理继承），并实跑验证 omp acp 在 mcpServers: [] 下成功暴露磁盘配置 MCP 工具，两处原句保留并加 Status: Outdated (2026-12-24) 块。
- 失败模式: 仅追查 main.ts 的 createAcpSessionFactory(enableMCP: false) 而未排查 modes/acp/acp-agent.ts 中的主机 MCP 装配逻辑，导致漏看针对空 mcpServers 客户端专门引入的 mcp.acpServers 白名单（#16783）。

## [2026-12-24] lint | 778 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 1 份新 `raw/`（`raw/omp/2026-12-24-omp-acp-mcp-acpservers-and-bridge-smoke.md`）、更新 2 篇既有 `wiki/` 文章（`wiki/omp/omp-acp-server-mode-capabilities-and-limits.md`、`wiki/opencode/opencode-v2-acp-clients-and-provider-plugins.md`）并同步 `wiki/index.md`、`wiki/log.md` 后运行 `bash tools/wiki-check/check.sh`：全库 `778 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 定向运行 `python3 tools/wiki-check/check_evidence.py . wiki/omp/omp-acp-server-mode-capabilities-and-limits.md wiki/opencode/opencode-v2-acp-clients-and-provider-plugins.md`：两篇文章均为 `0 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 对 5 个新建与修改文件逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`（新写内容经逐行核对不含明文凭据与运行标识；`wiki/index.md`、`wiki/log.md` 及两篇更新文章的未改动旧段落未逐行人工通读）；`git diff --check -- raw wiki` 无输出，`raw/` 与 `wiki/` 下 symlink 数为 `0`，未提交 Git。

## [2026-12-24] ingest | SpannerCG：谷歌云代码图谱工具与 OMP 适用边界
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-12-21-kaifazixun-spannercg-wechat.md; raw/agent-tooling/2026-12-24-omp-code-intel-vs-spannercg-check.md; raw/agent-tooling/2026-10-27-codegraph-readme-and-source-excerpts.md
- New: wiki/agent-tooling/spannercg.md
- Updated: wiki/agent-tooling/code-intelligence-tool-landscape.md

## [2026-12-24] lint | 778 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 2 份新 `raw/`（`raw/agent-tooling/2026-12-21-kaifazixun-spannercg-wechat.md`、`raw/agent-tooling/2026-12-24-omp-code-intel-vs-spannercg-check.md`）、新建 1 篇 `wiki/` 文章（`wiki/agent-tooling/spannercg.md`）、更新 1 篇既有 `wiki/` 文章（`wiki/agent-tooling/code-intelligence-tool-landscape.md`）并同步 `wiki/index.md`、`wiki/log.md` 后运行 `bash tools/wiki-check/check.sh`：全库 `778 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 定向运行 `python3 tools/wiki-check/check_evidence.py . wiki/agent-tooling/spannercg.md wiki/agent-tooling/code-intelligence-tool-landscape.md`：`wiki/agent-tooling/spannercg.md` 为 `0 fidelity suspect(s)`，`wiki/agent-tooling/code-intelligence-tool-landscape.md` 仅余 6 条既往已有 suspect，合计 `0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 对 6 个新建与修改文件逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`（新写内容经逐行核对不含明文凭据与运行标识；`wiki/index.md`、`wiki/log.md` 与 `wiki/agent-tooling/code-intelligence-tool-landscape.md` 的未改动旧段落未逐行人工通读）；`git diff --check -- raw wiki` 无输出，`raw/` 与 `wiki/` 下 symlink 数为 `0`，未提交 Git。

## [2026-12-25] ingest | OpenCode TUI 外壳 + OMP ACP 内核：main 安装、uv-bun 追踪与插件边界
- Disposition: New; Update
- Raw: raw/opencode/2026-12-25-opencode-acp-client-main-install-uv-bun-and-omp-wiring.md
- New: wiki/opencode/opencode-acp-client-main-install-and-omp-acp-wiring.md
- Updated: wiki/opencode/opencode-v2-acp-clients-and-provider-plugins.md; wiki/omp/omp-acp-server-mode-capabilities-and-limits.md; wiki/omp-tips/omp-git-plugin-updates.md

## [2026-12-25] ingest | Generative UI 流派全景及 OMP 与 OpenCode TUI 富 UI 能力边界
- Disposition: New; Update
- Raw: raw/agent-interaction/2026-12-25-generative-ui-schools-and-terminal-renderers.md; raw/omp/2026-12-25-omp-19-8-14-rich-ui-ask-and-protocol-audit.md; raw/opencode/2026-12-25-opencode-2-6-7-tui-rich-ui-and-upstream-decisions.md
- New: wiki/agent-interaction/generative-ui-schools-and-host-landscape.md; wiki/agent-interaction/terminal-coding-agent-rich-ui-omp-vs-opencode.md
- Updated: wiki/agent-interaction/openui-generative-ui.md
- 修正 1: `openui-generative-ui.md` 基于 2026-12-06 快照写「仅限浏览器与前端框架、无终端 TUI 渲染能力」及泛称支持对接 A2UI v1.0；保留原文并加 `Status: Outdated (2026-12-25)` 块，补入官方 SwiftUI/Compose 渲染器（`#1798`/`#1799`）、2026-12 社区第三方终端实现及其限制，以及 A2UI 官方生态目录对 OpenUI 实验性 A2UI 包不互通的警告。

## [2026-12-25] lint | 778 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 3 份新 `raw/`（`raw/agent-interaction/2026-12-25-generative-ui-schools-and-terminal-renderers.md`、`raw/omp/2026-12-25-omp-19-8-14-rich-ui-ask-and-protocol-audit.md`、`raw/opencode/2026-12-25-opencode-2-6-7-tui-rich-ui-and-upstream-decisions.md`）、新建 2 篇 `wiki/` 文章（`wiki/agent-interaction/generative-ui-schools-and-host-landscape.md`、`wiki/agent-interaction/terminal-coding-agent-rich-ui-omp-vs-opencode.md`）、级联更新 1 篇既有 `wiki/` 文章（`wiki/agent-interaction/openui-generative-ui.md`）并同步 `wiki/index.md`、`wiki/log.md` 后运行 `bash tools/wiki-check/check.sh`：全库 `778 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 定向运行 `python3 tools/wiki-check/check_evidence.py . wiki/agent-interaction/generative-ui-schools-and-host-landscape.md wiki/agent-interaction/terminal-coding-agent-rich-ui-omp-vs-opencode.md wiki/agent-interaction/openui-generative-ui.md`：2 篇新文章均为 `0 fidelity suspect(s)`，`wiki/agent-interaction/openui-generative-ui.md` 仅余 1 条既往已有 suspect，合计 `0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 对 8 个新建与修改文件逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`（新写内容经逐行核对不含明文凭据与运行标识；`wiki/index.md`、`wiki/log.md` 与 `wiki/agent-interaction/openui-generative-ui.md` 未改动旧段落未逐行人工通读）；`git diff --check -- raw wiki` 无输出，`raw/` 与 `wiki/` 下 symlink 数为 `0`，未提交 Git。

## [2026-12-25] ingest | OpenCode TUI + OMP ACP 实机运行账单、裁剪与交互边界、Context7 HTTP 及 policy.py 脱敏扩展
- Disposition: Update
- Raw: raw/opencode/2026-12-25-opencode-tui-omp-acp-live-runtime-and-trimming.md; raw/omp/2026-12-25-omp-acp-live-boundaries-and-context7-http.md; raw/agent-auth-boundary/2026-12-25-policy-auth-header-env-placeholder-fix.md
- Updated: wiki/opencode/opencode-acp-client-main-install-and-omp-acp-wiring.md; wiki/omp/omp-acp-server-mode-capabilities-and-limits.md; wiki/agent-auth-boundary/redaction-and-scan-boundaries.md; wiki/opencode/opencode-v2-acp-clients-and-provider-plugins.md; wiki/herdr-plannotator/plannotator-omp-plugin-mechanism.md; wiki/harness-engineering/mcp-setup-validation.md
- 修正 1: `wiki/opencode/opencode-v2-acp-clients-and-provider-plugins.md` 原文按上游文档写 `oc-acp-client` 仅按需运行约 `150 MB` 的辅助 `opencode serve`；保留原句并加 `Status: Outdated (2026-12-25)` 块，补入本机 `--standalone` 默认预热共享 `/home/cpf/.config/opencode/` 的 helper 连本地 MCP 合计 6 进程 `651.0 MiB` PSS 的实测数据及 `--opencode-bin /bin/false` 禁用路径。

## [2026-12-25] lint | 778 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 3 份新 `raw/`（`raw/opencode/2026-12-25-opencode-tui-omp-acp-live-runtime-and-trimming.md`、`raw/omp/2026-12-25-omp-acp-live-boundaries-and-context7-http.md`、`raw/agent-auth-boundary/2026-12-25-policy-auth-header-env-placeholder-fix.md`）、更新 6 篇既有 `wiki/` 文章（3 篇主更新 + 3 篇级联）并同步 `wiki/index.md`、`wiki/log.md` 后运行 `bash tools/wiki-check/check.sh`：全库 `778 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`（0 条新增 suspect）。
- 定向运行 `python3 tools/wiki-check/check_evidence.py .` 检查 6 篇更新文章：4 篇（`opencode-acp-client-main-install-and-omp-acp-wiring.md`、`omp-acp-server-mode-capabilities-and-limits.md`、`redaction-and-scan-boundaries.md`、`opencode-v2-acp-clients-and-provider-plugins.md`）均为 `0 fidelity suspect(s)`，`plannotator-omp-plugin-mechanism.md`（11 条）与 `mcp-setup-validation.md`（1 条 `2026-12-13`）仅余既往已有条目，合计 `0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 对 11 个新建与修改文件逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`（新写内容经逐行核对不含明文凭据与运行标识；`wiki/index.md`、`wiki/log.md` 与 6 篇更新文章的未改动旧段落未逐行人工通读）；`git diff --check -- raw wiki` 无输出，`raw/` 与 `wiki/` 下 symlink 数为 `0`，未提交 Git。

## [2026-12-25] ingest | 数据库形态、对象存储底层与消费级网盘架构
- Disposition: New
- Raw: raw/database-storage/2026-12-24-bytebytego-different-database-shapes.md; raw/database-storage/2026-12-25-object-storage-fs-zoned-and-cloud-drives.md
- New: wiki/database-storage/database-shapes-and-access-patterns.md; wiki/database-storage/object-storage-internals-posix-and-cloud-drives.md
- 边界与核验：原始 Substack 邮件跳转链接参数（含 `token`）未入库，仅保留规范文章 URL；XFS zoned 支持（Linux 6.15 合入 / 7.2 稳定、ext4 仍需 `dm-zoned`）、AWS S3 持久性与 `ListObjectsV2`/Mountpoint 语义、Azure Blob/Page Blob、Ceph BlueStore、GCP HNS、DB-Engines 2026-12 榜单及 Google/Microsoft 官方披露边界均已直读一手页面核对。

## [2026-12-25] lint | 778 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 2 份新 `raw/`（`raw/database-storage/2026-12-24-bytebytego-different-database-shapes.md`、`raw/database-storage/2026-12-25-object-storage-fs-zoned-and-cloud-drives.md`）、新建 2 篇 `wiki/` 文章（`wiki/database-storage/database-shapes-and-access-patterns.md`、`wiki/database-storage/object-storage-internals-posix-and-cloud-drives.md`）并同步 `wiki/index.md`、`wiki/log.md` 后运行 `bash tools/wiki-check/check.sh`：全库 `778 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`（0 条新增 suspect）。
- 定向运行 `python3 tools/wiki-check/check_evidence.py . wiki/database-storage/database-shapes-and-access-patterns.md wiki/database-storage/object-storage-internals-posix-and-cloud-drives.md`：两篇新文章均为 `0 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 对 6 个新建与修改文件逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`（4 份新建文件内容及 `wiki/index.md`、`wiki/log.md` 新增段落经逐行核对不含明文凭据与运行标识；`wiki/index.md`、`wiki/log.md` 未改动旧段落未逐行人工通读）；`git diff --check -- raw wiki` 无输出，`raw/` 与 `wiki/` 下 symlink 数为 `0`，未提交 Git。

## [2026-12-26] ingest | Gemini `/agent` 地区拦截分流诊断、`clients6.google.com` 后缀改写与热重载路径限制
- Disposition: Update
- Raw: raw/proxy-ops/2026-12-26-gemini-agent-egress-split-and-clients6-suffix.md
- Updated: wiki/proxy-ops/domain-targeted-proxy-rules.md; wiki/proxy-ops/wsl-mirrored-tun-stack-and-config-persistence.md; wiki/ai-coding-agents/gemini-web-reverse-proxy-ecosystem.md
- 边界与脱敏：`C:\ProgramData\clash-verge-service\users\<USER_HASH>\runtime` 中的 64 位十六进制哈希已脱敏为 `<USER_HASH>`；测试在 `/agent` 仅输入 `"hi"` 触发预热未按回车，原始 `1060` 帧与修复后 Chrome 端到端发消息未捕获；`agy` 重载前未采样 `fixed` 字段。

## [2026-12-26] lint | 778 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 1 份新 `raw/`（`raw/proxy-ops/2026-12-26-gemini-agent-egress-split-and-clients6-suffix.md`）、更新 3 篇既有 `wiki/` 文章（主更新 `wiki/proxy-ops/domain-targeted-proxy-rules.md`，级联更新 `wiki/proxy-ops/wsl-mirrored-tun-stack-and-config-persistence.md` 与 `wiki/ai-coding-agents/gemini-web-reverse-proxy-ecosystem.md`）并同步 `wiki/index.md`、`wiki/log.md` 后运行 `bash tools/wiki-check/check.sh`：全库 `778 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`（0 条新增 suspect）。
- 定向运行 `python3 tools/wiki-check/check_evidence.py . wiki/proxy-ops/domain-targeted-proxy-rules.md wiki/proxy-ops/wsl-mirrored-tun-stack-and-config-persistence.md wiki/ai-coding-agents/gemini-web-reverse-proxy-ecosystem.md`：`wsl-mirrored-tun-stack-and-config-persistence.md` 为 `0 fidelity suspect(s)`，`domain-targeted-proxy-rules.md`（`2026-10-26`、`2026-11-29`）与 `gemini-web-reverse-proxy-ecosystem.md`（`2026-04`、`2026-12-14`）仅余既往已有条目，合计 `0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 对 6 个新建与修改文件逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`（新建 `raw/` 全文及 5 个修改文件的新增段落经逐行核对不含明文凭据与运行标识；5 个修改文件的未改动旧段落未逐行人工通读）；`git diff --check -- raw wiki` 无输出，`raw/` 与 `wiki/` 下 symlink 数为 `0`，未提交 Git。

## [2026-12-26] ingest | 多 Agent 黑板交接、反编排论点与基础软件信任瓶颈
- Disposition: New; Update
- Raw: raw/harness-engineering/2026-12-24-vonng-orca-overkill-and-pray-to-ai.md; raw/software-architecture/2026-12-26-blackboard-pattern-and-posa-series-bibliography.md
- New: wiki/harness-engineering/blackboard-handover-and-verification-bottleneck.md
- Updated: wiki/harness-engineering/documentation-and-cognitive-debt.md（仅补 See Also）; wiki/agent-development-environments/herdr-orca-multica-comparison.md（仅补 See Also）; wiki/software-architecture/system-design-vs-software-architecture.md（仅补 See Also）
- 边界与核验：POSA3 出版时间按 Wiley 与 O'Reilly 官方口径记 2004 年 6 月并留存 Schmidt 个人页旧记 2003 差异；POSA2 页数并列 O'Reilly 666 页、ACCU 精装正文 633 页与 Wiley 2013 重排电子版 450 页；冯若航两文观点、SILO 自报 80% 验证 token / 1/5 工时与 EsMetrics 单方自测跑分均已标明证据口径。

## [2026-12-26] ingest | VictoriaMetrics、VictoriaStack 与可观测性常见组合
- Disposition: New; Update
- Raw: raw/database-storage/2026-12-26-victoriametrics-and-victoriastack-observability.md
- New: wiki/database-storage/victoriametrics-and-observability-stacks.md
- Updated: wiki/database-storage/database-shapes-and-access-patterns.md（仅补 See Also）
- 边界与核验：直读 `docs.victoriametrics.com/victoriastack/`、`quick-start/` 与 `victoriametrics/faq/` 确认原生采集器按信号独立（`vmagent` 仅收指标、`vlagent` 收日志、`vtagent` 收 trace；单探针三信号走 OpenTelemetry Collector）；扩展上限与 x15 压缩比标注为官方标称；「Victoria」命名由来未查到明确官方出处，记为未知。

## [2026-12-26] lint | 778 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 3 份新 `raw/`（`raw/harness-engineering/2026-12-24-vonng-orca-overkill-and-pray-to-ai.md`、`raw/software-architecture/2026-12-26-blackboard-pattern-and-posa-series-bibliography.md`、`raw/database-storage/2026-12-26-victoriametrics-and-victoriastack-observability.md`）、新建 2 篇 `wiki/` 文章（`wiki/harness-engineering/blackboard-handover-and-verification-bottleneck.md`、`wiki/database-storage/victoriametrics-and-observability-stacks.md`）、为 4 篇既有文章补充 `See Also`（`documentation-and-cognitive-debt.md`、`herdr-orca-multica-comparison.md`、`system-design-vs-software-architecture.md`、`database-shapes-and-access-patterns.md`）并同步 `wiki/index.md`、`wiki/log.md` 后运行 `bash tools/wiki-check/check.sh`：全库 `778 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`（0 条新增 suspect）。
- 定向运行 `python3 tools/wiki-check/check_evidence.py .` 检查 6 篇新建与触及文章：2 篇新文章及 3 篇 `See Also` 触及文章均为 `0 fidelity suspect(s)`，`wiki/harness-engineering/documentation-and-cognitive-debt.md` 仅余既往已有 2 条（`2026-12-03`、`2026-12-12`），合计 `0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 对 11 个新建与修改文件逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`（5 份新建文件全文及 6 份修改文件的新增段落经逐行核对不含明文凭据与运行标识；6 份修改文件的未改动旧段落未逐行人工通读）；`git diff --check -- raw wiki` 无输出，`raw/` 与 `wiki/` 下 symlink 数为 `0`，未提交 Git。

## [2026-12-27] ingest | Atlassian Living Factory、Teamwork Graph 与 AMP 多人协作框架
- Disposition: New; Update
- Raw: raw/software-factory/2026-12-26-atlassian-living-factory-amp-teamwork-graph-and-slop-manifesto.md
- New: wiki/software-factory/atlassian-living-factory-amp-and-teamwork-graph.md
- Updated: wiki/software-factory/software-factory-slop-and-verification-limits.md
- 边界与核验：核对 Atlassian FY2026 Form 10-K（全职 13,301 人，非 InfoQ 编译稿「3 万」）与 SEC 10-Q/10-K（BCNY 收购 2025-10-20 交割，对外 6.1 亿美元含现金、会计净对价 4.883 亿美元）；InfoQ「3 万」归因于自动转写误听仅作推断并注明未公开底稿与未听原音轨缺口；明确区分 AI SDLC Index 导语（227 家、69.7%）与正文（500+ 家、34 万+ 工程师）双口径及 10 月留存率单月限制；核对《No AI Slop Manifesto》第 17/18/20 条免审与按风险抽审边界（官网 1,869 公开签名）。

## [2026-12-27] ingest | HumanLayer 并入 Factory、Hosted 关停与两家 GitHub 仓库对照
- Disposition: Update
- Raw: raw/agent-development-environments/2026-12-27-humanlayer-factory-acquisition-shutdown-and-repos.md
- Updated: wiki/agent-development-environments/humanlayer-collaboration-workspace.md
- 边界与核验：为已失效的「路径一：连官方云端 `app.humanlayer.com`」增补 `Status: Outdated (2026-12-27)` 块（2026-11-04 并入估值 50 亿美元 Factory、2026-12-04 关闭 Hosted 并退还 3 个月以上订阅费、年底删除客户数据与备份）；补记 PR `#1179` 简化自托管及 `humanlayer`（28 仓）与 `Factory-AI`（24 仓，核心闭源、`factory` 实为文档站、`factory-plugins` 停收外部投稿并把 `autoresearch` 转正进核心 Workstreams）的 GitHub API 实时快照。

## [2026-12-27] ingest | Coding Agent 三层刹车、测试反作弊与 Leading Words
- Disposition: New; Update
- Raw: raw/harness-engineering/2026-11-21-matt-pocock-three-brakes-and-leading-words.md
- New: wiki/harness-engineering/three-brakes-and-leading-words-for-coding-agents.md
- Updated: wiki/harness-engineering/expert-ai-collaboration-and-intervention-patterns.md（仅补 See Also）; wiki/harness-engineering/instruction-file-structure-and-attention-budget.md（仅补 See Also）
- 边界与核验：核正原演讲标题《Why Software Fundamentals Still Matter》与术语 `leading words`；微信稿为二次整理笔记且未核对原视频字幕；全量将规范从 `AGENTS.md` 迁至 `CODING_STANDARDS.md` 的返工成本无对照实测数据；直读 `millionco/react-doctor` `LICENSE` 确认为 Modified MIT，确认 `microsoft/typescript-go` 已于 2026 年 9 月随 TS 7.0 合并主仓而归档。

## [2026-12-27] ingest | Ghostty AI 贡献治理与 Vouch 确定性信任机制
- Disposition: New
- Raw: raw/agent-tooling/2026-12-27-ghostty-ai-policy-vouch-and-oss-tooling-audit.md
- New: wiki/agent-tooling/ghostty-ai-policy-and-vouch-trust-gate.md
- 边界与核验：按 `ghostty-org/ghostty` 当前 `main` 分支直读 `AI_POLICY.md`、`CONTRIBUTING.md` 与 `.github/VOUCHED.td` 确认现行入口为 Vouch Request Discussion 与 `!vouch`/`!denounce`（区别于 PR `#10559` 初期做法）；「10 倍增长」标注为 Mitchell 在 PR `#10412` 中的个人估计；直读 `mitchellh/vouch` 五个核心 `.nu` 源码确认零 LLM 调用（未逐行审 `action/` YAML）；附表直读核验 `oraios/serena`（GPL-3.0-or-later + SolidLSP MIT）、`remotion-dev/remotion`（Remotion License 双轨）与 `harbor-framework/harbor` 替代 `terminal-bench-1`。

## [2026-12-27] lint | 777 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 4 份新 `raw/`（`raw/software-factory/2026-12-26-atlassian-living-factory-amp-teamwork-graph-and-slop-manifesto.md`、`raw/agent-development-environments/2026-12-27-humanlayer-factory-acquisition-shutdown-and-repos.md`、`raw/harness-engineering/2026-11-21-matt-pocock-three-brakes-and-leading-words.md`、`raw/agent-tooling/2026-12-27-ghostty-ai-policy-vouch-and-oss-tooling-audit.md`）、新建 3 篇 `wiki/` 文章（`wiki/software-factory/atlassian-living-factory-amp-and-teamwork-graph.md`、`wiki/harness-engineering/three-brakes-and-leading-words-for-coding-agents.md`、`wiki/agent-tooling/ghostty-ai-policy-and-vouch-trust-gate.md`）、更新 2 篇既有文章（`wiki/agent-development-environments/humanlayer-collaboration-workspace.md` 标 `Status: Outdated` 并补 Factory 收购对照、`wiki/software-factory/software-factory-slop-and-verification-limits.md` 补宣言第 17/18/20 条审查边界）、为 2 篇既有文章补充 `See Also`（`expert-ai-collaboration-and-intervention-patterns.md`、`instruction-file-structure-and-attention-budget.md`）并同步 `wiki/index.md`、`wiki/log.md` 后运行 `bash tools/wiki-check/check.sh`：全库 `777 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`（0 条新增 suspect）。
- 定向运行 `python3 tools/wiki-check/check_evidence.py .` 检查 7 篇新建与触及文章：3 篇新文章及 `humanlayer-collaboration-workspace.md`、`instruction-file-structure-and-attention-budget.md` 均为 `0 fidelity suspect(s)`，`software-factory-slop-and-verification-limits.md`（`2026-11-23`、Yegge 原话、`2026-12-19`）与 `expert-ai-collaboration-and-intervention-patterns.md`（`2026-12-05`）仅余既往已有条目，合计 `0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 对 13 个新建与修改文件逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`（7 份新建文件全文及 6 份修改文件的新增段落经逐行核对不含明文凭据与运行标识；6 份修改文件的未改动旧段落未逐行人工通读）；`git diff --check -- raw wiki` 无输出，`raw/` 与 `wiki/` 下 symlink 数为 `0`，未提交 Git。

## [2026-12-27] ingest | 前沿模型的目标导向工作流与指令文件瘦身（2026-12 多源对照）
- Disposition: New
- Raw: raw/harness-engineering/2026-12-26-boris-cherny-12-tips-lydia-blog-and-wechat-articles.md
- New: wiki/harness-engineering/frontier-agent-workflow-and-instruction-pruning-2026-12.md

## [2026-12-27] ingest | 全局规则两轮去旧瘦身、词表分级方案 A 与隔离复审（commit `f3e0464ca2`）
- Disposition: Update
- Raw: raw/harness-engineering/2026-12-27-global-rules-overhaul-and-judge-v2-audit.md
- Updated: wiki/harness-engineering/instruction-file-structure-and-attention-budget.md; wiki/harness-engineering/agent-expression-coherence-and-claude-md-rules.md; wiki/harness-engineering/watchdog-review-design.md; wiki/agy-config/global-rules-loading.md

## [2026-12-27] ingest | OMP 提交提醒正则误拦数据库提交与 eval 序列化修补（commit `f3e0464ca2`）
- Disposition: Update
- Raw: raw/omp-ttsr/2026-12-27-no-git-commit-eval-regex-and-comment-fix.md
- Updated: wiki/omp-ttsr/rule-design-and-false-positive-cases.md

## [2026-12-27] ingest | OMP eval commit 共享暂存区旧基准保留导致 MM 实测（commit `f3e0464ca2`）
- Disposition: Update
- Raw: raw/omp-tools/2026-12-27-selective-commit-shared-index-left-as-is.md
- Updated: wiki/omp-tools/xd-protocol-and-selective-commit-journal.md

## [2026-12-27] lint | 777 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 4 份新 `raw/`（`raw/harness-engineering/2026-12-26-boris-cherny-12-tips-lydia-blog-and-wechat-articles.md`、`raw/harness-engineering/2026-12-27-global-rules-overhaul-and-judge-v2-audit.md`、`raw/omp-ttsr/2026-12-27-no-git-commit-eval-regex-and-comment-fix.md`、`raw/omp-tools/2026-12-27-selective-commit-shared-index-left-as-is.md`）、新建 1 篇 `wiki/` 文章（`wiki/harness-engineering/frontier-agent-workflow-and-instruction-pruning-2026-12.md`）、增量更新 6 篇既有 `wiki/` 文章并同步 `wiki/index.md`、`wiki/log.md` 后运行 `bash tools/wiki-check/check.sh`：全库 `777 fidelity suspect(s)`、`0 evidence error(s)`、`0 unreferenced raw file(s)`（0 条新增 suspect）。
- 定向运行 `python3 tools/wiki-check/check_evidence.py .` 检查 7 篇新建与更新文章：新建文及 `instruction-file-structure-and-attention-budget.md`、`rule-design-and-false-positive-cases.md`、`xd-protocol-and-selective-commit-journal.md`、`global-rules-loading.md` 均为 `0 fidelity suspect(s)`，`agent-expression-coherence-and-claude-md-rules.md`（`2026-12-16`）与 `watchdog-review-design.md`（`2026-11-22`、`2026-12-16`）仅余既往已有条目，合计 `0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 对 13 个新建与修改文件逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`（5 份新建文件全文及 8 份修改文件的新增部分经逐行核对不含明文凭据与运行标识；8 份修改文件的未改动旧内容未逐行人工通读）；`git diff --check -- raw wiki` 无输出，`raw/` 与 `wiki/` 下 symlink 数为 `0`，未提交 Git。

## [2026-12-27] ingest | Plannotator Quick Labels 机制与中文定制
- Disposition: New; Update
- Raw: raw/herdr-plannotator/2026-12-27-plannotator-0-29-56-quick-labels-config-usage-and-localization.md
- New: wiki/herdr-plannotator/plannotator-quick-labels-usage-and-local-setup.md
- Updated: wiki/herdr-plannotator/plannotator-agent-tool-and-quick-labels.md; wiki/herdr-plannotator/toolchain-reference.md; wiki/herdr-plannotator/plannotator-annotation-anchor-granularity.md（仅 See Also）
- 来源版本变化使旧的仅 cookie 存储与数量上限说法不再适用。


## [2026-12-27] ingest | aws-quick2api 本机部署与模型路由实测
- Disposition: New
- Raw: raw/aws-quick2api/2026-12-27-deployment-and-model-routing.md
- Created: wiki/aws-quick2api/deployment-and-model-routing.md
- 要点：commit `76aaf89` 本地构建（非 Docker），systemd 托管仅监听 `127.0.0.1:3456`；4 档模型实测路由均落到 `claude-haiku-5-5`/`claude-sonnet-5`，`quick-advanced` 返回 403；隔离 mihomo+网关克隆进程对照实验排除 IP 出口地区是 Opus 5.5 不可用的原因；`aws-quick2api` commit `81dbb21`/`40d8699`(v0.1.44) 与 issue #33/#34、`magpie-aws-quick` issue #66 为服务端路由收紧的社区二手旁证；同篇补记 OMP `custom-models.ts:137-138` 对未声明 `contextWindow`/`maxTokens` 的自定义模型回退默认值 `128000`/`16384` 导致误判压缩的接入事故。

## [2026-12-27] ingest | quick-opus55 首字延迟与批量吐出现象
- Disposition: New
- Raw: raw/aws-quick2api/2026-12-27-task-stream-ttft-batching.md
- Created: wiki/aws-quick2api/task-stream-ttft-batching.md
- 要点：`quick-smart` 首包 4.09s 后持续流式（总耗时 7.21s），`quick-opus55` 首包 8.39s 后 71–107 毫秒内集中吐完（总耗时 8.61s），更难题目上 `ttftMs` 达 34201/约 38.3s 随后 0.44s/0.65s 内吐完；网关侧代码（`turn-frame-dispatcher.ts`、`task-lane.ts`）无缓冲逻辑属已核实事实，"上游 `task_stream` 整轮算完才推送"仅为基于代码审查的推断，未做上游 WS 与下游 SSE 的配对计时，不排除网关前置环节也占延迟；全文按证据层级分离事实与推断，不下定论。

## [2026-12-27] ingest | SHOW_ROUTED_MODEL_IN_THINKING：思考块首行路由标注注入机制
- Disposition: New
- Raw: raw/aws-quick2api/2026-12-27-routed-header-injection-mechanism.md
- Created: wiki/aws-quick2api/routed-header-injection-mechanism.md
- 要点：`[AWS Quick] mode=... · effort=... · routed≈...` 由网关 `turn-thinking-policy.ts:76-84` 的 `formatRoutedHeaderLine` 主动注入、以 `type: "thinking"` 推送，非模型或 AWS Quick 官方协议生成；`routed=`/`routed≈`/`actual_routed=` 三态对应精确命中/缓存预估/结束后更正；`SHOW_ROUTED_MODEL_IN_THINKING` 三档（`true`/`always`/`false`）经 dashboard 热切或 `.env`+重启切换。

## [2026-12-27] ingest | native outpost client_tools 工具桥接
- Disposition: New
- Raw: raw/aws-quick2api/2026-12-27-native-outpost-client-tools-bridge.md
- Created: wiki/aws-quick2api/native-outpost-client-tools-bridge.md
- 要点：`putOutpost`/`mcp__client_tools`/`preload_skills` 机制把本机请求 `tools` 数组整体注册为虚拟 outpost 设备能力清单，推理在 AWS Quick 云端、工具动作经网关借道本机执行；`tool-registry.ts:16` 只设数量上限 `MAX_NATIVE_OUTPOST_TOOLS=128`，不按 MCP 前缀过滤；本机 `request-traces.json` 实测对照两种 `toolCount`（18 个纯本地工具 vs 35 个含 Codegraph/Context7/DeepWiki/Gemini Web/Graphify/Tavily 等第三方 MCP），证明工具可见范围取决于请求本身携带的 `tools`，非协议限制；更正检索工具真实名为 `web_search`（无下划线前缀）。

## [2026-12-27] ingest | AWS Quick 自身域名的 Clash 出口定向
- Disposition: New
- Raw: raw/proxy-ops/2026-12-27-aws-quick-domain-routing-for-us-access.md
- Created: wiki/proxy-ops/aws-quick-domain-routing-for-us-access.md
- 要点：为本机 `aws-quick2api` 网关的 4 个 AWS Quick 自身域名（`plato.ai.aws.dev`/`quick.aws.com`/`oidc.us-east-1.amazonaws.com`/`identitycenter.amazonaws.com`）新增规则定向到美国 `agy` 组；`verge-mihomo.exe -t` 校验 + `PUT :9097/configs?force=true` 热重载（`/rules` 823→827 条）+ 实测 TLS-443 直连验收（4/4 AWS Quick 域名、2/2 对照域名正确分流）；已知待办为 Clash Verge GUI 手动重新应用以持久化到 Service 磁盘缓存，本次未验证；与既有 `raw/proxy-ops/2026-11-18-antigravity-egress-and-domain-routing.md`（同方法论、不同产品域名）并列不合并。

## [2026-12-27] ingest | OMP Compaction 阈值解析机制：第二例 contextWindow 默认回退教训
- Disposition: Update
- Raw: raw/aws-quick2api/2026-12-27-deployment-and-model-routing.md
- Updated: wiki/omp-config/compaction-threshold.md
- 要点：追加第二个同类教训案例——`custom-models.ts:137-138`（`finalizeCustomModel`）未声明 `contextWindow`/`maxTokens` 时默认回退 `128000`/`16384` 的精确代码出处，并以 `aws-quick2api` 实测真实窗口 1,000,000 却被误判压缩的实例为证；See Also 新增互链，`Updated` 日期刷新为 2026-12-27。

## [2026-12-27] lint | 779 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 5 份新 `raw/aws-quick2api/`（4 份）与 `raw/proxy-ops/`（1 份）、新建 4 篇 `wiki/aws-quick2api/` 文章、新建 1 篇 `wiki/proxy-ops/` 文章、更新 1 篇既有 `wiki/omp-config/compaction-threshold.md` 并同步 `wiki/index.md`、`wiki/log.md` 后运行 `python3 tools/wiki-check/check_evidence.py .`：全库 `779 fidelity suspect(s)`（上一基线 `777`，新增 2 项，均在定向检查中核实为既有内容，非新增偏差）、`0 evidence error(s)`、`0 unreferenced raw file(s)`。
- 定向运行 `python3 tools/wiki-check/check_evidence.py .` 核对本次涉及的 6 篇 `wiki/` 文章：`deployment-and-model-routing.md`、`routed-header-injection-mechanism.md`、`native-outpost-client-tools-bridge.md`、`aws-quick-domain-routing-for-us-access.md` 均为 `0` suspect（其中 `deployment-and-model-routing.md` 原有 1 项非直引表述已改写消除）；`task-stream-ttft-batching.md` 的 `6` 项（`4.0`/`7.2`/`8.3`/`8.6`/`0.4`/`0.6`）为检查器截断小数位的已知误报类别（对应原值 `4.09s`/`7.21s`/`8.39s`/`8.61s`/`0.44s`/`0.65s` 均逐字存在于关联 raw）；`compaction-threshold.md` 的 `2` 项（`40800`/`231200`）为该文件未改动的既有旧段落计算示例，非本次新增。本次新增与改动正文实际 `0` 真实事实偏差、`0` evidence error、`0` unreferenced raw。
- 凭据、格式与 Git 边界：对全部 12 个新建与修改文件逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`；`raw/` 与 `wiki/` 下 symlink 数为 `0`；未提交 Git，工作区既有无关改动均原样保留。

## [2026-12-27] ingest | Google OR-Tools：组合优化求解套件与运筹学边界
- Disposition: New
- Raw: raw/operations-research/2026-12-27-google-or-tools-overview.md
- Created: wiki/operations-research/google-or-tools.md
- 要点：基于 `google/or-tools` 仓库元数据与 `README.md`、`https://developers.google.com/optimization.md` 及 `https://developers.google.com/optimization/introduction.md.txt` 三份一手源，建立新主题目录 `operations-research/`；明确 OR-Tools 为运筹学数学优化/组合优化开源软件套件（非机器学习模型、非算法选择器），汇总六大组件、语言生态、MiniZinc 夺金记录与四类场景，区分已核实事实与工程推断，并单列 MathOpt 求解器兼容矩阵与 CP-SAT 状态码/超时参数等未核实边界。

## [2026-12-27] lint | 778 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 写入 `raw/operations-research/2026-12-27-google-or-tools-overview.md` 与 `wiki/operations-research/google-or-tools.md`，更新 `wiki/index.md` 与 `wiki/log.md` 后运行 `python3 tools/wiki-check/check_evidence.py . wiki/operations-research/google-or-tools.md`（首轮因 raw 中 GitHub 元数据位于 fenced code block 内误报 `15392`/`2690`，改为普通 Markdown 列表后复跑）：定向结果 `0 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)`；全库 `bash tools/wiki-check/check.sh` 输出 `778 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)` 并通过门禁。
- 凭据与仓库卫生检查：对 4 个新建/修改文件逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖默认规则与 `.gitleaks.toml` 扩展规则），全部 `no leaks found`；`raw/` 与 `wiki/` 下 symlink 数为 `0`；`git diff --check` 退出码 `0`；未提交 Git。

## [2026-12-27] ingest | AWS Quick Opus 可用性与 Claude 模型评测
- Disposition: New; Update
- Raw: raw/aws-quick2api/2026-12-27-free-tier-opus-access-audit.md; raw/aws-quick2api/2026-12-27-model-lineage-and-bench-positioning.md; raw/aws-quick2api/2026-12-27-anthropic-release-and-benchmark-sources.md
- Created: wiki/aws-quick2api/free-tier-opus-access-audit.md; wiki/aws-quick2api/model-lineage-and-bench-positioning.md
- Updated: wiki/aws-quick2api/deployment-and-model-routing.md
- 要点：区分套餐声明、历史路由与本机样本；整理 Claude 发布日期、厂商评测与 AA-Briefcase 榜单快照；注明 Quick Fast 关闭扩展思考。

## [2026-12-27] ingest | 软件工程基本功选材全量分类索引（wishlist 16 本专著毕业入主书架 W1–W16）
- Disposition: Update
- Raw: raw/software-fundamentals-reading/2026-12-27-wishlist-books-graduation-bibliography.md; raw/software-architecture/2026-12-26-blackboard-pattern-and-posa-series-bibliography.md
- Updated: wiki/software-fundamentals-reading/classified-master-reading-index.md; wiki/software-fundamentals-reading/reading-list-classification-scheme.md
- 要点：将 `reading/wishlist.md` 中 16 本专著（类型驱动设计 `W1`–`W3`、POSA 五卷 `W4`–`W8`、架构奠基/RDD/微服务模式 `W9`–`W12`、Alexander 著作与 Geroski 跨界 `W13`–`W16`）按一手出版社元数据正式编入全量主索引（224 → 240 条主记录，覆盖 238 项），并同步更新分类方案计数与 `W` 前缀；原 wishlist 保留 2 项非书延伸读物，16 本专著经 `render_shelf.py set` 迁入 `reading/queue.md` 并重渲染 `local/reading/shelf.html`。

## [2026-12-27] lint | 778 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 定向运行 `python3 tools/wiki-check/check_evidence.py . wiki/software-fundamentals-reading/classified-master-reading-index.md wiki/software-fundamentals-reading/reading-list-classification-scheme.md`：`0 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)`。
- 全库运行 `bash tools/wiki-check/check.sh`：`778 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)`，与上一基线持平，门禁通过。
- 书架渲染与回归：`python3 .agents/skills/read-book/scripts/render_shelf.py render` 输出 `total=240, themes=8, queued=16, active_maps=1, uncertain_years=14`（`12.5 ms`）；`python3 -m unittest discover -s .agents/skills/read-book/tests -v` 14 项全绿（`0.978s`，含无头 Chromium CDP 页面筛选与剪贴板回读回归）。

## [2026-12-27] ingest | 补齐 W1–W16 官方简体译名、日期口径与旧 See Also 链接
- Disposition: Update
- Raw: raw/software-fundamentals-reading/2026-12-27-wishlist-books-graduation-bibliography.md
- Updated: wiki/software-fundamentals-reading/classified-master-reading-index.md; wiki/software-fundamentals-reading/ai-era-fundamentals-book-list.md; wiki/software-fundamentals-reading/cn-native-and-thoughtworks-book-catalog.md; wiki/software-fundamentals-reading/new-era-builders-reading-and-learning-catalog.md; wiki/software-fundamentals-reading/non-book-materials-and-thoughtworks-ai-era-stances.md
- 要点：补齐 13 本官方简体中文译名与 3 本无主流简体译名标注，细化 `W2`/`W6`/`W11`/`W16` 日期与作者署名细节；去除四份历史批次清单 See Also 链接中的过时计数；同步刷新 `reading/queue.md` 与 `local/reading/shelf.html`。定向 6 篇 `check_evidence.py` 为 `0/0/0`，全库 `778/0/0`，14 项 `read-book` 测试全绿（`1.189s`）。

## [2026-12-27] ingest | Go 与 sip 安装升级（本机 v0.10.1 核验与 v0.10.0→v0.10.1 变更）
- Disposition: Update
- Raw: raw/terminal-multiplexers/2026-12-27-sip-v0.10.1-version-check-and-diff.md
- Updated: wiki/terminal-multiplexers/go-and-sip-install-upgrade.md
- 要点：标注原 v0.10.0 记录为 Outdated，补记本机 `sip.service` 运行 v0.10.1（`/proc/555/exe` 与磁盘同 inode、`--version` 输出 `dev` 需以 `go version -m` 为准、上游仅打 tag 无 Release 对象）及 `v0.10.0...v0.10.1` 三项修复（触屏软键盘策略 `569e05a`、`bindNetwork` Host 校验 `e32b1f2`、托管 CA Name Constraints `bccb9e7`）与本机/旧 CA 影响边界。

## [2026-12-27] ingest | Horizon 架构与部署方式（2026-12-27 v2.0.0 主分支演进同步）
- Disposition: Update
- Raw: raw/horizon/2026-12-27-horizon-v2-sources-hosting-and-channels.md
- Updated: wiki/horizon/horizon-architecture-and-deployment.md
- 要点：将 2026-11-04 旧文中的 OSS Insight、4 套 Profile 与 4 条投递渠道标为 Outdated，新增 v2.0.0 主分支演进同步（OSS Insight 移除、Bluesky 新增、GitHub Trending、Twitter Playwright 模式、OpenBB `fetch_filings`、5 套内置 Profile 与 `history_search`、Agent Skill、WeCom 原生 4096 字节切卡片/附件、Pages 分语言 Atom 订阅源及社区项目 MastHead/Hovq），并注明全为静态核对边界。

## [2026-12-27] lint | 778 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 定向运行 `python3 tools/wiki-check/check_evidence.py . wiki/terminal-multiplexers/go-and-sip-install-upgrade.md wiki/horizon/horizon-architecture-and-deployment.md`：`0 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)`。
- 全库运行 `bash tools/wiki-check/check.sh`：`778 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)`，与基线持平，门禁通过；6 个新建与修改文件 `gitleaks` 均 `no leaks found`，`git diff --check` 通过，`raw/` 与 `wiki/` 无 symlink。

## [2026-12-27] ingest | 本机 :4142 账单实证拆解：Gemini 4 Neon 与 GPT-6.1 Sol 的 3.2241× 单请求成本差
- Disposition: New; Update
- Raw: raw/copilot-gateway/2026-12-27-4142-neon-vs-sol-7d-cost-decomposition.md; raw/prompt-caching/2026-12-27-copilot-neon-xhigh-active-cache-drops-and-forum-update.md
- Created: wiki/copilot-gateway/neon-vs-sol-usage-cost-decomposition.md
- Updated: wiki/ai-coding-agents/copilot-fusion.md; wiki/prompt-caching/gemini-4-implicit-caching-status-and-rules.md
- 要点：以 2026-12-20 至 12-27 本机 `:4142` 实测数据完成 Neon vs Sol `3.2241×` 单请求均价差的三因子无误差拆解（表价混合差 `1.3270×` × Fusion 30% 折扣不对称 `1.3107×` × 体量与掉缓存构成差 `1.8536×`），更新 Fusion 30% 折扣期限至 `2026-12-31` 并补齐 5 账号实账核验，扩样 Gemini 4 隐式缓存本机 Neon `xhigh` 观测至 `275` 条（23 次缓存跌落烧 `$7.58` / 占总账 `28.5%`）并补论坛 `#207624` 12 月中旬跟进。

## [2026-12-27] lint | 781 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 定向运行 `python3 tools/wiki-check/check_evidence.py . wiki/copilot-gateway/neon-vs-sol-usage-cost-decomposition.md wiki/ai-coding-agents/copilot-fusion.md wiki/prompt-caching/gemini-4-implicit-caching-status-and-rules.md` 与全库 `bash tools/wiki-check/check.sh`，`0 evidence error(s), 0 unreferenced raw file(s)` 门禁通过；7 个触碰文件 `gitleaks` 全通过、`git diff --check` 通过、`raw/` 与 `wiki/` 无 symlink。

## [2026-12-27] ingest | APOSD 代码结构度量、graphify 审码边界与人类审查工具全景
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-12-27-aposd-code-structure-metrics-and-review-tools.md
- Updated: wiki/agent-tooling/graphify-output-surfaces.md

## [2026-12-27] ingest | read-book 技能的设计依据与验证边界（首本整书端到端实测与五项演化）
- Disposition: Update
- Raw: raw/software-fundamentals-reading/2026-12-27-read-book-aposd-end-to-end-run.md
- Updated: wiki/software-fundamentals-reading/read-book-skill-design-rationale.md

## [2026-12-27] ingest | Plannotator OMP 插件运行机制（v0.29.56 Markdown 视觉块、升版 CLI 绕行与内置 skill 覆写边界）
- Disposition: Update
- Raw: raw/herdr-plannotator/2026-12-27-plannotator-markdown-alerts-and-html-sanitization.md
- Updated: wiki/herdr-plannotator/plannotator-omp-plugin-mechanism.md

## [2026-12-27] lint | 779 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 定向运行 `python3 tools/wiki-check/check_evidence.py . wiki/agent-tooling/aposd-structure-metrics-and-human-review-tools.md wiki/agent-tooling/graphify-output-surfaces.md wiki/software-fundamentals-reading/read-book-skill-design-rationale.md wiki/herdr-plannotator/plannotator-omp-plugin-mechanism.md`：2 篇新/补写段落均 `0` 新增 fidelity suspect；全库 `bash tools/wiki-check/check.sh` 门禁通过（`0 evidence error(s), 0 unreferenced raw file(s)`）；4 份新建 raw/wiki 文件 `gitleaks` 均 `no leaks found`，`git diff --check` 通过，无 symlink。

## [2026-12-27] ingest | 《A Philosophy of Software Design》精读：深模块、设计取舍与事实核查
- Disposition: New
- Raw: raw/software-architecture/2026-12-27-aposd-full-reading-primary-sources-and-fact-checks.md
- Created: wiki/software-architecture/aposd-critical-synthesis-and-fact-checks.md
- Updated: wiki/software-architecture/system-design-vs-software-architecture.md; wiki/software-architecture/delivery-velocity-vs-cognitive-debt-and-culture.md; wiki/software-fundamentals-reading/evidence-contradictions-and-limits.md (cross-links only)

## [2026-12-27] ingest | APOSD 结构审查工具补查与三款本地候选
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-27-aposd-polyglot-tools-deep-profiles-and-codemaat-audit.md
- Updated: wiki/agent-tooling/aposd-structure-metrics-and-human-review-tools.md
- 要点：补充改名归并、Code Maat 阈值及三款工具的使用入口；区分文档能力、自写原型和待试跑行为。

## [2026-12-27] lint | APOSD 精读与结构审查工具
- 全库 Wiki 门禁：0 evidence error(s)、0 unreferenced raw file(s)；五篇受影响文章的定向检查均无 fidelity suspect。
- 变更的 raw/wiki 文件逐文件运行 gitleaks 模式扫描，无命中；git diff --check 通过，raw/ 与 wiki/ 无 symlink。

## [2026-12-27] ingest | Bun GitHub 依赖重解析与 ACP 真机升级
- Disposition: Update
- Raw: raw/opencode/2026-12-27-bun-github-update-and-acp-dogfood.md
- Updated: wiki/opencode/opencode-acp-client-main-install-and-omp-acp-wiring.md
- 要点：Bun 1.5.0 对已锁定的 GitHub 依赖按包名重新解析；锁文件验收、精确提交下载与真机结果。

## [2026-12-27] ingest | uv-bun 的 mise 迁移与旧进程 PATH
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-27-uv-bun-mise-migration-and-live-path.md
- Updated: wiki/terminal-multiplexers/go-and-sip-install-upgrade.md; wiki/terminal-multiplexers/tuios-web-and-updates.md; wiki/terminal-multiplexers/ttyd-and-sip-side-by-side.md; wiki/herdr-plannotator/herdr-core-install-config-wsl2-tailscale.md; wiki/agent-tooling/px0-wsl-setup-and-uv-bun-updates.md
- 要点：mise 托管入口、旧进程 PATH 与 systemd 生效边界；迁移阶段真实升级结果。

## [2026-12-27] ingest | uv-bun：工具更新、旧会话兼容与实装验收
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-12-27-uv-bun-summary-split-and-verification.md
- Created: wiki/agent-tooling/uv-bun-orchestration-and-verification.md
- Updated: wiki/agent-tooling/scope-control-and-verification-discipline.md; wiki/gateway-maintenance/uv-bun-multi-target-updater.md; wiki/herdr-plannotator/toolchain-reference.md
- 要点：汇总读取实装版本、未变化与缺失的分类、按模块分工和最终版的验证范围。

## [2026-12-27] ingest | OMP 工作模式与 Magic Keywords
- Disposition: Update
- Raw: raw/omp-modes/2026-12-27-vibe-fast-sonic-override-and-good-prewalk.md
- Updated: wiki/omp-modes/modes-and-magic-keywords.md; wiki/omp-config/smol-role-consumers.md; wiki/omp-tools/magic-edit.md; wiki/omp-prewalk/prewalk.md
- 要点：Vibe fast（sonic）与 Magic Edit（@smol）解耦配置边界、cleanse 宿主 requestModel 豁免、edit.magic.model 按解析后档位判定推理开关、Vibe good 的 agentPrewalkAuto 持久继承与真机启动冒烟。

## [2026-12-27] ingest | Copilot Business 上游全量目录、本地过滤与新模型实测定位
- Disposition: New
- Raw: raw/copilot-gateway/2026-12-27-business-upstream-models-vscmodelf-nano-and-41-copilot.md
- Created: wiki/copilot-gateway/copilot-business-catalog-hidden-models-and-mai-code-2.md
- Updated: wiki/copilot-gateway/gpt-6-luna-sol-config.md (See Also cross-links only)

## [2026-12-27] ingest | OMP Magic Edit 7 档候选两阶段基准对照与本地网关冒烟
- Disposition: Update
- Raw: raw/omp-tools/2026-12-27-magic-edit-7-variant-benchmark-and-gateway-smoke.md
- Updated: wiki/omp-tools/magic-edit.md; wiki/omp-config/smol-role-consumers.md
- 要点：撤回长文件点名试测初判，补充 12 发现题 + 4 盲测难题两阶段 240 次真实 EditTool 对照（保留 gpt-6.1-terra:low 32/32，排除 mai-code-2:low、gpt-5.3-codex:low、gpt-6-luna:low、mai-code-2-flash:low 与 gpt-5.4-nano）及 127.0.0.1:4142/v1 网关三文件冒烟实测。

## [2026-12-27] ingest | OMP Gemini Web 双通道触发更正、工具分流与代理提示词诊断
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-27-gemini-web-v4370-prompt-routing-and-omp-diagnostics.md
- Updated: wiki/ai-coding-agents/gemini-web-native-capabilities-in-omp.md; wiki/ai-coding-agents/gemini-web-reverse-proxy-ecosystem.md
- 要点：以 v4.37.0 源码与本机运行态证伪旧「必有 message.txt」触发前提（完整界定 multi_turn=1 且无图片、modelCfg.Tool==0 多轮内联与单轮附件条件），补 messages.go 双锚与 OMP 预算边界、新版 gemini-web skill 11 场景分流、原生工具三层声明的 Google 服务端模型上下文单边直读边界（与缺原始输出的云端冒烟/测速分开分级）、WSL2 curl 基准及 jailbreak detection 思考摘要的宿主/网关取证与 Google 侧未知边界。

## [2026-12-27] ingest | Gemini Web 云端沙盒 MicroVM 架构、cgroup 边界与无网卡 TLS 审计实测
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-27-gemini-web-cloud-sandbox-microvm-and-egress-probe.md
- Updated: wiki/ai-coding-agents/gemini-web-native-capabilities-in-omp.md
- 要点：补录 Gemini Web 云端沙盒三轮只读单边实测（Cloud Hypervisor KVM MicroVM + runc、8481C 与 6985P-C 跨代漂移及 GCP C4/U4S 文档对照、无 virtio_net 的 8 VirtIO 设备与 12 分区 COS pmem/XFS 盘片、cgroup v2 memory.max=max 与 /dev/shm 2.0G 动态上限纠偏、0.0.0.0/0 指向 lo 与 127.0.0.1:12345 透明拦截、europe-west4 Agent Gateway TLS 审计及 1.1.1.1 裸 IP 握手失败根因），同步拆细证据边界并增补 Model Armor Agent Gateway 互链。

## [2026-12-27] ingest | AI 时代防大泥球（Big Ball of Mud）代码结构审查工具全景与同仓实测（26 款）
- Disposition: New; Update; Disputed
- Raw: raw/agent-tooling/2026-12-27-big-ball-of-mud-tools-26-inventory-and-adoption-audit.md; raw/agent-tooling/2026-12-27-aposd-and-diff-review-7-tools-local-benchmark.md
- Created: wiki/agent-tooling/ai-era-big-ball-of-mud-review-tools-catalog.md
- Updated: wiki/agent-tooling/aposd-structure-metrics-and-human-review-tools.md; wiki/index.md
- 要点：盘点 26 款防大泥球审查工具（21 开源 2026-12-27 GitHub API 元数据 + 5 闭源商业）与真实 CI 采用/共变误报反例；记录 7 款纯本地工具在 copilot-api 与 agc 上的同仓实跑及隔离工作树注入测试（ast-metrics v0.45.0 单工具双杀注入环与复制粘贴、@ivlad003/archdiff 0.9.0 精度最高但 0 star 极新、jscpd 5.4.4 重命名零误报、crgraph 0.6.0 造 224 文件假环且漏 tsconfig 别名淘汰、deslop-please 0.3.0 跳过 TS workspace 根 src/）；同步纠偏既有 APOSD 文章的 v0.45.0 与 SonarQube 时点口径。

## [2026-12-28] ingest | VS Code Copilot 隐藏上游 API、proxy/models 与 FIM / 配额头实测评估
- Disposition: New; Update
- Raw: raw/copilot-gateway/2026-12-28-vscode-copilot-hidden-apis-proxy-models-fim-and-quota-probe.md
- Updated: wiki/copilot-gateway/copilot-business-catalog-hidden-models-and-mai-code-2.md; wiki/omp/predictive-text-engine.md; wiki/omp-tools/magic-edit.md
- 要点：盘点 VS Code cf7f2fc4（copilot-chat 0.80.0）31 种 RequestType、proxy/models 7 个专用模型（NES/Fast Apply/Cursor Jump）及与 copilot-api 增量差距；实测 Copilot Business 上游暂未返回 x-quota-snapshot-premium_models、gpt-41-copilot FIM 仅支持流式（热测 556–630ms）且缺标准 OpenAI 元数据与计费字段；确认 FIM 不适配 OMP 本地 ngram/SmolLM 输入预测及 Fast Apply 与 Magic Edit 工具循环不匹配（整文件改写收益未测），并沉淀全脱敏与响应头白名单规范。

## [2026-12-28] ingest | Magic Edit 增补四档实测、回退链缺失源码审计与上游 #23630 反馈
- Disposition: Update
- Raw: raw/omp-tools/2026-12-28-magic-edit-sensenova-aws-quick-and-fallback-audit.md
- Updated: wiki/omp-tools/magic-edit.md; wiki/omp-config/retry-budget-and-fallback-chain-semantics.md; wiki/omp-config/smol-role-consumers.md; wiki/aws-quick2api/deployment-and-model-routing.md; wiki/index.md
- 要点：补录 SenseNova 两档（deepseek-flash:low 31/32、6.03s；sensenova-6.9-flash:low 30/32、8.63s；replay 单文件隔离坏写与断连长尾）及 aws-quick-local 两档（9/19 与 10/20、20/20 DONE 协议冲突提前中止）R3 实测与非 Copilot 费用口径纠偏；核实 OMP 19.8.14–19.8.15 magic.ts 单模型绑定、不读 retry.fallbackChains 与 oneshot-retry 3 次/30s/120s 退出边界；记录 can1357/oh-my-pi#23630 状态与已提交脱敏现场报告 #issuecomment-8125959145。

## [2026-12-28] ingest | OMP 19.8.15 版本综述、配置增量与 /extended-context 机制核查
- Disposition: New; Update; Disputed
- Raw: raw/omp/2026-12-28-omp-release-19-8-15.md; raw/omp-config/2026-12-28-omp-19-8-15-config-delta-and-extended-context-audit.md
- Created: wiki/omp/release-19-8-15.md; wiki/omp-config/release-config-changes-19-8-15.md
- Updated: wiki/omp-slash-commands/builtin-slash-commands.md; wiki/index.md
- 要点：汇总 v19.8.15（原生音视频输入与 :transcript、/reload 扩展热重载、工具定义变更保活 prompt cache、/btw 与 aside 只读检索与 btw.ternActions、--untrusted-project、多路缓存/Antigravity/并发 bash/Browser/Tern/Computer Use 修复）及 19.8.14→19.8.15 本机配置增量（727→728 键、5 项消费方源码路径、omp-configs 同步与 24 测试通过）；核查并记录 /extended-context 与 extendedContext 双档窗口及会话覆盖机制，标 builtin-slash-commands.md 旧「写持久设置」为 Outdated，标注 v19.8.15 release note 中 steeringTarget 默认方向与源码 default: "steer" 分歧为 Disputed。

## [2026-12-28] ingest | Blood 与 Rattle：AI 时代新系统语言一手核查与既有 Blood 传闻纠偏
- Disposition: New; Update
- Raw: raw/software-factory/2026-12-28-blood-lang-open-source-docs-security-and-benchmarks.md; raw/software-factory/2026-12-28-anthropic-rattle-release-architecture-and-threat-model.md
- Created: wiki/software-factory/blood-and-rattle-agent-era-systems-languages.md
- Updated: wiki/software-factory/agent-native-languages-and-human-code-schism.md; wiki/opencode/opencode-v2-migration.md; wiki/index.md
- 要点：整理 Anomaly Blood（v0.0.25、17.8k stars、5,288 commits，0.2s 增量检查、needs/provide、std.Tape 与 verify、std.Unsafe 与 2026-12-27 7 条 GHSA、BVR-41/CSV/Sulat bbtree 与 bjq 复测、Blood Hex 4.0.0-beta.8/9 公测）与 Anthropic Rattle（33.9k stars、单提交 3237c14 研究预览、MIR+AnTT 自举 O3 后端、zlib 预热 1.5x/冷态 4 KB 慢 3x–5x、4–6h 首次构建、7 层 TCB 及 #221 审计）一手资料；为 agent-native-languages-and-human-code-schism.md 补两处 Blood Outdated 标注（保留 2026-12-14 历史口径），并为 opencode-v2-migration.md 补 See Also 交叉链接。

## [2026-12-28] ingest | 效应系统三类谱系与直接风格在 JVM/TS 生态的逃逸边界
- Disposition: New; Disputed
- Raw: raw/programming-languages/2026-12-28-effect-systems-jvm-ts-specs-and-escape-boundaries.md
- Created: wiki/programming-languages/effect-systems-taxonomy-and-jvm-ts-boundaries.md
- Updated: wiki/index.md
- 要点：梳理单子蓝图、直接风格能力加单次退出与可恢复代数效应三类谱系及与受检异常/响应式编程边界；锚定 KEEP-0367 与 Kotlin 2.4.0 稳定范围（标注博客 2026-06-03 与文档 2026-07-14 双发布日期为 Disputed）、Arrow Raise 短路与运行时防逃逸（RaiseCancellationException、arrow.core.raise.catch；1.2.3 返回闭包检查经 #3391 与 4bd8694146be 于 1.2.4 回退，2.x Fold.kt 仅保留 RaiseLeakedException 与 raisedOrRethrow）、JDK 25 JEP 506 ScopedValue（不进签名、16 项缓存、不跨传统线程池继承）、JDK 27/28 JEP 533/543 StructuredTaskScope（受检 ExecutionException、Joiner.timeout、不可中断阻塞卡死 close()）及 Scala 3 experimental.captureChecking 静态捕获参照；显式记录未做本机编译、字节码与 JMH 实测缺口。

## [2026-12-28] ingest | Copilot Gemini 工具调用缓冲、网关与 OMP 超时调整及 sticky-router 取消修复
- Disposition: New; Update
- Raw: raw/copilot-gateway/2026-12-28-gemini-tool-buffering-timeout-tuning-and-router-abort.md
- Created: wiki/copilot-gateway/copilot-gemini-tool-buffering-and-timeout-boundaries.md
- Updated: wiki/copilot-gateway/local-hop-timeout-budget.md; wiki/copilot-gateway/upstream-client-cancellation.md; wiki/omp-config/http-first-output-deadline.md; wiki/copilot-gateway/copilot-latency-evidence-boundaries.md; wiki/index.md
- 要点：核实 Copilot Chat Completions 下 Gemini 大工具调用整块扣留响应头（826 笔 `first_token_ms` 与响应头差 ≤423.11 ms、120 笔 ≥2000 tok 中 9 笔 <1s 整块传完，对比 GPT Responses 0 笔）与 VS Code (`97b635a8`) 客户端无法开启 `streamFunctionCallArguments`；记录 `11-26` 前后对照（最高 `86.10s` 成功）与 `aistudio-local` 140.12s 旁路实测（明确 Copilot 上游硬响应头上限未知）；将 OMP 调至 `120/180s`、copilot-api 调至 `150000/200000ms` 并纳入 AGC `manifest.json`（`3cf0c16f1f`），同时修复 `sticky-router` `proxyTo` 漏传 `req.signal`（`abb8990b`）并从 `tokens.json` 安全重建参数重启 5 实例与路由。

## [2026-12-28] ingest | Bun workspaces.catalog 工作区统一与长耗时 pre-push SSH 断连
- Disposition: New
- Raw: raw/agent-tooling/2026-12-28-bun-workspaces-catalog-postgres-v4-and-ssh-keepalive.md
- Created: wiki/agent-tooling/bun-workspaces-catalog-and-prepush-ssh.md
- Updated: wiki/index.md
- 要点：记录根仓单边升级触发 `TS2345` 跨包冲突与 `postgres` v4 移除 `sql.array()`/`tx.array()`；将 17 个共享依赖收口到根 `workspaces.catalog` 实现 `bun update --latest` 全工作区联动（`c671b616`、`check:all` 6,879 pass）；并定位 ~3.5 分钟 `pre-push`（无缓存 `projectService` ESLint）导致 GitHub SSH 空闲断连触发 `exit code 141`（`SIGPIPE`）及 `ServerAliveInterval=30` 解法。

## [2026-12-28] ingest | GPT-6.1 Sol 与 GPT-6.2 Sol 社区口碑复查
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-28-gpt-6-sol-reputation-follow-up.md
- Updated: wiki/ai-coding-agents/frontier-coding-models-2026-12-comparison.md
- 要点：并列 Cubic 新快照与既有基线，补 MarginLab 同设置对照、CodeRabbit 审查结果及 Codex 高档仍可能零工具提前结束的用户复现；标记 GPT-5.6 Sol 订阅端旧建议已过时，区分账户额度读数和实际扣费。

## [2026-12-28] ingest | Bun workspaces.catalog 工作区统一与长耗时 pre-push SSH 断连（补充 ioredis v6 传递依赖与 isolated linker 假绿）
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-28-ioredis-v6-redis-parser-ci-failure-and-bun-isolated-linker.md（另原地更正 raw/agent-tooling/2026-12-28-bun-workspaces-catalog-postgres-v4-and-ssh-keepalive.md 两处已核实抄录错误：`@opencode-ai/models@0.0.166` 归属子包由 `packages/core` 更正为 `packages/runtime`；17 项 catalog 清单按根 package.json 逐项更正，删去误录的 `@types/node`、`@typescript-eslint/eslint-plugin`、`@typescript-eslint/parser`、`tsx`）
- Updated: wiki/agent-tooling/bun-workspaces-catalog-and-prepush-ssh.md; wiki/index.md
- 要点：`c671b616` 收口升级 `ioredis@6.2.0` 移除传递依赖 `redis-parser`（改内置 `./resp/decoder`），`packages/cluster/tests/redis-rate-limit-store.test.ts` 经 `createRequire` 借用该包致干净 CI 加载报 `Cannot find package 'redis-parser'`（runs `52275465767`、`52275465718`）；本地 `check:all` 全绿系 `node_modules/.bun` 旧软链残留遮蔽的假绿；`bunfig.toml` `linker = "isolated"` 下补 `devDependencies` 不解决 `.bun/ioredis@6.2.0` 基准路径解析，最终以内联 `createRespCommandParser`（18–80 行）+ 4 组边界测试（508–581 行）去依赖修复（`65e2f78e`，`+145/-27`），`pre-push` `check:all` 6,887 pass / 47 skip / 0 fail（224.42s）后 4 个 GitHub Actions workflow 全部转绿。

## [2026-12-28] ingest | CLAUDE.md 防密文规则三轮真实模型 A/B 测试、web-search-mix-providers 规则设计与 Gemini 密度跨模型研究
- Disposition: New; Update
- Raw: raw/harness-engineering/2026-12-28-claude-md-density-rule-empirical-ab-testing.md; raw/omp-ttsr/2026-12-28-web-search-mix-providers-rule-design.md; raw/ai-coding-agents/2026-12-28-gemini-verbosity-research-and-local-history-mining.md
- Created: wiki/llm-writing-style/gemini-verbosity-density-cross-model-research.md
- Updated: Agent 多轮表达一致性规则与 CLAUDE.md 跨机器配置手册; TTSR 规则可靠性与误报案例
- 要点：用 `copilot-api-chat/gemini-4-neon` 直调 API 三轮真实 A/B 测试验证 `CLAUDE.md` 防密文规则（第 0 轮基线、第 1 轮过度收紧 1 胜 3 负 1 平翻车、第 2 轮校准 3 胜 0 负 2 平翻盘），评分脚本两处误判（函数长度描述误判行号、文末参考出处误算正文）及 Plannotator code review 三处文案纠偏（范围收窄漏对象、自造简称、「半句」模糊计量）后同步修正 `WATCHDOG.md` nit 口径；新建 `web-search-mix-providers.md` TTSR 规则时确立「只拦偷懒走默认值、不拦整个工具 scope」与「正文不硬编码可枚举名单防锚定」两条可复用设计原则；Gemini 输出密度多源核查确认「总篇幅/结构标记更密」成立但「逐句信息密度」不成立（该维度 Claude Opus 更高），本机 38 条历史密文投诉证实 Gemini/GPT/Kimi 三家均频发、非 Gemini 独有。

## [2026-12-28] lint | 3 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 本轮 3 篇新建/更新文章单独复跑 `python3 tools/wiki-check/check_evidence.py . wiki/llm-writing-style/gemini-verbosity-density-cross-model-research.md wiki/harness-engineering/agent-expression-coherence-and-claude-md-rules.md wiki/omp-ttsr/rule-design-and-false-positive-cases.md`。
- 修正（真缺失）：`gemini-verbosity-density-cross-model-research.md` 引用的 Gemini 3 Pro（+0.40）、Gemini 3.1 Pro（+0.50）、Gemini 4 Carbon（+0.44）三组 Feedback Forensics 数值此前漏写入对应 raw 文件，已原地补全 `raw/ai-coding-agents/2026-12-28-gemini-verbosity-research-and-local-history-mining.md`，修正后 0 命中。
- 假阳性（不改）：`agent-expression-coherence-and-claude-md-rules.md` 的 `2026-12-16`、`2026-12-28` 与 `rule-design-and-false-positive-cases.md` 的 `2026-12-28` 均为既有同模式的小节标题日期，非独立声明数值。

## [2026-12-29] ingest | OMP `/compact` 六选项、smolscan 机制与 shake 四档递进
- Disposition: New; Update
- Raw: raw/omp-config/2026-12-29-compact-smolscan-spotlight-and-shake-tiers.md
- Created: wiki/omp-slash-commands/smolscan-mechanics.md
- Updated: OMP Shake 机制：外科式上下文裁剪; OMP 命令的等价与不等价
- 要点：裸 `/compact` 在工具门满足时优先走实验性换窗而非 methodOrder；smolscan 用随机 6 位 key 让 `@smol` 只挑保留片段、程序剪原文，第二层关键词正则 `[A-Za-z0-9_./-]{3,}` 不含中文；shake 实为四档递进（删垃圾→压骨架→整段折叠→仅手动预算时裁长文），`/shake` 无目标预算从不进第四档，`/compact shake` 与 `/compact smolscan` 共用 `compaction.spotlightTargetTokens`（默认 64000），该项仅 `spotlightEnabled` 时才在 TUI 可见。

## [2026-12-29] ingest | OMP 历史回查四入口对比与会话持久化不可变性修正
- Disposition: Update
- Raw: raw/omp-config/2026-12-29-history-uri-and-session-persistence-boundaries.md
- Updated: OMP Compaction Methods & History URI Tool Support; OMP 命令的等价与不等价
- 要点：补齐 `local://`、`history://Main`、`history://current/full`、`session://` 四入口的可用性门槛与默认展开粒度对比；订正此前「会话日志严格 append-only」的过满表述为「happy path 追加 + `rewriteEntries()` 原位重写 + 异常整文件重写」三种情形并存；补持久化 500,000 字符硬截断（普通字符串丢尾部，不拆文件）与图片/音频 base64 外置为 blob 的例外；补 `/handoff --local` JSON 简报字段与 `@` 附加入 `/new` 的消费流程。

## [2026-12-29] ingest | OMP soft/handoff/smolscan 三条独立模型选择路径订正
- Disposition: Update; Disputed
- Raw: raw/omp-config/2026-12-29-soft-handoff-smolscan-model-path-distinction.md
- Updated: OMP 命令的等价与不等价; OMP Compaction Methods & History URI Tool Support
- 要点：订正此前「soft 和 smolscan 共用同一压缩模型」的误读——三者模型选择路径彼此独立（`soft` 优先 `compactionModel`，`handoff` 固定 `activeModel`，`smolscan` 固定 `modelRoles.smol`），本机表现一致纯属配置巧合；补三者产物本质对照表（压缩模型摘要 vs 主模型交接文档 vs 程序剪原文）与 `soft` 菜单 "locally" 措辞释疑。

## [2026-12-29] correction | OMP `/compact` 六选项、smolscan 机制与 shake 四档递进
- Disposition: Update (原地订正本轮刚入库的错误)
- Raw: raw/omp-config/2026-12-29-compact-smolscan-spotlight-and-shake-tiers.md
- Updated: OMP Shake 机制：外科式上下文裁剪
- 要点：订正此前「shake 第四档仅手动 `/compact shake` 触发」「按 1→2→3→4 档全局统一递进」两处错误。源码（`shake.ts:1-30` 模块注释、`:1209-1358`）确认：(1) 带目标预算的分级流程并非手动独占，自动触发路径里 `action === "spotlight"` 或 `reason === "idle"` 同样会套用 `targetTokens`，只有阈值/溢出触发的普通自动 shake 与压缩死路自救不带预算；(2) 第二、三档并非对全部内容统一处理，而是先对低相关内容走完压骨架→折叠→配对折叠，确认仍超预算才轮到高相关内容重复同一流程，第四档（长文深裁+放宽保护区）在此之后才触发。

## [2026-12-29] ingest | OpenCode V2 2.6.7 Provider 同步、Advisor 选型与缓存退役
- Disposition: Update; Disputed
- Raw: raw/opencode/2026-12-29-opencode-v2-provider-sync-and-advisor-plugins.md
- Updated: OpenCode V2 迁移：发布、破坏变更与本机兼容性; Coding Agent 的短反馈闭环：逐轮 Advisor; wiki/index.md
- 要点：补齐 OpenCode v2.6.7 的 Basic Auth `connect/key` 鉴权与 `sensenova` 6 模型收敛；实测 `@vocweb/opencode-advisor` 子会话自动唤醒死循环并标记 `Kayphoon` 独立鉴权 `Disputed`，确认 `tanc/opencode-advisor`（`ccd35d1`）经 `github:tanc/opencode-advisor` 零补丁可用；解除插件锁定后升级至 `oh-my-openagent@5.1.201`（仍 notice-only）、`opencode-dcp@3.2.2`、`plannotator@0.29.60`，并退役无消费者旧缓存 `~/.cache/opencode/packages/`（~772 MiB）。

## [2026-12-29] ingest | OMO Standalone 5.1.164 / Senpi 2026.12.19-12 与零补丁 Advisor
- Disposition: Update
- Raw: raw/oh-my-openagent-omo/2026-12-29-omo-standalone-senpi-providers-and-advisor.md
- Updated: OMO 5.0：独立版与插件版; Coding Agent 的短反馈闭环：逐轮 Advisor; wiki/index.md
- 要点：补齐 `auth.json`、`models.json`、`enabledModels` 双星号通配（`nvidia/**`、`openrouter/**`）与 `sensenova` 去失效模型；确认 `#12112`/`PR #12114` 关闭与 Senpi 异步 `SessionManager` 破坏同步 Pi 1.x 扩展，改用零补丁 `npm:pi-omplike-advisor@1.0.2`（读 `~/.pi/agent/` 并核验 `openrouter/z-ai/glm-5.2` 静默回退条件）；明确 `omo update` 拦截路由、去锁升级 `@plannotator/pi-extension@0.29.60` 及排除 4 份自动生成转发存根。

## [2026-12-29] ingest | uv-bun 扩展至 13 节、全量审计修复、Skill 治理与过程纪律
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-29-uv-bun-opencode-omo-audit-and-skill-cleanup.md
- Updated: uv-bun：工具更新、旧会话兼容与实装验收; skills CLI 性能模型; graphifyy 工作机制; 配置与代码任务的范围控制、恢复与验证; wiki/index.md
- 要点：`uv-bun` 新增第 12 节（OpenCode 托管插件）与第 13 节（OMO 只读 `settings.json` 检查、Git ref 校验、模型刷新），移除旧缓存分支并在 `summary.js` 实现基于 `Bun.semver.order` + 严格正则的 `meetsTarget()`；AGC 纳入 29 文件备份与删 2 废弃插件（242 测/179 变异/CRAP < 10 全过）；清理 5 条 OMO 死链、统一 11 项求是软链、OMO `graphify` 链接共享 `0.9.137`（OpenCode 保留官方自动刷新副本）并归档 CF/Gmail；补录禁本地热修、禁 bundle 切片、防配置密钥回显、压缩恢复与并发 `awk` 溯源纪律。

## [2026-12-29] ingest | WSL2 互操作 order-7 内存碎片超时、本机缓解与缓冲区四档实测
- Disposition: New; Update
- Raw: raw/wsl-windows/2026-12-29-wsl-interop-order7-fragmentation-and-buffer-bench.md; raw/herdr-plannotator/2026-12-29-herdr-0-9-5-render-mmap-churn.md; raw/omp/2026-12-29-omp-19-8-15-pi-fs-worker-io-and-proc-accounting.md
- Created: wiki/wsl-windows/wsl2-interop-order7-fragmentation-and-mitigations.md
- Updated: Windows 内存回收工具与 WSL swap; Herdr 配置项与用户体验; OMP Rust/TS architecture and pi-natives
- 要点：核实 WSL 3.0.5 + 6.18.58.1 启动 Windows .exe 建 4 条 hv_sock（10s 超时）需连续 512 KiB order:7 物理环（#40795/#41690）；实测四档 rmem_default/wmem_default 否定全局调小（32768 对应 PR #41690 的 16384，2 MiB 双向 0/3 全超时）；记录 wsl-open 替代 wslu、99-wsl-compaction.conf、wsl-memory-guard、Chrome/logman 与宿主内存独立性，并补充 Herdr v0.9.5 16ms 硬编码与 cols*rows*40+20 匿名映射分配及 OMP v19.8.15 pi-fs-worker 归因边界。

## [2026-12-29] ingest | OpenCode tanc/opencode-advisor 双模式实测与模型回退边界
- Disposition: Update
- Raw: raw/opencode/2026-12-29-opencode-advisor-dual-mode-and-model-fallback.md
- Updated: Coding Agent 的短反馈闭环：逐轮 Advisor; OpenCode V2 迁移：发布、破坏变更与本机兼容性; wiki/index.md
- 要点：确认 `tanc/opencode-advisor` 同时提供后台推送评审（注入 `<advisory>` 与落盘 notes）和拉取工具 `advisor`；本会话实测推送触发 `concern` / `nit`；配置模型解析失败时无多候选链，回退到目录默认 `opencode-go/deepseek-v4.1-flash`（不带 `variant`），且不覆盖调用期 429、超时或 502。

## [2026-12-29] ingest | OmO 交互会话的逐轮 Advisor 送达实测
- Disposition: Update
- Raw: raw/oh-my-openagent-omo/2026-12-29-omo-advisor-interactive-session-evidence.md
- 要点：通过当前会话 JSONL 中的 `advisory` 记录确认一次旁审意见已送达，区分插件安装、Kibitzer 记忆提醒与逐轮 Advisor 送达。

## [2026-12-29] ingest | Antigravity 配额池机制与全员重置历史
- Disposition: New
- Raw: raw/agy-config/2026-12-29-antigravity-quota-pools-and-reset-history.md
- 要点：整理 Antigravity 原生 Gemini 与第三方 Claude/GPT 双配额池隔离规则、2026-12-24 起不改周刷新时间的新重置机制，以及 2026-05-21 至 2026-12-28 共 21 条公开重置记录与触发模式（仅 2026-11-17 一周年明确覆盖全模型）。

## [2026-12-29] ingest | OMP v19.8.15 五命令（/dose、/precise、/fresh、/review、/conveyor）与 omp-kit-companion 0.2.228 收紧
- Disposition: Mixed (New + Update)
- Raw: raw/omp-slash-commands/2026-12-29-omp-19-8-15-dose-fresh-review-source-audit.md; raw/omp-modes/2026-12-29-omp-19-8-15-precise-11-criteria-and-judge-chain.md; raw/omp-extensibility/2026-12-29-omp-kit-companion-0-2-228-audit-and-conveyor.md
- Created: wiki/omp-slash-commands/dose-neuron-steering.md
- Updated: OMP /precise 模式与防偷工减料门控; OMP 命令的等价与不等价; OMP 内置 slash 命令全表; Alibaba Open Code Review（ocr）; omp-kit-companion 0.2.228 资产清点、筛选清单、/conveyor 架构与禁用依据; OMP 社区 TTSR 规则资源与筛选; OMP Git 插件升级与本地筛选; OMP 扩展自动加载机制; OMP 19.8.13–19.8.14 版本综述; wiki/index.md
- 要点：新建 `/dose` 神经元激活 Steering 专文（84 预设分类、思考档位收尾风险、按模型隔离与缓存重建代价）；升级 `/precise` 专文至 `v19.8.15` 11 项正交门控、`canCacheTurnEndSideTurn` 门槛与主模型+`judge` 分工（不走 `advisor`）；补全 `/fresh` 6 类 Provider `close()`（含 OpenAI Responses `previous_response_id` 链式基线）与 UUIDv7 轮换；在 OCR 专文补入 OMP `/review` 四维对比、选型边界与本机 `v1.15.5 (fcc59d0f)` 观测；更新 `omp-kit-companion` 至 `0.2.228`（新增 `kit-seat`/`kit-agent-address`/`kit-frontend-readiness`、`/conveyor` 六工位架构、Toyota TPS/Jeffrey Emanuel 出处核查及本机 `./pull.sh` 与 48/14 收紧实测），同步级联更新 4 篇关联文与索引。

## [2026-12-29] ingest | Gemini Web2API：OMP 提前压缩、续接失败与 Responses 切换
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-29-gemini-web2api-compaction-and-continuation.md
- Created: wiki/gateway-maintenance/gemini-web2api-compaction-and-responses.md
- Updated: OMP Compaction 阈值解析机制; Gemini Web2API：180 秒总超时、跨重试累计耗时与两类 context deadline exceeded 分诊
- 要点：逐例核对五次低于阈值的压缩，区分流式正文尾随空白、规则中断、工具修复超时；归档 #216 与 #217 的回读。

## [2026-12-29] ingest | Gemini Web2API：协议核对与三宿主 Responses 切换
- Disposition: Update
- Raw: raw/ai-coding-agents/2026-12-29-gemini-web2api-responses-three-host-switch.md
- Updated: Gemini Web2API：OMP 提前压缩、续接失败与 Responses 切换; OMP 中 Gemini Web 模型的双通道机制与平台原生能力边界
- 要点：归档协议及附属接口清单、最终正文和思考字段的离线对照，以及 OMP、OMO Native、OpenCode 的配置验证；真实多轮续接尚未实测。

## [2026-12-29] ingest | OMP Smolscan token 口径错位与 OpenCode Advisor 回退缺口
- Disposition: Update
- Raw: raw/omp-config/2026-12-29-smolscan-before-after-caliber-mismatch-and-issue-24033.md; raw/opencode/2026-12-29-opencode-advisor-rate-limit-fallback-gap-and-v2-skill-syntax.md
- Updated: OMP Smolscan 机制; OpenCode V2 迁移; Coding Agent 的短反馈闭环：逐轮 Advisor; wiki/index.md
- 要点：补 `Smolscanned · 45K→77K` 的 `tokensBefore`/`tokensAfter` 口径错位与上游 #24033/#24078；补 OpenCode V2 无通用文本模型 fallback chain、`tanc/opencode-advisor` 漏判 `tpm exhausted`、本机模型切换与 issue #1；补 V2 手动 skill 调用 `@<skill-id>` 与 `@` 补全未验证边界。

## [2026-12-29] ingest | OMP 19.8.16 配置与源码审计、info-tracker 运行记录、Herdr OSC 7501/preview 状态与 Rex Web 访问
- Disposition: Update; New
- Raw: raw/omp-config/2026-12-29-omp-19-8-16-config-and-source-audit.md; raw/copilot-gateway/2026-12-29-info-tracker-run-summary.md; raw/herdr-plannotator/2026-12-29-herdr-osc7501-and-preview-status.md; raw/terminal-multiplexers/2026-12-29-superlogical-rex-web-mode-check.md
- Created: wiki/terminal-multiplexers/superlogical-rex-web-access.md
- Updated: OMP Compaction Methods & History URI Tool Support; OMP `antigravity-cli`：Antigravity CLI 的 ACP provider; GitHub Copilot 2026 年 12 月 Changelog 与周边定价动态; Herdr TUI 发布节奏与 preview 通道; wiki/index.md
- 要点：OMP 19.8.15→19.8.16 配置 728→729 键，新增 `compaction.snapcompactReminder`（默认 false）并订正 4 项指纹；补 `history://current/archive` 归档工具调用/结果纯文本与隐藏提醒触发条件；核实 Antigravity CLI 托管下载 60 秒 stall 超时、`resolveAgyBinary` 仅认 `PI_AGY_PATH` 及本机 `.env` 第 17 行运行时生效；记录 2026-12-29 info-tracker 四源全 ok（10 仓 91 条 release、OpenCode Go 额度翻倍、JetBrains 公告）；修正 Herdr preview 频率（活跃期 19 个 preview 均距 5.05 天，之后仅 1 个且 24 天无新版）并补 OSC 7501 在 TUI PR #6349、herdr-core 与本机 0.9.5 的差异和 OMP 复用器探测跳过；新建 Rex Web 访问边界文章，区分官方客户端/WebSocket origin 白名单与社区 Web 方案。

## [2026-12-29] ingest | 浏览器终端链路的剪贴板路径：sip Worker engine
- Disposition: Update
- Raw: raw/terminal-multiplexers/2026-12-29-sip-worker-clipboard-input.md
- Updated: sip v0.10.0 使用参考
- 要点：区分普通 `Ctrl+V` 和浏览器文本粘贴，记录合成按键的隔离对照与 sip #25。语音输入选型增补剪贴板排查入口。

## [2026-12-29] ingest | 浏览器终端链路的剪贴板路径：OMP 与 OpenCode
- Disposition: Update
- Raw: raw/terminal-multiplexers/2026-12-29-wslg-omp-opencode-clipboard-reads.md
- 要点：记录 WSLg 通告的接口、模拟 OMP 并发读取的串行对照及 OpenCode 进程内读取入口。

## [2026-12-29] ingest | 浏览器终端链路的剪贴板路径：Senpi 图片回退
- Disposition: Update
- Raw: raw/terminal-multiplexers/2026-12-29-senpi-wsl-clipboard-paste-latency.md
- 要点：记录 OMO 键位、文本剪贴板的分步回退计时和 Senpi #10056。图片附件送达与读取后端分别记证据。

## [2026-12-29] ingest | 编程语言与运行时演进史（2014 起）：总控游标、2014 编年史与 JVM 响应式兴衰
- Disposition: New; Update
- Raw: raw/pl-runtime-history/2026-12-29-time-travel-charter-and-2014-timeline-sources.md; raw/pl-runtime-history/2026-12-29-jvm-reactive-2014-2026-sources.md
- Created: wiki/pl-runtime-history/overview-and-cursor.md; wiki/pl-runtime-history/timeline-2014.md; wiki/pl-runtime-history/jvm-reactive-rise-and-contraction.md
- Updated: 效应系统三类谱系与直接风格在 JVM/TS 生态的逃逸边界; wiki/index.md
- 要点：新建 `pl-runtime-history/` 专题目录，登记 18 个语言/运行时追踪对象与 `2014-12-10` 暂停游标；整理 `2014-03-18` 至 `2014-12-10` 三站 15 条主线事件与 6 条侧记（涵盖 Java 8、TypeScript 1.0/重写、Roslyn/.NET Core、GHC 7.8.1、OTP 17.0、Scala 2.11.0、Go 1.3/1.4、LLVM 3.5.0、Elixir 1.0.0、6to5/Babel、Python PEP 484、Rust 移除 libgreen 等）并核查年末空窗；单列 2014–2026 JVM 响应式栈专题（Reactive Manifesto 2.0、Java 9 Flow、Akka BSL v1.1 与 Pekko 分叉、Java 21 Virtual Threads 后的适用边界收缩），并与 `programming-languages` 效应系统文章建立双向 See Also。

## [2026-12-29] update | 2014 全年补录、史实纠错与候选队列规则修订（补录第 1 站）
- Disposition: Update
- Raw: raw/pl-runtime-history/2026-12-29-2014-audit-supplement-and-candidate-backlog-sources.md; raw/pl-runtime-history/2026-12-29-time-travel-charter-and-2014-timeline-sources.md; raw/pl-runtime-history/2026-12-29-jvm-reactive-2014-2026-sources.md
- Created: 无
- Updated: wiki/pl-runtime-history/overview-and-cursor.md; wiki/pl-runtime-history/timeline-2014.md; wiki/pl-runtime-history/jvm-reactive-rise-and-contraction.md; wiki/index.md
- 要点：按 Plannotator `pn-93e2cb` 反馈修订推进规则（3–5 条主线限读不限检索、先建 18 对象候选清单排序截取、剩余含同日事件留队、工作区 `.audit/pl-runtime-history.tsv` 留痕）；纠正两处史实（Akka Streams `0.2` 实际于 `2014-04-16` 上传 Maven Central、Reactive Streams 于 `2014-04-17` 公开，原 `04-22` 为 ADTmag 媒体报道；撤回年末空窗误判并补入 `12-12` 至 `12-24` 节点）；写入 `2014` 补录第 1 站（`2014-03-18` 至 `2014-04-29`：Java 8 `CompletableFuture`、Spring Boot `1.0` GA、RyuJIT SIMD 预览、Scalaz Stream `0.4`、WebKit FTL JIT，另补起点前背景 Python `3.4.0` 与窗内侧记 Elixir `0.13.0`、Firefox `29` `asm.js`）；JVM 响应式专题补全 2014 三条并行路线、RxJava `1.0.0` 与 Akka Streams `1.0-M2` 并收紧趋势表述边界；剩余 9 条主线与 9 条侧记归档进总控页候选队列。

## [2026-12-29] update | 2014 补录第 2 站（Spark 1.0、Haxl、V8 TurboFan、Kotlin M9、RxJava 1.0）与轻量化复核口径
- Disposition: Update
- Raw: raw/pl-runtime-history/2026-12-29-2014-audit-supplement-and-candidate-backlog-sources.md
- Created: 无
- Updated: wiki/pl-runtime-history/overview-and-cursor.md; wiki/pl-runtime-history/timeline-2014.md; wiki/pl-runtime-history/jvm-reactive-rise-and-contraction.md; wiki/index.md
- 要点：按 Plannotator `pn-294773` 批注直接复用已落盘的 `raw` 推进 `2014` 补录第 2 站（`2014-05-30` 至 `2014-11-18`）：展开 Apache Spark `1.0.0`、Facebook 开源 Haxl（ICFP '14 论文）、V8 TurboFan 初版合入（`a1383e2250dc`）、Kotlin M9（Platform Types）与 RxJava `1.0.0` 共 5 件主线，并入 Flux、Chibi-Scheme `0.7`、Go `Context`、Truffle Object Storage Model、Rust `Stability as a Deliverable` 与 Python `PEP 479` 共 6 条窗内侧记；总控页补录游标推进至 `2014-11-18`，登记轻量化落盘与限定范围异厂复核规则，候选队列余 4 条主线与 3 条侧记待第 3 站收官。

## [2026-12-29] ingest | 《Exploring Generative AI》全系列人物工具盘点与后半程一手查证（含 Ronacher 年终演进与 read-book 边界）
- Disposition: New; Update
- Raw: raw/agent-tooling/2026-12-29-exploring-genai-34-articles-person-tools-discovery.md; raw/harness-engineering/2026-12-29-maintainability-sensors-agent-tdd-and-refactoring-economics.md; raw/harness-engineering/2026-12-29-local-coding-models-viability-and-moe-benchmarks.md; raw/software-factory/2026-12-27-ronacher-endings-and-beginnings-and-oss-maintainer-audit.md; raw/software-fundamentals-reading/2026-12-29-read-book-ci-cdp-timeout-and-compaction-bilingual-gap.md
- Created: wiki/agent-tooling/exploring-genai-series-person-tools-catalog.md; wiki/harness-engineering/sensors-agent-tdd-refactoring-and-local-models.md
- Updated: Behavioral Harness 的成本收益实验; 面向 Agent 的语言演化与人类代码审美分裂; read-book 技能的设计依据与验证边界; AI 时代防大泥球（Big Ball of Mud）代码结构审查工具全景与同仓实测（26 款）; APOSD 代码结构度量、`graphify` 审码边界与人类审查工具全景; 双层循环操控模型; Mutation testing、test oracle 与 invariant; wiki/index.md

## [2026-12-29] lint | 785 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)
- 定向运行 `python3 tools/wiki-check/check_evidence.py .` 核对本次新建 2 篇与更新 7 篇 `wiki/` 文章：2 篇新文及 `behavioral-harness-cost-experiment.md`、`read-book-skill-design-rationale.md`、`ai-era-big-ball-of-mud-review-tools-catalog.md`、`aposd-structure-metrics-and-human-review-tools.md`、`mutation-testing-oracles-and-invariants.md` 均为 `0` suspect；`agent-native-languages-and-human-code-schism.md`（2 项）与 `dual-loop-steering-model.md`（`5000`）仅余旧有条目，新增内容无新增偏差；全库 `bash tools/wiki-check/check.sh` 返回 `785 fidelity suspect(s), 0 evidence error(s), 0 unreferenced raw file(s)` 通过。
- 凭据与卫生校验：对本次 16 个新建／修改文件逐个运行 `gitleaks detect --no-git --config .gitleaks.toml --no-banner --source <file>`（模式扫描，覆盖默认与扩展规则）全部通过；`git diff --check -- raw wiki` 无告警；`raw/` 与 `wiki/` 下 symlink 数为 `0`；未提交 Git，未写入 Mnemopi。

## [2026-12-29] ingest | Tokscale 68 款客户端开源、免费与无厂商锁定全景
- Disposition: New
- Raw: raw/ai-coding-agents/2026-12-29-tokscale-68-clients-oss-free-byok-audit.md
- Created: wiki/ai-coding-agents/tokscale-supported-clients-oss-free-byok-landscape.md
- Updated: wiki/index.md
- 要点：抓取 `tokscale.ai/tracker` 68 款支持客户端并实测 GitHub Stars 与协议状态，按严格 OSI 开源（38）、免费/Freemium（64）与原生多协议/`chat/completions` 无锁定（已确认 46）三维筛选并排行；1+2+3 与 1+3 重合已确认 31 款（主力 Agent 24 + 广义周边 7）；记录 Codex CLI 移除 `wire_api = "chat"` 单协议锁定 `/v1/responses`、BB/Sable 外壳归类、Hindsight 25+ 提供商确认、Freebuff/Codebuff 合并（15,241 stars）、Senpi（550）vs OmO（71,672）口径边界及 4 项 provider 待核实边界。

## [2026-12-29] update | 2014 补录第 3 站（收官站：crates.io、Rust 1.0 排期、Kotlin M10、Spark 1.2.0）并暂停于 2014-12-24
- Disposition: Update
- Raw: raw/pl-runtime-history/2026-12-29-2014-audit-supplement-and-candidate-backlog-sources.md
- Created: 无
- Updated: wiki/pl-runtime-history/overview-and-cursor.md; wiki/pl-runtime-history/timeline-2014.md; wiki/pl-runtime-history/jvm-reactive-rise-and-contraction.md; wiki/index.md
- 要点：直接复用本地 `raw` 完成 `2014` 补录第 3 站（`2014-11-20` 至 `2014-12-24`）：展开 Rust `crates.io` 上线（与 `PR #18967` 同日）、Rust `1.0` 发布列车排期、Kotlin M10（`reified`、声明处/使用处型变、JS `dynamic`）与 Apache Spark `1.2.0`（Scala `2.11`、`sort` shuffle、`netty`、`spark.ml`、GraphX 毕业）共 4 件主线，并入 Python `2.7.9`（与 Go `1.4` 同日）、GHC `7.10.1 RC1` 与 SML/NJ `110.78` 共 3 条年末侧记；`2014` 候选队列全部清空，总控游标暂停在 `2014-12-24`，按用户指示暂不进入 `2015`。

## [2026-12-30] ingest | Windows Chrome 与显卡内存快照
- Disposition: Update
- Raw: raw/wsl-windows/2026-12-30-chrome-windows-memory-and-gpu-snapshot.md
- Updated: Windows 内存回收工具与 WSL swap

## [2026-12-30] ingest | WSL 页缓存回收实测与守卫冷却拆分
- Disposition: Update
- Raw: raw/wsl-windows/2026-12-30-wsl-page-cache-reclaim-and-cooldowns.md
- Updated: WSL2 内存与 swap 配置; Windows 内存回收工具与 WSL swap; WSL2 互操作 order-7 内存碎片超时、本机缓解与缓冲区四档实测

## [2026-12-30] ingest | Windows 开机卡顿：USB 掉线、磁盘满载与自启取证
- Disposition: New
- Raw: raw/wsl-windows/2026-12-30-windows-boot-usb-disk-and-startup.md
- Created: wiki/wsl-windows/windows-boot-usb-disk-triage.md
- Updated: wiki/index.md

## [2026-12-30] ingest | Windows Chrome 扩展离线磁盘盘点边界
- Disposition: New
- Raw: raw/wsl-windows/2026-12-30-chrome-extensions-disk-audit.md
- Created: wiki/wsl-windows/chrome-extensions-disk-audit-boundaries.md
- Updated: wiki/index.md

## [2026-12-30] ingest | OMP 19.9.0 发布与配置变化
- Disposition: New; Update
- Raw: raw/omp/2026-12-30-omp-release-19-9-0.md; raw/omp-config/2026-12-30-omp-19-9-0-config-delta-and-yield-to-ask-audit.md
- Created: wiki/omp/release-19-9-0.md; wiki/omp-config/release-config-changes-19-9-0.md
- Updated: wiki/omp-config/smol-role-consumers.md; wiki/omp/native-voice-and-windows-comparison.md; wiki/omp/voice-input-docker-hyperv-setup.md
- 要点：区分媒体文件合成与回复朗读，记录自动表单的 judge 分类、smol 抽取及 auto / on 的候选条件；本机证据来自快照与源码，未发模型请求验证触发。

## [2026-12-30] ingest | 网页助读：正文、静态图片与交互图表分开取证
- Disposition: New
- Raw: raw/agent-tooling/2026-12-30-matklad-article-chart-and-ocr-reading.md
- Created: wiki/agent-tooling/reading-embedded-web-charts.md

## [2026-12-30] ingest | OMO Native：Senpi `look_at` 的模型路由与 401 排查
- Disposition: New; Update
- Raw: raw/oh-my-openagent-omo/2026-12-30-senpi-look-at-routing-and-vision-smoke.md
- Created: wiki/ai-coding-agents/senpi-look-at-routing-and-diagnostics.md
- Updated: OMO 5.0：独立版（omo-ai）与插件版（oh-my-openagent）

## [2026-12-30] ingest | Gemini 4 测试环境事件：代码、权重与公开泄露的证据边界
- Disposition: New
- Raw: raw/agent-tooling/2026-12-29-google-gemini-testing-environment-disclosure.md
- Created: wiki/agent-tooling/gemini-4-disclosure-code-vs-weights.md

## [2026-12-30] ingest | 安洵信息相关案件：境外起诉、引渡与制裁
- Disposition: New
- Raw: raw/agent-tooling/2025-03-05-doj-isoon-related-charges.md; raw/agent-tooling/us-extradition-and-sanctions-source-excerpts.md
- Created: wiki/agent-tooling/isoon-charges-extradition-and-sanctions.md

## [2026-12-30] ingest | 软件工程基本功选材全量分类索引（个人增补 W17：Software Architecture Metrics）
- Disposition: Update
- Raw: raw/software-fundamentals-reading/2026-12-30-software-architecture-metrics-and-aac-isbn-bibliography.md
- Updated: wiki/software-fundamentals-reading/classified-master-reading-index.md; wiki/software-fundamentals-reading/reading-list-classification-scheme.md
- 要点：核验 O'Reilly《Software Architecture Metrics: Case Studies to Improve the Quality of Your Architecture》（2022-05-18，10 位作者，中译《软件架构指标：度量软件系统的性能和架构质量》机械工业出版社 2024-12-01）一手书目元数据，编入目录 4 编号 `W17`（全量主索引 240 → 241 条主记录，覆盖 239 项），同步更新分类方案计数与索引并重渲染 `local/reading/shelf.html`；同时在 raw 留档 `#22` *Architecture as Code* 的 `9798341640368`（O'Reilly 在线预览）与 `9798341640382`（平装纸书）载体差异。

## [2026-12-30] ingest | 补录 #22 Architecture as Code 完整副标题与 ISBN 载体差异对照
- Disposition: Update
- Raw: raw/software-fundamentals-reading/2026-12-30-software-architecture-metrics-and-aac-isbn-bibliography.md
- Updated: wiki/software-fundamentals-reading/cn-native-and-thoughtworks-book-catalog.md; wiki/software-fundamentals-reading/classified-master-reading-index.md
- 要点：在 `cn-native-and-thoughtworks-book-catalog.md` 第五节补齐 `#22` 副标题及 `979-8-3416-4036-8`（O'Reilly 在线 Early Release）与 `979-8-3416-4038-2`（平装纸书预售）、Amazon ASIN `B0GTYK6FRT` 载体对照；同步补全 `classified-master-reading-index.md` 中 `#22` 完整副标题并重渲染 `local/reading/shelf.html`。

## [2026-12-30] ingest | 历史 Bug 补 CI 防回归 Prompt 的实测边界：Boris Cherny 1b 提示词与 Actual Budget 复测
- Disposition: New
- Raw: raw/harness-engineering/2026-12-29-boris-past-bugs-prompt-actual-budget-retest.md
- Created: wiki/harness-engineering/past-bugs-ci-prompt-actual-budget-retest.md

## [2026-12-30] ingest | poteto 2027 三基础 Skill 现状与社区开源实现对比
- Disposition: New
- Raw: raw/ai-coding-agents/2026-12-30-poteto-three-elemental-skills-and-community-repos.md
- Created: wiki/ai-coding-agents/poteto-three-elemental-skills-and-community-implementations.md

## [2026-12-30] ingest | Poteto 三个 Elemental Skills：上游发布核查与本机缺口对照
- Disposition: New; Update
- Raw: raw/ai-coding-agents/2026-12-30-poteto-three-elemental-skills-and-upstream-audit.md
- Created: wiki/ai-coding-agents/poteto-three-elemental-skills-status-and-local-gap.md
- Updated: wiki/ai-coding-agents/poteto-prompt-plays-and-pstack-mapping.md; wiki/software-factory/poteto-pyramid-and-software-factory-loop.md

## [2026-12-30] ingest | Mira 与 Antumi 核验及与 Orca、T3 Code 四方横评
- Disposition: New; Update
- Raw: raw/agent-development-environments/2026-12-30-mira-github-pricing-privacy-and-deb-metadata.md; raw/agent-development-environments/2026-12-30-antumi-github-architecture-and-releases.md; raw/agent-development-environments/2026-12-30-orca-t3code-stars-and-release-sizes.md
- Created: wiki/agent-development-environments/mira-and-antumi-vs-orca-t3code.md
- Updated: wiki/agent-development-environments/t3code-orca-herdr-run-surfaces.md

## [2026-12-30] ingest | 《Harness Patterns》新书评估与分页停止条件陷阱
- Disposition: New
- Raw: raw/harness-engineering/2026-12-30-harness-patterns-book-and-pagination-experiment.md
- Created: wiki/harness-engineering/harness-patterns-book-and-pagination-trap.md

## [2026-12-31] ingest | read-book 技能的设计依据与验证边界（读前轻量知识诊断与书架测试去硬编码）
- Disposition: Update
- Raw: raw/software-fundamentals-reading/2026-12-31-lightweight-reading-priority-diagnosis.md
- Updated: wiki/software-fundamentals-reading/read-book-skill-design-rationale.md

## [2026-12-31] ingest | 架构约束的表达、执行与裁决：LLM、确定性程序与人的分工
- Disposition: New; Update
- Raw: raw/software-architecture/2026-12-31-architecture-constraints-execution-boundaries.md
- Created: wiki/software-architecture/architecture-constraints-and-execution-boundaries.md
- Updated: wiki/software-fundamentals-reading/evidence-contradictions-and-limits.md; wiki/software-fundamentals-reading/ai-era-fundamentals-book-list.md

## [2026-12-31] ingest | 四层 Harness 防线：2026 年一线工程实践与行业数据
- Disposition: New; Update
- Raw: raw/harness-engineering/2026-12-30-inspire-ai-coding-trustworthy-delivery-defense-lines.md
- Created: wiki/harness-engineering/four-layer-harness-defense-2026-industry-survey.md
- Updated: wiki/software-factory/verification-engineering-levels-of-done.md; wiki/agent-tooling/alibaba-open-code-review.md; wiki/harness-engineering/long-running-agent-review-strategies.md; wiki/software-factory/claude-code-team-verification.md

## [2026-12-31] ingest | 本机 `:4142` 账单实证拆解：GPT-6.3 Astra 与 Gemini 4 Neon 实付价差收敛
- Disposition: New; Update
- Raw: raw/copilot-gateway/2026-12-31-4142-astra-vs-neon-7d-cost-decomposition.md; raw/prompt-caching/2026-12-31-4142-neon-vs-astra-cache-drops-and-forum-cases.md
- Created: wiki/copilot-gateway/astra-vs-neon-usage-cost-decomposition.md
- Updated: wiki/prompt-caching/gemini-4-implicit-caching-status-and-rules.md; wiki/ai-coding-agents/copilot-fusion.md

## [2026-12-31] ingest | Agentic Coding 的认知耗竭、成瘾机制与工作流护栏
- Disposition: New
- Raw: raw/harness-engineering/2026-12-03-bonnet-agentic-coding-cognitive-drain.md; raw/harness-engineering/2026-12-31-agentic-coding-addiction-multisource-inquiry.md
- Created: wiki/harness-engineering/agentic-coding-cognitive-drain-and-addiction.md

## [2026-12-31] ingest | uv-bun：工具更新、旧会话兼容与实装验收
- Disposition: Update
- Raw: raw/agent-tooling/2026-12-31-mise-release-age-and-uv-bun-calver-verification.md
- Updated: wiki/agent-tooling/uv-bun-orchestration-and-verification.md

## [2026-12-31] ingest | Go 与 sip 安装升级
- Disposition: Update
- Raw: raw/terminal-multiplexers/2026-12-31-go-mise-migration-and-sip-runtime-version.md
- Updated: wiki/terminal-multiplexers/go-and-sip-install-upgrade.md

## [2026-12-31] ingest | tokscale provider_overrides 补价与未上架模型口径
- Disposition: Update
- Raw: raw/tokscale/2026-12-31-v430-provider-attribution-opencode-norm-and-aws-quick.md
- Updated: wiki/tokscale/custom-pricing-provider-overrides.md

## [2026-12-31] ingest | Anthropic Agent Ensembles：动态多 Agent 组织、物理边界、分工机制与同类舰队对照
- Disposition: New
- Raw: raw/software-factory/2026-12-31-anthropic-ensembles-metr-scion-and-peer-fleets.md
- Created: wiki/software-factory/anthropic-agent-ensembles-and-fleet-organizations.md
- Updated: wiki/software-factory/ai-software-factory-landscape.md; wiki/ai-coding-agents/cross-harness-orchestration.md

## [2026-12-31] ingest | dori-superagent 与仓库维护多会话编排对照
- Disposition: New
- Raw: raw/software-factory/2026-12-31-dori-superagent-and-coding-bot-orchestrators.md
- Created: wiki/software-factory/dori-superagent-and-repo-maintenance-orchestrators.md
- Updated: wiki/software-factory/ai-software-factory-landscape.md; wiki/ai-coding-agents/cross-harness-orchestration.md

## [2026-12-31] ingest | roboomp：自托管 GitHub 维护流程
- Disposition: Update
- Raw: raw/software-factory/2026-12-31-roboomp-standalone-v0-2-architecture.md
- Updated: wiki/software-factory/roboomp-github-maintenance-factory.md

## [2026-12-31] ingest | 托管个人 Agent 与自托管 Agent
- Disposition: Update
- Raw: raw/agent-harness/2026-12-31-non-repo-always-on-agents-and-cursor-grok-build.md
- Updated: wiki/agent-harness/hosted-agents-vs-self-hosted-agents.md; wiki/ai-coding-agents/grok-build.md

## [2027-01-01] ingest | Agent 循环中的幻觉转化：外部报错反馈、思想谱系与验证边界
- Disposition: New
- Raw: raw/harness-engineering/2027-01-01-ronacher-agents-dont-hallucinate.md; raw/harness-engineering/2027-01-01-hallucination-verifier-loop-prior-sources.md
- Created: wiki/harness-engineering/agent-loop-hallucination-and-verifier-pushback.md
- Updated: wiki/harness-engineering/evaluating-agent-systems-with-cybernetics.md; wiki/harness-engineering/four-layer-harness-defense-2026-industry-survey.md; wiki/software-factory/software-factory-slop-and-verification-limits.md; wiki/software-factory/agent-native-languages-and-human-code-schism.md; wiki/software-factory/ai-cyberattacks-and-disaster-recovery-moat.md

## [2027-01-01] ingest | 互联网隐藏基础设施：物理与逻辑分界、七个环节及排障视野
- Disposition: New
- Raw: raw/internet-infrastructure/2026-12-31-bytebytego-hidden-infrastructure-of-the-internet.md
- Created: wiki/internet-infrastructure/internet-hidden-infrastructure-and-diagnostics.md
- 边界与脱敏：原始 Substack 邮件跳转参数（含个人 `token`）未入库，仅记录规范文章 URL；原文 7 张静态配图无 `alt`/`caption` 且未下载识图，已标明第 7 节 `regions`/`zone` 笔误；`traceroute` 视野与 7 环节诊断命令映射为协议机制归纳，未在本机实跑。

## [2027-01-01] ingest | Moral Mazes（W18）增补入书架主分类索引
- Disposition: Update
- Raw: raw/software-fundamentals-reading/2027-01-01-moral-mazes-bibliography.md
- Updated: wiki/software-fundamentals-reading/classified-master-reading-index.md; wiki/software-fundamentals-reading/reading-list-classification-scheme.md; wiki/index.md

## [2027-01-01] ingest | Moral Mazes 组织动力学与学界评价
- Disposition: New
- Raw: raw/software-fundamentals-reading/2027-01-01-moral-mazes-tech-dynamics-and-reception.md
- Created: wiki/software-fundamentals-reading/moral-mazes-big-tech-dynamics-and-reception.md
- Updated: wiki/index.md
- 边界与脱敏：仅收录《道德迷宫》组织动力学、科技大厂适用边界与学界评价；本次会话中涉及的人物个人生平与时政/司法调查讨论已按 `only useful info and no pii` 边界排除，未写入 `raw/` 或 `wiki/`。
