# NotebookLM 功能更新、使用批评与同类阅读产品摘录

> Source: 见各节小标题下的完整 URL；2026-12-20 抓取后摘录，个别页面无法直读的条目在各节注明
> Collected: 2026-12-20
> Published: 2025-04-03 至 2026-06-08（各节分别标注）

## 1. Google 官方：NotebookLM 功能更新

### 1a. *6 NotebookLM features to help students learn*

URL: https://blog.google/innovation-and-ai/models-and-research/google-labs/notebooklm-student-features/
Published: 2025-09-08

> NotebookLM now offers new features to help you actively learn and master subjects. You can now create flashcards and quizzes from your documents, generate tailored reports, and deepen understanding with the new Learning Guide.

> Audio Overviews now include Brief, Critique, and Debate formats for diverse perspectives on sources.

> These interactive tools are grounded entirely in your sources.

> Both flashcards and quizzes give you the option to dig deeper; just click "explain" and NotebookLM will generate a detailed overview, helping you understand a flashcard definition or explaining why you got a quiz question wrong, with citations pointing back to the original source material.

> We're introducing a new "Learning Guide" option that encourages participation with probing, open-ended questions. Instead of just giving answers, it helps you break down problems step-by-step and adapts explanations to your needs, building a deeper understanding of the subject. Learning Guide is like having a personal tutor for your sources directly within NotebookLM.

### 1b. *NotebookLM launches new features to help students study*

URL: https://blog.google/innovation-and-ai/models-and-research/google-labs/notebooklm-studying-help/
Published: 2025-04-03

> NotebookLM's new Mind Map feature generates interactive visual diagrams to help you grasp the overall structure of your sources and notes and connect seemingly unrelated concepts. You can easily zoom in on specific areas and click concepts to get summaries about any topic within the mind map.

### 1c. Google Workspace Updates：*New ways to customize and interact with your content in NotebookLM*

URL: https://workspaceupdates.googleblog.com/2026/03/new-ways-to-customize-and-interact-with-your-content-in-NotebookLM.html
Published: 2026-03

> Improved flashcards & quizzes: Progress is now saved and loaded across sessions when using Flashcards and Quizzes in NotebookLM. Users can also now mark flashcards as "Got it" or "Missed it," shuffle the deck, and use a new results screen to rerun any cards they missed.

> Cinematic Video Overviews: Cinematic Video Overviews are immersive, deep-dive videos with fluid animations and rich, detailed visuals to help you learn and engage with the topics you care about.

页面末尾功能列表（原文）：`Slide revisions, new infographic styles, improved flashcards & quizzes, EPUB as a source, PPTX export, saved and secure conversation history, artifact creation in chat`。

### 1d. *Do your best research with NotebookLM*

URL: https://blog.google/innovation-and-ai/products/notebooklm/better-research-notebooklm/
Published: 2026-06-08（页面标注 Updated July 16, 2026）

> Today we're introducing across the board upgrades to NotebookLM that deliver new agentic capabilities in chat and more advanced reasoning to tackle the most complex research projects.

> These updates are rolling out globally on the web starting today to all users with Google AI Ultra and all Workspace business customers with AI Expanded Access, and we plan to expand to others over time.

（本文仍用 `NotebookLM` 指产品名；`Gemini Notebook` 的称呼见本仓 `wiki/ai-coding-agents/google-ai-pro-agent-integration-and-llm-provider-boundaries.md`。）

## 2. 使用批评与实测

### 2a. University of Pittsburgh：*AI-generated 'podcasts' are useful but prone to errors, says this Pitt researcher*

URL: https://www.pittwire.pitt.edu/features-articles/2026/02/17/ian-flynn-notebooklm-podcasts-agu-perspectives
Published: 2026-02-17

> Flynn and Peters found the overviews produced engaging, plain-language summaries and used "fairly accurate and creative analogies" that could be helpful when it came to education and accessibility of complicated research.

> Each overview also contained errors, however, and they were always at the end of the overview. Sometimes errors took the form of unjustified extrapolation — for instance, from the identification of a certain volcanic feature, the first overview extrapolated the presence of liquid water and the possibility of life on Mars. Neither of these conclusions were in the original paper.

> But sometimes the errors were more subtle, which could make them more difficult for nonexperts to detect. To remedy this, Flynn and Peters suggested always reading the original source material.

对应论文（页面未直读，来自检索结果标题）：*The Usefulness of NotebookLM's Audio Overview for Planetary Scientists*, Perspectives of Earth and Space Scientists, 2025，DOI 页 https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2025CN000282 。

### 2b. Zenn（kauchi）：*A Technique for "Divide-and-Conquer" Reading of O'Reilly Books Prone to Being Left Unread, Using NotebookLM*

URL: https://zenn.dev/kauchi/articles/read-book-with-notebook-lm?locale=en
Published: Unknown（页面标注约 10 个月前）

> When you load a thick technical book (such as an O'Reilly book) into NotebookLM as-is, there are issues like the summary accuracy dropping and slide generation being spread across the whole book, blurring the focus.

> By splitting the PDF by chapter using a Python script and feeding it into NotebookLM, I became able to generate high-quality explanations and slides specialized to each chapter.

> However, if you load an entire book as-is, a slide show or quiz targeting the whole book gets created, and it tends to become a "blurry-focused" output that forcibly summarizes a long context.

### 2c. Learn With Darin：*NotebookLM: A Practitioner's Field Guide*

URL: https://learn.techwithdarin.com/guides/notebooklm/
Published: Unknown

> Work poorly : short or chatty sources (the hosts pad to fill time), highly technical material with formulas or code (the audio format can't render them), notebooks with conflicting sources (the hosts try to reconcile and end up vague).

### 2d. 检索结果摘要（页面未能直读，仅记录检索工具返回的原文片段）

- ACM Design of Communication 2025，*Thinking Smarter, not Harder? Google NotebookLM's Misalignment Problem in Education*（https://dl.acm.org/doi/10.1145/3711670.3764628 ）：`NotebookLM provides statistical word compression of source texts that sometimes misses a text's ... Summaries remain limited in their capacity to synthesize source content and provide real analysis. NotebookLM generates flat and generic ...`（片段在 `...` 处被检索工具截断）。
- TESL-EJ，*From Academic Text to Talk-Show: Deepening Engagement and Understanding with Google NotebookLM*（https://tesl-ej.org/wordpress/issues/volume28/ej112/ej112int/ ）：`Most worrying is that some learners may assume that the content of the discussions is based solely on the source text and may end up misquoting it. They may attribute an idea to the source text when it was actually an extension or example ...`。

## 3. 同类阅读产品

### 3a. Open Notebook 对照 NotebookLM 的用户报告

URL: https://github.com/lfnovo/open-notebook/discussions/132
Published: Unknown（页面标注约 1 年前）

> Output from NotebookLM: 926 words of with links to references to verify the source.
> Output from Open-notebook: 321 words of lesser quality, and without links to be able to verify the sources.

（这是单个用户在同一 prompt、同一来源上的一次对比，不是系统评测；项目 Discussion #1315 `Evidence-Centered Research — where Open Notebook is heading` 另有项目方说明：`Today it often produces a useful answer; it does not systematically deliver the two guarantees behind that promise`，该页本次未直读，出自检索结果摘要。）

### 3b. MarginNote 5 与 LiquidText 对照

URL: https://www.marginnote.com/en/vs-liquidtext/
Published: Unknown（页面标注约 1 个月前）

> LiquidText centers on pinching distant pages together and connecting excerpts on a freeform canvas. MarginNote 5 turns every excerpt into a structured card that lives simultaneously in the document, mind map, and review deck.

> Multi-PDF / EPUB study sets; every card stays linked along book → chapter → mind-map node → source paragraph

> LiquidText excels at making sense of complex documents right now — pinching page 14 next to page 210 and drawing a line between clauses is hard to beat for legal review or contract analysis.

平台说明（原文）：MarginNote 5 的原生平台是 `iPad, Mac, iPhone (no official native Windows or Android app ...)`；LiquidText 是 `iPad, Mac, and Windows`。（该页是 MarginNote 官方站的对比页，立场偏向自家产品。）

### 3c. Heptabase（第三方介绍页）

URL: https://stack.liuhuo.org/en/discover/heptabase
Published: 页面标注 `The homepage as of 2026-09-19`

> Heptabase (heptabase.com) is a visual note-taking and personal knowledge management (PKM) app developed by Hepta Platforms, Inc., founded in Taiwan in 2021. ... instead of stacking notes as linear documents, Heptabase turns every note into a card that can be placed on whiteboards, grouped into sections, connected, and nested.

（本次未抓取 Readwise Reader 的 Ghostreader 官方文档；二者的 PDF 高亮卡片、页码区间提问等功能说明只来自聚合检索摘要，不在此摘录。）
