# OMP v19.4.6 Release Notes 摘录

> Source: https://github.com/can1357/oh-my-pi/releases/tag/v19.4.6
> Collected: 2026-12-06
> Published: 2026-12-06

发布时间 2026-12-06T13:07:33Z。以下为与本批 wiki 更新相关的条目摘录，原文照抄。

## @oh-my-pi/pi-ai

### Fixed

- Fixed `SqliteAuthCredentialStore.unlock()` and `rekey()` holding the database write lock while waiting on the OS credential vault, which a pending keyring prompt could stretch indefinitely ([#21953](https://github.com/can1357/oh-my-pi/issues/21953))

## @oh-my-pi/pi-catalog

### Fixed

- QwenCloud Token Plan's `qwen4-max` now shows its context window, max output, image input and thinking levels, and `glm-5.3`, `glm-5.4` and `deepseek-v4.1-flash` show their limits ([#21899](https://github.com/can1357/oh-my-pi/pull/21899) by [@qazz92](https://github.com/qazz92))
- Fixed `compat.signingEndpoint: true` in `models.yml` still sending another model's thinking to the endpoint as unsigned `thinking` blocks ([#21933](https://github.com/can1357/oh-my-pi/issues/21933))

## @oh-my-pi/pi-coding-agent

### Fixed

- Fixed `/tree`'s Branches graph and the rewind page's branch map counting usage records, sampling changes and extension state (subagent spend, session exits) as branches, which buried a session's real branches under dozens of empty "nothing new yet" lanes
- Fixed the rewind page's sibling column stopping at a prompt when a usage record was journaled under it after the reply
- Fixed a session waiting on a keyring prompt (e.g. an unanswered Secret Service unlock dialog) holding `agent.db`'s write lock for as long as the prompt stayed open, so every other omp start failed with `database is locked`; that failure now also says to close older omp sessions ([#21953](https://github.com/can1357/oh-my-pi/issues/21953))
- Fixed auto-compaction replaying a failed Anthropic server-side (`remote`) compaction several times, each after the provider's own retries, before trying the next method in `compaction.methodOrder`; it now moves to the next method after the first failure, instead of blocking the session for minutes ([#21885](https://github.com/can1357/oh-my-pi/issues/21885))
- Reading a bare `mcp://` now lists every connected MCP server's resources and URI templates instead of failing with `mcp:// URL requires a resource URI` ([#21957](https://github.com/can1357/oh-my-pi/issues/21957))
- Fixed a `find.enabled: auto` judge rejection that lands while the first request is in flight rewriting the system prompt on prefix-bound thinking models, which failed the next request with `Invalid signature in thinking block` ([#21918](https://github.com/can1357/oh-my-pi/issues/21918))
- Fixed `agent://` saying "No final output yet" for a main agent, which never publishes one ([#21947](https://github.com/can1357/oh-my-pi/pull/21947) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- Fixed `agent://` for a finished `/tan` showing its progress and "No final output yet" instead of its report ([#21946](https://github.com/can1357/oh-my-pi/pull/21946) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- Fixed an agent's report being replaced by its closing "marked the todo done" line when a todo reminder arrived after it reported ([#21945](https://github.com/can1357/oh-my-pi/pull/21945) by [@JustasMasiulis](https://github.com/JustasMasiulis))
