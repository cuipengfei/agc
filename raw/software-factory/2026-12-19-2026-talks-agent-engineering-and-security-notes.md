# 2026 软件工程大会精选摘录：Coding Agent 工程约束、规模化实践与安全实测

> Source: Tech Talks Weekly 2026 Top 100 榜单（https://www.techtalksweekly.io/p/100-most-watched-software-engineering-db8）及各演讲大会日程、讲者博客与公开报道汇总（非视频逐字字幕）
> Collected: 2026-12-19
> Published: 2026-12-17

注：因访问 YouTube 触发登录校验，以下各条目均整理自大会官方页面、讲者公开文章、开源仓库及技术媒体现场报道，未提取视频原始逐字字幕。涉及厂商或研究机构自报指标处均注明口径。

## 1. #7 Dexter Horthy — Everything We Got Wrong About Research-Plan-Implement

- Video: https://youtube.com/watch?v=YwZR6tc7qYg
- Event: Coding Agents Conference (March 2026, Mountain View, CA); Published 2026-03-24; +151k views; 26m46s
- Speaker: Dexter Horthy (CEO & co-founder, HumanLayer)

### Core Critiques & Failure Modes of RPI

- **Outsourcing Thinking**: Teams treated RPI as a way to abdicate deep engineering analysis and architectural ownership to stochastic models rather than maintaining active human oversight.
- **Instruction Budget Overflow**: Cramming too many rules and constraints into prompts degraded agent performance.
- **Magic Word Dependencies**: Over-relying on brittle prompt triggers instead of explicit structural control flow.
- **The Plan-Reading Illusion**: Assuming a massive AI-generated plan means the agent truly understands the codebase. Quote: "A 1,000-line plan contains as many surprises as 1,000 lines of code".
- **Context Degradation**: Long agent sessions degrade past roughly 40%–60% context window utilization (the "dumb zone").

### Evolution: From RPI to QRSPI

- Expanded up to 8 phases: Question, Research, Design, Structure, Plan, Worktree, Implement, PR.
- **Hide the Ticket During Research**: Withhold the raw feature ticket during initial codebase research so the agent gathers objective facts without premature bias or prompt contamination.
- **Front-Loaded Design Alignment**: Conduct structured design discussions before generating a plan.
- **Vertical Slices & Checkpoints**: Execute work in verifiable vertical slices (e.g., mock API -> frontend -> database) rather than giant horizontal layers.
- **Intentional Context Management**: Rely on frequent context compaction and treat sub-agents strictly as context-isolation tools rather than anthropomorphized team roles.

## 2. #11 David Khourshid — Goodbye Slop; Welcome Determinism

- Video: https://youtube.com/watch?v=1rMgw0Q5MgY
- Event: Agent Conf 2026 (Warsaw, September 17–18, 2026); Published 2026-09-22; +99k views; 21m17s
- Speaker: David Khourshid (founder of Stately, creator of XState)

### Key Points

- **Agent Slop & Mega-Prompts**: Packing application rules and control flow into massive mega-prompts and unstructured agent loops ("prompting astrology") wastes tokens, hides compounding errors behind loading indicators, and produces fragile, untestable agents.
- **Determinism at the Core, LLMs at the Edges**: Model fixed business rules, safety boundaries, and workflow orchestration explicitly and deterministically; delegate open-ended generative tasks (such as drafting text) to LLMs.
- **Explicit State Machines & Graphs**: Live demo of an email-drafting and sending assistant using state machines/statecharts (states, events, transitions, guards via XState) turns control flow into a durable, visual, testable artifact.
- **Observability**: Structured state graphs produce inspectable execution traces mapped to specific states and transitions, simplifying failure diagnosis and evaluation.

## 3. #26 Daisy Hollman — How Anthropic uses Claude Code: Agentic Software Engineering at Scale

- Video: https://youtube.com/watch?v=shZgedW15vg
- Event: NDC Copenhagen 2026; Published 2026-08-11; +51k views; 01h00m25s
- Speaker: Daisy Hollman (Member of Technical Staff, Anthropic)

### Key Points

- **Context Window Plateau & KV Cache Constraint**: Context windows have largely stalled around 1M tokens. Naively swapping rules or documentation in and out of context (like an LRU cache) invalidates the KV cache and can make predictions roughly 10x more expensive.
- **Plugin Primitives Scalability**: Compared MCP servers, Skills, Sub-agents, and Hooks. Ranked **Hooks** as the most scalable primitive: they act like programmatic "red squigglies" that dynamically inject context or trigger corrections only when specific events or mistakes occur, avoiding upfront prompt bloat and prefix cache invalidation.
- **Internal Workflows at Scale**: Parallel git worktrees running 20+ concurrent Claude Code sessions; Agent Teams coordinating via a `send-message` tool; `/loop` for cron-like recurring execution; auto mode guarded by safety classifiers; fleet views for monitoring multiple agents.
- **Bottleneck Shift**: Code generation is no longer the bottleneck; focus shifted to automated verification loops and routing information out of agents back into human engineering workflows.

## 4. #6 Ty Smith & Anshu Chadha — Uber: Leading engineering through an agentic shift

- Video: https://youtube.com/watch?v=i1tZN41VKcE
- Event: The Pragmatic Summit 2026; Published 2026-03-10; +159k views; 37m39s
- Speakers: Ty Smith (Principal Engineer) & Anshu Chadha (Director of Engineering), Uber Developer Platform

### Key Points

- **Shift to Asynchronous Peer Programming**: Synchronous Copilot-style completions delivered ~10%–15% velocity gains. Shifting engineers into a tech-lead role delegating multi-step work to background agents reached roughly 84% developer adoption of agentic coding tools, with 65%–72% of code in IDE-based tools being AI-generated and rapid growth in CLI workflows (e.g., Claude Code).
- **Start with Toil (~70% of Initial Workloads)**: Early trust targeted low-risk, well-scoped operational toil: library/Java migrations (via internal tool *Shephard*), documentation updates, routine bug fixes, and boilerplate tests.
- **Internal Agent Infrastructure**: Background agent platform **Minion / Minions** turning bug reports and maintenance tasks into GitHub PRs with agent logging/observability; internal CLI **AIFX**; centralized sandboxed **MCP Gateway** managed by a cross-functional tiger team.
- **Review & Quality Guardrails**: **Code Inbox & U Review** for risk profiling, routing, and filtering low-value AI review comments; **AutoCover** using a critic-engine loop to verify generated unit tests build and meet quality standards.
- **Cost Governance & Non-Attachment**: Heavy frontier-model and background-agent usage drove AI infrastructure costs up roughly 6x since 2024, requiring CFO-level budget alignment, ROI tracking, and model routing. Internal tooling was built as modular abstractions with the expectation that rapid external AI advances would quickly supersede custom internal components.

## 5. #24 Adam Tornhill — AI-Friendly Code: The Missing Link for Speed with Quality

- Video: https://youtube.com/watch?v=ciRTdOIhNCc
- Event: GOTO Copenhagen 2026; Published 2026-11-04; +56k views; 44m42s
- Speaker: Adam Tornhill (Founder & CTO, CodeScene)
- Scope Note: Code Health scores and token overhead figures come from CodeScene's own research studies (vendor research口径).

### Key Points

- **AI Productivity Paradox**: Initial 2x–3x velocity spikes often evaporate within months as complexity, defects, and production incidents surge.
- **Technical Debt Penalty**: Poorly structured codebases drive higher breakage rates and 35%–45% higher token consumption, turning AI tools into "legacy code generators".
- **Code Health Threshold**: On CodeScene's 10-point scale, AI-friendly code starts around 9.5, whereas the average enterprise codebase sits near 5.15.
- **Remediation Loop**: Embed objective automated code-health checks (via MCP) directly into the agent coding and PR loop so agents refactor sub-par code before human review; use structured agentic refactoring to uplift legacy modules before scaling feature generation.

## 6. #34 Simon Willison — Engineering practices that make coding agents work

- Video: https://youtube.com/watch?v=owmJyKVu5f8
- Event: The Pragmatic Summit 2026 (fireside chat with Eric Lui); Published 2026-03-19; +45k views; 28m20s
- Write-up: https://simonwillison.net/2026/Mar/14/pragmatic-summit/

### Key Points

- **Red/Green TDD**: Tests are now cheap because agents write them without complaint; strict Red/Green TDD (write failing test, verify failure, implement until green) serves as a primary guardrail.
- **Execution Loops & Automated Verification**: Reliable agents run closed loops (generate -> execute locally -> inspect errors -> self-correct), including starting local servers and checking endpoints with `curl` or browser tests. Engineers must separate code needing line-by-line review from code treated like an external dependency.
- **Security & Prompt Injection**: Combining private data, untrusted external inputs (third-party repos, GitHub issues, PRs, READMEs), and local shell/tool execution creates severe exfiltration risks; strict sandboxing and minimal autonomous tool permissions are mandatory.

## 7. #31 Greg Kroah-Hartman — Linux in the Land of LLMs & #12 Jason Haddix — Attacking AI

- Video (#31): https://youtube.com/watch?v=_MwMLPmMccs (Open Source Summit Korea 2026; Published 2026-08-28; +46k views; 17m37s; Note: public notes & LWN coverage combine data from OSS Korea 2026 and Kernel Recipes 2026 sister talk *Security in the LLM Age*)
- Video (#12): https://youtube.com/watch?v=j51uMah-3js (NDC Security 2026; Published 2026-03-26; +88k views; 55m49s)

### Kernel Security Reality (#31 Greg Kroah-Hartman)

- **CVE Surge**: LLM-assisted bug hunting quadrupled Linux kernel CVE fix rates to roughly 33 per day; higher CVE counts primarily reflect faster discovery and fixing rather than worsening code quality.
- **Negative Mean Time to Exploit**: The traditional discover -> disclose -> patch -> deploy cycle has collapsed, pushing mean time to exploit into negative territory (estimated roughly -7 days in 2026), meaning adversaries can discover and weaponize flaws before public disclosure or patching.
- **Audit of AI Bug-Hunting Claims (*Mythos*)**: Auditing claims that an AI model (*Mythos*) found 79 Linux kernel vulnerabilities: 24 included nothing beyond a crash, 14 were not bugs at all, 3 contained completely fabricated data, and 15 were already fixed upstream—leaving only a small fraction of genuinely new issues.
- **Public Cloud LLM Leak Risk & Pragmatic Defense**: Feeding non-public security reports or proprietary code into third-party cloud LLMs risks leaking sensitive data. Recommended defense: run local, open-weight LLMs for code analysis and patching assistance, shrink dependency trees, maintain accurate SBOMs, and continuously pull upstream kernel updates.

### Offensive AI Surface & Taxonomy (#12 Jason Haddix)

- **Full Scaffolding Attack Surface**: Real AI attack surface extends beyond single-turn chat prompt injection to agents, RAG pipelines, data stores, APIs, plugins, internal business integrations, and browser/infrastructure scaffolding.
- **PITAX Taxonomy**: Structures prompt injection into four offensive primitives: Intents, Techniques, Evasions (bypassing guardrails/filters/classifiers, demonstrated with *Parseltongue*), and Utilities/Inputs.
- **Key Vectors**: Indirect prompt injection via document ingestion and multimodal inputs (images, QR codes), data exfiltration, injecting JavaScript into AI apps, and abusing over-scoped API keys in agent workflows.
