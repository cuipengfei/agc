# Apache Software Foundation in the Agentic Era: Initiatives, Incubating Projects, Legacy Evolutions, and Adoption Snapshot

> Source: https://incubator.apache.org/projects/; https://rai.apache.org/; https://rai.apache.org/strategy.html; https://rai.apache.org/projects.html; https://tooling.apache.org/atr-2026.html; https://www.apache.org/foundation/board/minutes/Responsible_AI.html; https://www.apache.org/legal/generative-tooling.html; GitHub repositories under `org:apache` (`magpie`, `maka`, `burr`, `hamilton`, `ossie`, `casbin`, `casbin-gateway`, `flink-agents`, `gravitino`, `gravitino-mcp-gateway`, `polaris`, `tvm-tirx`, `doris`, `doris-mcp-server`, `doris-skills`, `doris-cli`, `pinot`, `skywalking-mcp`, `skywalking-ai-sessionizer`, `iotdb-mcp-server`, `echarts-mcp`, `solr-mcp`, `drill-mcp`, `asterixdb-mcp`, `openserverless-mcp`); https://cwiki.apache.org/confluence/spaces/INCUBATOR/pages/446070971/Maka+Proposal; https://cwiki.apache.org/confluence/spaces/INCUBATOR/pages/451974017/AegisProposal; https://cwiki.apache.org/confluence/spaces/INCUBATOR/pages/430408796/OssieProposal; https://ossie.apache.org/ecosystem/; https://flink.apache.org/2026/06/19/apache-flink-agents-0.3.0-release-announcement/; https://polaris.apache.org/tools/polaris-mcp-server/
> Collected: 2026-12-22
> Published: 2025-04 to 2026-12 (multi-source snapshot)

## 1. ASF Foundation-Level AI Infrastructure, Governance, and Legal Policy

### Responsible AI Initiative (`https://rai.apache.org/`)
- Strategy (`https://rai.apache.org/strategy.html`): Four-layer architecture — Workloads (security scans, issue triage, CI/CD review) -> Agents (project contributions, agent workbench, MCP federation) -> Services (metered gateway `llm.apache.org`, advisor) -> Models (frontier providers under enterprise terms + ASF-hosted models for sensitive material so content never leaves ASF infrastructure).
- Projects & services (`https://rai.apache.org/projects.html`):
  - `llmao` (`llm.apache.org`): free multi-model access for ASF Projects and their communities (ASF credentials required), metered per committer and charged to their project's Foundation-allocated budget.
  - `Governor`: ASF's agent workbench (fork of `Gofannon` with blessing from the AI Alliance); supports persistent agent runs that can be replayed, stopped, and re-attached, with ASF sign-in and secret redaction.
  - `Magpie`: AI-assisted infrastructure and framework for managing open-source repositories.
  - `Sourcelume`: AI model training data provenance tracking and verification tool.
  - `ASF Project Security Scanning & Triage program`: AI-powered large-scale security scans across dozens of ASF Projects and hundreds of repositories.
- Tooling transition & scale (`https://tooling.apache.org/atr-2026.html`):
  - Apache Trusted Releases (ATR) came out of beta on `2026-12-01`; `28` Apache projects published releases through ATR (15 for the first time in November 2026, handling `14%` of all ASF releases that month vs `<4%` early in the year).
  - August 2026: Security scans run across `230` ASF repositories with ASF Security; agent-driven audits hardened ATR against OWASP ASVS and ran against nearly `30` other ASF codebases.
  - November 2026: Tooling's initial AI infrastructure (self-hosted model gateway and agent workbench) moved to the Responsible AI Initiative.
- Board governance history (`https://www.apache.org/foundation/board/minutes/Responsible_AI.html`):
  - `2026-06-17`: Special order to create the Responsible AI Executive Committee tabled.
  - `2026-07-15`: Special order to create the Responsible AI Executive Committee **not approved**.
  - `2026-07-22`: Board appointed Jeff Genender by resolution.
- Legal Generative Tooling Guidance (`https://www.apache.org/legal/generative-tooling.html`):
  - Cites U.S. Copyright Office guidance (2023-03-16) and Part 2 report (`January 2025`): purely AI-generated output is not copyrightable; human-selected/arranged/modified portions may be copyrightable case by case, and prompts alone are generally not sufficient.
  - Clarifies ICLA Section 7 (submitting third-party work with complete source details) is not a practical route for AI-generated material because source details are generally not knowable.
  - Under ICLA Section 4, contributors must verify the AI tool's terms of use do not conflict with the Open Source Definition and grant sufficient rights to contribute output under Apache-2.0.

### Apache Magpie (`https://github.com/apache/magpie`)
- Status (`MISSION.md`): Established directly as an Apache Top-Level Project by ASF Board resolution on `2026-06-17`. Motto: "Give maintainers time back, so they can do what matters."
- GitHub snapshot (`2026-12-22`): `179` stars, `157` forks, `95` open issues, Python.
- Scope & design (`README.md`, `MISSION.md`):
  - Curated skill plugins and safety framework for existing agents (Claude Code, Codex, Antigravity, Copilot, Pi, Goose) handling issue/PR triage, code review, contributor mentoring, drafting fixes, and end-to-end security report/CVE handling.
  - Core guardrails: "Nothing is sent in your name" (every comment, email, label, and PR is drafted by the agent and posted by a human; no autonomous mode); filesystem and network sandbox + credential-stripped environment + deterministic shell command guard before reading real repo content; Apache-2.0, vendor-neutral, opt-in telemetry off by default.
  - Ships `/magpie-utilities:prepare-for-agents` to audit and prepare repositories for agentic contributions (root `AGENTS.md`, skill token budgets `~0.2–2.0k` tokens per family, hooks, AI disclosure docs).
  - Maturity: explicitly states "Magpie is currently in development for ASF projects + Python Core team friendlies. Testers welcome!"
  - Disambiguation: unrelated to the third-party Antigravity bridge tool also named Magpie (`@magpie-community/opencode-agy-cli-auth`).

## 2. Incubating Agent-Era Projects (2025–2026)

- **Apache Maka (Incubating)** (`https://github.com/apache/maka`, `https://incubator.apache.org/projects/maka.html`, `Maka Proposal`):
  - Entered incubation `2026-08-13` (Champion: Zili Chen; core initiator: Jie Wen / `jackwener`, PMC member of Arrow/DataFusion/Doris; repo created `2026-05-27`).
  - GitHub snapshot (`2026-12-22`): `6,123` stars, `609` forks, `334` open issues, Rust; latest ASF release `0.3.0 (incubating)`.
  - Evolved from initial TypeScript/Electron proposal architecture to a single Rust Runtime Host with zero Electron: native AppKit (macOS), Direct2D (Windows), GTK4 (Linux), native UIKit (iOS), terminal graphical workbench, and self-hosted Web.
  - Records every model message, tool call, tool result, permission decision, and termination event in an append-only SQLite log for crash recovery and replay. Supports Baka action queue, 6 IM bridges (WeChat, Feishu, DingTalk, Slack, Discord, Telegram), Git worktree parallel workers, OS sandboxes (Seatbelt, bubblewrap, Microsoft MXC), 70+ model providers, MCP, ACP v1/v2, and driving external Claude Code, Codex, and Antigravity sessions.
- **Apache Burr (Incubating)** (`https://github.com/apache/burr`) & **Apache Hamilton (Incubating)** (`https://github.com/apache/hamilton`):
  - Entered incubation `2025-05-24` (`Burr`) and `2025-04-12` (`Hamilton`) from DAGWorks.
  - GitHub snapshot (`2026-12-22`): `apache/burr` `2,619` stars / `241` forks (Python); `apache/hamilton` `2,658` stars / `256` forks (Python/Jupyter).
  - `Burr`: lightweight in-process Python framework expressing AI agent workflows and simulations as observable, replayable action-driven state-machine graphs with self-hostable UI and OpenTelemetry integration.
  - `Hamilton`: lightweight in-process Python framework for defining, executing, and observing DAGs from dataframe/ML pipelines to LLM API workflows.
- **Apache Ossie (Incubating)** (`https://github.com/apache/ossie`, `https://ossie.apache.org/ecosystem/`, `OssieProposal`):
  - Formerly Open Semantic Interchange (OSI, launched September 2025 by Snowflake et al.); entered ASF Incubator `2026-06-19`.
  - GitHub snapshot (`2026-12-22`): `3,035` stars, `422` forks, `171` open issues (`apache/ossie-converters`: `122` stars).
  - Defines a vendor-neutral JSON/YAML specification across 4 layers (Model Definition, Relational Query Interface draft, Wide Table Query Interface draft, Ontology) so BI tools, databases, and AI agents share consistent metric/dimension definitions.
  - Adoption: proposal states OSI is actively implemented in production by Snowflake, Salesforce, Dremio, and dbt Labs; Databricks publicly committed to Ossie's vision; working group participants include Cloudera, Dataiku, Denodo, GoodData, Metabase; Apache Gravitino 2.0 integrated Ossie models. Spec itself is still early (`0.1.x`, no first ASF release yet).
- **Apache Casbin (Incubating)** (`https://github.com/apache/casbin`) & **Casbin Gateway** (`https://github.com/apache/casbin-gateway`):
  - Casbin entered incubation `2026-02-07` (`apache/casbin`: `20,561` stars, Go).
  - `apache/casbin-gateway` (`657` stars, `76` forks, Go): local/team gateway for 20+ coding agents (Claude Code, Codex, Cursor, Gemini CLI, OpenCode, Pi, etc.) routing to `44` model vendors behind one endpoint, tracking per-agent permissions, prompts, spend, and probing endpoints for API authenticity (grading resellers `A–F` to detect swapped models or fake cache hits).
- **Aegis MCP Governance Gateway (Incubator Proposal — under discussion)** (`https://cwiki.apache.org/confluence/spaces/INCUBATOR/pages/451974017/AegisProposal`):
  - Not yet accepted into the Incubator as of `2026-12-22`. Proposes a fail-closed MCP governance gateway in front of Apache data and streaming engines (tool exposure control, per-caller auth/scope, approval for destructive ops, SSRF/injection defense; also discussed alongside Apache Knox as an `/ext` extension).

## 3. Legacy ASF Flagships Adapting to Agents

- **Apache Flink Agents** (`https://github.com/apache/flink-agents`):
  - `510` stars, `200` forks, Java/Python. Released `0.1.0` (`2025-10-15`), `0.2.0` (`2026-02-06`), `0.3.0` (`2026-06-19`); `pom.xml` on main is `1.0-SNAPSHOT` targeting Flink `2.3.1`, Kafka `4.0.0`, Fluss `0.9.0-incubating`.
  - Unifies Flink stream processing (scale, low latency, fault tolerance, state management) with event-driven autonomous agents (LLMs, tools, memory).
- **Apache Gravitino 2.0 + MCP Gateway & Apache Polaris**:
  - `apache/gravitino` (graduated `2025-05-21`, `3,517` stars, `1,033` forks): `v2.0.0` (late 2026, 1,300+ commits from 86 contributors since 1.3.0) adds Apache Ossie semantic models and ontologies exposed through a unified Gravitino MCP server.
  - `apache/gravitino-mcp-gateway` (`4` stars, `9` forks, Python, beta): OAuth/SSO gateway (Okta/Keycloak/Entra ID, RFC 8628/9728/8693), AES-256-GCM encrypted per-server credentials, per-server tool filtering, audit logs, Prometheus metrics.
  - `apache/polaris` (graduated `2026-02-18`, `2,150` stars): Iceberg catalog with official Python Polaris MCP Server (`https://polaris.apache.org/tools/polaris-mcp-server/`).
- **Apache TVM TIRx** (`https://github.com/apache/tvm-tirx`):
  - `136` stars, `56` forks, Python/C++/Rust; blog post published `2026-11-03`.
  - Premise: "We believe that, in the future, all GPU kernels will be developed, optimized, and verified by AI agents." Replaces monolithic compiler layers with a minimal, stable core IR and dynamically extensible Python/C++/Rust foundation for agent-authored kernel optimization and verification.
- **Apache Doris & Pinot Agent Ecosystem + ASF MCP Server Wave**:
  - `apache/doris` (`16,340` stars) and `apache/pinot` (`6,189` stars) repositioned descriptions as real-time analytics/hybrid-search databases for AI agents.
  - `apache/doris-mcp-server` (`363` stars, Python, v1.0 moved from flat tools to 8 domains and 55 progressively disclosed child capabilities); `apache/doris-skills` (`58` stars, `SKILL.md` skills covering both cluster ops like `doris-best-practices`, `doris-debug`, `doris-profile-reader` and repo dev workflows `develop-with-evidence`, `doris-pr-description`, `doris-repo-review`); `apache/doris-cli` (`18` stars, Rust, "Agent Doris CLI").
  - Other official MCP repos under `org:apache` show wide adoption variance: `echarts-mcp` (`89` stars), `skywalking-mcp` (`43` stars), `iotdb-mcp-server` (`40` stars), `solr-mcp` (`24` stars), `axis-axis2-c-core` (`16` stars, added MCP), `sling-org-apache-sling-mcp-server` (`3` stars), `drill-mcp` (`2` stars), `openserverless-mcp` (`1` star), `asterixdb-mcp` (`0` stars).
  - Early MCP security vulnerabilities disclosed in 2026: `CVE-2026-34476` (Apache SkyWalking MCP `0.1.0` SSRF) and `CVE-2026-154815` (Apache IoTDB MCP Server `0.3.0` before `0.4.0`, Incorrect Authorization).
- **Apache SkyWalking AI Sessionizer** (`https://github.com/apache/skywalking-ai-sessionizer`):
  - `8` stars, `5` forks, Go. Conversation-level observability assembling fragmented traces/logs/transcripts into a durable `Conversation -> Segment -> Session -> ExecutionStream (main/child) -> Context epoch -> Talk -> Run -> Step` model with explicit evidence qualifications (`observed_replayable`, `observed_report_only`, `proposed`, `unavailable`). Only Claude Code adapter is implemented; Codex is planned.
