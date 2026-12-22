# Sean Goedecke: 2026 Blog Wrapup, Top 10 Representative Essays, and Public Profile

> Source: https://www.seangoedecke.com/2026-wrapup/; https://www.seangoedecke.com/about/; public resume linked from About page (https://docs.google.com/document/d/17Ql6AydCJ7-XhjrwEqzmRAaAaooARTS5vjEhBZGfrbE/edit?tab=t.0); 10 full essays fetched 2026-12-22 from seangoedecke.com
> Collected: 2026-12-22
> Published: 2025 to 2026 (pages do not display explicit post dates)

## Author Profile & Employment (`about/` & Public Resume)

- Name: Sean Goedecke, based in Melbourne, Australia (MA in Philosophy, Melbourne). Contact email redacted as `<EMAIL>`.
- Current employer: **GitHub** (`September 2021 - Present`):
  - `Staff Software Engineer - GitHub` (`March 2023 - Present`): built significant pieces of Copilot onboarding, purchasing, billing, and settings flows; headed up the Copilot anti-abuse effort for `8 months`; led the launch of `GitHub Models`; currently working on other Copilot projects.
  - `Senior Software Engineer - GitHub` (`September 2021 - March 2023`): math/mermaid rendering, markdown rendering, Gists, site-wide performance, Copilot onboarding/billing/access code.
- Prior major employer: **Zendesk** (`August 2016 - September 2021`): progressed from Intern (`2016-08`) -> Associate -> Software Engineer -> Senior/Tech Lead -> Staff Software Engineer (`March 2021 - September 2021`) in developer ecosystem / app platform / marketplace.

## 2026 Blog Wrapup (`https://www.seangoedecke.com/2026-wrapup/`)

- 2026 output & traffic: `121` posts published (`~6` posts/month in H1, roughly doubled in H2); `47` popular on Hacker News or similar aggregators; traffic up `~30%` from 2025 to `~1.5 million` unique visitors; peaks unchanged (bounded by HN activity); about `1/3` of traffic from older posts.
- 2025 baseline (related-post preview card): `141` posts published, `33` reached HN front page or similar aggregators (`~15`/month in H1, `~8`/month in H2).
- Reader interaction: `>250` readers emailed in 2026, roughly twice as many messaged on LinkedIn; declines reader calls because Melbourne/US overlap is occupied by his day job.
- Structural & distribution changes: wide-screen footnote side panel (suggested by Thomas); migrated from 8-year-old Gatsby to Eleventy ("took Gemini Neon about an hour to complete and was entirely frictionless"); client-side analytics via Umami; HN/Lobste.rs/Reddit comment icons; weekly roundup email (`~100` opt-ins); Patreon (`https://www.patreon.com/cw/seangoedecke`, never paywalling blog posts, occasional informal notes like initial impressions of `GPT-6.3-Astra`); scheduled auto-posting to Twitter and LinkedIn.
- Fact-correction posts category (following 2024 `5ml` vs `500ml` ChatGPT water post): AI GPUs likely live longer than 3 years, local models will not win, AI driving a boom in modestly successful software, AI inference is obviously profitable, space AI datacenters do not have a cooling problem.
- Politics of AI posts: argues the anti-AI movement, despite being left-wing, relies on deeply conservative arguments; footnote 1 notes modern fans of the Luddites stop at step 2 ("not anti-technology") and miss that Luddites (a) were not centrally organized, (b) were local lower-class elites, and (c) excluded non-guild labor such as foreigners and women.
- 2026 AI review: calls **October 2025** the inflection point for AI agents going from toys to useful tools; lists 2026 stories (proving the Riemann Hypothesis, autonomously hacking HuggingFace, useful autonomous work in large codebases — unverified author assertions with no primary links in post); broke his own rule of at least every second post being non-AI (`>50%` carried the `ai` tag).
- Four recurring big ideas expected to remain relevant in 2027:
  1. Being a good software engineer requires managing your emotions effectively.
  2. Software companies operate in strange and illegible ways, but can be understood with effort.
  3. Be aware of how to "play the game" even if you choose not to.
  4. The cardinal sin of writing software is overcomplicating things; pursue simplicity even at the cost of other important values.

## Top 5 New Posts in 2026

### 1. LLMs reward expertise (`https://www.seangoedecke.com/llms-reward-expertise/`)
- Counters the view that LLMs equalize skill because everyone queries the same models.
- Core thesis: domain expertise is the most important prompting skill; the information is already in the model, and the human is the bottleneck in pulling it out.
- Example: Terence Tao's public ChatGPT conversation on a counterexample to the Jacobian Conjecture — short, gist-focused messages; signaling expertise shifts the model into "talking-to-mathematicians" mode rather than amateur-explainer mode (contrasted with Goedecke's own math chats on `GPT-5.6 Sol`); gentle pushback ("this looks more complex than I was hoping for"); making independent leaps rather than following model suggestions.
- Engineering parallel: concrete familiarity with the codebase ("the systems I own at GitHub") beats generic design principles when steering LLMs hard.
- HN edit notes sensible skepticism about a thesis that reassures engineers they remain valuable.

### 2. How I estimate work as a staff software engineer (`https://www.seangoedecke.com/how-i-estimate-work/`)
- Core thesis: accurate upfront estimation of software projects is impossible (except tiny well-understood tasks, e.g., updating link text: `5` min push + `10` min CI + `30` min deploy = `45` min) because `90%` of time goes to unknown work discovered only while researching large codebases.
- Role of estimates: estimates are political tools for non-engineers (managers, directors, VPs, C-staff) to negotiate funding and cancellations, not tools to help engineers ship faster.
- Reversed causality: **estimates define the work, not the other way around.** Example: "talk with a PDF" given `6 months` yields upload/chunking/embedding/image pipelines; given `1 day` yields client-side text extraction or plain-text grep.
- Practice: gather political context and target timeframe before reading code; look for approaches fitting that timeframe; focus on unknown "dark forests" rather than known work; return a risk assessment and multiple tradeoff options rather than a flat single-number estimate; save "impossible" pushback for genuinely impossible asks using accumulated trust.
- Notes teams reporting zero estimate pressure often operate "out of the spotlight" and that team capability can vary by `10x`.

### 3. Doing nothing at work (`https://www.seangoedecke.com/doing-nothing-at-work/`)
- Core thesis: target `80%` default utilization (`20%` away from the computer) so you have slack for rare, time-dependent high-impact outlier events — unblocking a major enterprise deal, mitigating an incident early (e.g., flipping the right feature flag), or making an obscure change for a high-profile launch.
- Staying 100% busy grinding Jira tickets blocks noticing opportunities and prevents managers/PMs from tagging you in.
- Incident advice: "think in slow motion"; most incidents resolve on their own and frantic changes often worsen them.
- Three things to deliberately skip: (a) unprioritized **glue work** (insulates the company from its own prioritization mistakes and drives burnout — defined as hard work unrewarded), (b) backchannel **predators** extracting uncompensated work (apply backpressure by declining or delaying replies by hours/days), (c) rapidly churning or politically unsupported work (e.g., wait for a designer's hourly tweaks to settle by afternoon). Reserve `100%` crunch for `2–3` high-reward pushes per year.

### 4. Software engineering may no longer be a lifetime career (`https://www.seangoedecke.com/software-engineering-may-no-longer-be-a-lifetime-career/`)
- Counters the anti-AI argument "AI atrophies skills -> therefore refuse to use AI."
- Core thesis: until `~2024`, doing software engineering happened to be the best way to get better at it — a fortunate coincidence, not an immutable law. Even if AI degrades long-term technical skill, engineers may still be paid to use it for short-term output, just as construction workers lift heavy objects despite long-term back/joint wear, or carpenters adopt power tools to remain employable.
- Footnote pessimism on tech unions: pay is too high and remote work allows global replacement.
- Analogy: pro athletes have a `~15-year` career lifespan ending around mid-30s and must plan financially rather than assuming the show runs forever. Replies to Simon Willison's HN comment by emphasizing worry that stopping hand-coding atrophies whole-codebase understanding.

### 5. I'm addicted to being useful (`https://www.seangoedecke.com/addicted-to-being-useful/`)
- Core thesis: despite the harsh post-2023 industry climate, Goedecke loves his job because of an internal compulsion ("addiction to being useful"), analogous to Gogol's clerk Akaky Akaievich (*The Overcoat*) whose dysfunction matches his job, and to a **working dog** that works for inherent satisfaction rather than treats.
- Many engineers run on similar internal compulsions (usefulness, puzzles, total control over work product — otherwise channeling into Factorio or forum moderation).
- Frames much of his career advice (defending against predators, aligning usefulness with management chain rather than ticket queues, impressing unliked stakeholders) as harnessing this compulsion for material rewards without getting wrung dry. Argues burnout stems from unrewarded effort rather than engagement.

## Top 5 Evergreen Older Posts (~1/3 of 2026 Traffic)

### 6. Everything I know about good system design (`https://www.seangoedecke.com/good-system-design/`)
- Core thesis: good system design looks underwhelming and boring ("nothing going wrong for a long time"), like good plumbing ("if you're doing something too exciting, you're probably going to end up with crap all over yourself"); complex systems that work always evolve from simple systems that work. *Designing Data-Intensive Applications* is great but rarely needed for ordinary problems.
- Nine practical pillars:
  1. Minimize stateful components (stateless example: GitHub's internal PDF-to-HTML API can auto-restart; keep writes to a table inside one owning service).
  2. Databases (MySQL/PostgreSQL) are usually the real bottleneck: human-readable schemas (avoid dumping everything into JSON/KV tables); compound indexes with highest-cardinality columns first; prefer `JOIN` over ORM inner-loop queries; route reads to replicas (use in-memory values right after writes to handle replication lag); throttle write/transaction spikes.
  3. Separate fast user paths (few hundred ms) from slow work via background job queues (Redis + workers); for far-future jobs (e.g., 1 month out), use a DB table with `scheduled_at` plus a daily sweep job instead of Redis.
  4. Cache reluctantly (caches are stateful and go stale); optimize queries/indexes before caching; use scheduled jobs + S3/Azure Blob Storage as persistent caches for huge expensive reports.
  5. Do not overuse event hubs (Kafka): prefer direct API calls when caller cares about response; use events when fire-and-forget or high-volume non-urgent (e.g., abuse scanning).
  6. Push vs pull: push works well for ~100 internal services reading infrequent updates; at 1M clients (e.g., Gmail), push uses queues + worker fleets while pull uses ~100 read-replica cache servers.
  7. Focus design energy on **hot paths** (most critical and highest volume, e.g., billing decisions and event ingestion).
  8. Log aggressively on unhappy paths (every 422 / billing skip reason) and track `p95`/`p99` latencies (averages hide failures hitting the largest customers).
  9. Circuit breakers for high-volume 5xx, UUID idempotency keys for retries on write operations, explicit fail-open (rate limiting) vs fail-closed (auth) choices.

### 7. Everything I know about good API design (`https://www.seangoedecke.com/good-api-design/`)
- Core thesis: good APIs are boring and familiar enough to use before reading docs, balancing simplicity against long-term flexibility.
- Cardinal rule: **WE DO NOT BREAK USERSPACE** (Linus Torvalds). Additive fields are fine; removing/renaming/restructuring breaks downstream software (HTTP `referer` typo persists for this reason). Versioning (`/v1/` or Stripe header versioning) is a "necessary evil" whose translation layers always leak into core code — use only as a last resort.
- Product dominance: API quality is marginal — desirable products succeed despite awful APIs (Facebook, Jira), while poorly modeled products leak awkward constraints into their APIs (e.g., linked-list comments).
- Six concrete rules: (1) support long-lived API keys alongside OAuth because many API consumers are non-engineers (sales, PMs, students, hobbyists) starting with scripts; (2) optional idempotency keys (e.g., stored in Redis for hours; reads and ID-scoped deletes are naturally idempotent); (3) rate limits, `X-Limit-Remaining`/`Retry-After` headers, and per-customer killswitches because APIs are called at code speed (Zendesk incident: third-party built an in-app chat on a fan-out notification API, crashing the backend); (4) cursor-based pagination (`WHERE id > cursor`) from the start for potentially large datasets plus `next_page`; (5) optional `includes` for expensive fields rather than GraphQL (too steep for non-engineers, complicates caching, fiddly backend); (6) internal APIs differ because consumers are colleagues whose callers you can update, though idempotency and safety still apply.

### 8. How good engineers write bad code at big companies (`https://www.seangoedecke.com/bad-code-at-big-companies/`)
- Core thesis: sloppy code at big tech companies (triggered by examples like Zig migrating off GitHub) happens because a large share of changes are written by **relative beginners** working to deadlines in unfamiliar codebases — a deliberate organizational tradeoff, not engineer incompetence.
- Causes: average big-tech tenure is `1–2 years` (4-year RSU cliff causes up to a `50%` pay cut without contractual refreshes), internal re-orgs happen roughly annually (longest Goedecke stayed on one team/codebase was `3 years`), while services live `10+ years`. Informal "old hands" are neither systematically retained nor given time outside their own KPIs to review everything, so they compromise on "barely working" fixes before everyone moves on.
- Tradeoff: big companies treat engineers as fungible to pivot rapidly (e.g., toward AI), knowingly trading away local expertise and code quality.
- Distinction: **pure engineering** (self-contained work like a programming language, where bad code = incompetence) vs **impure engineering** (big-tech engineers operating like plumbers/electricians in unfamiliar houses under deadlines).

### 9. The good times in tech are over (`https://www.seangoedecke.com/good-times-are-over/`)
- Shift: 2010s pampering and perks -> `2023` layoffs with generous severance and teary letters -> `2025` Meta framing layoffs explicitly as cutting lowest performers.
- Root cause: **interest rates rose from ~`0%` to ~`5%` in 2023**, flipping incentives from growth/hype/hiring to profitability and focus. COVID accelerated hiring/layoffs but was not the root cause. Explicitly calls the idea that AI caused the 2023–2025 layoff wave "currently pure fantasy" (though AI may take jobs in the future).
- Impact: the 2010s illusion that companies shared engineers' interests vanished. Executives cut broad bets (internal open-source libraries, dev-ex investments) to focus on a few priorities, creating direct conflict between engineer hobbies and executive agendas; resisting risks layoffs, especially for junior or non-US engineers (Goedecke notes feeling vulnerable in Australia).
- Silver lining: clarity — providing value (advancing explicit executive plans) gets rewarded; not doing so gets punished.

### 10. Seeing like a software company (`https://www.seangoedecke.com/seeing-like-a-software-company/`)
- Author's self-assessed best post. Applies James C. Scott's *Seeing Like a State* (19th-century monoculture German forests that lowered actual timber yield and disease resilience yet persisted because states needed countable **legibility** for planning, trade, and anti-graft).
- Core thesis: large tech processes (quarterly planning, OKRs, Jira, multi-step reviews) drastically reduce coding efficiency compared to tiny teams, yet companies keep them because **legibility** (knowing who works on what, what shipped last quarter, planning a quarter ahead, redirecting resources in emergencies) is worth more in dollars — driven primarily by high-margin **large enterprise deals** that demand legible vendors.
- Four false "legible assumptions" executives rely on: same-title engineers perform equally, shuffling teams loses no productivity, headcount dictates output, projects can be accurately estimated upfront.
- Two load-bearing zones of **illegibility**:
  1. **Temporary sanctioned zones** ("strike teams" / "tiger teams"): trusted senior engineers exempt from the 12-step planning chain to fix urgent emergencies (e.g., overflowing `int` ID column or show-stopping customer bug), always temporary due to organizational jealousy and distrust.
  2. **Permanent unsanctioned zones** (backchannels): informal engineer-to-engineer and manager-to-manager favors, pre-rehearsed meetings, and one-line fixes bypassing multi-sprint ticket queues. Load-bearing safety valves, though vulnerable to workplace predators.
- Maps Venkatesh Rao's *The Gervais Principle* onto legibility: "sociopaths" exploit illegibility to climb, "losers" use it for a cozy niche, "clueless" operate purely inside legible rules (Goedecke defends middle-layer process owners as high-leverage rather than clueless).
- "Dangerous advice" rule: illegible tactics cannot be announced publicly without organizational punishment. In post-publication edit, adds that organizations can turn an initial "illusion of legibility" (like early OKRs) into reality by brute force via promotions and firings.
