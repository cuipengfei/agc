# Claude Code 跨会话与 Codex thread 编排官方文档摘录

> Source: https://code.claude.com/docs/en/desktop; https://code.claude.com/docs/en/cross-session-messaging; https://code.claude.com/docs/en/agent-teams; https://code.claude.com/docs/en/claude-projects; https://learn.chatgpt.com/docs/agent-configuration/subagents; https://learn.chatgpt.com/docs/config-file/config-reference; https://learn.chatgpt.com/docs/changelog; https://github.com/openai/codex/discussions/69040
> Collected: 2026-12-18
> Published: Unknown

## Claude Code Desktop：Work across sessions

https://code.claude.com/docs/en/desktop#work-across-sessions

> Claude can list your other Code tab sessions, read what each has been doing, and send messages between them. Ask in plain language: "which session touched the auth refactor?", "what did the API session conclude?", or "tell the payments session the schema changed".

> Through this surface, Claude sees only the sessions the desktop app runs itself: local, SSH, and WSL sessions in the Code tab. Claude doesn't see cloud sessions, or sessions you started from the terminal CLI or the VS Code extension, even in worktrees of the same project, so with nine terminal worktrees open and two desktop sessions, Claude answering in one of them reports the one other desktop session. Claude never lists the session you're asking from. By default it sees the 20 most recently active sessions and skips archived sessions unless you ask for them.

> When Claude messages another session through this surface, Claude Code shows it there as a card labeled with the sending session's title and a link back, so you can always tell where a message came from. If the receiving session is mid-task, Claude Code holds the message and Claude reads it once the current work finishes. The receiving Claude can reply, and Claude Code delivers the reply back through this surface. Claude can't deliver to an archived session, and tells you when a message doesn't go through.

> Claude Code checks each message from this surface against the receiving session's inbound controls, even when the receiving session doesn't have cross-session messaging itself.

## Claude Code Desktop：Start a task that Claude suggests

https://code.claude.com/docs/en/desktop#start-a-task-that-claude-suggests

> **Run it in a separate session**: click the **Start session** button. To change the environment, model, worktree, or permissions, click the **Options** button first. From a local or SSH session, the new session uses this session's environment by default and appears under this session in the sidebar.

> **Agent teams**: coordinated teams, where Claude as the team lead assigns tasks to teammates from a shared task list, are available in the CLI, not in Desktop.

## Claude Code：跨会话消息（cross-session messaging）

https://code.claude.com/docs/en/cross-session-messaging

> Cross-session messaging lets Claude deliver a message from one of your Claude Code sessions to another.

> A message is a piece of text one Claude writes to another, never the sender's conversation history or files.

> Claude discovers the target with `ListAgents` and sends with `SendMessage`, so you never call either tool yourself.

> To prompt one yourself, tell Claude what you want the other session to know or do.

> The receiving Claude reads the message between tool calls during an active turn. When the receiving session is idle, Claude Code starts a new turn with the message.

> A message from another session arrives as plain text.

> Cross-session messaging requires Claude Code v2.1.224 or later on macOS and Linux, including Linux inside WSL 2. On native Windows, it requires Claude Code v2.1.234 or later. When a session meets the requirements, messaging is on with nothing to enable.

> **It can't approve anything** ... **Commands don't run** ... **Permission prompts still fire** ...

> Once delivered, the message counts toward usage like a prompt you type.

> Set `crossSessionInbound` to choose what a session does with messages arriving from your other sessions: `accept` ... `hold` ... `refuse`.

### 传输方式与可达范围

> On this machine | Over a per-session socket on macOS and Linux, or a per-session named pipe on native Windows, never through Anthropic servers

> A session inside a container and a session on the host can't reach each other. ... A session inside WSL 2 and a native Windows session on the same computer can't reach each other either.

> `/status` shows it in the `Peer address` row. The path is prefixed with `uds:`. ... Claude Code uses a private per-user directory, `/tmp/cc-socks-<uid>`, instead.

## Claude Code：Agent Teams

https://code.claude.com/docs/en/agent-teams

> Agent teams are experimental and disabled by default. Enable them by setting `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` in your settings.json or environment.

> One session acts as the team lead, coordinating work, assigning tasks, and synthesizing results. Teammates work independently, each in its own context window, and communicate directly with each other.

| | Subagents | Agent teams |
| :- | :- | :- |
| **Context** | Own context window; results return to the caller | Own context window; fully independent |
| **Communication** | Return a result to the caller. Subagents that Claude named when it spawned them can also message each other | Teammates message each other directly |
| **Coordination** | Main agent manages all work | Self-coordination through messages, plus a shared task list for agents that have the Task tools |
| **Token cost** | Lower: results summarized back to main context | Higher: each teammate is a separate Claude instance |

> | Component | Role |
> | **Team lead** | The main Claude Code session that spawns teammates and coordinates work |
> | **Teammates** | Separate Claude Code instances that each work on assigned tasks |
> | **Task list** | Shared list of work items that teammates claim and complete |
> | **Mailbox** | Messaging system for communication between agents |

> Each agent's mailbox is a JSON file at `~/.claude/teams/{team-name}/inboxes/{agent-name}.json`.

> Task claiming uses file locking to prevent race conditions when multiple teammates try to claim the same task simultaneously.

> Agent teams don't isolate teammates in worktrees, so partition the work so each teammate owns a different set of files.

## Claude Code：Projects

https://code.claude.com/docs/en/claude-projects

> A project is one ongoing conversation where Claude coordinates a stream of related work for you. You tell it what needs doing and it starts a thread for each task.

> Threads run in parallel, and you can check on them and steer them from your phone. Each one is a cloud session unless you let Claude run it on your computer.

> **The project conversation**: one long-running session where Claude acts as the Project coordinator. In that role, Claude takes what you send, decides what becomes a thread, and keeps track of every thread it started. It sees what threads report back, not every step they take.

> **Threads**: the workers. Each is a separate session with its own context window that does one piece of work and reports back to the conversation when it finishes.

> Cloud threads don't pick up anything from the Claude Code setup on your own machine.

## OpenAI Codex：Subagents 与 thread 控制

https://learn.chatgpt.com/docs/agent-configuration/subagents

> ChatGPT and Codex can run subagent workflows by spawning specialized agents in parallel and then collecting their results in one response.

> Current Codex releases enable subagent workflows by default.

> ChatGPT or Codex handles orchestration across agents, including spawning new subagents, routing follow-up instructions, waiting for results, and closing agent threads.

> When many agents are running, Codex waits until all requested results are available, then returns a consolidated response.

> Use `/subagents` in the CLI to switch between active agent threads and inspect the ongoing thread.

> The app surfaces each subagent thread so you can inspect its work and the summary returned to the main chat.

> Because each subagent does its own model and tool work, subagent workflows consume more tokens than comparable single-agent runs.

> Be more careful with parallel write-heavy workflows, because agents editing code at once can create conflicts and increase coordination overhead.

## OpenAI Codex：配置项

https://learn.chatgpt.com/docs/config-file/config-reference

> `agents.max_concurrent_threads_per_session` | `number` | Maximum number of spawned-agent threads that can be open concurrently, excluding the primary thread. When unset, Codex chooses the default.
> `agents.max_threads` | `number` | Legacy alias for `agents.max_concurrent_threads_per_session`.

## OpenAI Codex：changelog 条目

https://learn.chatgpt.com/docs/changelog

> Resume idle V3 workers with `send_message`
> Require V3 workers to report results with `send_message`
> Capture sender context for `codex_app.create_thread` deliveries

## OpenAI codex Discussion #69040：独立顶层 session 之间没有内置 P2P

https://github.com/openai/codex/discussions/69040

> There is no built-in peer-to-peer messaging between independent top-level Codex sessions on the same machine right now — standalone sessions are isolated from each other.

> 1. **Use in-session subagents (if one parent session can own the work)** Instead of running separate top-level sessions, a single Codex session can spawn parallel subagents/threads (configurable via `agents.max_threads` in `~/.codex/config.toml`) and coordinate their results from the parent thread.
> 2. **Connect independent sessions to a shared local MCP server (closest to session-to-session messaging)** ...
> 3. **Shared coordination file + `git worktree`s (lightweight handoff)** ...
> 4. **External orchestrator via `codex app-server` or `codex exec`** ...
