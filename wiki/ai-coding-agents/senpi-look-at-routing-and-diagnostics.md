# OMO Native：Senpi `look_at` 的模型路由与 401 排查

> Sources: Senpi 上游源码快照 `21648c05c448e7a6f1de44a1380e91fdc65bb288`；本机环境、模型配置和单图实测，2026-12-30
> Raw: [工具选择、鉴权与实测证据](../../raw/oh-my-openagent-omo/2026-12-30-senpi-look-at-routing-and-vision-smoke.md)
> Updated: 2026-12-30

Senpi 的 `look_at` 给文本模型提供独立的看图工具。它从模型目录挑一个声明支持图片的候选，用该 provider 的凭据发请求。**配置看图模型用 Senpi 的 `settings.json`，主会话模型和 `omo.jsonc` 的任务路由不用一起改。**

## 模型怎样选，配置放哪里

以下选择规则来自上游快照。工具启用后只向不支持图像输入的主模型提供；它还需要至少一个可用的图像模型。

1. **当前会话**用 `/lookat <provider/model>` 指定候选。单独运行 `/lookat`，选 `Show current chain` 可查看列表来源和解析结果。
2. **永久配置**写在当前 Senpi agent 目录的 `settings.json`，键为 `lookAt.models`。当前会话的覆盖值优先。
3. **两处均未配置**时走默认列表。候选必须声明支持 `image`；裸模型 ID 同名时，内置优先顺序是 `openai`、`google`、`moonshotai`。用完整的 `provider/model` 可避免同名歧义。

候选列表用于选择能解析的模型。选中模型后，如果实际请求返回 `401`，工具不会再逐项请求下一个候选。

本机验证通过后，在 `~/.omo/agent/settings.json` 顶层保存了：

```json
{
  "lookAt": {
    "enabled": true,
    "models": ["gemini-web-local/gemini-4-neon"]
  }
}
```

配置已单项同步到仓库副本。可在重开 OMO 后用 `/lookat` 核对配置来源，再由工具读一次无敏感内容的图片；本次没有执行这一步。

## 鉴权排查：先分清是哪条请求

原先的 `look_at` 调用返回 `401 invalid_api_key`。本机两个 shell 启动文件都给 `OPENAI_API_KEY` 导出了占位值，Herdr 和 Senpi 的进程启动环境也已带上该值。上游内置 `openai` provider 使用这个环境变量；配合默认选择规则，可以解释为什么一个被列为可用的候选仍会在请求时遭拒。原始报错未包含视觉模型 ID，因此没有把默认 OpenAI 路由写成已观测的请求目的地。

另一笔不带 provider 凭据、直接发给本地网关的请求也返回 `401`。改用 `senpi --no-session --no-extensions --no-tools --provider gemini-web-local --model gemini-4-neon -p @<IMAGE_PATH>`，让宿主走现有 provider 鉴权。模型在 `24.43` 秒内准确转录只在合成图里的识字码。这样验到了**已配置 provider 的真实单图请求**，并避免在脚本或输出中处理真实凭据。

## 选型与验证边界

`gemini-web-local/gemini-4-neon` 和 `aistudio-local/gemini-4-neon` 都声明支持图像输入，两个本地端口当时均监听。本次按用户指定只测试了前者，没有得出两条路由的质量、延迟或稳定性排名，也没有在改动文件后重新调用内置工具。

选用 `gemini-web-local` 后，工具请求会经过同一个本地网关，和其他使用该网关的调用共享相应限流。网关曾出现上游超时及休眠唤醒后的连续 `502`；单图冒烟成功只覆盖当时的正常路径。

## See Also

- [OMO 独立版与插件版](omo-native-vs-plugin.md) — 主模型、模型目录与宿主差异。
- [Gemini Web2API 本地 IP Slot 限流](../gateway-maintenance/gemini-web2api-rate-limit-and-ip-slots.md) — 本地并发、分钟与小时窗口。
- [Gemini Web2API 请求超时](../gateway-maintenance/gemini-web2api-request-timeout-and-triage.md) — 单次上游超时与跨重试耗时的区别。
- [Gemini Web2API 休眠唤醒后的连续 502](../gateway-maintenance/gemini-web2api-sleep-wake-stale-http2-502.md) — 本机历史故障记录。
