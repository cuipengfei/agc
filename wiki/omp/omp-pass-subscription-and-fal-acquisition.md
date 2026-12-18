# fal 收购 Stencil Labs 与 omp pass

> Sources: fal.ai《omp and the Age of Creative Coding》2026-12-17; Stencil Labs《Stencil Is Joining fal》2026-12-17; `https://pass.omp.sh/` 与 omp v19.8.0 文档, 2026-12-18; Stencil Terms/Privacy/About, 2026-12-18; fal.ai 模型目录, 2026-12-18
> Raw: [fal 收购 Stencil Labs 与 omp pass 摘录](../../raw/omp/2026-12-18-fal-acquires-stencil-labs-and-omp-pass.md); [Spotlight 拒绝、额度冲突与端点覆盖取证](../../raw/omp/2026-12-18-spotlight-access-refusal-and-quota-conflict.md)
> Updated: 2026-12-18

## Overview

2026-12-17，生成式媒体平台 fal 宣布收购 omp（oh-my-pi）与 Tern 的开发公司 Stencil Labs，交易金额和团队规模未披露；同日推出 omp pass 订阅。omp CLI 继续由 Can Bölük 与 Meehir Patel 独立运营，保持开源，同时 omp 作为底层引擎驱动 fal Agent（图像/视频）与 fal Worlds（游戏）。omp pass 把 Gemini 4 Neon、DeepSeek V4.1 Flash、Opus 5.5、Astra 6.3 四个模型与 Spotlight、Jev、Web Search 打包，分 Core、Pro、Max 三档。合同主体仍是 Stencil Labs, Inc.；套餐条款、限额透明度与首日冲突证据见下文。

## 收购事实与团队

- **交易与披露**：fal 官博确认收购 Stencil Labs；Stencil 官博（2026-12-17）写明 `Stencil Labs has been acquired by fal` 和 `Same work, at a scale we couldn't reach alone`。收购金额与团队规模未披露（`[unknown]`）。
- **产品分工**：omp 将给 `fal Agent`（聚焦 image / video）和 `fal Worlds`（聚焦 gaming）提供底层能力，面向终端用户隐形驱动。现有 omp CLI 保持原样，由 Can 与 Meehir 独立运营，继续面向通用软件工程；未宣布开源许可证变更（原为 MIT）。
- **合同主体**：Stencil Terms of Service 的签署方仍是 Stencil Labs, Inc.（Delaware），Effective date: September 17, 2026；订阅与账单尚未切换为 fal 主体。
- **团队**：Can Bölük 是创始人兼 CEO（系统工程师与安全研究员，负责产品方向与研发）；Meehir Patel 是联合创始人兼 COO（驻旧金山，负责合作与企业采用）。
- **Burkay Gur**：fal 联合创始人；Can 在 X 上称他 `has been in our corner since the very beginning`。是否出资、是否天使投资/顾问，公开资料未写明，记 `[unknown]`。

## Creative Coding：代码控制结构，扩散模型补真实感

fal 把“LLM 与扩散模型配合做视频剪辑、3D 建模、游戏”称为 **Creative Coding**，并声称它将在未来几个月驱动 Generative Media 市场 **10x growth**（厂商主张，未独立验证）。具体工作方式：

1. 让编码 agent（底层可用 omp）写 Three.js / Blender / 引擎代码，确定 3D 场景、角色骨骼、机位轨迹和时间轴。
2. 把代码渲染出的灰模、深度图、边缘图或语义遮罩送给图像/视频重绘模型，由扩散模型补材质、光影、雨水、反射等真实感细节。
3. 需要改动时只改代码参数再重渲染，结构、人物和镜头不会像纯文生视频那样随机漂移。

fal 模型目录里的重绘模型例子：

- **图像编辑/重绘**：Google `google/nano-banana-2.1/edit`（支持 semantic and region edits，最多 14 张 reference，1K–4K）、`fal-ai/nano-banana-pro/edit`、`openai/gpt-image-2/edit`、`openai/gpt-image-2.6/sunburst/edit`。
- **视频编辑/重绘**：`fal-ai/kling-video/o3/pro/video-to-video/edit`（Kling O3 Pro Edit，把已有视频当作运动母版做 restyle/swap/remove，支持文本 + 参考图/元素，保留原音频可选）、Kling O3 Standard Edit、Seedance 2.5 的 `bytedance/seedance-2.5/reference-to-video`（`task` 选 `editing` 即修改参考视频；支持 30 images、10 videos、10 audio）、Wan 2.7 Edit / Wan VACE Edit（inpaint/outpaint/reframe/depth/pose 控制）。
- **澄清指向**：Seedance（Seedance 2.5）确实能做视频编辑，但走 reference-to-video 的 `editing` 任务模式，不是独立的 `video-to-video/edit` 端点；Nano Banana 是图像编辑/重绘模型，不负责整段视频的时序重绘。纯文本 prompt 的视频编辑模型不一定严格锁死几何结构；要严格锁灰模/相机轨迹时，需要深度、pose、遮罩等结构条件控制模型（例如 Wan VACE）。

## omp pass 套餐与四模型

`omp pass` 一个登录覆盖四个模型：**Gemini 4 Neon**（Google）、**DeepSeek V4.1 Flash**（DeepSeek，页面写明跑在 Stencil 自建基础设施上、Zero data retention、400+tokens a second 口号）、**Opus 5.5**（Anthropic）、**Astra 6.3**（OpenAI）。所有档位包含 **Spotlight**、**Jev**、**Web Search**。

| 档位 | 3-month term | 折合月价 | 月付价 | Included usage |
| --- | --- | --- | --- | --- |
| Core | $29.67 every 3 months | $9.89 | $14.99 | $60 |
| Pro | $149.67 every 3 months | $49.89 | $64.99 | $350 |
| Max | $296.97 every 3 months | $98.99 | $124.99 | $1,000 |

- Max 额外开放 `/fast` 与 `/ultrafast`；按 token 消耗更多 plan pool，仅在服务端为所选模型声明 tier 时可用。
- 页面宣传 Spotlight 在 live omp sessions 中减少 41% tool-result tokens；属于厂商数字，未独立实测。
- 页面标注价格平铺、无额外收费、可升级按比例折算、降级在下一周期、取消一键并保留已付周期访问。

## stencil provider、登录与 STENCIL_CLOUD_URL

- **同一关系**：OMP 的 `stencil` provider 就是 omp pass 的接入实现；`/login stencil` 或 `STENCIL_API_KEY`（个人 `sk-omp-…` key），默认模型为 `stencil/deepseek/deepseek-v4.1-flash`。`/usage` 追踪 5-hour 与 weekly 窗口，但公开页面未写明两窗口各占月额度比例或重置细节，记 `[unknown]`。
- **为什么暴露 STENCIL_CLOUD_URL**：它是 Stencil Cloud 的部署 origin 覆盖点（默认 `https://cloud.stencil.so`，尾部 `/` 和 `/v1` 会被去掉）。所有 Cloud 路由均从它派生：`/v1/models`、inference、`/v1/usage`、`/v1/search`、`/v1/spotlight`、`/v1/systemone`。用途是让 OMP 指向另一个 Stencil Cloud 部署（开发/预发/自托管/内网镜像），或指向 `omp auth-gateway` 转发；它不是把私有 API 契约开放为第三方通用标准。
- **单路由覆盖**：`STENCIL_SPOTLIGHT_URL` 覆盖 Spotlight 端点，`STENCIL_SEARCH_URL` 覆盖搜索端点，`STENCIL_AUTH_URL` 覆盖 OIDC issuer（默认 `https://auth.stencil.so`）；优先级为单端点变量 > `STENCIL_CLOUD_URL` > 生产默认。
- **无凭证经 gateway 用 Spotlight**：把 `spotlight.url` / `STENCIL_SPOTLIGHT_URL` 设为 `http://gateway:4000/v1/spotlight`、`STENCIL_API_KEY` 设为 gateway token；gateway 的 `POST /v1/spotlight` 在 gateway host 的 `stencil` 凭据下转发到 `<STENCIL_CLOUD_URL>/v1/spotlight`。gateway 的 `GET /v1/spotlight` 检查同样转发给 Cloud。

## Delta Tunnel

- WebSocket 传输，只用于 omp pass（`stencil` provider）；Stencil Cloud 提供 `GET /v1/tunnel`，子协议 `omp-tunnel.v1`。
- 同一会话第一轮之后只上传变化的字节，Cloud 重建完整请求体。官方举例：60-turn 会话请求增长到 700 KB 时，上传量低于 HTTP 方式的 1%。
- 两端只在 socket 打开期间于内存中保留上一轮请求体与响应尾部（`and nowhere else`）；无请求 5 分钟或总长 60 分钟后关闭，重连时重新上传完整请求体一次。
- 需要 Bun 1.4.5 或更新版本；升级失败或服务器拒绝时退回 HTTP；可设 `providers.stencilDeltaTunnel: false` 关闭。

## 条款与购买风险

- 订阅自动续费；取消需在续费前至少 24 小时操作；已付费用默认不退款，除非法律强制或条款明确。
- Included Usage 当期过期清零不结转；单独购买的 Purchased Credits 有效期 12 个月，同样非退款、不可转让、关号即作废。
- Stencil 可在提前 30 天通知后改价；默认可能用 Content 改进或训练模型，除非在账号设置 opt out；第三方模型遵守各自 retention 政策；页面只对自建 DeepSeek V4.1 Flash 明确写 Zero data retention。
- 产品上线不足一天即做购买判断时，5-hour/weekly 窗口、高并发真实速度、Spotlight 41% 节省与 400+tokens a second 都缺乏独立实测。

## See Also

- [Stencil Spotlight：工具输出的相关性评分](spotlight-relevance-scoring.md) — Spotlight 协议、访问门槛、拒绝与额度冲突
- [OpenCode Go 套餐、共享额度与跨客户端规则](../opencode/opencode-go-plans-and-shared-allowance.md) — 对照套餐的限额与退款规则
- [omp pass 与 OpenCode Go 套餐对比](../ai-coding-agents/omp-pass-vs-opencode-go.md) — 价格、阵容、额度与购买判断
- [2026 年 12 月前沿编码模型三维度多源对比](../ai-coding-agents/frontier-coding-models-2026-12-comparison.md) — 模型能力与套餐之外的质量对比
