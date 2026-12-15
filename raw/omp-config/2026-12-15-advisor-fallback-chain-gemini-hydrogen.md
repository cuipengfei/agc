# OMP advisor 回退链加入 gemini-4-hydrogen 的本机改动与取证记录

> Source: 本机 OMP 会话（`cfg://advisor`、`cfg://modelRoles`、`cfg://retry` 读取，`cfg://retry/fallbackChains/save` 写入），AGC 仓库 `omp/agent/models.yml`，用户运行的 `./pull.sh` 与 `gd` 输出，2026-12-15
> Collected: 2026-12-15
> Published: Unknown

## 用户请求（原文，2026-12-15）

第一条：

> our local omp config for advisor, its fallback chain, lets change it
>
> first should still be sense nova glm 5.3, then it should go for gemini hydrogen from gemini web local, then go for terra of copilot
>
> basically add one item in between the 2 we already have

第二条：

> add ai studio local gemini 4 hydrogen after gemini web local, before terra

## 改前取证

`cfg://advisor`（节选）：

```
enabled: true
reviewInterval: 2
reviewMode: "turn"
syncBacklog: "off"
```

`cfg://modelRoles` 中的 advisor 项：

```
"advisor":"sensenova/glm-5.3:low"
```

`cfg://retry` 中的 fallbackChains：

```
{"advisor":["copilot-api/gpt-6.1-terra"],"web":["web/parallel","web/firecrawl","copilot-api/gpt-6.1-terra","web/tavily"],"judge":["copilot-api/gpt-6-luna-decisions","typesafe-zen/jev-1.13-free","@tiny","@smol","@default"],"tiny":["copilot-api/gpt-6.1-terra"]}
```

同一输出里 `modelFallback: true`、`fallbackOn: "any"`、`maxRetries: 5`。

## 模型条目来源

在 `~/.omp/agent` 下用 `grep` 查 hydrogen 时，工具返回：

```
已阻断可能输出凭据的操作。查看 OMP MCP 服务状态，请在 AGC 仓库运行 bun tools/agy-acp-diagnose/cli.ts mcp-status。
```

改查 AGC 仓库副本 `/home/cpf/code-inside/agc/omp/agent/models.yml`，`gemini-4-hydrogen` 出现在第 339 行与第 362 行。两个 provider 块（凭据字段省略）：

```yaml
  aistudio-local:
    baseUrl: http://127.0.0.1:2048/v1beta
    api: google-generative-ai
    models:
      - id: gemini-4-hydrogen
        compactionModel: copilot-api/gpt-6.1-terra
        name: Gemini 4 Hydrogen (AI Studio)
        reasoning: true
  gemini-web-local:
    baseUrl: http://127.0.0.1:8083/v1
    api: openai-completions
    models:
      - id: gemini-4-hydrogen
        compactionModel: copilot-api/gpt-6.1-terra
        name: Gemini 4 Hydrogen (Web)
        reasoning: true
```

## 第一次写入

对 `cfg://retry/fallbackChains/save` 写入整条记录，返回：

```
Saved `retry.fallbackChains` entries {"advisor":["gemini-web-local/gemini-4-hydrogen","copilot-api/gpt-6.1-terra"],"web":["web/parallel","web/firecrawl","copilot-api/gpt-6.1-terra","web/tavily"],"judge":["copilot-api/gpt-6-luna-decisions","typesafe-zen/jev-1.13-free","@tiny","@smol","@default"],"tiny":["copilot-api/gpt-6.1-terra"]} to the global config (was {"advisor":["copilot-api/gpt-6.1-terra"],"web":["web/parallel","web/firecrawl","copilot-api/gpt-6.1-terra","web/tavily"],"judge":["copilot-api/gpt-6-luna-decisions","typesafe-zen/jev-1.13-free","@tiny","@smol","@default"],"tiny":["copilot-api/gpt-6.1-terra"]}).
```

## 第二次写入

同一路径再次写入，返回（节选 advisor 项）：

```
Saved `retry.fallbackChains` entries {"advisor":["gemini-web-local/gemini-4-hydrogen","aistudio-local/gemini-4-hydrogen","copilot-api/gpt-6.1-terra"], ... } to the global config (was {"advisor":["gemini-web-local/gemini-4-hydrogen","copilot-api/gpt-6.1-terra"], ... }).
```

`web`、`judge`、`tiny` 三条链在两次写入前后相同。

## 仓库同步与提交

用户运行 `./pull.sh`：

```
pull: missing: opencode-plugin-rtk: /home/cpf/.config/opencode/plugins/rtk.ts
pull: missing: opencode-plugin-win-ntf-notify: /home/cpf/.config/opencode/plugins/win-ntf-notify.ts
pull: updated: omp-config: /home/cpf/code-inside/agc/omp/agent/config.yml
pull: updated=1 would_update=0 unchanged=105 missing=2 protected_slots=50
```

`gd` 显示 `omp/agent/config.yml` 的差异恰为两行新增（位于 `retry.fallbackChains.advisor` 下、`copilot-api/gpt-6.1-terra` 之前）：

```
+      - gemini-web-local/gemini-4-hydrogen
+      - aistudio-local/gemini-4-hydrogen
       - copilot-api/gpt-6.1-terra
```

提交 `05f5c553f5`，主题 `chore(omp): advisor 回退链加入 gemini-4-hydrogen（web 与 AI Studio）`，仅含 `omp/agent/config.yml`，未推送。

## 本次会话未做的验证

- 没有触发真实回退，没有向 `127.0.0.1:8083` 或 `127.0.0.1:2048` 发请求。
- 没有核对正在运行的 advisor 进程是否立即采用新链。
- 没有复核 `aistudio-local` 账号的设备验证状态。
- 链条目 `gemini-4-hydrogen` 未带思考档位后缀。
