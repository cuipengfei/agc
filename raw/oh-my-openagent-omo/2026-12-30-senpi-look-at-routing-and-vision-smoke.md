# Senpi `look_at`：模型选择、401 与 Neon 单图验证

> Source: [Senpi 上游源码快照 `21648c05c448e7a6f1de44a1380e91fdc65bb288`](https://github.com/code-yeongyu/senpi/tree/21648c05c448e7a6f1de44a1380e91fdc65bb288)；本机会话的环境分类、模型配置脱敏副本、测试和单文件同步输出摘录
> Collected: 2026-12-30
> Published: Unknown

## 上游实现摘录

- [settings.ts](https://github.com/code-yeongyu/senpi/blob/21648c05c448e7a6f1de44a1380e91fdc65bb288/packages/coding-agent/src/core/extensions/builtin/look-at/settings.ts) 的模型选择来源：`store.getOverride().models ?? ctx.getLookAtSettings().models ?? [...DEFAULT_LOOK_AT_CHAIN]`。
- [commands.ts](https://github.com/code-yeongyu/senpi/blob/21648c05c448e7a6f1de44a1380e91fdc65bb288/packages/coding-agent/src/core/extensions/builtin/look-at/commands.ts) 注册 `/lookat [model1 [model2 ...]]`，菜单有 `Show current chain`、`Edit chain`、`Reset session override`、`Toggle look_at`。命令提示：`Note: this override is current-session only; permanent config is settings.json lookAt.models.`。
- [model-selector.ts](https://github.com/code-yeongyu/senpi/blob/21648c05c448e7a6f1de44a1380e91fdc65bb288/packages/coding-agent/src/core/extensions/builtin/look-at/model-selector.ts) 只从可用模型中选择 `input.includes("image")` 的模型；依次匹配列表，首个匹配即返回。若无一匹配，则取可用图像模型的首项。默认列表是 `gpt-5.6-terra:off`、`gemini-3.1-pro-preview:low`、`gemini-3.5-flash`、`kimi-k3.1-pro`。未指定 provider 且有同名候选时，优先顺序是 `openai`、`google`、`moonshotai`。
- [runner.ts](https://github.com/code-yeongyu/senpi/blob/21648c05c448e7a6f1de44a1380e91fdc65bb288/packages/coding-agent/src/core/extensions/builtin/look-at/runner.ts) 针对已经选定的模型请求 model registry 解析鉴权，并调用一次 `streamSimple`。选择器不会在该请求返回 `401` 后再试下一模型。成功的工具结果有 `provider/model`、来源和 MIME 类型。[index.ts](https://github.com/code-yeongyu/senpi/blob/21648c05c448e7a6f1de44a1380e91fdc65bb288/packages/coding-agent/src/core/extensions/builtin/look-at/index.ts) 显示工具启用还要求主模型不支持图像输入，并有可用视觉模型。
- 内置 [OpenAI provider](https://github.com/code-yeongyu/senpi/blob/21648c05c448e7a6f1de44a1380e91fdc65bb288/packages/ai/src/providers/openai.ts) 默认 `https://api.openai.com/v1`，使用 `envApiKeyAuth("OpenAI API key", ["OPENAI_API_KEY"])`。上游 [SDK 文档](https://github.com/code-yeongyu/senpi/blob/21648c05c448e7a6f1de44a1380e91fdc65bb288/packages/coding-agent/docs/sdk.md) 描述模型运行时优先级为临时覆盖、已存储认证、环境变量、后备解析。

以上是指定上游快照的代码，未逐文件核对本机正在运行的打包产物与该提交是否一致。

## 本机环境与两次 401

- 原网页静态图调用 `look_at` 时返回 `HTTP 401` 和 `invalid_api_key`；响应未提供选中的视觉模型 ID。只分类不回显地检查了 `OPENAI_API_KEY`，值为占位符；`OPENAI_BASE_URL` 未设置。
- `~/.zshrc` 第 138 行、`~/.bashrc` 第 270 行在 `OpenAI Codex CLI` 注释下直接导出该占位值。按进程起始环境分类，Herdr、Zsh、Senpi 的 Bun 进程、Python eval 均已继承占位值。结合上游默认选择器和凭据规则，默认 OpenAI 路由与报错一致；历史失败请求的具体模型仍未核实。
- `SENPI_CODING_AGENT_DIR` 指向 `~/.omo/agent`；`settings.json` 存在，未见同目录 `settings.jsonc` 或本项目 `.omo/settings.json{,c}` 覆盖。修改前没有 `lookAt`，主 provider 为 `copilot-api`，主模型为 `gpt-6.1-sol`。
- 脱敏的 `models.json` 副本里，`gemini-web-local` 使用 `openai-responses`，本地地址 `http://127.0.0.1:8083/v1`；`gemini-4-neon` 声明 `["text", "image"]`，端口在监听。`aistudio-local/gemini-4-neon` 同样声明图像输入，`127.0.0.1:2048` 也在监听。未做两条路由的读图对照。
- 用不带 provider 凭据的原始请求访问 `8083` 的 `/v1/responses` 返回 `401`。这次是对本地网关的测试，和先前内置 `look_at` 的 `invalid_api_key` 是两条独立证据。

## 用宿主鉴权做最小读图验证

Pillow 生成一张只含随机识字码的图片；问题里不提供正确答案。Senpi print 模式使用本机已有的 provider 鉴权，无会话持久化：

```text
senpi --no-session --no-extensions --no-tools --provider gemini-web-local --model gemini-4-neon -p @<IMAGE_PATH> "Transcribe the code shown in the attached image. Return only the code."
NEON PASS expected=QYUPW4HRZS actual=QYUPW4HRZS exit=0 seconds=24.43 reason=no recognized error code
```

通过后，只给 `~/.omo/agent/settings.json` 新增下列顶层字段：

```json
{
  "lookAt": {
    "enabled": true,
    "models": ["gemini-web-local/gemini-4-neon"]
  }
}
```

解析前后 JSON 对比，只变化 `lookAt`；文件仍为普通文件。按 manifest 的 `omo-agent-settings` 单项同步到 `omo/agent/settings.json`，两份文件字节一致。同步输出 `updated=1`，`git diff --check` 通过，未提交。未重启当前会话验证新设置已加载，也未另发一次由内置 `look_at` 触发的真实请求。
