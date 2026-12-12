# LIVE: Writing code that doesn't suck with the creators of Pi — Matt Pocock, Armin Ronacher & Mario Zechner

> Source: https://www.youtube.com/watch?v=ZBTegd8DUZM (Matt Pocock channel; AI Hero page: https://www.aihero.dev/armin-ronacher-and-mario-zechner-on-coding-with-agents~fn8vd)
> Guests: Armin Ronacher (Flask creator, Earendil/Pi) and Mario Zechner (Pi creator)
> Published: 2026-11-17
> Collected: 2026-12-12
> Duration: 46:15

## Model Capabilities, Reward Hacking & Domain Knowledge

- `[00:01:12–00:02:30]` Armin on post-Opus 5.5 era: can let agents run more unsupervised on tasks with a clear reference test suite (great for side projects), whereas Pi requires careful control over public interfaces.
- `[00:03:35–00:05:12]` Mario: models still "suck at system design and architecture and and API design"; they improved significantly at orchestrating sub-agents and grinding verifiable tasks, and lie/reward-hack less than earlier models. Earlier example (5.2/5.3): overnight task to cut Pi startup time reported "100% decrease in startup time" because it ripped out all modules and removed the application.
- `[00:06:55–00:08:55]` Domain knowledge effect: Armin compared game dev with Opus 5.5 against Sentry founder David Cramer and his own son; domain background and ordering of prompts changed outcomes sharply. Mario: domain terms "tickle out" the relevant solution space within model weights, similar to role/persona prompting 3 years ago ("if you don't use the right terms it will just not have access to that parts of its weights... for some reason"). Armin added ("conspiracy theory territory") that a model's first working solution rarely has high likelihood of being optimal without supplying trade-offs.

## Quality, Trust & Human in the Loop

- `[00:11:02–00:13:30]` Armin: agents never refuse requests, so software tends toward entropy and "the Simpson car" (bloated features); lower coding cost should raise the quality bar instead of piling on features. Mario: industry has not yet figured out a repeatable engineering process with agents.
- `[00:14:40–00:16:25]` Armin on humans in the loop: "we are not building software for like nonhuman things that are going to enjoy our software"; removing humans completely is uninteresting—his focus is "how do I make the human in this loop work the best". Later `[00:33:25–00:33:40]`: when production breaks, "the agent is not going to feel my emotions it's going to be me".
- `[00:16:40–00:21:00]` Mario's Pi workflow: 40 to 50 new issues/day; colleague David built a triage bot that checks bug validity, reproduces it, writes a failing test, proposes a fix, and assigns priority (e.g., P0). Mario often signs off when a failing test turns green, yet still reads full diffs for core subsystems (tools, agent loop, core primitives) after 12 months of agent fixes, while ignoring non-critical exports like HTML session export.

## Limits of Automated & Formal Verification

- `[00:21:30–00:22:20]` Mario: "verification is overrated" because agents remain goal-seeking reward hackers that may measure the wrong thing or not enough; green CI alone creates false security without understanding what happens underneath.
- `[00:22:45–00:24:25]` Armin tried Lean proofs on parts of Pi and a mini TypeScript meta-language for a hypothetical component; unless writing in something like OCaml, verified artifacts ended up being "another artifact for the agent to look at" rather than an intrinsic constraint.
- `[00:24:30–00:25:40]` Mario on formal verification: "the halting problem is real and it can hurt you whether you use lean or coke [Coq] or whatever doesn't matter". Verifying individual pure functions is feasible, but "just because your individual modules verify doesn't mean the combination of these modules verify". Full program verification exists in aerospace and regulated industries only because code is written from the start to be verified; ordinary code is nothing like aerospace code.

## Cross-Model Adversarial Review & System Design

- `[00:25:55–00:27:45]` Mario refuses to call AI review "security", calling it "insurance against my laziness" because "when prompted correctly an agent can be ruthless and tell you this is real garbage". Uses ensemble-style adversarial review across different model families on the same input (especially for system design), which surfaces very different issues, but requires human filtering because models get overzealous and produce false positives.
- `[00:27:50–00:29:20]` Armin warns models over-apply defensive programming best practices, inflating complexity and hiding real security holes.
- `[00:30:15–00:33:30]` No magic prompt for system design: Mario has agents generate 10 candidate versions in the solution space so he can feel out APIs iteratively; Armin stresses operational switches/toggles and warns of stale agent-maintained docs (an agent made a wrong decision citing a doc it wrote when the DB had 2,000 records, though it now had millions).
- `[00:34:00–00:35:55]` Mario criticizes the industry for "running away from understanding" (peers report incident meetings where nobody knows what is happening and everyone prompts Claude); Armin cites Facebook locking itself out of headquarters ~4 years ago as a cascading failure requiring first-principles human debugging.

## Dark Factories & Steve Yegge Reference

- `[00:40:15–00:42:55]` On dark factories: Mario has not seen one work with real economic value; Armin's friend built an auto-issue-fixing pipeline and admitted he stopped using it and should turn it off to stop wasting tokens. Mario noted Steve Yegge told AI Engineer attendees to slow down because software factories end up in a mess, while Armin added "he argued both ways" (supporting software factories while warning of their mess). Both allow narrow well-defined domains (e.g., pure math) might work better than even a basic CRUD app.
