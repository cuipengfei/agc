# AIStudio2API 的 verify-account 状态机与 Windows 远程续签（2026-12-06）

> Source: Mag1cFall/AIStudio2API v0.3.17 源码直读（internal/app/admin.go、internal/aistudio/accounts.go、internal/aistudio/service.go、internal/chromeauth/、internal/setup/、internal/api/router.go；commit 5deae85ad37f6073cd475d3f5e5b6c77c6da0181）；仓库 docs/development.md；上游 Issue #193（https://github.com/Mag1cFall/AIStudio2API/issues/193）；Google AI Studio 验证官方文档（https://aistudio.google.com/docs/verification）；本机 WSL 服务与 Windows 客户端实测
> Collected: 2026-12-06
> Published: Unknown

## 1. 症状与实测

账号页显示 `Verification required`，原因文案为「Google requires this account to be verified before it can continue using the Gemini API」，并要求到 `https://aistudio.google.com/verify-account` 完成验证。同一账号在用户自己的 Chrome 网页端 Playground 可以正常对话。

本机非敏感状态字段（`GET /api/accounts`）：`state=restricted`、`verification_required=true`、`device_bound_session=true`、`benefit_tier=Pro`、`enabled=true`。

执行一次管理页 `Refresh now`：`POST /api/accounts/{id}/refresh` 返回 HTTP 200，耗时约 7292 ms，`previous_tier=Pro`、`tier=Pro`、`previous_models=52`、`models=52`，账户仍为 `restricted` 且 `verification_required=true`。

随后真实请求 `gemini-4-hydrogen:generateContent`：HTTP 503，正文为「Your account must be verified before it can continue using the Gemini API」。

`Verify` 打开 Camoufox 验证窗口，用户扫码后 Google 返回「我们无法通过此设备验证您的账号。这通常是因为您的设备最近已用于验证，或者不符合设备安全要求。请尝试换部移动设备。」

## 2. 状态为什么不会自动消失

`internal/aistudio/accounts.go`：

- L2390-L2426：普通目录同步成功时，明确保留已有的 `verificationRestriction`，不因目录读取成功而清除。
- L3163-L3242：把受限状态持久化为 `runtime.Restricted`；解除条件是生成核对通过。`ClearAccountState` 只是人工清标志，不做核对。

`internal/aistudio/service.go`：

- L474-L623：`RefreshAccountState` 在刷新过程中会真发一条生成核对；收到账号验证类拒绝时 `MarkRestricted` 后返回 nil。因此刷新接口返回 HTTP 200 与「仍然受限」可以同时成立。

结论：管理页的 HTTP 200 只表示刷新流程走完，不表示验证通过。

## 3. 受限账户不能直接重新导入 Cookie

`internal/app/admin.go`：

- L512-L525：导入前先检查本地 `restricted` 标志，命中即拒绝，此时尚未检查新 Cookie 内容。
- L702-L707：同邮箱账户且 `RenewalToken` 非空时返回 409 `account_exists`。
- L741-L790：同邮箱原地导入走 `upsertAccount` → `updateImportedAccount`，保留已有运行态资源绑定与模型资格。
- L1073-L1074：删除账户会连带删除账户目录，Cookie、指纹、资源绑定与资格记录一并清除。

## 4. 远程续签只认 Chrome OAuth 材料

仓库 `docs/development.md` L96-L105：只有上传的账户带 Chrome OAuth 材料（从本机 Chrome 导入）时，命令才留在前台续签；隔离登录（`--login`）、Cookie 导入、文件导入都是上传一次即退出。

`internal/setup/renewal.go` L20-L22：续签间隔 100 分钟，失败后 5 分钟重试；续签调用 `chromeauth.Refresh` 用 Chrome 的 OAuth 材料签发新会话。

`internal/chromeauth/platform_other.go` L11-L15（`//go:build !windows`）：读取令牌等函数直接返回「Chrome OAuth 导入仅支持 Windows」。`internal/chromeauth/abe_unsupported.go` 中 `Supported = false`。

因此把 Windows 侧生成的 `runtime/remote-renewals.json` 复制到 WSL 再跑 `--renew`，每次都会撞上这条错误。Linux 版没有可行续签路径。

## 5. Windows 客户端实测

安装 `aistudio2api-v0.3.17-windows-amd64.zip`（资产 digest 与本地 SHA-256 均为 `2b1cb8124a9b83a17ac6c997c9843a04a3ff6ef784090a44f85dc7b48a917002`，ZIP 内唯一可执行成员为 `aistudio2api-v0.3.17-windows-amd64/aistudio2api.exe`）。

执行 `setup --remote http://127.0.0.1:2048 --email <ACCOUNT> --proxy http://127.0.0.1:7897`：导入成功，日志显示 `52 models`、档位 Pro；`runtime/remote-renewals.json` 生成；首次 PUT 续签成功，账户 `pairing_renewed_at` 为 `2026-12-06T10:57Z`。

同日真实 `generateContent` 仍返回 503 `verify-account`。可核实结论：Cookie 续签成功与生成调用被放行是两件事，前者不蕴含后者。

## 6. Verify 需要 X display

WSL2 下 `/tmp/.X11-unix` 是 WSLg 的只读 bind mount（`findmnt` 显示 `ro`），程序回退自建 `Xvfb` 时无法在该目录建 socket，报 Fatal server error，管理页显示 `Unable to start verification browser`。

`xdpyinfo` 在 `DISPLAY=:0` 下可用（5760x3760）。给 `~/.config/systemd/user/aistudio2api.service` 增加 `Environment=DISPLAY=:0` 并 `daemon-reload`、`restart` 后，`Verify` 能正常拉起 Camoufox 窗口并进入 `Waiting for verification`。

## 7. 设备验证的官方限制

`https://aistudio.google.com/docs/verification`：

- Android 需实体设备、已装 Google Play 服务，root 或解锁 bootloader 不通过；iPhone 需 iOS 16.4 以上并开启 App Clips。
- 桌面电脑、模拟器与虚拟设备无法完成验证；单台手机在滚动时间窗内有验证次数上限。
- 官方把「绑定 Cloud Billing 并切到付费 API key」列为免手机验证路径。
- 官方明确 AI Pro 订阅不豁免这项验证。

另有与本机配置不完全一致的个案：仓库文章记录的论坛案例中，用户充值 $30 后仍提示验证，配置细节未交代。付费路径的适用条件因此未完全确定。

## 8. 触发原因的证据边界

已核实：Chrome 网页端可用；2048 读取目录可用；2048 生成调用被拒；该账户 `device_bound_session=true`。

未核实：具体是哪一项差异触发 Google 的设备校验。现有候选包括会话为设备绑定副本、请求环境指纹差异、出口差异。上游 Issue #193 中关于 WAA 的因果说法仍属报告者猜测，报告者的版本回退实验对应的是另一个 403 错误，不能据此认定本次原因。

## 9. 可执行结论

1. 修复 2048 的入口是账户行的 `Verify`，或换一台符合要求的手机完成扫码。
2. 管理页 `Refresh now` 的 HTTP 200 不能当作恢复完成。
3. Windows 客户端负责持续换新 Cookie，与生成校验是两条独立路径。
4. 想彻底绕开网页设备校验，只能用绑定 Cloud Billing 的付费 API key。
