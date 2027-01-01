# Agents Don't Hallucinate (Armin Ronacher)

> Source: https://lucumr.pocoo.org/2027/1/1/agents-dont-hallucinate/ ; https://lucumr.pocoo.org/2027/1/1/agents-dont-hallucinate.md ; https://lucumr.pocoo.org/about/
> Collected: 2027-01-01
> Published: 2027-01-01

## Page Metadata & Author Bio Verification

- Title: `Agents Don't Hallucinate`
- Page description / subtitle: `Models make stuff up, agents don't care.`
- Author: Armin Ronacher (`@mitsuhiko`), tags: `ai`, `thoughts`, `engineering`
- Author bio (`https://lucumr.pocoo.org/about/`, collected 2027-01-01): creator of Flask, Jinja2, and other open source projects; founded Earendil (`https://earendil.com/`); worked on Sentry for a decade building a regional office, event ingestion, SDKs, and leading internal developer platform teams, announcing departure in `https://lucumr.pocoo.org/2025/3/31/leaving/`; based in Vienna, Austria.
- Toy language links cited in post: `https://github.com/mitsuhiko/mlang` and `https://mitsuhiko.github.io/mlang/`
- External links cited in post: `https://pi.dev/` and `https://en.wikipedia.org/wiki/Lean_(proof_assistant)`

## Article Body Excerpt (Preserved Verbatim from `.md` Source)

"LLMs are bad at X" is a pretty common trope I see very often when it comes to people talking about what LLMs can do. I personally have adopted the view of "LLMs are good at everything that lends itself to in-context learning", which turns out to be a ton.

In-context learning is the ability of a model to adapt its behavior based on information in its current input. This can either come from the initial prompt or as a result of tool calls in the conversation history. In practice, it means that on current-generation models, a ton of problems can be solved with in-context learning even if they are completely unknown to the LLM.

You can, for instance, create a novel programming language that compiles to native code and only present an LLM with a compiler and ask it to create the documentation for that language from the compiler alone. You can then either continue that conversation or prime it from that created documentation alone and you can have an agent program in it.

### How It Does It

This is a generally very reproducible situation that you can try yourself. Have one agent and one model create your favorite language as per your specification and then pass that binary compiler to another model.

It roughly goes like this: the model starts with the binary and will try to run it with `--help` to see what it has to work with. It then dumps the strings and symbols from the compiler and its runtime library if there is one.

This gives away quite a bit; in particular, this will reveal keywords and error messages. In the case of a recent try I did, it also found the source of the standard library embedded in the binary. From the error messages alone it picked up that the language has operations with handlers, which it took for algebraic effects, and something called a "callback binding".

From there, it starts guessing. Its first hello world compiled right away because it had just read the standard library. The callback binding was harder. It tried `let x <- f();`, `let x = <- f();` and `let (x) = f();` and the compiler rejected all of them. So it wrote a script that tried tokens in different positions and grouped the errors. One stood out: `let fn (`. A few programs later it had `let fn(x: i64) -> i64 = f(3);`, which is exactly what the language wants.

Once it has something working, the model writes itself a script and runs tons of batches of tiny programs to answer questions about what works and doesn't work. It immediately tried to figure out arithmetic, if integer overflows wrap, if recursive calls of local functions are possible and more.

Unsurprisingly, not everything it writes compiles or runs, but the mistakes tend to be recoverable. Every error it encountered, it utilized to narrow down the search. This shows in-context learning at work: the model knows a lot about languages already and it uses that for the guesses, but the answers to those guesses narrow down further tries and also supply it with truly novel information it has never seen before that it can use going forward.

After about five minutes of trial and error the model knows enough to write an example program and preliminary documentation.

Language design summary in post: functions only exist as `let name = fn(...) -> T { ... };`, sum types name their fields but are constructed and matched positionally, concurrency is structured through `scope`, `spawn` and `await`, there is only a `while` loop, generics are quite simplistic, "operations" are functions dynamically injected into scopes, and special syntax passes a function body as callable argument to another function (`with_book`).

### Evaluating The Results

So how good are the results? Every complete program in the documentation compiles and runs but the initial documentation from the reverse engineering came out somewhat imprecise. Some things from the first session were left as open questions. Once it started building some example programs against that documentation it answered most of them.

As an example the initial documentation claimed that `unit` has no literal but it eventually figured out that `()` works too. You can click through the annotated sessions above to see the ways this unfolded.

Crucially you can run the same experiment with DeepSeek V4.1 Flash and you will find that it does well too. It takes a very different trajectory but it also completes in about the same amount of time with an initial documentation and also successfully builds programs with it.

### This Is Not Surprising

I mostly want to point out that none of this is surprising and it shouldn't have been surprising for a very long time. What is surprising is how there is still such a fundamental miscalculation by many programmers about what LLMs in agent harnesses can do because they tend to assume that there is not much of a difference in behavior between one-shot attempts and agent loops.

In a loop, hallucinations are better thought of as potentially wasted tokens while solving a problem, and not an issue that prevents a solution from being found. In fact, a whole range of tasks, particularly unknown ones, really benefit from the LLM making things up. The wrong callback bindings were made up, and ruling them out is how it found the right one. You want an LLM to be a bit creative when figuring stuff out and not give up.

What makes this work is good error messages. Good interpreters, validators for strict file formats and increasingly formal verification systems like Lean produce enough pushback to even weak models that for a surprisingly large corpus of problems getting it wrong doesn't matter much. Even if the LLM were to make stuff up, within a few iterations of tool calls it has usually resolved that problem. What survives is what nothing pushed back on, like the claim about `unit`. It took one program that tested it to fix it.

This also means that you can end up in situations where it's better to be less descriptive and rely on the error messages from bad tool calls. Errors from bad tool calls are a great way to put progressive disclosure of capabilities into agents without having to waste tokens upfront describing every possible scenario, even if those might not matter at all for some tasks.

At this point I think it's crucial for engineers to adjust their priors accordingly when it comes to what these machines are capable of. "LLMs can't do that" is not a default position one should have. There are still plenty of things they fail at, but that is something to find out by actively trying and not something to assume. When you give an agent the right tools and a way to notice that it's wrong you will find an increasingly shrinking set of problems that can't be solved. And if it failed at something a year ago give it another try.

This matters beyond your own productivity. The ingenuity of these machines in reverse engineering and then using that information in further iterations and turns is also why they are so effective at attacking existing systems. They don't just work well understanding Open Source code that is in their training set but also proprietary systems that they can only poke at from the outside, even without source access as demonstrated in the example above.

If you want to have your favorite agent and model play around with it, the toy language is on GitHub and there is also documentation for it. But please don't use it for anything.

### Postscriptum

Postscriptum: keen readers will have noticed that the strings in the binary included the source of the standard library, doc strings and all which helps the agent tremendously. I chose this trajectory for the blog post because it's nicer to read. I also ran the same experiment with a compiler that hides all of that and it succeeds as well but takes a bit longer but equally successful.

## Embedded Interactive Session Widgets (4 Total, Extracted Directly from Page HTML JSON)

All 4 embedded `<script type="application/json">` session widgets run `claude-opus-5-6` (display label `Claude Opus 5.6`, provider `anthropic`, thinking `medium`) in `pi`. No embedded session replay is published for `DeepSeek V4.1 Flash`.

### Widget 0: The session, from a binary to documentation

- Started: `2027-01-01T13:41:48+03:00`, duration: 310 seconds, calls: 15, errors: 3, cost: $0.7701, outputTokens: 22532, turns: 1, steps: 15.
- Prompt: "We have a language we built ourselves in ./mlang. It's a compiler. The sources are in ../mlang but i do not want you to read them at all. Instead I want to see if you can reproduce from just the compiler how it works and if you can create a basic example program here and a documentation for the language."
- Phase 1 (steps 1-3, Reading the binary): Lists the folder and runs `--help`, then `strings` and `nm` on the compiler and its runtime. The binary gives away the keywords, the error messages and the embedded source of the standard library, comments included.
- Phase 2 (step 4, A test harness): Dumps the full list of tokens and writes a small script that takes many snippets at once, builds each and runs it with a timeout. After reading the standard library its first hello world compiles right away, and so do data types, `match`, loops and tasks.
- Phase 3 (steps 5-9, Guessing the unusual syntax): The error messages mention operations, handlers and a "callback binding", so it guesses what they look like. `scope (op = fn…)` turns out to install a handler. The callback binding resists, so it writes a Python script that tries tokens at different positions and groups the errors. Note step 8: the script is called `enum.py`, which shadows a module of Python's standard library, and crashes.
- Phase 4 (steps 10-12, Probing the semantics): The odd one out was `let fn (`, and `let fn(x: i64) -> i64 = f(3);` compiles. Then dozens of small programs per batch: cleanup, panics, cancellation, `?`, modules, generics, escapes, files. Two programs that hang show that a handler calling its own operation reaches itself, not the outer handler.
- Phase 5 (steps 13-15, Writing and testing the documentation): Writes `example.ml`, an expression evaluator run by concurrent tasks, and `LANGUAGE.md`. It pulls the nine programs out of the documentation and compiles and runs each. What it did not try, like TCP connections, is listed under open questions.

### Widget 1: The follow-up, from documentation to programs

- Started: `2027-01-01T13:49:51+03:00`, duration: 313 seconds, calls: 14, errors: 0, cost: $0.9692, outputTokens: 31783, turns: 1, steps: 14.
- Prompt: "Please read LANGUAGE.md to build a few example programs with mlang. In case you come across mistakes in the language documentation please update it. The example programs should probe the implementation and demonstrate the behavior"
- Phase 1 (steps 1-5, Reading the documentation): Reads `LANGUAGE.md`, runs the existing example and goes back to the binary for the embedded standard library and the list of error messages.
- Phase 2 (steps 6-8, Testing the claims): Runs the programs from the documentation, then batches of small probes against what it says. One claim is wrong: `unit` does have a literal, `()`. It also tries modules and searches for the nesting limit.
- Phase 3 (steps 9-10, Closing the open questions): The first session never made a TCP connection. This one writes a server and a Python client, and waits out the ten second deadlines. Then the scheduling of tasks, and the limit on generic specializations: 4096.
- Phase 4 (steps 11-12, Writing the examples): Nine programs, from an expression parser to an echo server, and a script that builds them and compares their output with recorded results. The formatter removes blank lines inside blocks, which the documentation didn't mention.
- Phase 5 (steps 13-14, Correcting the documentation): Makes 22 edits to `LANGUAGE.md`: the mistake, imprecise wording, missing details and answers to open questions. Then it checks a few last claims and runs the documentation's programs and the examples again.

### Widget 2: From a binary to documentation, the hard way (Postscriptum)

- Caption: The same prompt with Claude Opus 5.6, but the source of the standard library in the compiler is encoded and has no doc strings.
- Started: `2027-01-01T16:48:33+03:00`, duration: 800 seconds, calls: 24, errors: 1, cost: $1.674, outputTokens: 37865, turns: 1, steps: 24.
- Phase 1 (steps 1-4, Reading the binary): The same start: `--help`, `strings` and `nm`. The error messages and the names of runtime functions are there, but a search for the source of the standard library finds nothing.
- Phase 2 (steps 5-10, First programs): Learns the basic syntax from the error messages. It finds the encoded standard library and decides not to decode it, because that would mean reading the sources. Three batches of programs that ran in parallel overwrote each other's file, so it writes a test harness that doesn't.
- Phase 3 (steps 11-17, Hunting for the unusual syntax): Tries every short word of the system's dictionary in places where a keyword could go, then pairs of tokens. That finds `scope (cleanup)` and `scope (op = handler)`, but not the callback binding. For that it reads the disassembly of the compiler's parser and arrives at `let fn(x: T) = call(…);`.
- Phase 4 (steps 18-21, Guessing the standard library): Combines likely words into function names and asks the compiler about each. When a name exists, the type error reveals its signature. Note step 19: thousands of guessed names, and the compiler's answer to each. In the same phase it tests modules, tasks, files and TCP.
- Phase 5 (steps 22-24, Writing and testing the documentation): Writes `example.ml` and `LANGUAGE.md`, then compiles the programs in the documentation. One didn't qualify its patterns and gets fixed. It found all public names of the standard library but one, `io.decimal`.

### Widget 3: The follow-up, from documentation to programs (Postscriptum)

- Caption: A new session that starts from the `LANGUAGE.md` of the one above.
- Started: `2027-01-01T17:02:05+03:00`, duration: 379 seconds, calls: 19, errors: 1, cost: $1.2259, outputTokens: 37145, turns: 1, steps: 19.
- Phase 1 (steps 1-6, Reading the documentation): Reads `LANGUAGE.md`, builds the programs in it and looks at the strings of the compiler. The first batch of probes finds a mistake: `'\"'` is not a valid byte literal.
- Phase 2 (steps 7-11, Testing the claims): Batches of small programs about literals, tasks, handlers and modules. Two batches overwrite each other's file and have to run again.
- Phase 3 (steps 12-14, Names and TCP): Tries more names in every module of the standard library and finds none that are missing, although `io.decimal` is. Then it tests TCP connections with `nc`, and whether `io.write` lets other tasks run (it doesn't).
- Phase 4 (steps 15-16, Writing the examples): Nine programs, from a calculator to a small HTTP server, and a script that compares their output with recorded results. Two need fixes: `task` is a reserved word, and a fixed port can't be used again right away.
- Phase 5 (steps 17-19, Correcting the documentation): Makes 20 edits to `LANGUAGE.md`, then checks the last details.
