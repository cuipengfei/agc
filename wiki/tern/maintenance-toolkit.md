# Tern 升级辅助工具与验收边界

> Sources: agc Tern maintenance toolkit and local validation, 2026-10-17; Tern 0.9.3 local upgrade and patches, 2026-10-18; Tern 0.9.5 upgrade and patching workflow, 2026-10-20; deterministic build and portability acceptance, 2026-10-21; write-error input cancellation acceptance, 2026-10-21; browser reproduction guard and 0.9.7 font-only deploy, 2026-10-29; CI test scope and 0.9.8/0.9.9 deploy, 2026-11-02; 0.9.10 structure observation and deploy, 2026-11-03; 0.9.12 Geist font observation and GPU adapter probe, 2026-11-05; bun hook budget and 0.9.18 deploy, 2026-11-12; 0.9.21 structure observation and service hosting boundary, 2026-11-14; 0.9.23 raw deploy and systemd user units, 2026-11-16; 0.9.26 raw deploy and /fonts delivery confirmation, 2026-11-18; WASM rendering path and /fonts channel, 2026-11-18; web-daemon architecture and token rotation, 2026-11-18; 0.9.28 font registration patch build and deploy, 2026-11-20; Tern font skill scripted verification session, 2026-11-21; deterministic font verification improvements, 2026-11-22; Tern 0.9.30 native registration deployment, 2026-11-22; Tern 0.9.32 registration reuse, formal deploy and version pruning, 2026-11-23; Tern 0.9.42 raw hot-switch upgrade, 2026-12-03; Tern 1.0.1 open-source release, raw hot-switch, and toolkit retirement, 2026-12-21；Tern Web 1.0.1 字体渲染体验、origin 隔离与 CI 验收，2026-12-21；本机 uv-bun 接入 Tern 自动热切更新器与 1.0.2 实战验收，2026-12-23
> Raw: [工具说明与 0.9.2 验收记录](../../raw/tern/2026-10-17-maintenance-toolkit-and-validation.md); [0.9.3 升级、补丁与部署](../../raw/tern/2026-10-18-tern-0.9.3-upgrade-and-patches.md); [0.9.5 升级与补丁](../../raw/tern/2026-10-20-tern-0.9.5-upgrade-and-patches.md); [补丁流程要求](../../raw/tern/2026-10-20-tern-patching-workflow-retro.md); [确定性构建与移植验收](../../raw/tern/2026-10-21-deterministic-build-and-portability.md); [写入失败时取消输入等待](../../raw/tern/2026-10-21-write-error-input-cancellation.md); [复现工具误报与重绘判据](../../raw/tern/2026-10-29-browser-reproduction-redraw-guard.md); [0.9.7 仅字体部署](../../raw/tern/2026-10-29-tern-0.9.7-font-only-deploy.md); [0.9.8 与 0.9.9 部署与 CI 作用域](../../raw/tern/2026-11-02-tern-0.9.8-0.9.9-font-only-and-ci-scope.md); [0.9.10 部署](../../raw/tern/2026-11-03-tern-0.9.10-font-only-deploy.md); [0.9.12 部署](../../raw/tern/2026-11-05-tern-0.9.12-font-only-deploy.md); [0.9.18 部署](../../raw/tern/2026-11-12-tern-0.9.18-font-only-deploy.md); [bun 钩子超时](../../raw/tern/2026-11-12-bun-hook-timeout.md); [0.9.21 部署](../../raw/tern/2026-11-14-tern-0.9.21-font-only-deploy.md); [服务托管生命周期](../../raw/tern/2026-11-14-agent-hosted-service-lifetime.md); [0.9.23 无补丁部署](../../raw/tern/2026-11-16-tern-0.9.23-raw-deploy.md); [网页字体渲染与设置](../../raw/tern/2026-11-16-web-font-rendering-and-settings.md); [0.9.26 服务端字体投递](../../raw/tern/2026-11-18-tern-0.9.26-fonts-server-delivery.md); [WASM 渲染链路](../../raw/tern/2026-11-18-tern-web-font-wasm-rendering-path.md); [token 轮换排障](../../raw/tern/2026-11-18-web-daemon-token-rotation.md); [0.9.28 字体登记补丁部署](../../raw/tern/2026-11-20-tern-0-9-28-font-registration-patch-deploy.md); [仓库技能与脚本化验证](../../raw/tern/2026-11-21-tern-font-skill-scripted-verification.md); [字体确定性检查与复盘](../../raw/tern/2026-11-22-tern-font-determinism-improvements.md); [0.9.30 原生登记与部署](../../raw/tern/2026-11-22-tern-0-9-30-native-registration-deploy.md); [0.9.32 登记复用、正式部署与版本清理](../../raw/tern/2026-11-23-tern-0-9-32-registration-deploy-and-pruning.md); [0.9.42 原版热切换升级](../../raw/tern/2026-12-03-tern-0-9-42-raw-hot-switch.md); [1.0.1 开源、原版热切与工具退役](../../raw/tern/2026-12-21-tern-1-0-1-open-source-and-toolkit-retirement.md); [1.0.1 字体渲染、origin 隔离与 CI 验收](../../raw/tern/2026-12-21-tern-web-font-ux-origin-and-ci-results.md); [uv-bun 接入 Tern 自动热切更新器与 1.0.2 真实 Dogfood 验收](../../raw/tern/2026-12-23-uv-bun-tern-updater-and-1-0-2-dogfood.md)
> Updated: 2026-12-23

## 退役状态（2026-12-21）

`tools/tern-maintain/`、`.agents/skills/tern-font-only-deploy/` 与 `.github/workflows/tern-maintain.yml` 已于 2026-12-21 从工作树退役，原因见 `https://github.com/stencil-hq/tern`（MIT License，`v1.0.1` commit `5803524438263d8d76024bfbcf373c4b27eaf4f1`）已开源并切回原版热切部署；上游已提功能建议 `https://github.com/stencil-hq/tern/issues/278`。历史工具源码与 `evidence/`、`patches/`、`profiles/` 可通过退役前基线 commit `5128f5e4105e4d87f39015283e63af887383bb3d`（例如 `git show 5128f5e4105e4d87f39015283e63af887383bb3d:tools/tern-maintain/evidence/0.9.2.json`）查阅，最后一个修改两目录的提交为 `9a9a538e8585bd38d5d96b06e6d2fa91008f0914`。原耦合的 Wiki 证据检查与根目录 `tests/` 单元测试已抽离到 `tools/wiki-check/check.sh` 与 `.github/workflows/repo-checks.yml`。被 `.gitignore` 忽略的 `tools/tern-maintain/artifacts/`（约 `103M`）已移至 `/home/cpf/.local/share/tern-maintain/archived-artifacts-2026-12-21`。仓库外 `/home/cpf/.omp/agent/managed-skills/tern-web-serve-credential-guard/` 继续保留。本机原版 `1.0.1`（安装包 `Tern-1.0.1-linux-x86_64.tar.gz`，binary `tern 1.0.1 (5803524)`，daemon PID `556` 原地接管，Web PID `1041018`，保留 pane ID `347892350977`、`2138893713413`、`2138893713409`）改用标准 `tern restart --json`、`systemctl --user restart tern-web.service` 与 `sha256sum /proc/<pid>/exe` 核对；Windows `HeadlessChrome/158.0.0.0` 实测观测到 `/fonts` 与 `tern-fonts` Cache API，仅缺字回落到宿主字体，ASCII 仍由内置 `Ioskeley Mono Term` 绘制。

## 用途

`tools/tern-maintain` 用于升级 Tern Web 资源时重新取得官方模块、计算字体与时间相关位置、生成人工审核材料并执行分层验收。它不修改 manifest，不写来源配置，也不自动部署。工具已通过 commit `faae638` 纳入仓库。

## 工作流程

1. 从不带认证参数的本机原生 Web 服务取得官方 WASM URL 和 SHA-384 SRI；版本从 URL 计算，资源必须通过完整性校验。
2. 生成初始内存并用 FontTools 识别内嵌字体。分析器按实际 pointer/length 搜索唯一 descriptor，收集直接调用、函数表引用和局部指令上下文。未知 Binaryen IR 节点会使分析失败。
3. 报告给出 `decision: manual_review_required`。新版本的指令位置、ABI 和替换语义须人工审核；WAT 中间表示及其补丁允许程序化生成、组装和编译。维护工具自身的程序源码使用文件编辑工具维护，不把旧版本地址表用于新版本。
4. 字体处理校验初始内存 SHA-256，复制原字体的 lookup name records，保留 Maple 的完整 cmap、glyphs 和其他表。两个字体都通过校验后才修改 descriptor。
5. 结构、时间、字体、浏览器和后台服务分别验收。结构报告的 `deployable` 始终为 `false`，不会成为自动部署批准。

## 仓库技能与脚本化发布验证

2026-11-21 起，仅字体部署技能的唯一版本位于 `.agents/skills/tern-font-only-deploy/`，旧 OMP managed 副本已删除。技能保留五项功能地图，并把确定性工作交给四份脚本：`verify-release.sh` 负责输入、分类、构建、装配与清理；`verify-site.sh` 负责站点完整性；`verify-service.sh` 负责隔离服务与认证；`systemd-upgrade.sh` 负责正式服务的只读预检和经授权的升级。工具实现、测试和版本资料仍在 `tools/tern-maintain/`，Wiki 保留历史证据。

发布验证要求 binary、官方安装包、原版资源、字体检测报告、profile 与目标字体身份匹配。联网获取时设置 `TERN_PREPARE=1`，原版资源保存在版本化持久目录，供后续检测和复验；缺少匹配报告或 profile 时停止。未知 WASM、glue 或字体结构仍需审核，脚本不沿用旧版本地址。

站点检查强制要求 `index.html`、`pkg/client.wasm` 和 `pkg/client.js`，并核对清单全部文件的实际 SHA-256；`font-only` 还检查 `maple.js`、`fonts.json` 和声明的字体资源。systemd 入口默认只读，只有 `--apply` 才执行变更；写入 unit 的路径须通过绝对路径与 ASCII 安全字符检查。每次运行保留独立证据，临时进程与工作目录由脚本清理。

2026-11-21 的 0.9.29 预检记录：`registration_missing` 发布验证与六项服务检查已通过；真实 0.9.21 `font-only` 站点的七项文件检查也已通过。systemd 预检记录 `changed: false`。该轮未执行联网获取、`working` 分支完整重建、正式 `--apply` 或视觉测试，文件身份与服务检查不代替用户确认中文和图标显示。

2026-11-22 起，`check-fonts.sh` 统一准备隔离服务和真实 Chrome 字体检查；`--smoke` 输出 `font-registration-smoke-check`，完整模式输出 `font-registration-check`。分类要求全部阶段唯一、模块身份一致、内置字体与不存在字体对照正确；目标字体响应到达后立即查询名称。`run-experiment.mjs` 保存输入快照、SHA-256、脱敏日志、退出码和信号，输入准备失败与命令无法启动也保留证据。`function-analysis` 使用同一 Binaryen 实例报告函数签名、正文、常量、调用和 hash；可选 WABT 1.0.42 流式定位首个指令。CI 纳入技能 frontmatter、功能地图、内部链接、Bash 和 ShellCheck 检查。

0.9.30 候选的完整检查 `experiments/run.x8I49l` 为 `served/working`，冷暖两次均选择 Maple，内置与不存在字体对照正确。发布验收 `run.tP8IXN` 通过，正式 binary、daemon、Web 均为 0.9.30，8378 端口与 token 文件保持不变。升级证据 `upgrade.GyHijm` 记录 `result: passed` 和 `changed: true`；原有 pane 与原有程序保留。程序保留检查使用 `comm -23`，允许并发新增程序，拒绝原有程序消失。

正式字体检查 `formal-font.yJMxWT` 为 `served/working`。测试文件块移入独立「字体检查」标签，最终截图实际显示中文、日本語、Nerd Font 图标与等宽字符；页面无错误。字形观感和字符宽度仍由用户目视判断。

## 0.9.32：按版本记录登记参数

0.9.32 原版真实检查 `experiments/run.KGVl6l` 为 `routed/registration_missing`：目标 Maple 完整投递（`20561696` 字节），名称查询为空，内置与不存在字体对照正确。候选完整检查 `experiments/run.MSZoYf` 为 `served/working`，冷暖两次均选择 Maple。发布验收 `run.DBhPS4` 通过；正式预检 `upgrade.eInkA3` 记录 `changed: false`，`--apply` 记录在 `upgrade.nLcJiu`，`changed: true`，六项服务检查全部通过，`paneIds` 与升级前一致。

0.9.32 的登记形状与 0.9.30 相同，函数编号整组前移：selector `14450` 变为 `14507`、builtin `7844` 变为 `7853`、append `32343` 变为 `32497`、normalize `30122` 变为 `30148`、string `1308` 变为 `1320`、downloaded `5056` 变为 `5345`。`nativeMapOffset` `536`、`frameLocal` `2`、`frameSize` `3920` 不变。构建器把归一化目标从写死改成每版本 `normalize` 字段，并新增 0.9.32 的两个 profile（原版 `statusOffset` `42216783`、候选 `42333781`）。

字体检查有一个前置条件：页面里必须真的出现需要回落字体的字符。正式服务第一次检查记为 `needs_investigation`，`fontResponses` 为空数组，原因是可见 pane 只有 shell 提示符；打开含中文的文件块后同一检查才得到 `served/working`。工具不会自己制造测试内容。

## 版本保留与清理边界

本机只保留最新三版（本次为 0.9.29、0.9.30、0.9.32），更早的安装程序、网页资源、字体目录与仓库构建产物都可删除；本轮释放约 12 GiB。旧版本占用由多份副本堆起来：0.9.8 的网页资源有 `0.9.8`、`0.9.8-fixed`、`0.9.8-new` 三份 183M 副本；仓库内 5 个构建目录合计约 6 GiB。

`tools/tern-maintain/artifacts/` 被 `.gitignore` 排除，里面的大模块是唯一副本，删除后 Git 无法还原。清理前先确认目标可再生成或有其他副本；本次误删 30 个历史验证模块后，靠本机 0.9.4 与 0.9.5 的原版和候选副本、以及 recipe 重建的 0.9.2 到 0.9.5 测试模块恢复，30 项摘要、7 份构建清单的 258 个文件与 2 份站点清单的 14 个文件全部核对通过。0.9.2 的测试导出必须插在 `(export "memory" (memory 0))` 之后才与记录的 hash 一致，插在其余导出之前会得到另一个模块。

## 确定性构建与跨机器重建

已登记版本（0.9.4、0.9.5）的补丁由 recipe 确定性重建：`build` 重放锁定片段并用固定 WABT `1.0.42` 编译候选与独立测试模块、核对 SHA-256、执行结构与时间行为检查后组装完整构建包；`check-build` 校验包内文件身份、报告关联与工具源码身份，只承认 `passed`，`not_run` 不计为通过；`rebuild` 仅凭构建包在另一台机器重建，不需要原机器路径。测试 exports 在 recipe 锁定原版行之前插入（该行不要求一定是 export）；anchor 位于 replace 区间内时替换片段必须包含唯一原文 anchor。WABT 固定安装脚本 `ci/install-wabt.sh` 校验官方 tarball SHA-256 与两个 binary 的精确版本，仅支持 Linux x86_64 且安装目录必须不存在；2026-10-21 已在原机实测通过，其他平台未验证。`assets` 将校验过的候选、glue、字体与 `index.template.html` 生成的实际入口装配成新目录；`verify-page` 强制 headless 验收该真实入口，完整 GPU 与 mount 始终记 `not_run`，篡改 `fonts.json` 中 font SHA-256 会被拒绝。

0.9.4 与 0.9.5 的完整重建已完成：双版本 `build` + `check-build` 通过，candidate、独立测试模块、glue、profile 四处 SHA-256 与 recipe 锁定值一致，结构检查与六项真实时间行为检查重新执行并通过；0.9.5 构建包删除私有初始输入与原包后，在 fresh HOME `rebuild` 复验同样通过，candidate 与测试模块 hash 不变（真实 smoke `workflow-eV2Po2`，308.22s，退出码 0）。真实入口 `assets` 装配与 `verify-page` 无头验收同样通过（有效 6 passed、2 `not_run`；篡改 font SHA-256 被拒绝），receipt 在 `tools/tern-maintain/artifacts/workflow-eV2Po2/`。实际结果以 [确定性构建与移植验收](../../raw/tern/2026-10-21-deterministic-build-and-portability.md) 记录为准；操作顺序与跨机器步骤见 [跨机器补丁手册](portable-patching-runbook.md)。

写流失败时会立即停止读取输入并终止输入子进程，原始写入错误与失败目录保留；资源清理产生的后续错误不会替换已捕获的补丁断言等失败原因。定向回归控制输入保持等待并由文件系统产生真实 `EISDIR`，核对原始错误、`SIGKILL` 与失败目录状态；修复后全套 Bun 测试 62 项通过。另一次独立 Node 故障 smoke 在 19ms 内返回原始错误。该回归控制了外部输入边界，实际构建逻辑和文件系统错误处理仍由真实代码执行。

写流取消修正后，0.9.4 与 0.9.5 又分别完成真实 `build` 和 `check-build`；删除私有初始输入与首份包后，全新 HOME 重建 0.9.5 同样通过，两个模块 SHA-256 保持不变，新包也成功生成七份实际网页资源。此次源码身份、命令结果与 receipt 见 [写入失败时取消输入等待](../../raw/tern/2026-10-21-write-error-input-cancellation.md)。

内存初始化会执行可信官方模块的 start function；遇到初始化 import 调用或不支持的 import 类型会停止。工具只接受可信官方模块，不提供执行不可信 WASM 所需的隔离环境。

## 真实浏览器复现与机械检查（2026-10-29）

`markdown-windows` 用指定 binary 与站点目录启动私有 daemon 和 loopback Web 服务，再由 Windows Node 驱动 Windows Chrome 访问。流程为：确认页面取得 WebGPU adapter 并完成 mount；打开 ASCII Markdown 并确认响应与画面变化；关闭该 pane；在同一路径追加 `中` 后重新打开；等待三秒，调整 viewport 宽度与高度分别增加 80 与 40，检查应用是否更新 canvas 像素尺寸并产生新的 GPU command submission。观测探针只安装在本次隔离浏览器页面，包装 `GPUQueue.prototype.submit` 计数，不修改服务资源或 WASM。

结论分三类。`reproduced` 只表示有效 ASCII 基线之后中文页面状态查询无响应。`not_reproduced` 要求中文页面仍响应、首帧确实出现、viewport 输入后 canvas 尺寸与 GPU 提交同时增长。`not_run` 覆盖前置条件不足、驱动超时、截图失败与未观察到应用重绘，退出码 2，必须带理由。

间隔数秒的两张截图相同、`document.getSelection()` 前后相同、驱动命令超时，都只说明观测通道的状态，不作为冻结证据。静态 Markdown 页不会自行改变画面；输入目标是 WebGPU 画布，DOM 选区不表示画布内光标位置。一次实测中，旧判据把 `driver command timed out: visible-interaction` 写成了 `reproduced`，当时页面已挂载、中文首帧已出现、daemon 正常。

真实 0.9.7 仅字体页面的一次观测为：canvas 从 `1280`×`720` 变为 `1360`×`760`，GPU 提交从 `328` 增至 `334`，`wasmErrors` 为空，cleanup 成功。

`bun run check` 在内存中解析工具模块、校验部署记录，并通过 `typecheck/` 中固定版本的 TypeScript、Node/Bun 类型声明与 WebGPU 类型声明执行 `checkJs`，入口为 `build.mjs`、`assets.mjs`、`windows-browser.mjs` 及其实际导入依赖。它检查第三方 API 成员，不对全部 JavaScript 值给出完整类型证明。复现报告另要求同一 `fixturePath` 与四个成功阶段：`ascii_markdown_pane`、`pane_closed`、`cjk_appended`、`cjk_markdown_pane`。

2026-10-29 实测：定向 22 项与全套 91 项 Bun 测试通过；`bun run check` 输出 `32 modules parsed, 4 deployment records scanned, TypeScript passed`。

2026-11-02 补充两条 CI 事实。`.github/workflows/tern-maintain.yml` 的 `bun test` 步骤必须带 `working-directory: tools/tern-maintain`；缺该限定时，workflow 会从仓库根收集仓库内其他包的测试，实测多收集 `omp/agent/extension-tests/deny-mnemopi-grep.test.ts`，该文件从 `$BUN_INSTALL/install/global` 解析 `@oh-my-pi/pi-coding-agent/extensibility/plugins/legacy-pi-compat`，在只安装 Tern 依赖的 Runner 上失败。一次实际失败结果为 `80 pass / 11 skip / 1 fail`（92 tests），加限定后运行成功，本地同一套件为 91 tests。

`bun run test:receipt` 把测试输出写入 `artifacts/test-receipt.log`，解析出 `{tests, pass, fail, files, durationMs, commit}` 写入 `artifacts/test-receipt.json`；解析失败以非零退出，避免出现「测试通过但没有 receipt」。`tools/tern-maintain/.gitignore` 忽略 `artifacts/`，该文件不入库。引用测试数量时以该文件为准，不用前一次结果推算。

2026-11-12 补充 CI 钩子预算的边界。Bun 的 `beforeAll`／`beforeEach`／`afterAll`／`afterEach` 默认预算是 5 秒，超时报错文本一律是 `a beforeEach/afterEach hook timed out`，不区分钩子类型；区分依据是失败条目是否标记 `(unnamed)`——用例名尚未注册时属 `beforeAll`／`afterAll`，显示名字的属 `beforeEach`／`afterEach`。钩子里用 `spawnSync` 走耗时动作时，超时后 Bun 杀掉子进程，`spawnSync` 返回 `status` 为 `null`、`stderr` 为空、`error` 为 `undefined`，按 `stderr || error` 拼接的报错模板会打印字面量 `undefined`，掩盖真实原因。给钩子显式传预算、并在报错里补 `status=${status} signal=${signal}` 才能看出原因。

实例是 `lifecycle.test.mjs` 的编译替身钩子：`spawnSync('cc', [...])` 把 `fixtures/tern-lifecycle.c` 编译成替身 tern 可执行文件。慢 runner 上实测越过 5 秒（run `42189362972` 失败，报错 `fixture build failed: undefined`、`(fail) (unnamed) [5005.75ms]`；上次成功运行编译约 3.9 秒已贴线），加 30 秒预算后 run `42216007618` 通过、准备阶段实测 5.30 秒。同一文件第二个 `beforeAll` 内部 `waitFor(..., 8000)` 等服务响应，本身已超默认预算，属同类潜伏失败点，一并加预算。预算取值依据是实测最慢一次约 4 秒的约 7 倍余量。用 `/tmp` 最小用例复核过：`beforeAll` 异步等 6 秒无预算即失败、带 `30000` 通过；`spawnSync` 阻塞 6 秒无预算逐字复现 `fixture build failed: undefined`。


0.9.10 补充一条结构观察：终端等宽字体的描述符数在不同版本间波动（0.9.7 为每种 1 份共 2 条，0.9.8/0.9.9 为 3 副本共 6 条，0.9.10 回到 2 条）。升级时按 `analyze` 的 `fonts` 字段实测，配置 `font_manifest.py` 输入就行；`maple.mjs` 的按 style 合并分配同时兼容两种结构。site 目录重建前先用 `deploy-manifest.json` 核对内容，避免丢失有效资产或验收记录。

0.9.12 补充两条观察。终端等宽描述符延续单副本（2 条），原版字体清单新增 `Geist` 作为 UI 字体（728 字符、CJK 0），终端等宽字体仍为 `Ioskeley Mono Term`，CJK 缺口与历版一致。WSL 本机 headless Chromium 的 GPU adapter 边界在本次实测：loopback 安全上下文里 `navigator.gpu` 存在，`requestAdapter()` 在 baseline、`--enable-unsafe-webgpu --ignore-gpu-blocklist`、再加 `--use-angle=swiftshader` 三种组合下均返回 null；`verify-page` 的 `wire_mount` 与 `gpu_interaction_full` 继续记 `not_run`。完整 GPU 挂载证据需另用 Windows Chrome 路径，这是 WSL 本机 headless 环境的观测。

0.9.18 延续单副本（2 条），字体表与 0.9.12 一致（Geist `728`、Ioskeley `7564`，CJK 全 0），终端等宽 length 与 0.9.12 相同，slot 与 pointer 为本版本新值。时间静态量随版本波动：0.9.18 的 `panicFunctions` 总数 `37`、时间函数 `35484`（19 处）与 `35485`（3 处）合计 22 处，0.9.12 为 `31` 与 21 处。`analyze` 的 `decision` 为 `manual_review_required`、`instructions.typedBuffers` 要求人工复核，是该工具对每个版本的既有判定。

0.9.21 补充两条观察。内嵌字体从四个增加到八个，新增 Excalifont `212`、Inter Variable `1543`、DejaVu Sans `1579`、Latin Modern Math `2045`，八个字体的 CJK 计数全为 0；终端等宽描述符仍是 2 条单副本，length 与 0.9.12、0.9.18 相同，slot 与 pointer 为本版本新值（`14731532`／`11667927` 与 `14731556`／`13169891`）。时间静态量 `panicFunctions` 总数 `34`，时间函数 `36415`（19 处调用）与 `36416`（3 处调用）合计 22 处，索引与 0.9.18 不同。

服务托管边界：以会话托管的后台作业启动的 daemon 与 web 在会话结束后都不存在，用户侧表现为 `ERR_CONNECTION_REFUSED`；记录中 daemon `999638`、web `1001295` 的 `managerPid` 同为 `996720`，该进程现已不存在，哪个先结束没有观测到，按会话结束带走服务进程的推断记录。`runtime.mjs` 的 `__redact` 包装入口以 `detached: true`、`stdio: 'ignore'` 加 `unref()` 启动目标命令，把 stdout 与 stderr 逐行脱敏写入 600 权限日志、把子进程 pid 写入 pid 文件；用它启动后两个进程各自成为会话首进程（SID 等于自身 pid），PPID 为 `273`，即 systemd 用户实例接管了中间父进程退出后的位置。另有一条推断：`prepareSocketDir` 在 socket 目录 `mode & 0o077` 非零时拒绝，`/run/user/1000/tern` 权限为 `775`，因此 `bun cli.mjs start` 用该 socket 会被拒绝，本轮未运行 `start` 验证。

## 0.9.2 实际结果

官方资源获取与 SRI 通过。结构检查中的 imports、exports、函数签名、内存限制和初始内存均通过。

时间计划记录 26 个调用上下文，其中 15 个有唯一 buffer 候选，11 个需要人工审核。候选模块中原 panic 函数的直接调用、函数表引用和 `ref.func` 引用均为 0。

时间回归覆盖模块来源、日历与 epoch、输出边界、小数精度、跨秒 borrow、饱和时长、真实 consumer 和一万次 externref 复用，全部通过。

FontTools 数据测试确认 lookup 名称转换后完整 cmap 保留。每份字体有 33091 个字符映射，其中 20976 个属于记录的 CJK 范围。Headless Chromium 147 完成实际模块初始化与两份完整字体注入；没有执行 mount 或 WebSocket。

工具行为测试 18 项、字体数据测试 2 项、同步项目测试 19 项均通过。Node 与 Python 依赖审查当时未发现已知漏洞，FontTools 使用 4.60.2。

## 0.9.3 实际结果

原生版本为 `tern 0.9.3 (e96e848)`。官方 WASM SHA-256 `224e2fc0…`，glue SHA-256 `99d2c293…`，SRI 校验通过。补丁 WASM SHA-256 `bcb60f01…`，测试模块 SHA-256 `87136dec…`。

原版两份 Berkeley 字体仍无 CJK 字符（各 11217 个字符映射）；Regular pointer `4367806`、length `2288420`、槽位 `9031308`，Medium pointer `6656226`、length `2313308`、槽位 `9031332`。字体初始化改为读取新槽位 `9031308`/`9031312`、`9031332`/`9031336` 的 descriptor。

原版时间 panic 实际复现：函数 `30563`（21 个直接调用）与 `30564`（5 个直接调用）抛出 `unreachable`，消息 `time not implemented on this platform`。26 处调用点中，日历时间复用既有函数 `25011`，新增 `32181`（performance.now）与 `32182`（elapsed），跨秒相减复用既有饱和函数 `22956`，externref 由既有 `24515` 释放；没有新增 import，原函数编号保持。

结构检查 5 项与时间回归 6 项全部通过。Headless 浏览器完成模块初始化与两份完整字体注入，收到 33 个 WebSocket frame、pageerror 0；视觉效果由用户检查。正式服务 HTTP 200、补丁 WASM 指纹与既有 token 认证通过。

该次统一版本操作重启了 daemon；重启后查询返回四个 pane ID 与重启前一致（`326417514501`、`326417514503`、`347892350977`、`382252089349`），可继续使用。运行进程不随二进制路径替换更新；核对 `/proc/<pid>/exe` 的版本、SHA-256 和 device/inode，可确认实际运行身份。该次记录中的 daemon、Web 服务与安装文件 inode 均为 `238854`；daemon 与 Web 各由一个 Python 父进程（`daemon.py`、`serve.py`）管理子进程生命周期。

## 未完成与使用限制

本工具不覆盖笔记交互、完整字形外观与字符宽度。`markdown-windows` 覆盖页面响应、画面变化与应用重绘，中文内容语义仍需实际操作确认。GitHub Actions 工作流运行 `bun run check`、Bun 行为测试、FontTools 字体数据测试及同步项目现有 unittest；它不下载真实 WASM、不启动桌面浏览器、不访问本机凭据，CI 结果以 Actions 运行记录为准。真实 native 后台烟雾检查只覆盖隔离 daemon、HTTP 和 pane 集合不变，不影响原有服务。Windows 页面验收依赖本机 Windows Node、Playwright 与 Chrome，该组合在 CI 中未运行。

新 Tern 版本必须重新生成分析并人工审核。旧版本的 profile 只用于固定 SHA 的行为回归，不用于推导新版本的地址或函数编号。

## 无补丁部署与内嵌官方资源

`tern web serve` 不传 `--assets` 时使用 binary 内嵌官方页面：根路径 200，页面 preload 指向 `https://build.stencil.so/web/tern/<version>/stencil_tern_web_bg.wasm`，`pkg/stencil_tern_web.js` 200，而 `pkg/client.wasm` 与 `pkg/client.js` 返回 404。`prepare` 的输出目录只有 `official.html`、`pkg/client.js`、`pkg/original.wasm`、`initial.bin`、`inputs.json`，入口文件名不是 `index.html`，不能直接当 `--assets`。

因此 `verify-service` 在这种部署下不适用：它固定抓取 `pkg/client.wasm`、`pkg/client.js` 与本地 assets 比对（`lifecycle.mjs:316-328`）。无补丁验收改用根页面 HTTP 状态、页面内 WASM 地址、`inspect-runtime` 的版本与 `matchesInstalled`、以及 pane 列表；不要为让该检查通过而造补丁式目录。0.9.26 走同一分支：binary `1691d23905417bc338e04a6db199210bbc9e5651c792a6d1a27ee67b78e79218`（`6a1aeb9`），安装包内只有 `tern/tern`（`207215912` 字节），`/fonts` 通道行为与 0.9.23 实测一致。

## 服务端 `/fonts` 字体投递通道

无补丁部署下，服务端 `/fonts` 接口行为已实测：未配置 `font_family` 时投递 WSL 的 `NotoSansCJK-Regular.ttc`（`19484784` 字节），配置 `Maple Mono NF CN` 时投递 WSL 的 `MapleMono-NF-CN-Regular.ttf`（`20561696` 字节）；两个字体 ID 在 0.9.23 与 0.9.26 上一致，字体响应头 `font/sfnt`、`Cache-Control: private, max-age=31536000, immutable`。浏览器侧的实际请求与缓存路径未观测到：新建隔离 profile 中 Playwright `page.on('request')` 未捕获 `/fonts` 请求，`caches.keys()` 无 `tern-fonts`。因此「浏览器向服务端拉取字体并缓存注册」是服务端接口与 WASM 字面量支持的推断，不是浏览器侧直接观测到的事实。字体验收可直接用 `curl` 检查服务端接口：对运行中的服务请求 `/fonts?chars=4e2d&families=<name>`，核对返回的字体 ID 与 `/fonts/<id>` 的字节数。

## 0.9.28 字体名称登记补丁

Tern 0.9.28 Web 的同类故障已经定位到名称登记：浏览器完整收到 Maple 字体（`20561696` 字节、HTTP 200），但按名称选择字体的查询仍返回空。隔离对照中官方原版 WASM 分类为 `registration_missing`，登记补丁候选 WASM 分类为 `working`，冷、暖加载均返回 `Maple Mono NF CN`，内置 `Ioskeley Mono Term` 与不存在字体对照正确。候选 WASM SHA-256 为 `0a41f8c18682fc6a26c92d8aaf5ff2979d1a852c2f3abb492817f235dc418da1`，官方原版 WASM SHA-256 为 `36abf20e257cbb0e356e2ee0b539d2a1186c6be346bbba35e4ac4bf786a9614d`。

维护工具新增 `font-registration-build`、`assets --registration` 与 `font-check`。`font-registration-build` 从受审官方输入生成 `registration.json`、`candidate.wasm` 与 `glue.js`；构建工具锁定官方模块和 glue 的 SHA-256，版本、官方文件 hash 或补丁前提不匹配时拒绝构建或装配。`assets --registration` 只装配页面所需文件，正式部署目录没有 `maple.js`、`fonts.json` 或替换内嵌字体文件。

`font-check` 用真实 Windows Chrome 分 cold、warm、builtin、missing 四阶段探测，报告 `working`、`registration_missing`、`needs_investigation` 三种分类。正式入口验收只承认 `source: served`；把已校验的官方文件投递给隔离页面的对照只标记为 `source: routed`。未来版本先检查官方原版：得到 `working` 表示官方已修复，不应用补丁；得到 `registration_missing` 才能进入该版本的补丁制作；`needs_investigation` 表示需要重新定位字体查询函数并建立新版 profile。

正式切换只修改 `tern-web.service` 的 `ExecStart`，追加 `--assets /home/cpf/.local/share/tern-maintain/0.9.28-registration-0a41f8c18682/site` 并重启 Web；daemon 不重启，daemon PID `462844` 保持不变，Web PID 变为 `699075`。原访问地址、token 文件、session `4` 与三个 pane ID `326417514503`、`347892350977`、`1035087118337` 在切换前后完全相同。

正式入口验收通过：`verify-service` 六项全过，真实 Chrome 探测为 `classification: working`、`source: served`，cold 与 warm 均返回 `Maple Mono NF CN`；ASCII、中文、四个 Nerd Font 符号、两条 20 列边界与固定光标经独立截图、OCR 和像素测量确认。证据保存于 `~/.local/share/tern-maintain/0.9.28-registration-0a41f8c18682/evidence/`。旧的 `--fonts` 字体替换流程标记为 deprecated，保留历史说明，不参与登记补丁部署。

## 系统服务持久化


会话托管启动的进程会随宿主 worker 退出而消失，用户侧表现为 `ERR_CONNECTION_REFUSED`。systemd 用户单元是可持续方案：`tern-daemon.service` 与 `tern-web.service` 放在 `~/.config/systemd/user/`，`Restart=always`、`RestartSec=3`、`StartLimitIntervalSec=0`，并用 `StandardOutput=null` 与 `StandardError=null` 避免 `web serve` 启动时把带 token 的 URL 写进日志。启用后进程 `PPID` 为 `273`、`SID` 等于自身 pid。

自愈实测：`systemctl --user kill --kill-whom=main --signal=KILL tern-web.service` 后主进程换号、`ActiveState` 仍为 `active`、`NRestarts` 从 0 变 1，journal 记录 `Main process exited, code=killed, status=9/KILL` 与 `Scheduled restart job, restart counter is at 1.`。

## Token 轮换与 daemon 连接排障

web serve 只提供 HTTP 页面，不直接连 daemon；浏览器页面里的 WASM 通过 WebSocket 连 `daemon.sock`。web 与 daemon 之间没有持久 unix socket 连接是正常架构，不是故障。token 轮换后旧 token 失效，用户浏览器持有旧 token 时页面报 `Tern could not start: the session daemon closed the connection`；新 token 页面正常加载。

轮换步骤：生成新 token → 核对新旧 SHA-256 不同 → 原子替换 `web-token` → 重启 `tern-web.service` → 验证认证与 `/fonts` 行为不变。


## systemd 下的原版热切换升级（0.9.42）

2026-12-03 把本机 systemd 用户服务从 `0.9.41` 升级到 `0.9.42`，走原版 binary 替换，不使用字体补丁或自定义站点。两个 unit 是 `tern-daemon.service` 与 `tern-web.service`；Web 的 `ExecStart` 在 `web serve` 之后只有 `--listen 127.0.0.1:8378 --token ...`，没有 `--assets`，因此页面使用 binary 内嵌资源。

升级顺序：解包并核对安装包与 binary 身份；用 `inspect-runtime` 记录升级前版本、进程、pane 与 HTTP 状态；备份旧 binary、token 哈希和 Web unit；在 binary 同目录写临时文件并原子替换；执行 `TERN_DAEMON_SOCKET=<socket> tern restart --json`；重启 `tern-web.service`；再用 `inspect-runtime`、token 哈希、unit 比对和 `/proc/<pid>/exe` 核对结果。

`tern restart` 的原话是：`restarts Tern as it is installed now, leaving programs running in the session daemon`；`When a build was installed over the one the daemon started from (an update, a reinstall), the daemon then becomes it in place and every program keeps running`。本次 daemon PID `362` 在替换前后保持不变，三个 pane ID `326417514503`、`347892350977`、`1035087118337` 全部保留；Web PID 从 `474293` 变为 `1047018`。

这条路径不能换成 `systemctl --user restart tern-daemon.service`：daemon 是 pane 程序的父进程，systemd 重启会按 cgroup 终止整棵进程树。本次执行的 OMP 位于 zsh `462` 之内，而 zsh `462` 的父进程就是 daemon `362`，直接重启 daemon 会连同正在运行的 agent 一起终止。

替换 binary 后，运行中的进程不会自动使用新文件；`/proc/<pid>/exe` 的 SHA-256 与 device/inode 才是运行身份。本次 `/proc/362/exe` 与 `/proc/1047018/exe` 都指向安装 binary 的 inode `2128`/`763196`，SHA-256 均为 `5d808c645d7421f07e68698fd17886355e547f479f5ce95e847531e1f7742854`；直接执行两个 `exe` 的 `--version` 都输出 `tern 0.9.42 (d4c59a0)`。

本次结果：daemon 与 Web 均为 `0.9.42`，`httpStatus: 200`，token 文件哈希不变，Web unit 逐字节不变。升级未执行视觉测试、`verify-release.sh` 或 `verify-service`；无补丁部署下后者的固定资源比对不适用。

同轮 Web 资源观测：根页面 `200`、`5451` 字节；`pkg/client.wasm` 与 `pkg/client.js` 均为 `404`；页面 preload 指向 `https://build.stencil.so/web/tern/0.9.42/stencil_tern_web_bg.wasm`，WSL 下载该文件为 `99870301` 字节、`9.076556` 秒。浏览器实际加载耗时与缓存命中未测，不能用这组数字推断页面加载慢的原因。


2026-12-21 补充确认：退役拆分提交 `d68207feb8`（`174` 个路径）与 `00ed108a22`（`5` 个路径）推送至 `origin/master`（`5128f5e..00ed108`）后，针对 `00ed108a227c` 触发的 GitHub Actions 全部通过——`gitleaks`（`#50830892207`，`6s`）、`Repo checks`（`#50830892217`，`14s`）、`Skill behavior checks`（`#50830892488`，`16s`）。当地全量 `bash tools/wiki-check/check.sh` 会受并行会话未提交、未引用的 `raw/` 文件影响而退出 `1`，远端 `Repo checks` 只检查已提交快照，两者相互独立。另外，实测当前维护会话 `omp (1758211)` 直接运行在 `tern daemon 1.0.1 (556)` → `zsh -l (711)` 下（不同于 `herdr` 旁路的 `omp (289408)`），在 Tern 会话内维护 daemon 只能执行 `tern restart`，不能重启 `tern-daemon.service`。

## 退役后的 `uv-bun` 自动热切接入与 `1.0.2` 实战验收（2026-12-23）

旧维护工具退役后，原版 Tern 的周期检查与自动热切升级已并入 `/home/cpf/.local/bin/uv-bun`（新增 `--tern-check`、`--tern-up` 与全量 `--check`/`--up` 内的 `tern()` 段，复用 `/tmp/uv-bun.lock` 单实例 `flock` 锁）。

- **验签与下载链路**：查询 `https://build.stencil.so/api/products/tern/latest/linux-x86_64?channel=stable`，经 `ternVerifyManifest` 下载并由 Stencil RSA 公钥调用 `openssl dgst -sha256 -verify` 验签 `tern-build-manifest.txt` + `.sig`，与 API 的 `version`/`sha256`/`size` 交叉核对；大包下载复用 `downloadReleaseArchive`（含 `-C -` 断点续传），安装前再核验字节数、`sha256sum`、解包出的 `tern/tern --version` 与 `ldd`。
- **无损热切与自动回滚**：`ternServiceSnapshot` 从 systemd unit 的 `ExecStart` 动态解析 `--socket` 与 `--listen`（不读取也不输出 `--token`）；`ternExtractBlockIds` 同时兼容 `sessions[].tabs[].blocks[]`、`detached` 与 `1.0.2+` 的 `sessions[].parked`；`ternVerifyDaemon` 严格调用 `TERN_DAEMON_SOCKET=<socket> tern restart --json` 原地替换 daemon（绝不调用 `systemctl --user restart tern-daemon.service`），`ternVerifyWeb` 重启 `tern-web.service` 并核验 `/proc/<pid>/exe` 路径与 `dev`/`ino` 及 HTTP `200`。任一环节失败自动由 `ternRollback` 还原旧二进制与服务；通过后在 `/home/cpf/.local/share/tern-maintain/uv-bun-recovery-*`（`0700`）写 `.verified` 标记并只留最新一份备份。
- **隔离测试与教训**：`/home/cpf/.local/lib/uv-bun-tests/tern.test.ts` 新增 11 项行为测试（覆盖缺省跳过、已最新、有更新只读、真实临时 RSA 密钥对验签热切与幂等、签名/哈希/版本/压缩包篡改拒装、丢 pane 与 Web 健康失败回滚、服务未激活纯替换），运行 `bun test /home/cpf/.local/lib/uv-bun-tests/tern.test.ts /home/cpf/.local/bin/uv-bun-regression.test.js` 为 `17 pass, 0 fail`（`2.18s`）。测试假 `curl` 按参数名遍历解析 `--output`/`-o`/`-w`，避开既有 `/home/cpf/.local/bin/uv-bun-yazi.test.ts` 按 `$2 = "--output"` 固定位置匹配而因 `-C -` 出现 5 例旧失败的问题。
- **真实 Dogfood（`1.0.1` -> `1.0.2`）**：实跑 `uv-bun --tern-up`（耗时 `342.46s`，134 MB 安装包借 `-C -` 自动续传完成）后独立验收：`/home/cpf/.local/bin/tern` 由 `1.0.1`（inode `56524`、`385592144` 字节、`83551f21dbd65aa7046a92f37c36c64f84b4815c085fcf182625cf918a698acc`）升至 `1.0.2 (2d7f515)`（inode `1542821`、`386677328` 字节、`febad35fa059494c2d153ce8f0eac9b148bed759da761fae5b0665084b0a6413`）；daemon PID `556` 原地存活、Web PID 换为 `3202117`，两者 `/proc/<pid>/exe` 均指向新 inode 与新 SHA-256；3 个旧 block ID（`347892350977`、`2138893713413`、`2138893713409`）全部保留且 `tern ls --json` 出现 `sessions[].parked`；根页 `5428` 字节指向 `https://build.stencil.so/web/tern/1.0.2/stencil_tern_web_bg.wasm`，`/wire` 无 token `401` / 有效 token `101`，`web-token` SHA-256（`2ee0f517cbadffb5776192cd9032ea3c5680f73d09115837e44577a95797e855`）不变；复跑 `--tern-check` 与 `--tern-up` 均幂等跳过。未重跑 `gemini.test.ts`/`windows.test.ts` 与既有失败的 `uv-bun-yazi.test.ts`，亦未做 Windows Chrome `1.0.2` 视觉截图。

## See Also

- [Tern 网页字体修改与版本迁移](web-maple-font-rebuild.md)
- [uv-bun 多目标网关更新器：三服务接入与安全替换](../gateway-maintenance/uv-bun-multi-target-updater.md)
- [Tern 开源版功能全景与界面布局图谱](open-source-features-and-ui-layouts.md)
- [Tern 跨机器补丁手册](portable-patching-runbook.md)
- [Tern 设置存储位置](settings-storage.md)
