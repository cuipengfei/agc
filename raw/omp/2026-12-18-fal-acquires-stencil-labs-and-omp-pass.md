# fal 收购 Stencil Labs 与 omp pass：公告、定价、provider 与重绘模型摘录

> Source: `https://fal.ai/blog/omp-and-the-age-of-creative-coding`；`https://stencil.so/blog/joining-fal`；`https://stencil.so/about`；`https://stencil.so/legal/terms`；`https://stencil.so/legal/privacy`；`https://pass.omp.sh/`；`https://github.com/can1357/oh-my-pi/releases/tag/v19.8.0`；`https://github.com/can1357/oh-my-pi/blob/main/docs/providers.md`；`https://github.com/can1357/oh-my-pi/blob/main/docs/models.md`；`https://github.com/can1357/oh-my-pi/blob/main/docs/environment-variables.md`；`https://github.com/can1357/oh-my-pi/blob/main/docs/auth-broker-gateway.md`；`https://teapawt.org/can1357/status/2133720405705683306`；`https://fal.ai/docs/documentation/model-apis/models`；`https://fal.ai/models/bytedance/seedance-2.5/reference-to-video`；`https://fal.ai/models/fal-ai/kling-video/o3/pro/video-to-video/edit`
> Collected: 2026-12-18
> Published: 2026-12-17

## 1. fal 收购 Stencil Labs

fal 官博《omp and the Age of Creative Coding》（December 2026）：

> We are excited to announce the acquisition of [Stencil Labs](https://stencil.so/), the creators behind [omp](https://omp.sh/).

- fal 自述第一次听说 omp 来自内部工程师，起初几个工程师使用，随后大部分工程师自发把它当作主力 coding harness。
- fal 把 LLM 与扩散模型配合做视频剪辑、3D 建模、游戏的能力称为 **Creative Coding**，并声称它将在未来几个月驱动 Generative Media 市场 **10x growth**。
- 产品安排：omp 在底层为 **fal Agent**（聚焦 image / video）与 **fal Worlds**（聚焦 gaming）提供能力；面向终端用户时 omp 隐形驱动这些产品。omp CLI 保持原样，由 Can 与 Meehir 独立运营，继续面向通用软件工程。
- 博客末尾：`And one more thing: we are announcing [omp pass](https://pass.omp.sh/), a subscription to access all SOTA LLMs through a single place.`
- 文中未披露收购金额和团队规模。

Stencil 官博《Stencil Is Joining fal》（date: 2026-12-17，作者 Can Bölük、Meehir Patel）：

> Stencil Labs has been acquired by [fal](https://fal.ai). Same work, at a scale we couldn't reach alone.
> We built the tools we wanted ourselves, [omp](https://omp.sh) and [Tern](/tern), and published what we learned along the way.

Stencil About 团队页：

- **Can Bölük**: founder & CEO；Systems engineer and security researcher with a decade spent across kernels, reverse engineering, and compilers. Leads product direction and R&D.
- **Meehir Patel**: co-founder & COO；Engineering leader and technical director with years of experience running engineering organizations. Leads partnerships and enterprise adoption from San Francisco.
- Stencil Labs, Inc. is a Delaware corporation.
- Stencil Terms of Service: Effective date: September 17, 2026；签署主体为 Stencil Labs, Inc., 2810 N Church St, #90742, Wilmington, DE 19802。

Burkay Gur（fal 联合创始人）相关：

- fal 联合创始人为 Burkay Gür（`https://burkaygur.com/`、LinkedIn 均显示 Co-Founder at fal.ai）。
- Can Bölük 在 X 称：`@burkaygur has been in our corner since the very beginning of @stencil_labs.` 公开资料未说明是否出资、是否天使投资或顾问；是否给钱属未证实项。

## 2. omp pass 产品页与套餐

`https://pass.omp.sh/` 标题：`omp pass: Gemini 4 Neon, DeepSeek V4.1 Flash, Opus 5.5 and Astra 6.3`。

宣传要点：

- 一个 `omp login` 登录覆盖四个模型：Gemini 4 Neon（Google）、DeepSeek V4.1 Flash（DeepSeek）、Opus 5.5（Anthropic）、Astra 6.3（OpenAI）。
- `DeepSeek V4.1 Flash` 跑在 Stencil 自建基础设施上，页面写明 `Zero data retention` 与 `400+tokens a second`（口号，未独立实测）。
- 所有档位包含 **Spotlight**、**Jev** 与 **Web Search**；页面称 Spotlight 在 live omp sessions 中减少 41% tool-result tokens。
- 价格平铺，无额外收费；可升级并按比例折算，降级在下一周期生效；公司可通过 Billing Delegate 付款。

三档价格（页面并列出 3-month term 与 monthly）：

| 计划 | 3-month term | 折合月价 | 月付价 | Included usage |
| --- | --- | --- | --- | --- |
| Core | US$29.67 every 3 months | $9.89/mo | $14.99/mo | Start with $60 of usage |
| Pro | US$149.67 every 3 months | $49.89/mo | $64.99/mo | Start with $350 of usage |
| Max | US$296.97 every 3 months | $98.99/mo | $124.99/mo | Start with $1,000 of usage |

- Max 额外包含 `/fast` · `/ultrafast`，仅 supported models，且消耗更多额度；页面未公布各模型倍率。
- 页面问答：Spotlight 包含在每一档；无额外收费；可随时升级（prorated）；降级在下个周期；取消一键完成并保留已付周期访问。

## 3. OMP v19.8.0 与 `stencil` provider

`can1357/oh-my-pi` v19.8.0 release notes（2026-12-17）：

- 新增 `stencil` provider 用于 omp pass：从 Stencil Cloud 发现模型、使用各厂商原生 API、支持 `jev-*` 判官模型。
- 新增 omp pass 用量追踪：`omp usage` 显示 5-hour 与 weekly 两个窗口，随推理响应与周期刷新更新。
- 新增 beta WebSocket delta tunnel，用于 omp pass 的 `stencil` provider：首轮请求后只上传增量；在 Stencil Cloud 的 `/v1/tunnel` 上使用 Stencil bearer 认证。
- Stencil 登录取代 `invite only` 标签并排在 `/login` 首位；smol、slow、judge 角色默认模型优先 Stencil-hosted 模型。
- Spotlight 相关：auth gateway 现在转发 `/v1/spotlight` 到 `STENCIL_CLOUD_URL` 指定的 Stencil Cloud 实例。

`docs/providers.md`：

- omp pass：`/login stencil` 或 `STENCIL_API_KEY`（个人 `sk-omp-…` key）；默认模型为 `stencil/deepseek/deepseek-v4.1-flash`。
- `STENCIL_CLOUD_URL` 可把每个 Cloud 路由指向另一个部署。
- 在 omp pass **Max only** 上，`/fast` 与 `/ultrafast` 按 token 消耗更多 plan pool，需服务端为所选模型声明对应 tier（Fast on direct Opus 5.5 or GPT-6.2 Sol，Ultrafast on direct Sol only），bundled 模型不等于可用。
- `docs/environment-variables.md` 写明：

| Variable | Default / behavior |
| --- | --- |
| `STENCIL_API_KEY` | Stencil credential (a personal `sk-omp-…` key); wins over `/login stencil` for the `stencil` model provider, usage, web search, Spotlight and `omp stream` |
| `STENCIL_CLOUD_URL` | Stencil Cloud origin (default `https://cloud.stencil.so`; trailing slashes and a trailing `/v1` are dropped). Every Cloud route derives from it: `/v1/models`, inference, `/v1/usage`, `/v1/search`, `/v1/spotlight`, `/v1/systemone` |
| `STENCIL_SEARCH_URL` | Full URL of the web search endpoint; wins over `STENCIL_CLOUD_URL` (default `<STENCIL_CLOUD_URL>/v1/search`) |
| `STENCIL_SPOTLIGHT_URL` | Full URL of the Spotlight ranking endpoint (`spotlight.url`); wins over `STENCIL_CLOUD_URL` (default `<STENCIL_CLOUD_URL>/v1/spotlight`) |
| `STENCIL_AUTH_URL` | OIDC issuer of `/login stencil` (default `https://auth.stencil.so`) |

- `STENCIL_CLOUD_URL` 是部署 origin 覆盖点，用于把整套 Stencil Cloud 路由指向另一个部署（开发/预发/自托管/内网镜像或 `omp auth-gateway`）；它不把私有协议变成公共标准。需要单独改 Spotlight 或搜索时，更高优先级的 `STENCIL_SPOTLIGHT_URL` 或 `STENCIL_SEARCH_URL` 可覆盖单一路由。
- `docs/auth-broker-gateway.md`：无凭证的 OMP 可通过 auth gateway 使用 Spotlight：将 `spotlight.url`（`STENCIL_SPOTLIGHT_URL`）设为 `http://gateway:4000/v1/spotlight`，`STENCIL_API_KEY` 设为 gateway token；gateway 的 `POST /v1/spotlight` 把请求原样转给 `<STENCIL_CLOUD_URL>/v1/spotlight`，并使用 gateway host 的 `stencil` 凭据。
- gateway 的 `GET /v1/spotlight` 检查也转发给 Cloud，返回 `204 No Content` 即确认可访问、不运行排名也不计推理用量；若自定义服务不支持 GET，omp 不再发送 dummy ranking。

## 4. Delta Tunnel 行为摘录

`docs/models.md` 的 Delta tunnel 小节：

- 它是 omp pass（`stencil` provider）的 WebSocket transport，Stencil Cloud 在 `GET /v1/tunnel` 提供，子协议 `omp-tunnel.v1`。
- 同一会话第一轮之后，每个请求只上传相对上一轮变化的字节；Cloud 在服务端重建完整请求体。官方举例：60-turn 会话请求增长到 700 KB 时，上传量低于 HTTP 方式的 `1%`。
- 在 OMP catalog 中只有 `stencil` 设置 `supports-delta-tunnel`；可用 `providers.stencilDeltaTunnel: false` 关闭。
- 每个 session id 一条 socket，一次一个请求；当前一个响应未结束时新请求最多等 3 秒；无 session id、仍在流式或请求体超限则走 HTTP。
- 内存边界原文：`Both ends hold the previous request body and the end of its response in memory while the socket is open, and nowhere else. The server closes a socket after 5 minutes without a request and after 60 minutes in total; the next request reconnects and uploads the full body once.`
- 需要 Bun 1.4.5 或更新版本（zstd dictionaries）；旧运行时不走 tunnel。
- 升级失败则走 HTTP；被拒绝的 origin 5 分钟内保持 HTTP，两次连接失败则本会话保持 HTTP。

## 5. Stencil 条款与隐私要点

Stencil Terms of Service（Effective date: September 17, 2026）：

- 6.1 Paid Services：Fees are in U.S. dollars and non-refundable except as required by law or expressly stated here.
- 6.3 Subscriptions：自动续费；取消需在续费前至少 24 小时在账号设置操作或发邮件；取消后访问持续到已付周期结束，fees already paid are not refunded。
- 6.4 Included Usage and Credits：订阅包含的 Hosted Inference 用量以 credits 计，`Included Usage does not roll over and expires at the end of each billing period.` Purchased Credits expire twelve (12) months from purchase unless stated otherwise，非退款、不可转让、关号即作废。
- 6.6 Price Changes：至少提前 30 天通过邮件或服务通知；不影响当前订阅周期。
- 3.5 Model Improvement：Stencils may use Content to improve Services and to train or fine-tune models, unless you opt out through account settings；Feedback 与 safety/abuse flagged content 仍可使用。
- 3.6 Third-Party Models：发送给第三方模型的内容受对应 provider 的 retention/usage/safety 政策约束。
- 隐私政策 3A（Google User Data in omp）：用户选择 Sign in with Google (AI Ultra) 时，token 和账号细节留在设备，Stencil 不接收；发往 Google 的 prompt/response 只去 Google。Sign-in 7 天后结束；断开连接会撤销访问。

## 6. Creative Coding 的具体重绘模型例子（fal 模型目录摘录）

fal.ai 模型目录（2026-12-18 查询）：

- 图像编辑/重绘：
  - Google `google/nano-banana-2.1/edit`：接口输入 Text, Image, Video → Image；定位为 default image edit，支持 semantic and region edits，最多 14 reference images，1K–4K 输出。
  - `fal-ai/nano-banana-pro/edit`：brand and product edits，Text, Image → Image。
  - `openai/gpt-image-2/edit`：Text, Image → Image，添加或修正文本与细节。
  - `openai/gpt-image-2.6/sunburst/edit`：多轮小幅定向修改而不漂移（Small, targeted changes repeated across many rounds without drift）。
- 视频编辑/整段重绘：
  - `fal-ai/kling-video/o3/pro/video-to-video/edit`（Kling O3 Pro Edit）：Text, Image, Video → Video；用文本 prompt 修改已有视频（restyle, swap, or remove elements）；接口要求 `video_url`，仅 `.mp4`/`.mov`，3–15s，720–3840px，max 200MB；`image_urls` 最多 4 个（elements + reference images）；可保留原音频；示例 prompt `Change environment to be fully snow as @Image1. Replace animal with @Element1`。
  - `fal-ai/kling-video/o3/standard/video-to-video/edit`：Kling O3 Standard Edit。
  - `bytedance/seedance-2.5/reference-to-video`：Seedance 2.5 的 reference-to-video 端点；`task` 可选 `reference`、`editing`、`extension`，其中 `editing` 修改参考视频并自动把 aspect_ratio 与 duration 置为 auto；支持最多 30 images、10 videos、10 audio（总文件数不超过 50）。
  - `fal-ai/wan/v2.7/edit-video`、`fal-ai/wan-vace-apps/video-edit`、`alibaba/happy-horse/video-edit`、`xai/grok-imagine-video/edit-video`：社区目录列出的内容编辑端点；Wan VACE 家族覆盖 inpaint / outpaint / reframe / depth / pose 控制。
  - Seedance 2.0 的 `bytedance/seedance-2.0/reference-to-video` 也在内容编辑列表中；Seedance 2.5 通过 reference-to-video 的 `editing` 任务模式做视频编辑，不是独立命名为 `video-to-video/edit` 的端点。
- 相关但不等同于重绘：Topaz / ByteDance 视频超分、BiRefNet v2 / Bria / Veed 视频背景移除、Kling motion control 与 Wan Animate 角色/动作控制。

与前面“代码搭 3D 结构、扩散模型重绘质感”的例子对应：代码或 3D 引擎先产出确定性的灰模/深度/机位与动作，再用视频编辑/条件控制模型（如 Kling O3 Edit、Seedance 2.5 editing、Wan VACE 的 depth/pose 控制）把已有运动作为 master 重绘为真实材质；图像编辑模型（Nano Banana 2.1 Edit、GPT Image 2.x Edit）适合单帧或关键帧局部重绘。
