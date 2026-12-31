# Why Agentic Coding Feels More Draining Than Manual Coding — Bryan Bonnet (Google Research)

> Source: https://storage.googleapis.com/gweb-research2023-media/pubtools/1051914.pdf
> Collected: 2026-12-31
> Published: 2026-12-03

## Document Metadata

- **Title**: Why Agentic Coding Feels More Draining Than Manual Coding
- **Author**: Bryan Bonnet (Google, `bbonnet@google.com`)
- **Date**: December 3, 2026 (`2026-12-03`)
- **Format**: 3-page PDF, 4 footnotes, 18 references
- **URL Hygiene**: MailerLite redirect wrapper and tracking parameters stripped; canonical Google Storage PDF URL retained.

## Abstract & Framing

Engineers moving from manual coding to orchestrating AI agents generate more code (even when tasks do not always finish faster), yet finish the day feeling wired, scattered, and depleted. Manual coding tends to settle into a steady, moderate-arousal flow state, whereas agentic coding holds the brain in a supervisory mode with unpredictable payoffs and frequent task switches.

Author's explicit boundary: the document combines day-to-day experience with existing cognitive research as an "informed hypothesis," so parts of it may not generalize to every workflow.

## 1. Introduction: Chemical Lens & Two Non-Chemical Drivers

- **Three chemical systems lens**: dopamine (reward and anticipation), norepinephrine (alertness), and cortisol (stress). Author explicitly notes that **no study has measured them directly in engineers using coding agents**, and the practical habits operate at the level of workflow rather than biochemistry.
- **Non-chemical driver 1 — Comprehension without authorship**: auditing generated code requires reconstructing someone else's mental model to catch subtle flaws, carrying heavier cognitive load than extending code built step by step.
- **Non-chemical driver 2 — Work intensification / loss of low-load slack**: routine moments such as writing boilerplate or navigating files once gave attention brief recovery windows; replacing them with back-to-back specification, review, and triage leaves less room to decompress (citing Ranganathan & Ye, 2026, *Harvard Business Review*, February 9, 2026, an eight-month field study of roughly 200 tech employees).

## 2. Flow Versus Supervision

- **Manual coding**: ties effort to outcome; one problem in working memory; each edit, compile, and passing test returns a small, predictable result. Attention narrows and self-monitoring fades.
  - Cites Dietrich (2004) **transient hypofrontality hypothesis**: explains the effortless feel of flow as reduced activity in parts of the prefrontal cortex responsible for self-referential, evaluative monitoring rather than analytical reasoning.
  - **Footnote 1**: Originally framed around practiced, implicit skills, the hypothesis translates only partially to coding, which still relies on explicit working memory. Imaging support for this hypothesis is mixed, but it matches what people describe.
- **Agentic orchestration**: reverses these conditions. The engineer writes specifications, waits, audits code they did not write, and decides whether to accept, re-prompt, or take over. Evaluative prefrontal monitoring stays on for the whole session. Role resembles an engineering manager rather than an individual contributor: retains final merge control and accountability while giving up direct control over intermediate generation.
  - **Footnote 2**: In a meta-analysis of 208 studies of acute laboratory stressors, combining uncontrollability with social-evaluative threat produced the strongest cortisol responses (Dickerson & Kemeny, 2004). Everyday software stakes such as deadlines, code reviews, and owning shipped defects are milder than acute lab tasks, so any cortisol response at a desk is likely more modest.
- **Scope boundary**: holds best for routine implementation. Manual coding also breaks flow when chasing flaky tests, debugging production outages, or navigating unfamiliar legacy code. Conversely, mechanical migrations and boilerplate backed by fast, deterministic checks can feel less draining with agents. Practically, agents pull straightforward implementation toward the cognitive profile of code review and debugging.

## 3. The Slot-Machine Loop

- **Variable reward schedule & near-misses**: a prompt can return a correct fix, a near-miss, or a regression. Prompting is partly skill-dependent (clearer specs and context shift the odds), yet the uncertain payoff resembles a variable reward schedule.
  - Dopamine neurons encode the gap between expected and received reward (Schultz et al., 1997).
  - In gambling, near-misses were rated consciously unpleasant yet still recruited win-related reward circuitry and increased the urge to keep playing, especially under personal control (Clark et al., 2009). An answer that is 90% correct acts as a near-miss, pulling the engineer to feel "one prompt away."
- **Explicit debunking of dopamine depletion myth**: "A related claim that often circulates, that ordinary variable-reward work 'depletes' baseline dopamine stores, has no solid evidence behind it."
- **Perceived vs. measured speed**: cites METR 2025 randomized study (Becker et al., 2025, `arXiv:2507.09089`) of experienced open-source developers:
  - Forecast beforehand: AI tools would make them 24% faster.
  - Actual measured outcome: took 19% longer to finish tasks.
  - Post-task self-estimate: believed AI tools had made them 20% faster.
  - Author notes sticky prior optimism and reduced typing effort also contribute, and the study covers early-2025 tools so it may not generalize.

## 4. The Cost of Context Switching & Sleep Spillover

- **Switching & attention residue**: the brain switches rather than parallel-processing two attention-demanding tasks; each switch costs reorientation time (Rubinstein, Meyer & Evans, 2001). Unfinished tasks leave **attention residue** that lowers performance on the next task (Leroy, 2009). Interrupted workers compensate by working faster but report higher stress, frustration, and effort (Mark, Gudith & Klocke, 2008). Parallel agents multiply switches because completions arrive on the agents' schedule as unchosen interruptions.
- **Norepinephrine inverted U**: alertness sharpens focus up to a moderate peak and hurts it beyond that point (Aston-Jones & Cohen, 2005). Juggling multiple uncertain threads, notifications, and broken builds pushes baseline alertness past the peak into a scattered, hyper-alert state.
  - **Footnote 3 (brain glucose debunking)**: task-related increases in whole-brain energy use are under 5% of the resting baseline, even when local blood flow and glucose uptake rise more in active regions (Raichle & Mintun, 2006). The cost of switching shows up in attention and stress, not in total glucose or calorie burn.
- **After-hours spillover & bidirectional sleep impact**: leaving tasks mid-flight increases affective rumination and impairs sleep quality (Syrek, Weigelt, Peifer & Antoni, 2017). Asynchronous background agents make it easy to launch or check runs late at night, restarting the anticipation loop when arousal should fall. Conversely, short-term sleep loss hits sustained attention hardest while leaving complex reasoning comparatively intact (Lim & Dinges, 2010), and chronic restriction to 6 hours a night builds cumulative attention and working-memory deficits even after subjective sleepiness levels off (Van Dongen et al., 2003). Under-slept engineers still feel sharp enough to discuss design or write prompts while quietly losing vigilance for subtle bugs in fluent diffs.
  - **Footnote 4**: No study has measured sleep directly in agentic coding, and laboratory deprivation protocols are harsher than a typical short night, so this connection remains an extrapolation.

## 5. The Code Review Influx

- Coding agents lower the cost of generating a diff far more than verifying one, making human code review a team-level bottleneck. Reviewing a teammate's agent-generated change compounds non-authorship, sign-off accountability, and unchosen interruptions.
- Scanning long queues of fluent, mostly correct diffs is a **sustained vigilance** task that consumes attentional resources and induces measurable workload and stress (Warm, Parasuraman & Matthews, 2008). High task load with plausible outputs also drives **automation complacency** (Parasuraman & Manzey, 2010).
- **Observational industry telemetry**: Faros AI (July 2025 report across 1,255 engineering teams) linked high AI adoption to 98% more merged pull requests alongside a 91% increase in review time. Author explicitly notes this observational telemetry cannot isolate causation.
- Automated pre-review tools (static analyzers, strict test suites, AI review bots) absorb mechanical checking, though noisy bot comments can trade reading code for triaging alerts.

## 6. Seven Practical Tips

1. **Limit the number of parallel agents**: 1 task with full foreground attention + 1 background task (tests, docs, boilerplate). Long independent jobs cost little attention while running, though they still leave attention residue and create a larger review spike at completion.
2. **Review output in batches**: mute completion notifications for non-blocking background agents and review in batches so the engineer decides when to switch. Polling every 15–20 minutes works between light tasks, but during a foreground flow block it still fragments focus; wait for a natural stopping point instead. Avoid watching the output stream, which feeds the anticipation loop.
3. **Set a prompt limit for each bug**: if 2–3 prompts do not narrow down the root cause, or the agent starts patching symptoms, stop prompting, read the code, and debug manually to break the near-miss loop and restore predictable effort-to-outcome feedback.
4. **Close out open threads**: when switching away or ending a work block, jot down a brief ready-to-resume note capturing where each open task stands. Set an evening cutoff for starting or checking agent runs; writing a specific list of unfinished tasks before bed has been shown to shorten sleep onset latency (Scullin et al., 2018).
5. **Batch and bound peer code reviews**: check incoming reviews in 1–2 fixed windows each day instead of reacting to every ping. Keep agent-assisted diffs small and expect authors to run automated checks, self-review, and explain why the change is safe before human sign-off.
6. **Lean on deterministic verification**: strong types, linters, and fast unit tests catch mechanical errors before opening the diff; every automatically enforced invariant removes one manual attention check.
7. **Write clearer specs and narrow task scope**: upfront constraints, explicit acceptance criteria, and repository instructions reduce variance between prompt attempts and turn open-ended retries into shorter, easier-to-verify diffs.

## 7. Conclusion

Higher code output only pays off when the judgment required to verify it stays sustainable. Agentic coding moves the scarce resource from typing speed to attention, making workflow hygiene and automated verification core engineering constraints.
