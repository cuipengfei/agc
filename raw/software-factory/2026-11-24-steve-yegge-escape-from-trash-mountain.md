# Software Factories: Escape from Trash Mountain — Steve Yegge, Gas Town

> Source: https://www.youtube.com/watch?v=SRhXgeNluIk (AI Engineer channel; talk page: https://ai.engineer/talks/SRhXgeNluIk-software-factories-escape-from-trash-mountain; event page: https://ai.engineer/code/2026/talks/steve-yegge)
> Speaker: Steve Yegge (creator of Beads, Gas Town, Wheelhouse)
> Published: 2026-11-24 (live talk at AI Engineer CODE 2026 on 2026-11-11)
> Collected: 2026-12-12
> Duration: 21:23

## Factory Evolution & Periodic Rebuilds

- `[00:01:10–00:01:45]` Early orchestrators tried to make LLMs smarter through scaffolding and failed as "huge monoliths" fighting the bitter lesson; Beads emerged as an agent-speed task tracker.
- `[00:01:50–00:02:55]` Built Gas Town and then bespoke factory Wheelhouse for his 30-year-old graphical MUD game Wyvern (players since 2001). Pattern observed across both: "all of them go through a phase where the models get really excited and they build something really cool for you and then it just turns into garbage mountain every single time".
- `[00:02:30–00:02:52]` "I had to burn the whole thing to the ground a couple times" because "every model generation comes in and can build something that's just a little too big for it to handle and then the next model generation comes in and goes 'Yeah we're going to have to burn that.'"
- `[00:20:00–00:20:10]` Rebuilds the factory roughly every 2 months: "my factory is really smooth now despite me having to burn it down and rewrite it about every two months".

## Wyvern Throughput, Cost & Customer Overload

- `[00:04:00–00:04:45]` "alien face hugger pattern": the factory grows into the product and community; players and admins request features directly without Yegge in the loop. "we could turn off the AI and still run the game today... but we would miss the AI at this point".
- `[00:04:45–00:05:55]` Early players rejected AI art (kept human artists) and feared the pace: "My players came to me asking for a road map They were like 'You got to slow down It's too much.'" Factory cranked out 50 to 100 features a day, clearing ~60 years of a 100-year backlog in ~4 months. Players could not read or play-test 100 features a day; the factory also melted machines and sent his accountant 20 emails, resulting in a $1,200 bill.
- `[00:06:20–00:07:50]` Running ~50 agents across 22 Claude Max accounts ($200/month tier; agents asked for 55 accounts for full throttle). Spending ~$5,000/month out of pocket on inference plus ~$5,000/month on cloud compute (~5 billion tokens/day; API-equivalent ~$1.5M/year, ~$3M/year full throttle, `[00:09:20–00:09:40]`).

## Context Accumulation, Deletion Aversion & Over-Fencing

- `[00:10:40–00:11:55]` Everything said becomes policy written into an append-only record: "the biggest problem is that it becomes a garbage dump because everything you say gets written into this append only record and nobody ever cleans it up". Observed deletion aversion: "they can't delete stuff It's so weird... they just have an aversion to deleting stuff I think it's because to them text is like sensory experience and they're like 'No that's history I can't delete it.'"
- Secondary slide note (FalkorDB recap, 2026-11-26, https://www.falkordb.com/blog/ai-engineer-code-summit-2026-recap/): slide text transcribed as "Every memory system becomes a garbage dump. No agent ever spontaneously deletes." (Note: spoken transcript above is the primary verbatim source; slide quote comes from attendee recap.)
- `[00:11:40–00:11:55]` Mitigation tried: bring in a separate external model and instruct "Get rid of this dumb model stuff" to slash accumulated context aggressively, though manual effort remains "ungodly".
- `[00:12:00–00:12:40]` Assigned 1 of 20 agents (named Mouse, head of anti-memetics) to hunt stalled work and invisible buildup; concluded "mouse ain't enough" when all other agents keep appending.
- `[00:16:50–00:17:25]` Over-fencing: after Yegge repeatedly yelled at the factory, agents accumulated defensive rules until 20 agents with 2,000 open beads and 6 tanks of fuel did nothing overnight because "there was no legal work left".

## Two Factory Layers & Human Bottleneck

- `[00:18:55–00:19:15]` Factories split into two layers: a mechanical bottom layer (merge queue, CI/CD, reviews, loops) that Claude can build in an afternoon (not worth buying), and an upper "entourage" layer tailored to the owner.
- `[00:20:10–00:20:35]` "humans are the bottleneck I'm the bottleneck My admins are the bottleneck My accountant my lawyers... the more agents I deploy the more humans I need".
