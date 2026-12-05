# Martin Fowler Fragments (2026-12-05): Engineering Excerpts

> Source: https://martinfowler.com/fragments/2026-12-05.html
> Collected: 2026-12-06
> Published: 2026-12-05

本文件摘录 Martin Fowler *Fragments: December 5* 中与软件工程及 Agent 协作直接相关的四则内容（其余四则涉及 Nvidia/黄仁勋、AI 宏观经济泡沫、AI 监管与东京会议见闻，未纳入本次工程主题摘录）。

## 1. Matt Pocock: Interrogatory LLM, Ubiquitous Language & Retrospective

Regular readers of mine will know that I don’t like videos, so rarely have them in these fragments. An exception is [this deep dive by Matt Pocock](https://www.youtube.com/watch?v=jVBlkOF8sHk) into how he adds a feature to his video working environment.

It’s interesting to see how much care he puts into his use of an [Interrogatory LLM](https://martinfowler.com/bliki/InterrogatoryLLM.html) with his grill-with-docs skill. Much of this is about pinning down a precise vocabulary to use with the LLM - a great example of [Ubiquitous Language](https://martinfowler.com/bliki/UbiquitousLanguage.html) in action. It’s thus catnip for me, my favorite part of software development is exactly this kind of domain modeling, so it’s natural and familiar to see him carefully working through his terminology and developing his glossary.

The other main interaction he has at the end of the process, both in reviewing the generated code and - more importantly - using a retrospective to look at ways to improve the software’s design and the process of working with The Genie.

(And I couldn’t help but smile at his frustration with the heavy commenting done by the agent, highlighting that indeed, it was a deodorant hiding some genuine pong.)

## 2. Ajey Gore: Tests as Safety Nets

[Ajey Gore](https://x.com/ajeygore/status/2123946616264839410?s=58):

> people with not enough tests almost always resolve to “if it ain’t broke, don’t touch it” but with enough guard rails and safety nets that come with tests i almost always resort to “if it ain’t broke then it can be improved”

## 3. Jimmy Breck-McKye & Kristen Maevyn: Systemic Deterioration and Decoherence

Jimmy Breck-McKye thinks that the [recent breakages in many software systems are a sign of a growing systemic deterioration](https://www.breck-mckye.com/blog/2026/11/software-is-breaking-down-at-a-systemic-level/).

> The internet is at a breaking point. The software we build is not legible enough to bear the responsibility the world is giving it. We are telling ourselves the AI revolution is succeeding, precisely because of the rate at which we are generating complexity. The actual load-bearing parts of the ecosystem - open source, engineering-led judgement - are crumbling away.

His analysis points to an essay by Kristen Maevyn about the [dangers of decoherence](https://maevyn.codes/decoherence):

> **decoherence:** the accumulation of locally valid but mutually incompatible or redundant models within a system, such that the cost of change is dominated by translating among those models and preventing unintended side-effects.

Maevyn describes the familiar problem of adding to a system, whether its plumbing in a building or software. He makes the common observation that when making additions and changing there’s often a quick path that incurs [technical debt](https://martinfowler.com/bliki/TechnicalDebt.html) or a route that’s slower in the short term, but preserves the long term adaptability of that system - or in his terminology preserves the coherence of the system.

His view is that some environments, including software, are in a position where decoherent changes grow exponentially. He has an appealing abstract [simulation](https://maevyn.codes/decoherence#simulation) to visualize the viewpoint that shows how decoherent changes lead to a big ball of mud. This highlights that there is a sweet spot where *“the system is relatively coherent and we actively invest in it to ensure it stays that way”*.

He goes on to say that reinforcement learning, which is the key to LLM’s improvement, is limited by its need to have easily testable goals. This is easy for games, which is why AI has been so successful with Chess and Go. It’s somewhat plausible for software, but there’s a limit here. Software is written for a purpose, and its ultimate test is how it helps people carry out tasks, and the feedback loop for that is slower than playing thousands of games of chess. And as it tries to optimize for that outcome goal, unless it manages its own coherence, it risks falling into a trap where it can no longer add new capabilities. Any effort to enhance the system degrades it faster.

## 4. Chris Ford: Problem-Specific Harnesses vs Generic Software Factories

[Chris Ford](https://lnkd.in/p/giGbKFiw):

> Most of the conversations I’ve read about scaling agentic engineering involve generic software factories.
>
> Most of the occasions I’ve seen teams actually achieve substantial autonomous development have involved sophisticated problem-specific harnesses.
>
> It’s more fun to play with the general problem, but my advice is to focus on modelling the qualities you care about for your context and turning them into agent-legible feedback.

Martin Fowler comment:

I’m hearing increasing chatter about how teams shouldn’t look to reuse harnesses from general sources, such as downloading a bunch of skills. Instead they should craft a harness to suit their particular circumstances. Although a middle ground may come from thinking of [harness templates](https://martinfowler.com/articles/harness-engineering.html#HarnessTemplates).
