# xQc AI 游戏直播：工具栈、模型与跨会话编排摘录

> Source: https://www.dexerto.com/twitch/xqc-is-building-a-roblox-game-with-claude-and-his-ai-workers-already-took-a-break-to-play-it-3436077/; https://stella.sh/how/make-games/xqc-claude-swarm-it; https://virtualuncle.com/xqc-vibe-coding-roblox-claude/; https://streamcentric.co/news/how-xqc-went-viral-bossing-around-ai-agents-while-building-a-roblox-game; https://theaispotlight.com/a/xqc-roblox-astra-claude-ai-game-dev-lessons/; https://elevenlabs.io/blog/xqc-elevenlabs-mcp; https://studytech.ai/news/xqc-vibe-coding-roblox-claude-codex; https://vibecoder.news/articles/openai-s-codex-chief-walks-xqc-through-running-128-agents-live-on-stream; https://github.com/ctlst/xqc-vibe-coding; https://xqc.academy/; https://xqc.academy/astra/claude-fires-itself; https://github.com/nicolavalenti/xqc-hivemind-project; https://x.com/poteto/status/2131849254553747496; https://x.com/poteto/status/2132280461514924209; https://github.com/cursor/plugins/tree/main/pstack/skills/reframe
> Collected: 2026-12-18
> Published: Unknown

## 时间线、界面与基础栈

### Dexerto（2026-12-11）

> The Kick and Twitch streamer began showing off the project on December 8.

> The streams are an example of vibe coding. xQc describes what he wants in plain language or sketches it out, then has Anthropic's Claude Code write and revise the code. He tries the results in Roblox Studio and asks for changes as he goes.

> The project appears under the name Rot Run in xQc's Claude workspace. He has shown it running in Roblox Studio, with no public Roblox link or release date confirmed as of December 11.

> xQc assigned different Claude sessions to work on the cars, island, graphics, and gameplay at the same time. He called in additional AI agents in groups he referred to as "swarms," each processing more tokens as it worked.

### Stella（2026-12-11 视频整理）

> xQc uses Claude Code in the Claude desktop app alongside Roblox Studio. When he says "swarm it," he's asking Claude to put several AI helpers, called subagents, to work at once.

> In the December 11 video, his main chat shows Fable 5.2 on Claude Ultra. He says Fable hands tasks to Opus. You can see separate chats for game mechanics and Blender models.

### Virtual Uncle（2026-12-12，12-13 更新）

> Tools: Claude Code on Anthropic's Ultra plan, tested in Roblox Studio
> Models: Fable 5.2 (with fast mode on) plus swarms of Opus 5.5 agents. His Part 4 upload adds ChatGPT Astra 6.3

> Late on day 4, the story took a turn. xQc fired up ChatGPT's voice mode with Codex and started moving the whole Roblox project over from Claude.

> So where does that leave him? Running both. His Part 4 upload is literally titled around "Claude Ultra & ChatGPT Astra 6.3," and he's bouncing between them depending on the job.

> We can't verify those dollar figures. They come from fan clip accounts reading his screen, not from xQc or Anthropic.

## 切换 orchestrator、HANDOVER 与代码任务

### Stream Centric（2026-12-13）

> When Félix "xQc" Lengyel decided to put ChatGPT in charge of his Roblox game, he asked Claude to fire itself and leave instructions for its replacement.

> A dashboard on xQc's screen showed 37 jobs in progress.

> On his screen, Claude began writing instructions for "Maple," the name xQc used for the voice assistant.

> By the end of the broadcast, Claude's usage meter showed $8,215.37 in "Extra spend" against a $10,000 limit. How much xQc paid out of pocket remains unclear.

> Claude had decoded a message in Morse code about someone being made to work nonstop.

### xQc AI Academy（fan-made 站点，Claude fires itself）

> We're doing a migration, chat. A swap. Astra becomes the orchestrator, the boss, so Claude has to fire itself and give its job to her. Smooth transition. Claude writes a handover and confirms the transfer. And then Astra comes back: 'I've read the handover. Claude is keeping your current jobs running. I'm accountable for what happens next.'

> Yo, I just told Astra, Codex voice lady, that... no, not you, him. That we're coming in and we're doing a swap, a migration. We're migrating the orchestrator. Now I want her to become the orchestrator, right? So you pretty much have to fire yourself and give your job to her. And I need you to do a smooth transition.

## 模型、Codex 后台与费用相关报道

### The AI Spotlight（2026-12-12）

> Astra worked out of sight, running in the background through Codex on the command line, and used roughly 1% of his allowance per 10 to 30 minutes.

> xQc's own diagnosis on stream was that there was "too much cooking" on the Blender renders and the multiple Roblox Studio instances.

> He told the agents to keep it to four Studio instances total at a time and "swarm a little bit less."

> He was generating 3D crate models with two tools: Magnific and Astra. Instead of picking based on reputation, he told the agents to make five models with each, place them in the game unlabeled, and let him judge without knowing which was which.

> When the labels came off, the ones he liked were Astra's.

> He even admitted to a trap: he had praised one Magnific crate "just to see and test you." Magnific was benched, and Astra was "promoted."

> According to Roblox's documentation, Roblox Studio has a built-in MCP server, the open standard that lets AI tools control other software. Once enabled, an AI client can read and edit scripts, run Luau code, start and stop playtests, read the output log, capture screenshots and even short video of a playtest, and simulate keyboard and mouse input. It also includes tools to generate meshes, materials, animations and avatars from text, and a playtest sub-agent that runs gameplay scenarios.

### StudyTech（2026-12-15）与 Vibe Coder（2026-12-15）

> On December 12, xQc's own video put GPT-6.3 Astra in charge of the Roblox build.

> On December 14, Sottiaux suggested allowing up to 128 subagents and turning on persistent mode in Codex. Less than a minute later, he added a warning. "This will destroy your usage."

> Persistent mode gives Astra more time to work through one request.

## ElevenLabs MCP

### ElevenLabs 博客（2026-12-16）

> When he wanted voices for his game, people in his chat suggested the ElevenLabs MCP. He asked his agent to set it up, approved the sign-in, and kept finding new uses for it.

> His agent found our hosted server, registered it in Codex, and opened an ElevenLabs sign-in window.

> He added a narrator, sound effects for every hit, and music that ramps up as a timer runs out.

> "ElevenLabs has been working really nicely. I can't lie, the thing is kind of cooking."

## 跨会话/跨 chat 编排的直播原话（机器转录，注意 ASR 误差）

来源：https://github.com/ctlst/xqc-vibe-coding 的 Transcripts 目录，2026-12-09 至 2026-12-17。

### Dec 9（Transcripts/2954257006.md）

> I want you to open another chat that's gonna start working on the inner island... But don't do anything yet with it. Tell him to stand by it.

### Dec 10（Transcripts/DZVgSbvWzcA.md，约 05:03–06:18）

> So this is the main chatter. Okay. It's time for us to cook another Roblox game. Okay, in this game, I want you to have the main guy coordinating the task to be Fable 5.2. Um, and he's going to coordinate all the other guys use the Opus 5.5 swarms. Okay.

> Also create other chats that are going to work with Blender to make uh some of the models while you working on this with the other agents.

> Also, when I say tell the other guys, I mean tell the other chats to communicate with them. You know what I mean?

> Always remember and tell the other guys in the other group chat as well. Tell the other agents. When I say swarm, I mean open up a bunch of sub agents and start macrotasking this [ __ ] hard. Bunch of agents, bunch of guys.

### Dec 11（Transcripts/2956082200.md，约 05:55–06:33）

> Okay. How do I migrate my orchestration from this to Astra? Because Astra is better.

> We're we're migrating the orchestrator. Right. So, you pretty much have to fire yourself and give your job to her. And I need you to do a smooth transition.

> Like, I want you to be become the orchestrator. Like I everything that he was doing, I want you to start doing instead and then we hand off tasks to other people, right? But I want to start using um your sub agents and agents for like almost all the work that I want to do.

> The worker is The workers are Codeex AI sub agents. There's no person involved.

> This call is in the codeex chat called new voice chat. The Roblox work is in two separate chats. You'll find them under codeex recents. This call is called new voice chat and the two work chats are Roblox handover from Claude to Maple and Titan Studio Storm Armor and Textures.

> Yes. Come to me here. Then I'll assign the work, review it, and bring you the results. You don't need to go back to Claude or pass messages between us.

### Dec 13（Transcripts/2957890644.md，约 02:10、07:49、09:11）

> I want a chat that's going to be my main coordinator, okay? My main chat. And under this chat, you know, like bullet points, all the other chats, the other swarm subagents, all of that, that's what I want. So if I have something that I want, right, I just go to main chat, right, the big one, and I go, give me this, and then you go around, you distribute the tasks. You need to coordinate. You need to have a place, like a hive mind center, like a hive mind core that will be offloading the task and to send a swarm, okay?

> X, there is a limit of three sub-agents per chat in the default config. Ask Astra to increase the limit to 16 or more and then restart codex.

> is it working on it click top left dot right below new chat this is your one thread coordinate all the other threads

### Dec 15（Transcripts/2959784436.md，约 01:53、03:27）

> you're the boss okay um create another chat that's gonna work on the uh functionality of the game and also uh other chats to work on other okay now here's what i want you to do

> with a with a a kind of a command center like a dashboard like a main chat with an orchestrator

> like chat that englobes all the other chats like studio one two three four all of them

### Dec 16（Transcripts/2960869986.md，约 02:29、06:08–07:04）

> Use side chat to work on multiple aspects of the game at once. Main chat and side chat for UI, models, map, VFX, SFX each.

> Okay. I want you to create another chat. And what I want you to do, this is gonna be the chat that's gonna be dedicated to furniture into the game.

> I want you to make a new chat that'll be dedicated to furniture in the game.

> open a new chat for voice acting and voice related things that will that will send the progress back to the main chat.

### Dec 17（Transcripts/2961588394.md，约 08:28）

> To bypass the 30 agent limit, ask Codex to set max concurrent threads per session to 100 in your local config. ... Restart Codex and ask it to spawn 100 agents in parallel.

## Project Hivemind 与粉丝复刻

### xQc Daily（2026-12-11）

> xQc reveals his "Project Hivemind" where he's creating a hive of agents to simultaneously create multiple games, with $100,000 of credits so he can consistently swarm on Claude ... "The swarm will not rest!"

### nicolavalenti/xqc-hivemind-project（粉丝复刻 README）

> A Claude Code harness that runs the agent org chart xQc sketched on stream as Project Hivemind: one human, one coordinator, five games built in parallel by a swarm of agents, with an auditor holding the power and the money.

> "Instead of making one game with one type of thing, we cook five or 10 games at once. And every once in a while, we check in with what I call studios." — xQc, on stream

> Unofficial fan build; not affiliated with xQc.

> Owner X (you) → Coordinator LAG (the main session) → Overlords A B C D E → Departments G (game design), F (token finance), A (analysis) → Studios F (functionality), A (assets), V (visuals); EYES auditor with P (Power) and M (Money).

> That is 5 × 7 = 35 agents under LAG when every game is running, plus EYES.

> The pattern underneath is general: An orchestrator tree on nested subagents. Claude Code lets a subagent spawn its own subagents, three layers deep by default.

> `scripts/gate.py` runs before every agent dispatch, at any depth. An edge that is not on the chart is denied.

> `scripts/ledger.py` runs when any agent finishes, reads its transcript, prices the tokens and logs them to `hivemind/ledger.jsonl`.

## Poteto 的 rageprompt、op spells 与 pstack 技能

### Poteto 推文与整理

> 2026-12-12: rageprompt like a super overlord ...
> 2026-12-12: we should rename prompts to “op spells”

> 2026-12-14: /reframe and /sharpen are good for improving your prompts https://github.com/cursor/plugins/tree/main/pstack/skills

> Grok 回复（经 tri 的推文串）：Poteto shared her pstack skills, specifically /reframe (and /sharpen). /reframe takes your rough/garbage description, teaches the exact expert terms for it (from your files + neighboring fields), then rewrites the prompt with those words so the AI understands precisely.

### pstack /reframe SKILL.md

https://github.com/cursor/plugins/tree/main/pstack/skills/reframe

> Teach the operator the expert words for what they are building. Start from their own files, code and description, not a summary.
> 1. Give 8 to 12 terms, ranked by how much each would change what gets built. For each, give the word and its meaning in one plain sentence, the part of their description it names, one real project, paper or system that uses it that way, with a link, and what it lets them ask an agent for.
> 2. Pick 2 or 3 neighboring fields that solved the same shape of problem under other names. For each, say what carries over, where the analogy breaks, and which terms come back.
> 3. Name what they didn't mention but should care about.
> 4. Rewrite their description with the new words.
> Open every link and confirm it uses the term that way. Cut any citation you can't confirm. No padding.

## 证据边界与来源性质

- xqc.academy 是 fan-made 站点；页面底部写明：`Fan-made learning site. Not affiliated with or endorsed by xQc. Lesson text is written in his style, clips belong to their creators.`
- Virtual Uncle 明确说明费用数字未获 xQc 确认：`We can't verify those dollar figures. They come from fan clip accounts reading his screen, not from xQc or Anthropic.`
- Stella 未给 Opus 版本号；`Opus 5.5` 来自 Virtual Uncle 的模型表与转述，属于报道口径。
- Ergini 的整理称 xQc 的语音 app 身份未确认：`Which voice app, nobody has confirmed.`
- Ergini 称没有官方 GitHub：`There isn't an official one. A GitHub search for his name finds fan projects, and none is his.`
- 直播转录由机器生成，可能误听人名、数字、模型名，或混淆 xQc、chat/TTS 与 agent 语音；转录中的原话只能证明他当时这么说，不能单独证明 agent 实际执行了某个工具调用。
