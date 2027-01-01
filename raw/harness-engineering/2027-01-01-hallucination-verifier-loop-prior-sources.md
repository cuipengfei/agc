# Prior Sources: LLM Hallucination as Candidate Generation with External Verifiers

> Source: Exa web search excerpts from Nature, arXiv, and simonwillison.net (individual URLs listed per section)
> Collected: 2027-01-01
> Published: 2023-08-03 to 2025-03-02 (multi-source collection)

Note: Excerpts below preserve the verified passages returned via Exa search during this session; sections not retrieved in full are not extrapolated.

## 1. Google DeepMind: FunSearch (Nature, 2023-12-14)

- Title: Mathematical discoveries from program search with large language models
- URL: https://www.nature.com/articles/s41586-023-06924-6
- Companion blog URL: https://deepmind.google/blog/funsearch-making-new-discoveries-in-mathematical-sciences-using-large-language-models/
- Published: 2023-12-14
- Authors: Bernardino Romera-Paredes, Mohammadamin Barekatain, Alexander Novikov, Matej Balog, Manish Kumar, Emilien Dupont, Francisco J. R. Ruiz, Jordan S. Ellenberg, Pengming Wang, Omar Fawzi, Pushmeet Kohli, Alhussein Fawzi

Excerpts:

> Large language models (LLMs) have demonstrated tremendous capabilities in solving complex tasks, from quantitative reasoning to understanding natural language. However, LLMs sometimes suffer from confabulations (or hallucinations), which can result in them making plausible but incorrect statements. This hinders the use of current large models in scientific discovery. Here we introduce FunSearch (short for searching in the function space), an evolutionary procedure based on pairing a pretrained LLM with a systematic evaluator. ... Applying FunSearch to a central problem in extremal combinatorics—the cap set problem—we discover new constructions of large cap sets going beyond the best-known ones, both in finite dimensional and asymptotic cases. ... We showcase the generality of FunSearch by applying it to an algorithmic problem, online bin packing, finding new heuristics that improve on widely used baselines.

> FunSearch (short for searching in the function space) combines a pretrained (frozen) LLM, whose goal is to provide creative solutions, with an evaluator, which guards against confabulations and incorrect ideas. FunSearch iterates over these two components, evolving initial low-scoring programs into high-scoring ones discovering new knowledge.

> We believe that the LLM used within FunSearch does not use much context about the problem; the LLM should instead be seen as a source of diverse (syntactically correct) programs with occasionally interesting ideas.

## 2. Subbarao Kambhampati et al.: LLM-Modulo Frameworks (arXiv, 2024)

- Paper A Title: Position: LLMs Can't Plan, But Can Help Planning in LLM-Modulo Frameworks
- Paper A URL: https://arxiv.org/html/2402.01817
- Paper A Version Date: 2024-06-12 (arXiv:2402.01817v3)
- Paper B Title: Can Large Language Models Reason and Plan?
- Paper B URL: https://arxiv.org/html/2403.04121
- Paper B Date: 2024-03-08
- Companion ICML 2024 slides URL: https://icml.cc/media/icml-2024/Slides/33965.pdf (Author: Subbarao Kambhampati)

Excerpts from arXiv:2402.01817:

> We argue that auto-regressive LLMs cannot, by themselves, do planning or self-verification (which is after all a form of reasoning), and shed some light on the reasons for misunderstandings in the literature. We also argue that LLMs should be viewed as universal approximate knowledge sources that have much more meaningful roles to play in planning/reasoning tasks beyond simple front-end/back-end format translators. We present a vision of LLM-Modulo Frameworks that combines the strengths of LLMs with external model-based verifiers in a tighter bi-directional interaction regime.

> The central position of the paper is that LLMs cannot plan themselves but can play a variety of constructive roles in solving planning tasks–especially as approximate knowledge sources and candidate plan generators in so-called LLM-Modulo Frameworks, where they are used in conjunction with external sound model-based verifiers.

> On the contrary, as discussed in the Introduction, their uncanny ability to generate ideas/potential candidate solutions–albeit with no guarantees about those guesses–can be valuable in the generate-test-critique setups in conjunction with either model-based verifiers or expert humans in the loop.

> Hard constraints refer to correctness verification which can include causal correctness, timeline correctness, resource constraint correctness as well as unit tests. ... We reiterate that the soundness of the LLM-modulo framework is inherited from the soundness of the correctness (hard) critics.

Excerpts from arXiv:2403.04121:

> The cleanest approach–one we advocate–is to let an external model-based plan verifier do the back prompting and to certify the correctness of the final solution. In general, such LLM-Modulo frameworks can gainfully leverage the amazing idea generation capabilities of LLMs with sound external verifiers in a generate-test-critique framework with guarantees.

> Indeed two recent studies from my lab–one on plan verification and the other on constraint verification--seem to throw cold water on this optimism by showing that with "self-verification" performance actually worsens. This is because LLMs hallucinate both false positives and false negatives while verifying the solutions they generate.

## 3. Andrej Karpathy Quote on LLMs as "Dream Machines" (2023-12-09)

- Title: A quote from Andrej Karpathy
- Collected by: Simon Willison
- URL: https://simonwillison.net/2023/Dec/9/andrej-karpathy/
- Published: 2023-12-09

Verbatim quote:

> I always struggle a bit with I'm asked about the "hallucination problem" in LLMs. Because, in some sense, hallucination is all LLMs do. They are dream machines.
>
> We direct their dreams with prompts. The prompts start the dream, and based on the LLM's hazy recollection of its training documents, most of the time the result goes someplace useful.
>
> It's only when the dreams go into deemed factually incorrect territory that we label it a "hallucination". It looks like a bug, but it's just the LLM doing what it always does.

## 4. Simon Willison on Code Execution Loops and Hallucinations in Code (2023-08-03 & 2025-03-02)

### 4a. Catching up on the weird world of LLMs (2023-08-03)

- URL: https://simonwillison.net/2023/aug/3/weird-world-of-llms/
- Author: Simon Willison
- Published: 2023-08-03

Excerpt:

> In a way, this is a workaround for the hallucination problem. If it hallucinates code that doesn't work, and then tests it, it can spot the errors and rewrite it until it works.

### 4b. Hallucinations in code are the least dangerous form of LLM mistakes (2025-03-02)

- URL: https://simonwillison.net/2025/Mar/2/hallucinations-in-code/
- Author: Simon Willison
- Published: 2025-03-02

Excerpts:

> Hallucinations in code are the least harmful hallucinations you can encounter from a model.

> The real risk from using LLMs for code is that they'll make mistakes that aren't instantly caught by the language compiler or interpreter. And these happen all the time!

> The moment you run LLM generated code, any hallucinated methods will be instantly obvious: you'll get an error. You can fix that yourself or you can feed the error back into the LLM and watch it correct itself.

> With code you get a powerful form of fact checking for free. Run the code, see if it works.

> In some setups— ChatGPT Code Interpreter, Claude Code, any of the growing number of "agentic" code systems that write and then execute code in a loop—the LLM system itself will spot the error and automatically correct itself.

> Just because code looks good and runs without errors doesn't mean it's actually doing the right thing. ... You have to run it yourself!
