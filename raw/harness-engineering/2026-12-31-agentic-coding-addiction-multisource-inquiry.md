# Why Agentic Coding Tools Feel Addictive — Multi-Source Inquiry Excerpts (2025–2026)

> Source: Multi-source web and paper retrieval (ACM DIS '26, ACM CHASE '26, arXiv, BPS, Syntax, BCG/HBR, TechCrunch, Axios, Coddy Tech, Steve Yegge, Quentin Rousseau, DEV Community)
> Collected: 2026-12-31
> Published: 2025–2026 (multi-source)

## 1. Academic & Professional Psychology Sources

### [S2] ACM DIS '26 — *One More Prompt: LLM Coding is a Game You Can't Quite Put Down - A Provocation*
- **URL**: https://doi.org/10.1145/3802974.3809412 (Program listing: https://programs.sigchi.org/dis/2026/program/content/258114)
- **Excerpt**: "Programming with large language models increasingly feels less like using a tool and more like playing a game: a loop of quests (bugs, edge cases, refactors), rapid feedback, surprising drops..." Highlights a built-in reset button ("Try again, but simpler." "Rewrite it using X." "Give me ten options." Reroll the dice) and a compelling "one more prompt" rhythm that can boost momentum and learning, while risking shallow exploration and technical debt.
- **Note**: Provocation paper (theoretical/design critique rather than large-N empirical trial); full PDF not downloaded locally, verified from DOI/Exa excerpts and DIS '26 program listing.

### [S3] British Psychological Society (*The Psychologist*) — *'Good enough': what vibe coding reveals about our changing relationship with thought*
- **URL**: https://www.bps.org.uk/psychologist/good-enough-what-vibe-coding-reveals-about-our-changing-relationship-thought
- **Excerpt**: Immediate and largely positive feedback makes the user feel capable, creative, and productive. "What millions of users are discovering is something close to a textbook variable ratio reinforcement schedule. The outputs are often good enough to be compelling, yet still containing variability i.e. sometimes the output exceeds your expectations, other times it needs you to reword or rework something, to make the process absorbing in a way that can feel almost compulsive. This is exactly the same sort of psychological structuring we see in slot machines – it is public knowledge how resistant to behaviour extinction they are."

### [S7] ACM CHASE '26 — *Hope or Hype? Understanding Vibe Coding through Software Practitioner Discussions*
- **URL**: https://dl.acm.org/doi/10.1145/3794860.3794904
- **Excerpt**: Longitudinal analysis of 896 Hacker News conversations (155 valid posts and 7,223 comments). Traces progression from early optimism and play, to mid-year skepticism and fatigue, to late-year consolidation around responsibility and augmentation. Positive affect rose from approximately 50% to 64% while negative tone declined from approximately 33% to 20%.
- **Organizational & cultural pressure finding**: Younger or non-technical individuals reported cultural pressure to adopt AI tools, fueling widespread FOMO (fear of missing out) that blurred curiosity with addiction. Workplace rules to adopt vibe coding deepened conflict between managerial optimism and individual integrity, making developers question whether utilization was "a choice or an obligation."
- **Note**: Verified from ACM landing page / search excerpts; corpus limited to Hacker News English practitioner discussions.

### [S11] Pimenova, Fakhoury, Bird, Storey, Endres (arXiv:2509.12491) — *Good Vibrations? A Qualitative Study of Co-Creation, Communication, Flow, and Trust in Vibe Coding*
- **URL**: https://arxiv.org/abs/2509.12491
- **Published**: Submitted 2025-09-15 (v1), revised 2026-06-29 (v2)
- **Abstract (direct fetch)**: Systematic qualitative investigation drawing on over 190,000 words from semi-structured interviews, Reddit threads, and LinkedIn posts. Proposes a qualitatively grounded theory centered on conversational interaction with AI, co-creation, and developer flow and joy. Finds that AI trust regulates movement along a continuum from delegation to co-creation and supports developer experience by sustaining flow, while surfacing recurring pain points in specification, reliability, debugging, latency, code review burden, and collaboration.

### [S12] Schutz, Choudhuri, Qiao, Moussaoui, Russo, Steine-Hanson, Sarma (arXiv:2611.02087) — *The Vibe Paradox: What EEG Reveals About Your Brain When Vibe Coding*
- **URL**: https://arxiv.org/abs/2611.02087
- **Published**: 2026-11-01
- **Abstract (direct fetch)**: Exploratory within-subjects crossover study with 11 participants across 22 sessions comparing GitHub Copilot Chat (non-agentic) vs. Cursor Agents (agentic) across participants' own projects and a legacy codebase. Analyzed 7,924 EEG data points, 984 activities, and 141 prompts.
- **Results**: Contradicts both intuitive beliefs (that developers stay invested and that delegation lowers cognitive load). With Cursor Agents, participants remained motivationally disinterested / indifferent to task outcomes even on their own projects, and cognitive load was higher than with non-agentic AI, while coinciding with increased trust in AI. Interaction shifted from asking how code works and reading it (non-agentic) to describing desired app behavior and checking results in the running app (agentic).
- **Limitation**: Small-sample (11 participants) exploratory preprint, not yet peer-reviewed.

## 2. Surveys & Industry Research

### [S4] Syntax — *The Vibe Health Check (AI Coding & Mental Health Survey)*
- **URL**: https://syntax.fm/ai-health (Video transcript of earlier 1,300-dev cut: https://syntax.fm/videos/is-ai-addictive/transcript)
- **Dataset**: 3,593 responses collected Jul 31–Aug 28, 2026 (`2026-07-31` to `2026-08-28`, Aug 28 refresh); median concurrent agents: 2.
- **Key metrics**:
  - 71% (2,535 of 3,593) feel pressure to produce more often or daily.
  - 63% (2,279 of 3,593) place their skills on the diminishing side of the scale.
  - 57% (2,060 of 3,593) report less or somewhat less coding enjoyment than before heavy AI use.
  - 48% (1,708 of 3,593) report midpoint-or-greater sleep change.
  - **Internal pull vs. external pressure split (+34 pts)**: 46% of respondents pulled past their stopping point without outside pressure (n=173) vs. 12% of respondents under outside pressure who rarely overrun (n=564) report more enjoyment than before heavy AI use.
  - **Stopping difficulty vs. sleep at identical agent count (+36 pts)**: among 1–2 agent users, 57% who overrun often or daily (n=890) vs. 21% who rarely overrun (n=866) report midpoint-or-greater sleep change.
  - Earlier 1,300-developer cut noted 46% regularly blow past their intended stopping point.
- **Bias note**: Self-selected developer community survey skewing toward active/heavy AI tool users.

### [S9] BCG & UC Riverside / *Harvard Business Review* — *When Using AI Leads to "Brain Fry"*
- **URL**: https://hbr.org/2026/03/when-using-ai-leads-to-brain-fry (BCG summary mirror: https://bcg.smh.re/I6P)
- **Dataset**: Boston Consulting Group survey of 1,488 full-time U.S. workers, January 2026 (`2026-01`); published March 2026 (`2026-03`).
- **Definition**: "AI brain fry" defined as mental fatigue from excessive use, interaction with, and/or oversight of AI tools beyond one's cognitive capacity (participants described a "buzzing" feeling, mental fog, difficulty focusing, slower decision-making, and headaches).
- **Prevalence & impact**: 14% of participants using AI for work endorsed experiencing AI brain fry. By role: marketing 26%, HR 19%, operations 18%, engineering 18%, finance 17%, product management 9%, management/leadership 9%, legal/compliance 6%. Associated with increased employee errors, decision fatigue, and intention to quit. Companies also noted to view token use as a sign of productivity.

### [S10] Coddy Tech — *The AI Coding Addiction Report*
- **URL**: https://coddy.tech/blog/coding-for-beginners/ai-coding-addiction-report (secondary coverage: https://www.zdnet.com/article/i-cant-stop-80-of-developers-find-ai-coding-more-addictive-than-helpful)
- **Dataset**: Survey of 305 developers conducted by Coddy Tech (a programming training company).
- **Exact phrasing vs. headline calibration**: Secondary headlines framed this as "80% find AI coding more addictive than helpful," whereas the report's phrasing states 80% say their AI use has felt "more like dependence than an advantage."
- **Other metrics**: 41% fell into the report's "Hooked" group (agreeing to at least 3 of 4 compulsive-use signs); 35% named Claude Code the hardest tool to stop using; 18% said no tool was hard to put down; 43% keep coding with AI after hours when they meant to stop; 32% have put off sleep to keep going; 39% said AI tools made it harder to switch off from work.
- **Bias note**: Small sample (305), conducted by a beginner-oriented coding education platform with content-marketing incentives.

## 3. Practitioner Accounts, Media & Clinical Boundary

### [S5] Steve Yegge — *The brute squad*
- **URL**: https://yegge.ai/essays/the-brute-squad/
- **Excerpt**: Describes agentic coding's addictiveness as "the biggest surprise of the new world": "Agentic coding is like a slot machine, where each of your requests is a pull of the lever with potentially infinite upside or downside. On any given query, you don't know if it's going to one-shot everything you wished for, or delete your repo..."

### [S6] Quentin Rousseau (Rootly CTO) — *One More Prompt: The Dopamine Trap of Agentic Coding*
- **URL**: https://blog.quent.in/blog/2026/03/09/one-more-prompt-the-dopamine-trap-of-agentic-coding/ (Published 2026-03-09; verified directly from blog HTML)
- **Excerpt**: "It's 2:47 AM on a Tuesday. I'm not debugging a production outage. There's no deadline. I'm just watching Claude Code refactor a module — and I can't stop." Under "2. The spectator effect": "Watching an agent work is more like watching a game than playing one. It's passive enough to feel like rest, active enough to keep you engaged." Also wrote "It got bad enough that I went to see a doctor" for inability to shut his brain off before sleep.

### [S8] TechCrunch — *'Tokenmaxxing' is making developers less productive than they think*
- **URL**: https://techcrunch.com/2026/04/17/tokenmaxxing-is-making-developers-less-productive-than-they-think (Published 2026-04-17)
- **Excerpt**: Enormous token budgets have become a "badge of honor" among Silicon Valley developers ("Tokenmaxxing"), measuring an input rather than output. Developer productivity analytics firms observe higher volumes of accepted code paired with engineers returning to revise accepted code far more often than before.

### [S13] Axios — *"They operate like slot machines": AI agents are scrambling power users' brains*
- **URL**: https://www.axios.com/2026/04/04/ai-agents-burnout-addiction-claude-code-openclaw (Published 2026-04-04)
- **Excerpt**: Quotes Armin Ronacher's January 18, 2026 (`2026-01-18`) post *Agent Psychosis* (https://lucumr.pocoo.org/2026/1/18/agent-psychosis/): "Many of us got hit by the agent coding addiction. It feels good, we barely sleep, we build amazing things." Quotes Andrej Karpathy on the "No Priors" podcast saying he had been in a "state of AI psychosis" since December, pushing tools to the limit.

### Auxiliary Notes (Temporal Compression & Clinical Boundary)
- **DEV Community** (https://dev.to/desty2k/your-coding-agent-is-a-slot-machine-1a2h): notes the entire arc of "idea -> build -> see it work" now fits inside 30 seconds, referencing Clark & Zack (2023, *Addictive Behaviors*) on reward variability and frequency (**temporal compression**).
- **Clinical boundary** (https://nvbcd.com/vibe-coding-addiction-test): explicitly notes `"vibe coding addiction" is not an established clinical diagnosis`; frequent use on AI-heavy work is distinct from loss of control or continuing despite harm.

## 4. Counter-Evidence Queries & Verification Boundaries

- **Counter-query 1** (`exa`, query: `"vibe coding" OR "agentic coding" NOT addictive OR "slot machine" critique OR burnout quit stop using Claude Code Cursor`, 8 hits): most practitioner essays still endorsed the slot-machine analogy, while surfacing Hacker News counter-cases where developers intentionally stepped away because agents discouraged deep thinking (https://news.ycombinator.com/item?id=45880677).
- **Counter-query 2** (`parallel`, query: `("AI coding" OR "vibe coding" OR "Claude Code") ("not addiction" OR "overuse" OR "novelty wears off" OR "stopped using" OR "frustrating" OR "productivity panic" OR "FOMO") psychology`, 8 hits): surfaced ACM CHASE '26 (sentiment shift and FOMO/workplace obligation), Syntax 3,593-dev survey (splitting internal enjoyment vs. external pressure), non-clinical diagnosis disclaimer, and developer pause/frustration narratives (https://www.leafw.net/en/vibecoding-pause).
- **Verification boundary (as of 2026-12-31)**: Full PDFs of ACM DIS '26 and ACM CHASE '26 and paywalled Bloomberg articles (`2026-02-26`, `2026-06-26`) were not fetched in full; only abstract/excerpt evidence from search providers was used. No direct neurochemical measurement in coding-agent users exists in the retrieved literature.
