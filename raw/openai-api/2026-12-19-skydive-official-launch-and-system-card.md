# OpenAI Skydive 发布页、GPT-6.1 Terra 系统卡与媒体引述

> Source: https://openai.com/index/meet-skydive/
> Source: https://deploymentsafety.openai.com/gpt-6-1-terra/skydive
> Source: https://techcrunch.com/2026/12/14/openais-skydive-offers-high-speed-voice-controlled-computer-use/
> Collected: 2026-12-19
> Published: 2026-12-14 (OpenAI 发布页); 2026-10-26 (GPT-6.1 Terra 系统卡); 2026-12-14 (TechCrunch)

## OpenAI《Meet Skydive》

Published December 14, 2026.

> **Update on December 18, 2026:** Skydive is now available in the ChatGPT desktop app for Windows.

> Skydive is a new interface for your computer that turns words into actions. Just tell it what you want, by speaking or typing, and watch it happen in real-time at speeds over 10× faster than ChatGPT’s existing computer use capabilities. You can access Skydive through the ChatGPT desktop app for macOS.

> This is made possible by recent advancements in computer use speed, accuracy, and alignment from the GPT‑6 model family. These breakthroughs allow Skydive to complete complex tasks in a fraction of the time it would take a human.

> At launch, all ChatGPT users with access to Skydive will be able to use the feature at Default model speed. ChatGPT Pro 500 users will also gain access to Fastest, which enables even faster speeds at more cost. Skydive will pull from your existing ChatGPT and Codex usage limits when taking an action or while it’s listening—here is how long you could use it on each plan if you spent your entire allowance on Skydive:
>
> - **Pro 100:** 5 hours/week
> - **Pro 200:** 10 hours/week
> - **Pro 500 (Default):** 25 hours/week
> - **Pro 500 (Fastest):** 2.7 hours/week
> - **Business Premium:** 5 hours/week

> To measure action speed, we tested how quickly the model can see new information and click based on what it sees. We found that Skydive’s response time is **17× faster** on our Default tier, or **26× faster** on our Fastest tier, compared to using the same model with existing ChatGPT computer use (GPT‑6.1 Terra on the Fast tier).

> To understand how well Skydive performs at getting real work done, we evaluated it on OSWorld 2.1, a benchmark that asks AI to complete tasks in desktop software. We looked at both how long a task takes and whether the task was completed successfully.
>
> While accuracy was similar to that of the same model (GPT‑6.1 Terra) in the existing ChatGPT computer use feature, Skydive takes around 2 minutes per task compared to 11 minutes before—meaning it completed these tasks over 5× faster. For context, the reported median human time is 1.6 hours per task.

> To make Skydive as fast as possible, we rebuilt every part of our computer use implementation from the ground up. We optimized our inference stack to stream real-time audio and images to the model as fast as possible, and we rebuilt the software that connects the model to your computer with an emphasis on speed and real-time control.

> In past iterations of computer use, models would operate in a loop of asking to take a screenshot, sending that screenshot to the model, then asking to take a new screenshot to see what happened after their actions. Skydive instead sends a live video feed of the entire desktop so the model can see the screen continuously, including while actions are running. When talking out loud to Skydive, your voice goes straight into the model as a stream of audio tokens. The images, videos, and audio from the Skydive app are never stored or retained.

> Because Skydive can operate so quickly, we redesigned our safety systems to keep up. Our safeguards are able to check what Skydive is about to say or do in real time. If something looks unsafe, a safeguard can block the response or stop the action before it happens.

> To protect your privacy, we don’t save images or video of your screen or audio from your microphone during use of the Skydive app for any reason. We may retain a transcript of what was prompted or said to Skydive, a text-based summary of what was on screen, and a record of Skydive’s actions if our safety checks flag a concern.

> Skydive is still going to wait for apps and websites to respond just as you do. If a page is slow to load or an app takes a while to render a preview, that may limit how fast Skydive can go. Some apps may also put a limit on how fast users can operate them.

> We’re rolling out Skydive today in the ChatGPT desktop app on macOS to all Pro users outside of the European Economic Area, Switzerland, and the United Kingdom, and to all Business Premium users globally.

## GPT-6.1 Terra 系统卡：Skydive 附录

Published October 26, 2026.

> *December 14, 2026*: We added an Appendix: Skydive with information about Skydive, a new way to use your computer extremely quickly, powered by GPT-6.1 Terra.

> Today, we’re introducing GPT-6.1 Terra, the latest model in the GPT-6 series. As described in the blog, GPT-6.1 Terra is a fast, efficient model for high-volume professional work, with strong image analysis and computer use capabilities.

## TechCrunch《OpenAI's Skydive offers high-speed voice-controlled computer use》

By Tim Fernholz, 2026-12-14.

> The engineers also said a new safety stack had been developed for the offering because of the real-time nature of its interactions, which made the prompt-by-prompt approach used in the company’s other harnesses infeasible.

> “The model, the network, and the client all have to perform at incredible speeds,” said Ryan Hileman, who works on Skydive’s product and engineering team. “If any one of them is slow, the entire system slows down.”

> Hanson Wang, a member of OpenAI’s research team, said when operating in the “fastest” mode, Skydive can click 300 times per minute, which is about 26x faster than the company’s Terra model in ChatGPT.

> Ari Weinstein, who leads OpenAI’s frontier interfaces team, called it a “bit compute-intensive to run,” but that may be an understatement: If you’re on the $100-a-month plan, you can use Skydive for 5 hours a week before spending your whole allowance; at $500 a month, you can use it for 25 hours a week.

> One OpenAI safety engineer (identified only as Tomer) said that the new method relied on a two-stage approach, which includes a probe that examines the model’s internal activations and flags potential misbehavior that needs a follow-up review from a second reasoning system.
>
> “We found that we were able to make the probe larger than probes usually are, and get the accuracy up to a point where this works really well, and still kept the probe all running in real time,” Tomer said. “At the same time, we also needed to go and make sure that we sped up the second stage as much as we possibly could because we don’t want you to have to wait too long any time you’re trying to say send a payment.”
