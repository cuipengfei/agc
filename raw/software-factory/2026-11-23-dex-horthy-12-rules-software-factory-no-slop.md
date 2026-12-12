# 12 Rules for a Software Factory That Doesn't Ship Slop — Dex Horthy, Factory

> Source: https://www.youtube.com/watch?v=-NFMsM2y0Vk (AI Engineer channel; talk page: https://ai.engineer/talks/-NFMsM2y0Vk-12-rules-software-factory-that-doesnt-ship)
> Speaker: Dex Horthy (former HumanLayer CEO/co-founder, joined Factory)
> Published: 2026-11-23
> Collected: 2026-12-12
> Duration: 20:24

## Slop Code Bench & Quality Signals

- `[00:01:12–00:01:30]` Slop Code Bench (University of Wisconsin lab, Gabe Waransky): "very unsaturated benchmark you know GPT 5.5 got a 15% Astra I think scored 16.3".
- `[00:01:32–00:01:42]` Faros study: "30% of PRs merging without review longer comments more comments more incidents per PR more bugs per developer".
- `[00:07:05–00:08:50]` Benchmark tests evolving a codebase over checkpoints rather than one-shot clones. Metrics include cyclomatic complexity, lines per symbol, percentage of functions with high complexity, and 200 custom rules (50 traditional rules + ~150 rules derived by comparing AI-generated code against pre-AI repos). Also tests designing good libraries and interfaces.
- `[00:08:25–00:08:52]` Observed regression in newer models over 6 months: "Claude and GLM are now writing Python 3 in Python 2 style so we have uh you know percent s uh format strings are back and they will not use frrs by default anymore" (f-strings).

## Software Factories & Pressure Model

- `[00:02:15–00:04:00]` "software factories is just good engineering"; pre-AI workflow (tracker -> build -> tests -> PR -> review -> CI/linters -> canary/feature flags -> monitoring) has been around for 30 years; agentic version replaces "someone builds the thing" with "an agent builds the thing".
- `[00:04:08–00:05:10]` Forward pressure (what causes work to start, e.g., routing feature requests or 3 a.m. incidents directly into PRs) paired with back pressure (agentic code review, agentic testing, CI/CD, linters, formal verification / Lean checks) lets agents hill-climb before humans step in.

## 12 Practices for Software Factories

1. `[00:06:00]` Forward pressure + back pressure instead of vague loops.
2. `[00:06:25]` Know your enemy: unattended models do not maintain or improve codebase quality over time; if a system must remain maintainable in 3 or 6 months, keep human understanding.
3. `[00:09:20–00:10:55]` Plan before you build by "expected pain" = likelihood of future change x difficulty to change (yolo button colors; align carefully on database schemas).
4. `[00:10:58–00:11:22]` Align visually: published `show me` skill (~40,000 installs) generating HTML mockups, tables, and charts instead of walls of text.
5. `[00:11:23–00:11:36]` Help agents test their work: provide screenshots, browsers, videos, curl, and build/run/test environments.
6. `[00:11:37–00:12:08]` Fight slop with lint rules: Cloudflare principal engineer Dylan Moy's `Anti-Slop` TypeScript repo (~100 rules), Factory ESLint plugin, and Python quality rules from Slop Code Bench.
7. `[00:12:10–00:12:20]` Slop is a tool: vibe coding prototypes, side projects, or experiments behind a feature flag does not require every line to be perfect.
8. `[00:12:21–00:12:34]` Feature flagging system (PostHog, Statsig, LaunchDarkly) so changes are validated against real performance.
9. `[00:12:35–00:12:39]` Compound over time: eval everything and learn from past sessions.
10. `[00:12:40–00:13:24]` Unify your forge: centralize code, designs, and decisions instead of pasting agent answers back and forth in Slack.
11. `[00:13:25–00:14:18]` You can't buy everything: VMs, harnesses (e.g., OpenCode, Pi), and control-plane building blocks can be bought or assembled, but "I don't think anyone can sell you verification of your code" across hundreds of engineers and hundreds of repos.
12. `[00:18:18–00:19:15]` Reviewing still matters: "there will always be alpha in reviewing something"; even if humans stop reading most code, they still review plans, designs, or results. Agent reviewers, linters, and verifiers are useful but not sufficient.

## Anti-Slop Manifesto (`https://slopmanifesto.com`)

- `[00:14:39–00:15:25]` Launched with Swix, Philip, and signers including people from ZoomInfo, xAI, and OpenAI. Five values: outcomes over outputs; understanding over speed; our own thinking over a model's first draft; better work over easier work; improving the system over patching outputs.
- `[00:15:40–00:16:58]` Definition: "slop is when we put less effort into producing something than we ask their consumer on the other end to spend understanding it". Cost asymmetry: producing a 1,000-line PR or a 10-page doc approaches zero while review cost stays constant. Compounding effect: "the more slop sits in our knowledge base in chat in code the more of it the next agent reads and copies".
- `[00:17:45–00:18:12]` Commitments: own intent, taste, and consequences; disclose and review agent-written outputs before sending; push back kindly and ask senders to review slop first.
