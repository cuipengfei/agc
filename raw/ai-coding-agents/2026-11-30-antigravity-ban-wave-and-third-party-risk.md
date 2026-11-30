# Antigravity 封号潮、申诉流程与第三方接入风险分级（2026-11-30 采集）

> Source: Google 官方论坛帖 198531 / 198824 / 199195 / 200934 / 128846 / 175916 / 205434 / 183563；Google Antigravity Additional Terms of Service（https://antigravity.google/terms/）；Google 官方申诉表单（https://forms.gle/hGzM9MEUv2azZsrb9）；GitHub google-gemini/gemini-cli discussions 20632；GitHub can1357/oh-my-pi issues 18341 / 18499 / 19303 / 19343 / 19526 / 21048 与 PR 18508；OpenClaw issues 14203 与 PR 16684；Google Antigravity 官方博客 IDE extensions（2026-08-20）；Enjoy 帮助页（https://enjoy.dev/help/agents/antigravity/，2026-11-23 更新）；Google One 退款政策帮助页（https://support.google.com/googleone/answer/2736362）；本机 2026-11-30 一手日志与配置检查
> Collected: 2026-11-30
> Published: 多条来源，日期见各节

## 一、本机一手实例（2026-11-30，标识符已脱敏）

错误原文（用户提供与本机日志一致）：

```
This service has been disabled in this account for violation of Terms of Service.
Please submit an appeal to continue using this product.
Error ID: <ERROR_ID>
```

日志证据：

- `~/.gemini/antigravity-cli/log/cli-20261130_212116.log` 第 146 行记录 `trajectory_id:<TRAJECTORY_ID>`；第 151–154 行记录 21:21:25 收到 `HTTP 403`。脱敏前核对：Error ID 前缀与日志中的 trajectory_id 一致，后缀 `-1` 含义未核实。
- OMP 隔离目录下的 `antigravity-cli/log/acp-server-20261130_211928-<PID>.log` 第 105 行记录 21:19:32 首次收到同一 403。
- `~/.omp/agent/config.yml` 第 37 行含 `- antigravity-cli/*`；`~/.omp/antigravity-cli/` 隔离目录存在；`agy acp` 子进程（<PID>）持续运行，父进程为 <TTY> 下的 OMP（<PID>）。清理动作（kill、移除 provider、撤销 OAuth）截至采集时未执行。

接口状态实测：

- 模型生成（`streamGenerateContent`）：原生 `agy` 对话、OMP ACP 生成请求均返回 `PERMISSION_DENIED (code 403)`。
- 配额查询：`agy -p "/usage"` 返回 200；显示 Gemini 周额度剩余 66%，Claude/GPT 周额度剩余 36%。
- 本机未配置任何 Gemini API key：`~/.omp/agent/.env` 无 GOOGLE/GEMINI 开头变量，live `config.yml` 无 google provider apiKey，`auth.db` 的 auth_credentials 等凭证表 0 行。账号的 AI Studio / Gemini API 可用性未实测。

## 二、官方条款（https://antigravity.google/terms/，2026-11-30 直读）

第 3 条：使用服务时记录并存储 user data、interaction data、related metadata 与反馈（Interactions），仅在服务运行时收集；可发邮件到 antigravity-support@google.com 请求删除。

第 5 条原文：`We use Interactions to evaluate, develop, and improve Google and Alphabet research, products, services and machine learning technologies.` 与 `Even when your Telemetry is toggled off, Google still uses your data to provide the service, process any feedback and help keep Antigravity safe.`

第 6 条原文：`You must not abuse, harm, interfere with, or disrupt the Service. This includes, but is not limited to, using the Service in connection with products not provided by us. Using third party software, tools, or services to access the Service (e.g. using OpenClaw with Antigravity OAuth) is a breach of this Agreement. Such actions may be grounds for suspension or termination of your Antigravity and/or Gemini CLI accounts.`

## 三、官方申诉表实际字段（2026-11-30 直读 https://forms.gle/hGzM9MEUv2azZsrb9）

- 顶部说明原文：`Please note that this is not a suspension of your entire Google account.`
- 表单只有两个必填勾选项：记录当前登录的电子邮件地址；在承诺不再使用第三方软件（Claude Code、OpenCode、OpenClaw 等）访问 Antigravity 登录、知晓再次违规将永久封禁的条款下勾选 `Yes, I understand`。
- 无文本框；不要求也不支持填写 Error ID、日志或申诉说明。
- 完整地址：https://docs.google.com/forms/d/e/1FAIpQLScOJWibQ_-hYuVv63kJTgEqlgAaOwRLGFTbXm-QY1gz8U0CGA/viewform

## 四、申诉处理规则

- 论坛帖 198531（Appeal for Antigravity agy account suspension）官方回复：自动化处理约需 48 到 72 小时，不会发送确认邮件或状态邮件；获批后下次登录时访问自动恢复。
- 同帖用户 Lucas_M54（11-25）复述同一口径；论坛版主无法手动解除。
- 论坛帖 198531 中 11 月 6 日到 27 日连续出现二十余条同款 403 申诉。
- 论坛帖 200934 回复原文：`each account is eligible for a single appeal remediation, and repeat violations result in a permanent suspension.`
- gemini-cli discussions 20632（2026-02-27 公告）：改版设想包含邮件通知与重新认证；重新认证条款要求承认「bypassing system measures or circumventing usage limits」属禁止行为；二次违规永久封禁。与 11 月实际执行（静默处理）存在版本差异。
- 论坛帖 198824 / 199195：同款 403 申诉；199195 复述 48–72 小时、每个账号只有一次恢复机会、Error ID 不能用于人工查询或加速处理。
- 论坛帖 175916：被封四个月以上、多次申诉无果的单个案例。

## 五、封号潮与 OMP 仓库记录

- OMP Issue 21048 创建于 `2026-11-29T20:58:35Z`，报错文案与本次一致。
- OMP Issue 19526（2026-11-07）：用户报告 3 个仅在 OMP 中使用过（从未接入其他第三方工具）的 Google 账号全部被封；含新注册并开通试用、仅运行一个会话即被封的账号。
- OMP Issue 19343（antigravity-cli ACP: consumer account suspensions reported）与 19303：第二代 ACP 桥接上线后的封号追踪。
- OMP Issue 18341 / 18499（2026-10 下旬）：第一代直连 provider 的封号报告；18499 中有用户反馈连续 3 个账号被封。
- OMP PR 18508 / commit fc0d34ed091a（2026-10-25）：`feat(ai): retiring Antigravity provider`，下线第一代直连 HTTP provider。
- OpenClaw Issue 14203（2026-02-11，29 条评论）：同款 403 集中报告。维护者 vincentkoc 在评论中提出个人判断：封禁可能与 auth header 不一致、调用不支持的模型有关（社区推测，Google 未确认）。
- OpenClaw PR 16684（2026-02-15 开设，2 月 26 日合并）：标题 `align OAuth project discovery metadata and endpoint fallbacks`；自述改动为修 TypeScript 导入路径、给 fetchUserEmail 加超时、调整 project discovery 的 header 与 metadata、增加 endpoint 回退顺序、用量查询 metadata 与 header 对齐。非「伪装官方客户端」。
- 2026-02-27 全系统自动解封：官方公告（discussions 20632）与 128846 帖中的「system-wide automated unban」表述。

## 六、接入方式风险分级的证据

- 官方 IDE 扩展（2026-08-20 官方博客）：VS Code、Visual Studio、Zed、JetBrains（含 Android Studio）、Xcode，由 Google 构建，一键安装，登录任一套餐（含免费档）。
- 官方用户误封案例：论坛 128846「False Positive Ban on Pro Account - Locked out of Antigravity (No Third-Party Tools Used)」；论坛 200934「Antigravity Account Wrongfully Suspended — Official IDE Usage Only, No Proxy or Third-Party Tools」。
- Enjoy（2026-11-23 帮助页）：使用 Google 自家安装器安装 Antigravity CLI；登录走 Google 官方浏览器页；连接方式是 `the connection Google offers to editors such as Zed and JetBrains IDEs`；权限模式为 Auto / Ask first / Auto-approve edits / Bypass permissions（CLI 自带）；模型列表直接显示账号被给的模型（如 Gemini 4 Neon）。检索未发现 Enjoy 封号报告（检索范围：Google 论坛、Reddit、Hacker News、GitHub；弱证据）。
- OpenCode + Antigravity OAuth：论坛 135729（Account banned for using opencode, I didn't know）、131169（Got banned from Antigravity for using OpenCode）。
- OMP antigravity-cli 桥接：见第五节。
- OpenClaw 直连：论坛 122778（Account Restricted Without WARNING– Google AI Ultra / OAuth via OpenClaw）、Reddit 与 YouTube 大量警告帖。
- 社区伪装 auth 项目：NoeFabris/opencode-antigravity-auth issue 178 自述目标是 `fakes real antigravity auth` 以「Prevents bans」。

## 七、运行时监控链（高层结论）

- `agy` 二进制内嵌三层工具审查链：第一层在本地判断工具是否在原生白名单内；后两层为远程模型审查，其中最后一层为阻断级（`mode: BLOCK`）。
- 主对话生成与后两层远程审查共用同一个生成端点。
- 结论边界：Google 服务端依据哪条请求识别违规、拦截审查请求对识别效果的影响，无公开资料。本文不记录端点 URL、字段级指纹、日志行号或屏蔽规则（属绕过监控的辅助材料，条款第 6 条与 20632 重新认证条款均禁止绕过系统措施）。

## 八、取证方法（可复用）

本机 `agy`（Antigravity CLI 1.5.20）已 strip 常规符号表：`go tool nm` 返回 `no symbol section`。Go 1.20+ 的 `gopclntab` 仍位于 `.lrodata`，可解析出全部函数名与地址后按虚拟地址反汇编。该方法仅用于只读取证。

## 九、退款边界

- Google One 帮助页 2736362：多数国家和地区，存储与订阅购买不可退款，取消只停止续费；欧洲经济区、英国、瑞士购买后 14 天内可退全款；韩国购买 7 天内且尚未使用可退；以色列按剩余天数部分退款；Google Play / Apple App Store 购买走商店退款流程。
- 论坛帖 205434：付费学生账号被封七个多月，申诉过、撤销过授权、重新干净登录仍 403，询问退款或转移套餐未获官方回复。
- 论坛帖 183563：Google One 支持答复无法处理或转移该账号的限制。
