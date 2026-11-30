# pstack 形式化验证工具链：TLA+、TLC 与 statechart 原文摘录

> Source: 本机已安装的 pstack 技能目录（`~/.agents/skills/{create-formal-verification-skill,maintain-formal-verification-skill,statechart}`）与 `statechart` 自带的测试语料；版本以本机文件内容为准
> Collected: 2026-12-01
> Published: Unknown

摘录性质说明：正文按原文逐字摘录，每块前标注来源文件与行号。中文导览只出现在块外。

## create-formal-verification-skill/SKILL.md

### 先测试与形式化验证的分工

`~/.agents/skills/create-formal-verification-skill/SKILL.md:9-9`

```text
A test checks the cases that someone thought to write. Formal verification checks every case in a stated scope: every order of steps in a model, every input up to a bound, or every input. This skill finds the part of the repo where that matters most, verifies one property of it, and leaves a project-local skill that lets the next agent check a change against that property. Write that skill for an agent who reads it cold, mid-change, and has never seen your work. The user must be able to trust the result and act on it without learning the verification language.
```

### 按问题性质选工具：TLA+、代码级验证器、证明

`~/.agents/skills/create-formal-verification-skill/SKILL.md:19-19`

```text
Pick the tool that answers the question at the lowest cost: a model checker, a proof assistant, an SMT-backed verifier, or another tool. Whether events can happen in a bad order usually suits a model checker over a small model of the design, and TLA+ is the default for that in any language. Whether the code itself behaves for every input, as with memory safety, overflow, or a data-structure invariant, usually suits a verifier that runs on the code. If no verifier runs on this language, say so, and test the real code with generated inputs, not a hand model of the function. A property that must hold at every size, where a bound is not enough, can need a proof. Prefer a tool that the repo's developers can install and run, and tell the user why you chose it.
```

### Able to fail：检查必须见过失败

`~/.agents/skills/create-formal-verification-skill/SKILL.md:24-24`

```text
- **Able to fail.** A check that you have never seen fail proves nothing. Show each property failing on a broken variant of the code it guards, such as a removed check or a reordered step.
```

### 项目本地技能必须包含覆盖记录与 sync commit

`~/.agents/skills/create-formal-verification-skill/SKILL.md:33-33`

```text
Write a project-local skill with frontmatter that names the area and says when to use it. Without frontmatter, the skill never registers. From the skill alone, the next agent must be able to tell whether a change touches the verified code, run the check, tell a real bug from a modeling error, and update the verification when a change is intended. Put the coverage record and the sync commit in the skill, and tell the next agent to move the sync commit forward only after it confirms that the verification describes the code at the new commit. Use this repo's real commands, paths, and nouns, and leave no placeholders.
```

### TLA+ 结果只按名字引用 /statechart

`~/.agents/skills/create-formal-verification-skill/SKILL.md:35-35`

```text
If the check is a TLA+ model, tell the next agent to read every result with the pstack [`/statechart`](../statechart/SKILL.md) skill. It shows each invariant violation the checker finds as its shortest path in plain words. When the check passes, `/statechart` draws a chart of how the system moves between states. Refer to `/statechart` by name. Its commands, options, and file paths change between releases and machines, so copy none of them into the generated skill or its scripts.
```

### 交付前用破坏变体自证

`~/.agents/skills/create-formal-verification-skill/SKILL.md:37-39`

```text
## Prove it before you hand off

Follow the generated skill once, as the next agent would, on a scratch change that breaks the property in the real code. It must catch the break. Then drop the scratch change and confirm that the check is back where it started: passing, or failing only on the findings you will report. A verify skill that was never run is a draft. If the skill misses the break or a step does not run, fix the skill or the verification, not the scratch change.
```

## maintain-formal-verification-skill/SKILL.md

### 描述过期仍然通过，是最危险的情况

`~/.agents/skills/maintain-formal-verification-skill/SKILL.md:9-9`

```text
A formal check proves a property of what it describes. When the code changes and the verification does not, the check can keep passing while it describes code that no longer exists. That pass is the dangerous case, because it looks like a proof. This skill is the upkeep loop for a verify skill that `/create-formal-verification-skill` generated, or for any project-local skill that runs a model checker, prover, or code-level verifier against named code. The project-local skill handles a change that an agent makes while it uses that skill. This skill handles the changes that skipped it: merges, edits made without the skill, and drift that builds up across many commits.
```

### 四种结果：in sync、updated、bug、blocked

`~/.agents/skills/maintain-formal-verification-skill/SKILL.md:13-19`

```text
Give each check one outcome, and say which:

- **in sync**: no change since the last sync alters what the check describes, and the check passes.
- **updated**: the code changed, the verification now describes the new code, and the check passes.
- **bug**: the verification describes the current code, and the code breaks the property. This is a finding about the code. It is not drift.
- **blocked**: the check could not be brought back in line or could not run. Say exactly why.

```

### 先找检查并收集属性、覆盖代码、边界与 sync commit

`~/.agents/skills/maintain-formal-verification-skill/SKILL.md:28-28`

```text
1. **Find the checks.** A verify skill has no fixed name, so find it by what it does: a project skill that runs a model checker, a prover, or another verifier against named code. Read each one you find, or the one the user named. For each check, collect the property, the code it covers, the bounds and assumptions, the command that runs it, and the commit where it was last confirmed to describe the code. If no verify skill exists, stop and point at `/create-formal-verification-skill`. If the skill does not record a sync commit, use the last commit that changed the verification files, and say that you did.
```

### 原样跑一次，不先判定是漂移还是 bug

`~/.agents/skills/maintain-formal-verification-skill/SKILL.md:30-30`

```text
2. **Run it as it is.** Run each check once before you change anything, and record the result. A pass here does not tell you that the code is correct. It tells you that the old description still holds. A failure here can be drift or a bug. Do not decide which until step 5.
```

### 逐个读取受保护代码的改动

`~/.agents/skills/maintain-formal-verification-skill/SKILL.md:32-32`

```text
3. **Read every change to covered code.** Diff the covered files from the sync commit to the current commit, and read each commit message. Also look for code that moved: a covered function that is renamed, split, or moved to another file is still covered code. Also look for new code that touches the state that a check guards, such as a new function that writes the same fields. For each change, decide which of these it is:
```

### 重跑、判定并推进 sync commit

`~/.agents/skills/maintain-formal-verification-skill/SKILL.md:40-44`

```text
5. **Rerun and judge each result.**
   - **Pass:** the check can now pass on a description that has lost the ability to fail. Break the new code the way the property guards against, such as removing a new check or reordering a new step, and confirm that the check catches it. Then drop the break.
   - **Fail:** replay the counterexample against the real code, step by step. If a step cannot happen in the code, the verification is wrong. Fix the verification, and say what was wrong. If every step can happen, it is a bug. Name the commit that introduced it, tell the counterexample as a sequence of steps in the code's own words, and state the harm in one sentence. If a cheap test or reproduction against the real code shows the bug, add it to the report as evidence. Do not commit it to the product code.

6. **Update the verify skill.** Update the code that each check covers, the commands, the bounds, the assumptions, and the sync commit. Set the sync commit to the commit that you checked. Do not move the sync commit for a blocked check, and say so in the report. Then follow the verify skill once as the next agent would, so that you know its steps still run.
```

### 报告必须区分漂移与真实 bug

`~/.agents/skills/maintain-formal-verification-skill/SKILL.md:56-56`

```text
Say outright which failures were drift in the verification and which were bugs in the code. For a check that passed before you updated it and fails after, say that the old pass was on a stale description.
```

## create-verification-skill/SKILL.md

### 项目本地技能目录按宿主变化

`~/.agents/skills/create-verification-skill/SKILL.md:9-9`

```text
Every serious project needs a scripted way to drive the real app and prove behavior: launch it, exercise a feature the way a user would, and capture evidence. This skill generates that as a project-local skill (`<skills>/verify-<app>/`) tailored to the repo. `<skills>` is your harness's project skill folder: `.cursor/skills/` in Cursor, `.claude/skills/` in Claude Code, `.pi/skills/` in Pi, `.agents/skills/` in Codex, OpenCode, and others. If the repo already keeps skills in one of these, use that one. You write the generator's output for the next agent, not for a human: it will be read cold, mid-task, by an agent that has never seen the app.
```

### 模型更新之后同样要用破坏变体自证

`~/.agents/skills/maintain-formal-verification-skill/SKILL.md:40-42`

```text
5. **Rerun and judge each result.**
   - **Pass:** the check can now pass on a description that has lost the ability to fail. Break the new code the way the property guards against, such as removing a new check or reordering a new step, and confirm that the check catches it. Then drop the break.
   - **Fail:** replay the counterexample against the real code, step by step. If a step cannot happen in the code, the verification is wrong. Fix the verification, and say what was wrong. If every step can happen, it is a bug. Name the commit that introduced it, tell the counterexample as a sequence of steps in the code's own words, and state the harm in one sentence. If a cheap test or reproduction against the real code shows the bug, add it to the report as evidence. Do not commit it to the product code.
```

## statechart/SKILL.md

### 入口脚本接受的 JS 运行时与版本

`~/.agents/skills/statechart/SKILL.md:13-13`

```text
`scripts/statechart.ts` is TypeScript, so run it with a runtime that executes TypeScript. `scripts/statechart` is a POSIX shell script that picks Node 22.18 to 22.x, Node 23.6 or later, Bun 1.1.5 or later, or Deno 2.0 or later. On native Windows, run `node --disable-warning=ExperimentalWarning <skill dir>/scripts/statechart.ts` with Node 22.18 to 22.x, or Node 23.6 or later.
```

### TLA+ 调用形式与首次联网安装

`~/.agents/skills/statechart/SKILL.md:22-25`

```text
<skill dir>/scripts/statechart SPEC.tla [--config FILE] [--view FILE] [--out DIR]
```

The first TLA+ run installs TLC and Java with mise and needs the network. `--tactics` applies only to `.lean` files and exits 2 on `.tla` inputs.
```

### Lean 的输出目录、视图模块与固定版本

`~/.agents/skills/statechart/SKILL.md:36-40`

```text
- Pass `--out` to a scratch folder outside the repo so generated charts stay out of your checkout. Without `--out`, the output goes to `<short-theorem>-proof` beside `FILE.lean`. The folder must be new or empty.
- `--view FILE` applies a plain-English view module to `lemmas.mmd` and `proof.mmd`.
- `--tactics` adds raw Lean tactic lines back inside `proof.mmd` boxes for Lean authors. Without it, boxes show claims, new local assumptions, invoked lemmas, and proof outcomes, while `report.md` keeps the full hypotheses and tactic scripts.
- `--config` applies only to TLA+ specs and exits 2 on `.lean` inputs.
- Toolchain lookup checks `LEAN_SYSROOT`, then `lean` and `lake` on `PATH` from the package root, then a pinned `mise` `http:lean` install for `v4.34.1`. Every resolved binary must report `v4.34.1`; any other pin or binary version exits 2.
```

### 写 spec 的三条规则

`~/.agents/skills/statechart/SKILL.md:47-49`

```text
- Write each rule that the operator agrees to as an INVARIANT. A rule can be about a screen, a result, a stored value, or a message. If the model has no variable for a rule, add the variable. Never weaken a rule to make it hold.
- Write `Next` as a disjunction of the actions, such as `YouPressPlay \/ YouPressStop`. If you do not, TLC names every step `Next`.
- A state with no step out breaks `NoDeadlock`, also when it is a correct end state. When an INVARIANT or a PROPERTY already has that name, the rule is `CHECK_DEADLOCK`. Add to `Next` an action that is true only in the end states and changes nothing, such as `Done == phase \in {"paid", "failed"} /\ UNCHANGED vars`, and give it a label in `step()`.
```

### state(vars) 的三种返回形态

`~/.agents/skills/statechart/SKILL.md:55-59`

```text
To show the operator's words, the view exports `state(vars)`. The value that `state()` returns picks the form:

- A string gives a flat chart: `export const state = (v) => (v.paid ? "Paid" : "Paying");`
- An array gives parent states: `export const state = (v) => v.main.split(".");`
- An object gives one parallel region for each key: `export const state = (v) => ({ Playback: v.playback, Volume: v.volume });`
```

### step() 与条件括号

`~/.agents/skills/statechart/SKILL.md:63-65`

```text
The view can also export `step(action, from, to)`. It gets the TLC action name and the values before and after the step, and it returns the label of the arrow. Write each step label as the operator sees it happen, such as "you press play" or "the connect fails". Do not name the code or the TLA+ action. Two actions that end the same in the chart get the same label, so that they share one arrow.

When a step can occur only in some conditions, end its label with the condition in brackets, in the operator's words, such as `you press play [while the file loads]`. In a regions chart, the command writes the condition on the other regions on the arrow, in the words of their labels, such as `[when Offline]`. Your brackets replace it, and two arrows from one state can then look the same. So in a regions chart, do not write brackets for a condition on another region. When a value that no label shows decides where a step goes, name the result in the label, such as "the roster read fails".
```

### 视图模块还可以导出 group、colors 与 title

`~/.agents/skills/statechart/SKILL.md:67-75`

```text
The view can also export these:

- `group(vars)` returns the name of a phase. Each chart state gets the color of its group. When the model states behind one chart state are in different groups, that state gets no color.
- `colors` gives each group name a color class.
- `title` is a string that the chart shows at the top.

The command calls `state()` and `group()` at most once for each model state, and `step()` at most once for each step. The chart and the report both use those answers. Make each function depend only on its arguments.

The chart does not draw a step that stays in one label. Split a label when the operator must see such a step.
```

### breaks、mayBreak 与 TLC 越过违规状态

`~/.agents/skills/statechart/SKILL.md:86-88`

```text
- In the chart, a state that breaks a rule has the class `breaks`. When only some model states behind it break the rule, it has the class `mayBreak`. The Legend names the rules of each mark. When two rules break, it names both on one mark, so say in the hand-off which state breaks which rule. In a regions chart, a state gets a mark when each combination of region states that includes it can break a rule. When a combination can break a rule and none of its states has a mark, each state in that combination gets a mark.
- TLC goes past a state that breaks a rule, so the chart shows the states after a bug.
- Because TLC goes past bugs, a model with no limit on its states can run without end. Keep the constants small, or add a CONSTRAINT.
```

### 约束边界、摘除已破规则重跑与 100,000 状态上限

`~/.agents/skills/statechart/SKILL.md:90-91`

```text
- TLC checks the rules in each state past a CONSTRAINT or an ACTION_CONSTRAINT, but it does not explore that state or check it for deadlock. When TLC's shortest path for a rule ends in such a state, the chart draws that state, and the report gives that path. The chart does not draw the other states past the bound. A deadlock in such a state does not show. TLC also checks the rules after each step that an ACTION_CONSTRAINT excludes, also when it reaches the next state another way. When TLC's shortest path for a rule ends with such a step, the chart draws that step.
- The command checks the rules with TLC on the config as written, with one worker. When a rule breaks, the command removes that rule and runs TLC again, until no rule breaks. After the first break, each run stops at 100,000 distinct states, so that a large model does not run without end. When a run reaches that bound or stops on an error, the report lists the rules that it did not check under "Rules not checked", and the chart does not mark them. A rule that is not checked can hold or break. To check it, remove the rules that break from the config, or make the model smaller. The bound adds a module that changes TLC's order of the variables, so for a property TLC can find a different counterexample than a run without the bound.
```

### 退出码

`~/.agents/skills/statechart/SKILL.md:121-124`

```text
- Exit `0`: closed proof resting on `propext`, `Classical.choice`, and `Quot.sound` at most.
- Exit `1`: audit finding (`sorry`, failing step in the target theorem, open goal, unchecked native code such as `native_decide` or `Lean.ofReduceBool`, or a custom axiom).
- Exit `2`: invalid arguments, bad `--view` export or soundness violation, unsupported Lean pin, `module`-header file, missing or ambiguous theorem, or a hard invariant failure (`checkAxioms` or `checkTree`).
- Exit `130` or `143`: `SIGINT` or `SIGTERM` stopped the run, killed the worker process group, and wrote nothing.
```

### 500 状态绘图预算

`~/.agents/skills/statechart/SKILL.md:130-130`

```text
Show `chart.mmd` (for TLA+) or `lemmas.mmd` (leading for non-math readers) and `proof.mmd` (for Lean 4) to the operator as `mermaid` code blocks. For TLA+, the chart has a budget of 500 states, counted by TLC on the config as written. Above that, the chart draws only the paths to the rules that break, and when no rule breaks, the command writes no `chart.mmd`. It still checks each rule, and the report gives the state count and each bug path. To see the whole graph, make the model smaller.
```

## statechart/scripts

### 运行时选择分支

`~/.agents/skills/statechart/scripts/statechart:18-29`

```text
node=$(version node)
if [ "$node" -ge 23006000 ] || { [ "$node" -ge 22018000 ] && [ "$node" -lt 23000000 ]; }; then
  exec node --disable-warning=ExperimentalWarning "$entry" "$@"
fi
if [ "$(version bun)" -ge 1001005 ]; then
  exec bun "$entry" "$@"
fi
if [ "$(version deno)" -ge 2000000 ]; then
  exec deno run --quiet --no-prompt --allow-read --allow-write --allow-run --allow-env "$entry" "$@"
fi
echo "statechart needs Node 22.18 to 22.x, Node 23.6 or later, Bun 1.1.5 or later, or Deno 2.0 or later." >&2
exit 127
```

### TLC 与 Java 的固定版本、固定参数

`~/.agents/skills/statechart/scripts/run.ts:67-70`

```text
const TLC_TOOL =
  "http:tla2tools[url=https://github.com/tlaplus/tlaplus/releases/download/v1.7.4/tla2tools.jar,checksum=sha256:936a262061c914694dfd669a543be24573c45d5aa0ff20a8b96b23d01e050e88]@1.7.4";
const JAVA_TOOL = "java@temurin-25";
export const PINNED_FLAGS = ["-workers", "1", "-fp", "0", "-lncheck", "final"];
```

### TLC 查找：TLA2TOOLS 与 JAVA 优先，否则 mise 安装

`~/.agents/skills/statechart/scripts/run.ts:186-206`

```text
async function findTlc(cwd: string) {
  const { TLA2TOOLS, JAVA } = process.env;
  if (TLA2TOOLS) return { jar: TLA2TOOLS, java: JAVA || "java" };
  const mise = (...args: string[]) =>
    runChild("mise", args, { cwd, env: { ...process.env, MISE_CEILING_PATHS: cwd } });
  const where = () =>
    Promise.all([mise("where", TLC_TOOL), mise("which", "java", "--tool", JAVA_TOOL)]);
  let found = await where();
  if (found.some((r) => r.status !== 0)) {
    const r = await mise("install", JAVA_TOOL, TLC_TOOL);
    if (r.status !== 0)
      throw new Error(
        `Cannot find TLC: mise install failed: ${r.error?.message ?? r.stderr.trim()}\nOr set TLA2TOOLS to the path of tla2tools.jar, and JAVA to a java binary (Java 11 or later).`,
      );
    found = await where();
  }
  return {
    jar: path.join(found[0].stdout.trim(), "tla2tools.jar"),
    java: JAVA || found[1].stdout.trim(),
  };
}
```

### CHART_STATES 与 RERUN_STATES 常量

`~/.agents/skills/statechart/scripts/ir.ts:135-139`

```text
};

export const RERUN_STATES = 100_000;

export const CHART_STATES = 500;
```

### Lean 唯一支持的版本与各平台资产校验和

`~/.agents/skills/statechart/scripts/lean/toolchain.ts:10-32`

```text
export const SUPPORTED_RELEASES: Readonly<Record<string, LeanRelease>> = {
  [SUPPORTED_LEAN]: {
    version: SUPPORTED_LEAN,
    assets: {
      darwin_aarch64: {
        filename: "lean-4.34.1-darwin_aarch64.zip",
        sha256: "9019fcd34e93fddf0ecf9d40d28f05a86ba563ac3b701a9c5116ce1c96379360",
      },
      darwin_x86_64: {
        filename: "lean-4.34.1-darwin.zip",
        sha256: "60b45c76003a4561fb66d7ec2003569006d255d2860179445e56d3e2a029090e",
      },
      linux_x86_64: {
        filename: "lean-4.34.1-linux.zip",
        sha256: "3013aba02bb8bf31b1cf8c9d956d60fb95bb1c10920dfe91abcaa59cb461ddac",
      },
      linux_aarch64: {
        filename: "lean-4.34.1-linux_aarch64.zip",
        sha256: "b4bcf1d79f1b5859c04625058d3707701d87a65815f7f0686a1f14df821954c5",
      },
    },
  },
};
```

### SVG 渲染使用 pele@1.9.0

`~/.agents/skills/statechart/references/render.md:3-3`

```text
Render each `.mmd` file that you show with the npm package `pele@1.9.0`, and give the operator the SVG. Install Pele once, outside the repo. Write each SVG next to its `.mmd` file, with the same name. The API is at https://pele.run/api. Pass `{ limit: 1_000_000, outputLimit: 8_000_000, maxEdges: 10_000 }` as the options of `render`. Pele's defaults are smaller than a chart of 500 states can be. When Pele throws a `PeleError`, show the operator the Mermaid text and the error.
```

## 测试语料

### TwoPhase 的 TMCommit 条件为 tmPrepared # {}

`~/.agents/skills/statechart/scripts/test/corpus/TwoPhase/TwoPhase.tla:29-34`

```text
TMCommit ==
  /\ tmState = "init"
  /\ tmPrepared # {}
  /\ tmState' = "done"
  /\ msgs' = msgs \cup {[type |-> "Commit"]}
  /\ UNCHANGED <<rmState, tmPrepared>>
```

### RMChooseToAbort 可让单个节点自行中止

`~/.agents/skills/statechart/scripts/test/corpus/TwoPhase/TwoPhase.tla:48-51`

```text
RMChooseToAbort(r) ==
  /\ rmState[r] = "working"
  /\ rmState' = [rmState EXCEPT ![r] = "aborted"]
  /\ UNCHANGED <<tmState, tmPrepared, msgs>>
```

### TCConsistent 规则

`~/.agents/skills/statechart/scripts/test/corpus/TwoPhase/TwoPhase.tla:72-74`

```text
TCConsistent ==
  \A r1, r2 \in RM : ~ /\ rmState[r1] = "aborted"
                       /\ rmState[r2] = "committed"
```

### TwoPhase 报告计数

`~/.agents/skills/statechart/scripts/test/corpus/TwoPhase/report.md:1-4`

```text
# TwoPhase

TLC reached 76 states and 192 steps. The chart draws 10 states and 16 arrows.
The chart does not draw 59 steps that stay in one chart state.
```

### TwoPhaseFixed 的 TMCommit 要求全部节点准备好

`~/.agents/skills/statechart/scripts/test/corpus/TwoPhaseFixed/TwoPhaseFixed.tla:29-34`

```text
TMCommit ==
  /\ tmState = "init"
  /\ tmPrepared = RM
  /\ tmState' = "done"
  /\ msgs' = msgs \cup {[type |-> "Commit"]}
  /\ UNCHANGED <<rmState, tmPrepared>>
```

### TwoPhaseFixed 报告计数

`~/.agents/skills/statechart/scripts/test/corpus/TwoPhaseFixed/report.md:1-3`

```text
# TwoPhaseFixed

TLC reached 56 states and 142 steps. The chart draws 10 states and 12 arrows.
```

### CounterView 全文

`~/.agents/skills/statechart/scripts/test/corpus/CounterView/CounterView.tla:1-15`

```text
---- MODULE CounterView ----
EXTENDS Naturals
VARIABLE x
Init == x = 0
Inc == x' = x + 1
Jump == x = 0 /\ x' = 3
Next == Inc \/ Jump
Spec == Init /\ [][Next]_x
Small == x < 5
NoJump == ~(x = 0 /\ x' = 3)
NotThree == x # 3
NotFive == x # 5
NotOdd == x % 2 = 0
====

```

### CounterView 报告计数与 NotOdd 违规路径

`~/.agents/skills/statechart/scripts/test/corpus/CounterView/report.md:1-8`

```text
# CounterView

TLC reached 5 states and 4 steps. The chart draws 4 states and 5 arrows.
1 state outside the constraints ends a rule's path, and the chart includes it. TLC checks the rules in a state outside the constraints, but it does not explore past it.
1 step that the constraints exclude ends a rule's path, and the chart includes it. TLC checks the rules after such a step, but it does not take the step.

## NotOdd breaks
The shortest path has 1 step:
```

### PickWorker 全文

`~/.agents/skills/statechart/scripts/test/corpus/PickWorker/PickWorker.tla:1-12`

```text
---- MODULE PickWorker ----
EXTENDS TLC
CONSTANTS Workers, First
VARIABLE picked
Init == picked = {}
Pick(w) == picked = {} /\ picked' = {w}
Next == \E w \in Workers : Pick(w)
Spec == Init /\ [][Next]_picked /\ WF_picked(Next)
Perms == Permutations(Workers)
PicksFirst == <>(First \in picked)
====

```

### PickWorker 报告：PicksFirst 成立

`~/.agents/skills/statechart/scripts/test/corpus/PickWorker/report.md:1-12`

```text
# PickWorker

TLC reached 2 states and 1 steps. The chart draws 2 states and 1 arrows.
With SYMMETRY, TLC keeps one representative for each group of states that it counts as the same. An arrow can lead to the representative rather than to the state that the step reaches.

## Rules that hold
PicksFirst

```
