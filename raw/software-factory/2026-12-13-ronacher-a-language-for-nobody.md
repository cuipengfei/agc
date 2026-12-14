# A Language For Nobody — Armin Ronacher

- Source: https://lucumr.pocoo.org/2026/12/13/a-language-for-nobody/
- Author: Armin Ronacher
- Published: 2026-12-13
- Collected: 2026-12-14

## Core Excerpt & Verified Claims

Earlier in the year Ronacher wrote about what a language for agents might look like, guessing it would borrow heavily from Go and effect systems. Ten months later, he argues the industry has moved straight past humans designing languages for agents to agents building languages for agents.

### Early Winners: Go to Rust

- While Go had a clear benefit last year, recent months saw a major move toward Rust.
- Citing Kately Lesse from Anthropic on *The Pragmatic Engineer*: Anthropic moved their Python API server (including the messages API) to Rust mostly automated, without knowing Rust, passing over Go (which they previously picked as a fast, human-friendly middle ground).
- Why Rust wins for agents: Rust's type system and borrow checker provide far more pre-run verification, allowing agents to write mostly safe code.
- Pain point: Rust's compilation model causes slow compile times and massive disk usage, which becomes a major bottleneck in high-concurrency agentic workflows.

### Compiler Slop

- Frustration over Rust compile times and disk footprint triggered an explosion of "slopforks" of Rust's compiler built with software factories: `Relax`, `rustd`, `blaze`, and others (mostly by people with no compiler or language design background, per Ronacher's observation).
- Notable teams also joined: Astral's `Ohm` experiment on GitHub is a traditional fork of the Rust toolchain with agents hillclimbing for faster compile times and lower disk space — it compiles more than twice as fast (`>2x`) and uses about half (`~50%`) the disk space.
- Upstream Rust's relationship to AI is complicated; most maintainers are skeptical, and upstream improvements cannot match the pace of an army of agents.

### Language Slop & Oracle Hillclimbing

- Kit Langton from Anomaly announced `Blood` in November 2026, aiming to replace Rust for Anomaly's uses.
- Described traits (with Ronacher's explicit caveats `apparently` / `supposedly` and noting Anomaly's strong, absurdist marketing): types effects, apparently stores code in SQLite, has no `unsafe`, apparently initially built in under 12 hours, now supposedly has 35k commits, and is already used to ship command-line tool replacements (`fd`, `du`, `jq`, `awk`).
- Why this works: abundant oracles. Agents can build/improve a language while compiling tools like `ripgrep` against the original Rust implementation and test suite, hillclimbing for compile and token efficiency against a known good reference.
- Related oracle rewrites:
  - Astral had Codex write a CPython bytecode compiler in Rust that emits identical output on the top 10,000 PyPI packages.
  - Ronacher built a non-GPL implementation of `lineread` by running against a `readline` binary to generate a large test suite and implementing against it.

### Agent vs Human Code Aesthetics

- Ronacher previously called Astra's code objectively bad from a human perspective, yet Astra tops `SlopCodeBench`. Astra optimizes for token efficiency and agents rather than human readers.
- `Astra 6.3` is an amazing model, but its generated code still "looks repulsive" to humans and would face opposition if committed to a traditional codebase.
- Ronacher expects no return to the old style: this is not a training bug, it is what code looks like when written for agents.
- Result: a schism between people writing code for humans, people having agents write code they never read, and a vanishing middle ground.

### What Happens to the People?

- Human-made languages (Python, Rust) had multi-decade shelf lives and fun, open communities that created mentorship and friendships; Ronacher doubts humans will apply the same care to purely machine-made languages.
- Existing communities are taking sides: Zig banned LLM contributions while its most prominent user, Bun, moved to Rust; Rust sits in the middle and does not feel welcoming enough to AI-first builders.
- Historically long shelf life and community mattered because maintenance was hard; now building your own language or betting on someone's slop language that may not be supported in two years can be economically worth it as long as you can migrate off — risking becoming "a language community of one."
- Open ending: human connection may shift away from programming languages/frameworks toward domain-specific AI software engineering communities, or traditional languages and communities may have a longer shelf life than Ronacher currently assumes.
