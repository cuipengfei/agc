# thesysdev/openui: README, Token Benchmarks & Coding Agent Harness Examples

> Source: https://github.com/thesysdev/openui (GitHub API metadata, README.md, examples/harnesses/pi/README.md, examples/examples.json)
> Collected: 2026-12-06
> Published: Unknown

## Repository Metadata (2026-12-06 Snapshot)

- Repository: `thesysdev/openui`
- Description: The Open Standard for Generative UI
- Homepage: `https://www.openui.com`
- License: MIT License
- Language: TypeScript
- Stars: 17,877; Forks: 1,279
- Created: 2024-12-02; Pushed: 2026-12-05
- Topics: `ag-ui`, `agent`, `agents`, `ai`, `generative-ui`, `javascript`, `langchain`, `llm`, `mastra`, `react`

## Overview & How It Works (from README.md)

OpenUI is a full-stack, framework-agnostic Generative UI framework built around a compact, streaming-first language. A framework-agnostic core powers first-party runtimes for React, Vue, Svelte, and Angular, and React additionally ships built-in component libraries and ready-to-use chat interfaces. OpenUI Lang uses up to 67% fewer tokens than JSON.

At the center of OpenUI is **OpenUI Lang**: a compact, streaming-first language for model-generated UI. Instead of treating model output as only text, OpenUI lets you define components, generate prompt instructions from that component library, and render structured UI as the model streams.

Flow:
1. Define or reuse a component library.
2. Generate a system prompt from that library.
3. Send that prompt to your model.
4. Stream OpenUI Lang output back to the client.
5. Render the output progressively with Renderer.

Core capabilities:
- OpenUI Lang: compact language for structured UI generation designed for streaming output.
- Built-in component libraries: charts, forms, tables, layouts, and more, ready to use or extend.
- Prompt generation from your component library: generate model instructions directly from allowed components.
- Streaming renderer: parse and render model output progressively in React, Vue, Svelte, or Angular as tokens arrive.
- Browser bundle for CDN, iframe, and no-build embeds; React Email for email generation and HTML export; LangChain/LangGraph integration streaming OpenUI through AG-UI; A2UI v1.0 protocol client; OpenClaw OS plugin (`@openuidev/openclaw-os-plugin`) for serving OpenUI-powered OpenClaw workspaces.
- Agent Skill (`thesysdev/skills` `--skill openui`) for AI coding assistants (Claude Code, Codex, Cursor, Copilot, etc.) to scaffold, build, and debug Generative UI apps using OpenUI Lang.

## Token Efficiency Benchmarks (Project Self-Reported, README.md)

Measured with `tiktoken` (GPT-5 encoder). OpenUI Lang vs two JSON-based streaming formats across seven UI scenarios:

| Scenario | Vercel JSON-Render | Thesys C1 JSON | OpenUI Lang | vs Vercel | vs C1 |
| --- | ---: | ---: | ---: | ---: | ---: |
| simple-table | 340 | 357 | 148 | -56.5% | -58.5% |
| chart-with-data | 520 | 516 | 231 | -55.6% | -55.2% |
| contact-form | 893 | 849 | 294 | -67.1% | -65.4% |
| dashboard | 2247 | 2261 | 1226 | -45.4% | -45.8% |
| pricing-page | 2487 | 2379 | 1195 | -52.0% | -49.8% |
| settings-panel | 1244 | 1205 | 540 | -56.6% | -55.2% |
| e-commerce-product | 2449 | 2381 | 1166 | -52.4% | -51.0% |
| TOTAL | 10180 | 9948 | 4800 | -52.8% | -51.7% |

## How OpenUI Compares (Project Self-Reported Table, README.md)

| Feature | OpenUI | json-render (Vercel) | A2UI (Google) | CopilotKit OpenGenUI |
| --- | ---: | ---: | ---: | ---: |
| Tokens | 1x | 3x | 3x | 4x |
| Latency (60 tok/s) | 4.9s | 14.2s | 14.2s | ~20s |
| Streaming | Yes | Yes | Yes | Partial |
| Consistent output | Yes | Yes | Yes | No |
| Components | Library + custom | Library + custom | Custom only | None |
| Multi-platform | Web, mobile, email | Web, mobile, PDF, email, video | Web, iOS, Android | Web |
| Built-in data fetching | Yes | No | No | No |
| Chat UI included | Yes | No | No | Yes |

## Coding Agent Harness Examples (`examples/harnesses/` & `examples/examples.json`)

- **Pi Harness** (`examples/harnesses/pi`, featured): "A generative-UI frontend where you chat with the **Pi coding agent** and get **generative UI** answers — live React components instead of plain markdown — rendered with OpenUI." Embeds `@earendil-works/pi-coding-agent` SDK with real `read` / `bash` / `edit` / `write` tools operating on a chosen workspace, bridged via a local Next.js browser app (`http://localhost:3000`). Example prompts include rendering a live card summarizing directory files or running `read` on `package.json` with a tool card.
- **Grok Build** (`examples/harnesses/grok-build`): "Grok Build coding sessions rendered with OpenUI Cloud."
- **HTML artifact** (`examples/miscellaneous/html-artifact`): "Sandboxed HTML artifacts as an OpenUI capability."
- **OpenClaw OS** (`@openuidev/openclaw-os-plugin` / `thesysdev/openclaw-os`): OpenUI-powered workspace plugin for OpenClaw where agent outputs render as interactive apps, charts, and tables instead of scrolling text.
