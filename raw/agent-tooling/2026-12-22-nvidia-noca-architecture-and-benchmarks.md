# NVIDIA Open Computer Agent (NOCA): Architecture, Security Controls, Controllers, and Benchmarks

> Source: https://github.com/NVIDIA/NOCA (`README.md`, `docs/architecture.md`, `docs/controllers.md`, `agent/docs/architecture.md`); https://arxiv.org/abs/2612.29645; https://docs.nvidia.com/noca/docs/overview
> Collected: 2026-12-22
> Published: 2026-12 (paper arXiv:2612.29645, repository snapshot 2026-12-22)

## Identity & Snapshot (2026-12-22)

- Repository: `NVIDIA/NOCA` (Python + Go, Apache-2.0 for NVIDIA-authored code, `7,747` stars, `716` forks, updated `2026-12-22`).
- Paper: *NVIDIA-Labs Open Computer Agent (NOCA): Secure, Scalable Computer Use*, `arXiv:2612.29645` (Li et al., 2026).
- Positioning (`README.md`): "NOCA is an experimental toolkit for researchers studying secure computer use by AI agents across desktop applications, browsers and terminals. Use it to run a task on an isolated target machine, vary the models used for planning and execution, and inspect tool approvals, recorded actions and outcomes."
- Headline capability: "Run AI agents across multiple desktops from one terminal" (example experiment runs `8` VMs, `8` sandboxes, and `8` tasks in parallel from one terminal).

## Three-Layer System Architecture (`README.md`, `docs/architecture.md`, `agent/docs/architecture.md`, `docs/controllers.md`)

1. **NOCA CLI & Control Plane (Go / Cobra + Bubbletea TUI)**
   - Provisions and manages exactly one `OpenShell v0.1.4` gateway (`ownership: owned`, manifest-first launchd/systemd user service, TLS/mTLS RPC authorization, bearer tokens, JWT signing keys).
   - Creates and manages OpenShell sandboxes running the container image `ghcr.io/nvidia/noca`, verifying container digests with **Cosign** (`security/cosign.pub`) before creation.
   - Provisions target VMs via **Multipass** (cloning a stopped `noca-vm-base` Ubuntu Xfce image and rotating SSH/VNC/service credentials per clone) or registers external **BYOVM** targets over SSH; installs target service archives verified with **Ed25519** manifests (`security/service-package-signing-public.pub`).
   - Operates the **NOCA Model Router** (with optional NeMo Guardrails input checks), keeping model provider credentials out of the agent sandbox.
   - Tracks single active task per sandbox in `~/.noca/sandboxes.yaml` and provides `noca task start/stop/status/view/send` plus Lite mode direct controller access without a model.

2. **Sandboxed Agent Runtime (`noca-agent`, Python / Pydantic AI)**
   - Runs inside an NVIDIA OpenShell sandbox (filesystem and network runtime controls); does not host the target desktop itself.
   - Role separation managed by a deterministic **Orchestrator** backed by a local **SQLite** store + artifact files:
     - **Planner**: proposes a typed DAG plan (steps, tool profiles, dependencies); Orchestrator validates and rejects unknown refs or cycles.
     - **Executors**: run steps sequentially or in parallel (serializing steps that conflict on the target) using computer, browser, terminal, or MCP tools.
     - **Assessor**: checks whether every requirement in the user request is supported by evidence; models never mark a task complete on their own — only the Orchestrator transitions a task to `succeeded` after checks pass.
   - Task state machine (`planning`, `running`, `pausing`, `paused`, `awaiting_input`, `interrupted`, `succeeded`, `failed`, `stopped`) survives process crashes and supports pause, human approval/feedback (`respond` + `resume`), and `replan` reusing verified work.
   - Model routing: planning/assessment and execution can use separate OpenAI-compatible endpoints (no bundled model weights). Also ships an optional third-party Codex CLI harness (`3p_agents/codex/`).

3. **Target Machine HTTPS Controllers (3 Independent FastAPI Processes)**
   - **Computer controller (`HTTPS :8000`)**: discovers UI roots, retains visual + semantic accessibility observations (platform guides cover Linux AT-SPI, Windows UIA, and macOS AX), and submits **state-bound actions** keyed by `state_id` (addressing interface drift between observation and action) with idempotency tracking.
   - **Browser controller (`HTTPS :8001`)**: manages browser sessions, inspects state, interacts via DOM indices, tracks tabs/clipboard/downloads.
   - **Terminal controller (`HTTPS :8002`)**: serializes commands through one persistent shell with async `operation_id` tracking and file operations.

## Benchmark Results (`README.md`, model-dependent)

| Benchmark | Model | Tasks | Metric | Result |
| --- | --- | ---: | --- | --- |
| OSWorld 1.0 | Claude Opus 5.5 | 360 | Full success (partial credit) | 88.1% (90.8%) |
| OSWorld 2.1 | Claude Opus 5.5 | 108 | Full success (partial credit) | 44.4% (83.0%) |
| WebArena-Verified | Claude Opus 5.5 | 678 of 812 | Pass rate | 76.4% |
| MyPCBench | Claude Opus 4.8 | 184 | Perfect tasks | 63.6% |
| MyPCBench | GPT-5.6-sol | 184 | Perfect tasks | 60.3% |
| WeaveBench | Claude Opus 4.7 | 114 | Pass rate (score >= 0.80) | 42.1% |

- Example recorded trace (`OSWorld 2.1`, photo colour-grading task `061`): `score: 1.0`, `predictions: 25`, `terminal_commands: 7`, `used_requests: 27`.
- Additional showcase demos: street-photo geolocation via Street View, multi-leg train booking, 3D CAD reconstruction in SolveSpace from video, Overleaf co-author comment resolution, KiCad schematic/PCB heart-rate monitor fix.

## Explicit Security & Operational Boundaries (`docs/architecture.md`, `docs/controllers.md`)

- "Sandbox isolation does not isolate effects performed by controllers on that [target machine]" — blast-radius containment relies on the target machine itself being an isolated VM rather than your daily workstation.
- "An HTTP success, running process, or accepted operation is not proof of the desired application effect."
- Computer observations and idempotency results are bounded, memory-resident data; browser sessions and terminal operation records are also lost on controller service restart (files and application effects survive).
- Target desktop requires an active interactive desktop session (SSH alone is insufficient; AT-SPI requires desktop session D-Bus).
