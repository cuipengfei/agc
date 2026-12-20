# 重度读者用 AI 读书的公开做法摘录（Karpathy、fast.ai、Raschka、Cowen、Maes、HN、Dornea）

> Source: 见各节小标题下的完整 URL；2026-12-20 经 `read` 与 `gh` 重新抓取后摘录
> Collected: 2026-12-20
> Published: 2024-12-08 至 2026-06-02（各节分别标注）

本文件只摘录必要原文，不含完整转录。英文原文保持原样，括号内中文为摘录者说明。

## 1. Andrej Karpathy：`karpathy/reader3` README

URL: https://github.com/karpathy/reader3/blob/master/README.md
Published: Unknown（仓库 README，Collected 日读取）

> A lightweight, self-hosted EPUB reader that lets you read through EPUB books one chapter at a time. This makes it very easy to copy paste the contents of a chapter to an LLM, to read along. Basically - get epub books (e.g. Project Gutenberg has many), open them up in this reader, copy paste text around to your favorite LLM, and read together and along.

> This project was 90% vibe coded just to illustrate how one can very easily read books together with LLMs. I'm not going to support it in any way, it's provided here as is for other people's inspiration and I don't intend to improve it.

用法（README 原文）：`uv run reader3.py dracula.epub` 创建 `dracula_data` 目录并登记到本地书库；`uv run server.py` 后访问 `localhost:8123` 查看书库。许可证 MIT。

README 内链接的原帖是 `https://x.com/karpathy/status/1990577951671509438`。本次抓取时该帖的镜像页 `https://www.unrollnow.com/status/1990577951671509438` 返回 HTTP 503，原帖正文未直读。

## 2. fast.ai：Rachel Thomas，*How To Use AI for the Ancient Art of Close Reading*

URL: https://www.fast.ai/posts/2026-01-21-reading-LLMs/
Published: 2026-01-21

> Jeremy read an early version of Eric Ries's new book, Incorruptible. He discusses his approach to Eric, demonstrating how he managed context, sharing his discoveries, and they both reflect on the experience.

> A second demo looks not at a book, but at a dense academic paper. Johno Whitaker used a cutting-edge paper from Yann LeCun (LeJEPA) as an example.

Jeremy 遇到的具体收益（原文）：

> One chapter of Eric's book discusses a disastrous CEO who moved from 3M to Boeing ... Jeremy was intrigued and searched for more information, discovering that this CEO was one of 13 unsuccessful mentees of Jack Welch. In a series of follow-up questions with the LLM, he learned that 4 of these 13 mentees served as CEOs at Boeing during its period of safety scandals and decline!

> When Jeremy was confused about a concept, he asked for more background explanation. At one point, he was skeptical of Eric's thesis and sought out counterexamples. Jeremy asked the LLM to personalize principles from the book by applying them to the governing structure of Answer.ai.

> At the end of the chapter, Jeremy generated a summary of the dialog (including his own questions and rabbit holes) that would be useful context for the LLM when he started the next chapter.

SolveIt 的 7 步流程（原文逐条）：

1. Convert PDFs to Markdown (a simple text format that can be easily read by LLMs)
2. Generate summaries of each chapter to use as context for the LLM
3. Instruct the LLM not to give spoilers
4. The reader asks questions as they read through the full text of the book
5. At the end of each chapter, generate overviews of the conversation between the reader and the LLM to share as further context for the next chapter
6. Optional: have the LLM ask questions to check the reader's understanding
7. Optional: create Anki cards within reading dialogs using fastanki

障碍与幻觉段（原文）：

> It is early days of building the tools for close reading with an LLM. The process for creating chapter summaries to provide as context to the LLM is somewhat clunky. The SolveIt PDF-to-markdown and Anki integration tools currently require coding ability to set up.

> Jeremy and Johno did not encounter this issue, most likely because their approach took advantage of grounding (when the answers to questions are present in the LLM's context) and of having the LLM make use of external web searches.

课程说明（原文）：The full course covered how to use AI **not** to outsource your thinking, but rather to deepen your understanding and problem solving skills.

## 3. Answer.AI 创办人核对（用于更正）

URL: https://www.answer.ai/posts/2023-12-12-launch
Published: 2023-12-12

> Jeremy Howard (founding CEO, previously co-founder of Kaggle and fast.ai) and Eric Ries (founding director, previously creator of Lean Startup and the Long-Term Stock Exchange) today launched Answer.AI, a new kind of AI R&D lab which creates practical end-user products based on foundational research breakthroughs.

> I co-founded fast.ai, where I have worked for the last 7 years on research into how to best make AI more accessible ...

（Rachel Thomas 是上节 fast.ai 文章的署名作者；该发布文对 Answer.AI 创办人的表述只有 Jeremy Howard 与 Eric Ries 两人。）

## 4. Sebastian Raschka：*Recommendations for Getting the Most Out of a Technical Book*

URL: https://sebastianraschka.com/blog/2025/reading-books.html
Published: 2025-11-11

> I follow a similar approach when I read technical books myself. It is not meant as a universal recipe, but it may be a helpful starting point.

五步（标题原文）：1) First read (offline)；2) Second read (with code)；3) Exercises；4) Review notes and explore further；5) Use the ideas in a project。

第 1 步原文要点：

> I recommend reading the chapter from start to finish without any coding, yet. The goal of this first read-through is to get the big picture first.

> My recommendation is to make the first read-through a short, focused 20-minute reading session with minimal distractions and without overthinking it or getting stuck with details.

> Highlighting or annotating confusing or interesting parts is fine, but I would not look things up at this stage.

第 4 步原文要点：

> Now, after reading the chapter, running the code, and doing the exercises, I recommend going back to highlights and annotations from the previous two read-throughs and seeing if there's still something unclear. This is also a good time to look up additional references or do a quick search to clarify anything that still feels unresolved.

「Additional thoughts」原文：

> If the topic is overall very familiar or easy, and I am primarily reading the book to get some information in later chapters, skimming a chapter is ok (to not waste my time).

（该文主要针对其自著的 LLM from scratch 系列书，文中说明 `For this particular book, I strongly suggest reading it in order since each chapter depends on the previous one`。）

## 5. Tyler Cowen：*How to read a book using o1*

URL: https://marginalrevolution.com/marginalrevolution/2024/12/how-to-read-a-book-using-o1.html
Published: 2024-12-08

> You don't have to upload any book into the system. The Great Cosmic Mind is smarter than most of the books you could jam into the context window. Just start asking questions. The core intuition is simply that you should be asking more questions.

举例：读印度史时遇到 Morley reforms of 1909，提问 `What were the Morley reforms done by the British in India in 1909?`，再问 `did those apply to all parts of India?`。

## 6. Pieter Maes：*Reading across books with Claude Code*

URL: https://pieterma.es/syntopic-reading-claude/
Published: 2026-01-04

> LLMs are overused to summarise and underused to help us read deeper.

> I set Claude Code up with tools to mine a library of 100 non-fiction books. It found sequences of excerpts connected by an interesting idea, or *trails*.

> A chunk is a segment of roughly 500 words that aligns with paragraphs when possible.

> There are over 100,000 extracted topics, far too many to be browsed directly. To support exploration, they are grouped into a hierarchical tree structure.

实现段原文要点：Everything from the plain text to the topic tree is stored in SQLite；topic extraction 使用 Gemini 2.5 Flash Lite，`Processing 100 books used about 60M input tokens and ~£10 in total.`

文中示例 trail「useful-lies」的四段摘录出自 Steve Jobs、Bad Blood、Zero to One、The True Believer；其中 Bad Blood 段是 Theranos 相关摘录（原文：`So they'd recorded a result from one of the times it worked. ... What Shaunak had just described sounded like a sham.`）。

## 7. Hacker News：Show HN（Maes 的 100 本书 trails）

URL: https://news.ycombinator.com/item?id=46567400
Published: 2026-01-10（得分 524，132 条评论）

作者发帖要点：

> I started out with a pipeline in stages, chaining together LLM calls to build up a context of the library. I was mainly getting back the insight that I was baking into the prompts, and the results weren't particularly surprising.

> On a whim, I gave CC access to my debug CLI tools and found that it wiped the floor with that approach.

批评与回应（摘录）：

- 用户 `smusamashah`：`I dont understand the lines connecting two pieces of text. In most cases, the connected words have absolutely zero connection with each other.`
- 用户 `Aurornis`：`The visual style of linking phrases from one section to the next looks neat, but the connections don't seem correct.`
- 作者 `pmaze` 回复：`The "fictions" to "internal motives" one does gel for me ...`、`I find the excerpts themselves often have interesting connections between them, but the key phrases can be a bit out there.`
- 用户 `timoth3y`：`What meaningful connections did it uncover?`
- 用户 `rjh29`：`100 books is too small a datasize`。

**Thanos 一条的准确出处**（逐字）：

> **8organicbits** (2026-01-10 22:29 UTC)
> Can someone break this down for me?
> I'm seeing "Thanos committing fraud" in a section about "useful lies". Given that the founder is currently in prison, it seems odd to consider the lie useful instead of harmful. It kinda seems like the AI found a bunch of loosely related things and mislabeled the group.

> **Closi** (2026-01-10 22:46 UTC)
> I guess the lies were useful until she got caught?

> **Terretta** (2026-01-11 02:16 UTC)
> Thanos is the comic book villain snapping his fingers.

（据此，`Thanos committing fraud` 是评论者 `8organicbits` 自己的写法，同帖后续回复在谈论这个拼写；作者文中引用的摘录来自 Bad Blood 的 Theranos 段落。）

作者关于让 agent 提需求的回复：

> Its initial suggestions were genuinely useful ... After a couple iterations the low hanging fruit was exhausted, and its suggestions started spiralling out beyond what I thought would pay off (like training custom embeddings).

## 8. Hacker News：Ask HN（LLMs helping you read papers and books）

URL: https://news.ycombinator.com/item?id=47023094
Published: 2026-02-15（得分 9，4 条评论）

> **instagib** (2026-02-15 17:35 UTC)
> 400 pages at 400 words per page is 160,000 words. X1.33 tokens ≈212,800 tokens
> Most models local or cloud have issues with very long contexts even if they "support" 1M context window.
> I've tried local models and around 30K context, it starts making up or summarizing content to store it in memory and will not fully reproduce the input.
> You could try re-training a local model on a book or implementation of RAG.

> **rawgabbit** (2026-02-17 02:41 UTC)
> From my experience I had more success asking LLMs to compare three different sources and ask it to identify common themes. Then go over each source giving me direct quotes supporting the theme. For complex writing, I usually find it cannot decipher circular references or poorly organized writing. It tends to always think the point or argument is up front even when it is buried in the middle.

> **isuckatcoding** (2026-02-15 18:19 UTC)
> NotebookLM?

（此帖评论仅 4 条，是个人经验，不是对照实验。）

## 9. Victor Dornea：*Building a personal book library with NotebookLM and Claude Code*

URL: https://blog.dornea.nu/2026/06/02/building-a-personal-book-library-with-notebooklm-and-claude-code/
Published: 2026-06-02

> I now have all my e-books loaded into NotebookLM notebooks, organised year by year, so I can ask questions across everything I have read in a given period. The process is to convert EPUBs and PDFs to Markdown, upload them into the relevant notebook, and start asking questions. A particularly useful feature is that you can select a single source and have a focused conversation about just that one book.

> I used three MCP servers inside Claude Code: notebooklm-mcp (https://github.com/jacob-bd/notebooklm-mcp-cli) — create notebooks, add sources, query them; DropboxMCP; WebFetch。

转换命令（原文）：EPUB 用 `pandoc -t markdown book.epub -o book_full.md`；PDF 用 `pdftotext`。安装 CLI：`uv tool install notebooklm-mcp-cli`。
