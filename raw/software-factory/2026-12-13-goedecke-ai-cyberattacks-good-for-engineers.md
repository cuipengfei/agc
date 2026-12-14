# AI cyberattacks will be good for software engineers — Sean Goedecke

- Source: https://seangoedecke.com/ai-cyberattacks-will-be-good-for-software-engineers/
- Author: Sean Goedecke
- Published: 2026-12-13
- Collected: 2026-12-14

## Core Excerpt & Footnotes

### 1500s Fortification Analogy

- The advent of gunpowder artillery in 1500s Europe forced complete redesigns of fortifications: thin stone walls were replaced with thick earth ramparts and squat, strong bastions.
- Between the 1520s and 1550s, fortification expenses increased 700% ("seven hundred percent"), and the salary of skilled engineers often doubled. Expensive or not, it was unavoidable because old fortresses could not stand against cannon.

### 2026 Cyberattack Wave & Collapse of Attack Cost

- Current incidents cited by Goedecke (December 2026):
  - Bare shelves at his local Australian supermarket due to a series of hacks against Woolworths; Woolworths faces $150M in lost revenue from its current security incident (and not its only major security incident that month).
  - The Australian federal postal service was hacked the same week.
  - Steady drumbeat of vulnerability announcements in December 2026 alone: `PHP2Shell`, `Ruby2Shell`, `NemesIIS`, and more.
  - HashiCorp's hosted Terraform service down for four days (`4 days`) with no indication of when it would return.
- Cause (author's attribution): AI models — "Probably abliterated open-source models, tasked with finding and exploiting vulnerabilities in enterprise software products."
- Shift in economics: during the 2000s and 2010s, almost any system could be hacked if top experts spent enough effort, yet cheap, fragile contractor-built legacy systems survived because the cost of attack exceeded the likely gain (Footnote 2: like a locked apartment door — won't deter serious thieves, who usually don't target a two-bedroom unit). Now "anyone with a thousand bucks to spend" (`$1,000`) can run a swarm of AI agents as good as or better than those experts.

### Legacy Failure & British Library Case Study

- Companies with small, low-paid maintenance crews and contractor-built legacy systems cannot execute sweeping infrastructure changes (such as bringing up a new deployment on a different cloud platform) when compromised.
- Footnote 1 (why bringing up legacy services is hard): some legacy services require undocumented manual work, depend on other services being live (even circular dependencies that must be patched first), or flood downstream services with traffic on cold cache startup.
- British Library postmortem on its October 2023 ransomware attack: more than three years (`3 years`) later, many core services (such as pre-2023 archives) remain offline despite having secure backups of all data on hand and three years to recover, reportedly because legacy infrastructure was too out-of-date to bring back up.

### Why Neither AI Agents Nor External Consultants Replace In-House Teams

- Why agents cannot solve this alone yet: disaster recovery is high-stakes (mistakes are costly), legacy systems are overgrown and opaque (not amenable to exposing secrets via MCP tooling), and recovery demands large context and creative big-picture judgment. LLMs reward expertise rather than replacing it.
- Why security consultants alone fail: all systems are vulnerable (Footnote 3: even if all RCEs were patched, AI makes phishing far harder to defend against, e.g. simulating a boss's voice on the phone; like reliability engineering, limiting blast radius beats driving failure rate to zero). The real bottleneck is disaster recovery, which requires a team already familiar with the codebase — ideally one that has stood up pre-production versions or recently migrated it.

### Conclusion: Standing Army & Jevons Paradox

- Large non-tech companies must start behaving like tech companies: hiring and paying competent software engineers as a "standing army" for disaster recovery. Executives will resent the budget increase (like 16th-century rulers facing a 700% fortification increase), but refusing becomes existential.
- Jevons paradox framing: it is unclear whether society wants 100x more software systems, but "every single large non-tech company will now require a 'standing army' of competent engineers for disaster recovery" could massively multiply demand for competent engineers in the 2030s.
