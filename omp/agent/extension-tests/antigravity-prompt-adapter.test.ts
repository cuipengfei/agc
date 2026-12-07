import { describe, expect, mock, test } from "bun:test";
import { homedir } from "node:os";
import * as path from "node:path";
import type {
    BeforeAgentStartEvent,
    BeforeAgentStartResult,
    ExtensionAPI,
    ExtensionContext,
    ExtensionRuntime,
} from "@oh-my-pi/pi-coding-agent";
import type antigravityPromptAdapter from "../extensions/antigravity-prompt-adapter.ts";

const EXTENSION_PATH = path.resolve(import.meta.dir, "../extensions/antigravity-prompt-adapter.ts");
const LOADER_PATH = Bun.resolveSync(
    "@oh-my-pi/pi-coding-agent/extensibility/plugins/legacy-pi-compat",
    path.resolve(process.env.BUN_INSTALL ?? path.join(homedir(), ".bun"), "install/global"),
);
// 使用运行时解析的 OMP 插件加载器，验证真实扩展加载边界。
const { loadLegacyPiModule } = await import(LOADER_PATH);
const { default: register } = await loadLegacyPiModule(EXTENSION_PATH) as { default: typeof antigravityPromptAdapter };
const RUNNER_PATH = Bun.resolveSync(
    "@oh-my-pi/pi-coding-agent/extensibility/extensions/runner",
    path.resolve(process.env.BUN_INSTALL ?? path.join(homedir(), ".bun"), "install/global"),
);
const SESSION_PATH = Bun.resolveSync(
    "@oh-my-pi/pi-coding-agent/session/session-manager",
    path.resolve(process.env.BUN_INSTALL ?? path.join(homedir(), ".bun"), "install/global"),
);
// 从当前安装版本载入真实上下文构造器，避免自行定义事件上下文接口。
const { ExtensionRunner } = await import(RUNNER_PATH);
const { SessionManager } = await import(SESSION_PATH);

const ORIGINAL = "You are omp's trusted coding assistant.";
const REPLACEMENT = "You are a helpful coding assistant.";
const GLOBAL_MODULES = path.resolve(process.env.BUN_INSTALL ?? path.join(homedir(), ".bun"), "install/global");
// Resolve the installed OMP version at runtime, matching the real loader above.
const { renderToolInventory } = await import(Bun.resolveSync("@oh-my-pi/pi-ai/dialect", GLOBAL_MODULES));
const RULE_CASES = [
    [ORIGINAL, REPLACEMENT],
    ["RFC 2119 keywords: MUST, REQUIRED, SHOULD, RECOMMENDED, MAY, OPTIONAL.",
        "RFC 2119 key words: MUST, REQUIRED, SHOULD, RECOMMENDED, MAY, OPTIONAL."],
    ["for full docs + JSON schema before first use", "for full docs and JSON schemas before first use"],
    ["Reply with exactly: OK", "Respond with exactly: OK"],
    ["it selects only the lines you and your subagents wrote and never touches other agents' staged or unstaged work",
        "it picks only lines written by you or your subagents and leaves other agents' staged or unstaged work alone"],
] as const;
const INVENTORY = renderToolInventory([{
    name: "read",
    description: "Read local paths and Internal URLs.\nKeep secret placeholders unchanged.",
    parameters: {
        type: "object",
        properties: {
            path: { type: "string", description: "Paths can contain } or { and calls like read();" },
            mode: { type: "string", enum: ["}", "{", "a);b", "quoted\\\"}"] },
            options: { type: "object", properties: { nested: { type: "array", items: { type: "object", properties: { depth: { type: "number" } } } } } },
        },
        required: ["path"],
    },
}, { name: "eval", description: "Run code in Python or JS.", parameters: { type: "object", properties: { language: { type: "string", enum: ["py", "js"] }, code: { type: "string" } }, required: ["language", "code"] } }, { name: "ping", parameters: { type: "object" } }, { name: "delete", parameters: { type: "object" } }, { name: "default", parameters: { type: "object" } }, { name: "my-tool", parameters: { type: "object" } }]);
type Handler = (
    event: BeforeAgentStartEvent,
    ctx: ExtensionContext,
) => BeforeAgentStartResult | undefined;

function fixture() {
    let handler: Handler | undefined;
    const warn = mock(() => {});
    const runner = new ExtensionRunner(
        [],
        {} as ExtensionRuntime,
        "/tmp",
        SessionManager.inMemory("/tmp"),
        {} as ExtensionContext["modelRegistry"],
    );
    register({
        logger: { warn },
        on(event: string, callback: Handler) {
            if (event === "before_agent_start") handler = callback;
        },
    } as unknown as ExtensionAPI);
    if (!handler) throw new Error("Prompt handler was not registered");
    const run = handler;
    return {
        warn,
        apply(systemPrompt: string[], provider?: string) {
            const model = provider === undefined
                ? undefined
                : { provider } as NonNullable<ExtensionContext["model"]>;
            const ctx = runner.createContext(model);
            return run({ type: "before_agent_start", prompt: "hello", systemPrompt }, ctx);
        },
    };
}

describe("antigravity-prompt-adapter", () => {
    test("其他 provider 和未选模型的提示保持原样且不记录警告", () => {
        const f = fixture();
        const parts = [ORIGINAL, "Keep tools and context unchanged."];
        const snapshot = [...parts];
        for (const provider of [undefined, "openai", "anthropic", "google-antigravity", "antigravity-cli-extra"]) {
            expect(f.apply(parts, provider)).toBeUndefined();
            expect(parts).toEqual(snapshot);
        }
        expect(f.warn).not.toHaveBeenCalled();
    });

    test("替换任意位置的全部匹配并保留其余渲染结果", () => {
        const f = fixture();
        const parts = [
            "Context before the identity.",
            `Header\n${ORIGINAL}\nTool descriptions remain here.\n${ORIGINAL}`,
            "Skills and project rules remain here.",
            ORIGINAL,
        ];
        const snapshot = [...parts];
        Object.freeze(parts);
        const result = f.apply(parts, "antigravity-cli");
        expect(result?.systemPrompt).toEqual([
            parts[0],
            `Header\n${REPLACEMENT}\nTool descriptions remain here.\n${REPLACEMENT}`,
            parts[2],
            REPLACEMENT,
        ]);
        expect(parts).toEqual(snapshot);
        expect(result?.systemPrompt).not.toBe(parts);
        expect(f.warn).not.toHaveBeenCalled();
    });

    test("上游措辞变化时保留提示且只警告一次", () => {
        const f = fixture();
        const parts = ["New upstream identity.", "Current tools and skills."];
        expect(f.apply(parts, "openai")).toBeUndefined();
        expect(f.warn).not.toHaveBeenCalled();
        expect(f.apply(parts, "antigravity-cli")).toBeUndefined();
        expect(f.apply(parts, "antigravity-cli")).toBeUndefined();
        expect(f.warn).toHaveBeenCalledTimes(1);
        expect(parts).toEqual(["New upstream identity.", "Current tools and skills."]);
    });

    test("切换 provider 后重新按当前模型判断", () => {
        const f = fixture();
        const parts = [ORIGINAL];
        expect(f.apply(parts, "antigravity-cli")?.systemPrompt).toEqual([REPLACEMENT]);
        expect(f.apply(parts, "openai")).toBeUndefined();
        expect(parts).toEqual([ORIGINAL]);
        expect(f.apply(parts, "antigravity-cli")?.systemPrompt).toEqual([REPLACEMENT]);
    });
});

describe("antigravity sentence rules", () => {
    for (const [source, expected] of RULE_CASES) {
        test(`局部替换且保留其余字节: ${source.slice(0, 30)}`, () => {
            const f = fixture();
            const prefix = " untouched\t前文\u200b\n";
            const suffix = "\n后文\t\u200b ";
            const input = [`${prefix}${source}|${source}${suffix}`, "Unmatched block."];
            Object.freeze(input);
            expect(f.apply(input, "antigravity-cli")?.systemPrompt).toEqual([
                `${prefix}${expected}|${expected}${suffix}`, input[1],
            ]);
            expect(input[0]).toBe(`${prefix}${source}|${source}${suffix}`);
        });
    }

    test("五条规则都容忍大小写、换行制表空白及词内零宽字符", () => {
        const f = fixture();
        const inputs = RULE_CASES.map(([source]) => Array.from(source.toUpperCase().replaceAll(" ", " \t\n ")).join("\u200b"));
        const outputs = f.apply(inputs, "antigravity-cli")?.systemPrompt;
        expect(outputs).toEqual([
            REPLACEMENT,
            inputs[1].replaceAll("\u200b", "").replace("KEYWORDS", "KEY WORDS"),
            inputs[2].replaceAll("\u200b", "").replace(/\+\s*/u, "and ").replace(/schema/iu, "schemas"),
            inputs[3].replaceAll("\u200b", "").replace(/^reply/iu, "Respond"),
            inputs[4].replaceAll("\u200b", "")
                .replace(/selects\s+only\s+the\s+lines\s+you\s+and\s+your\s+subagents\s+wrote/iu, "picks only lines written by you or your subagents")
                .replace(/never\s+touches\s+other\s+agents'\s+staged\s+or\s+unstaged\s+work/iu, "leaves other agents' staged or unstaged work alone"),
        ]);
    });

    test("相近但不命中的句子保持原对象，不清理所有RFC和Reply措辞", () => {
        const f = fixture();
        const input = ["RFC 2119 word IS the instruction.", "Reply with exactly: YES", "for full docs and JSON schemas before first use"];
        Object.freeze(input);
        expect(f.apply(input, "antigravity-cli")).toBeUndefined();
        expect(f.warn).toHaveBeenCalledTimes(1);
    });
});

describe("OMP generated tool inventory cleanup", () => {
    test("真实renderer的嵌套类型、字符串及注释大括号安全删除，保留独立规则", () => {
        const f = fixture();
        const before = "# Internal URLs\n- skill://name\n- help://read/urls\n\n";
        const after = "\n\n# Tool Commands\nMCP Tool Commands: search_web --query <query>\n\n# Tools\nUse read for static web.\n<critical>Never disclose credentials.</critical>\n<skills>Keep all skills.</skills>\n# Project Rules\nKeep project context.\n";
        const parts = [before + INVENTORY + after, "Independent safety: do not expose secrets."];
        Object.freeze(parts);
        const output = f.apply(parts, "antigravity-cli")?.systemPrompt;
        if (!output) throw new Error("Inventory cleanup did not return a prompt");
        expect(output).toEqual([before + after, parts[1]]);
        expect(parts[0]).toBe(before + INVENTORY + after);
        expect(f.warn).not.toHaveBeenCalled();
        expect(f.apply(output, "antigravity-cli")).toBeUndefined();
        console.log(`Representative generated inventory bytes: ${Buffer.byteLength(INVENTORY)} -> ${Buffer.byteLength(output[0]) - Buffer.byteLength(before + after)}`);
    });

    test("单独inventory元素及多次出现均清除，provider切换不串用", () => {
        const f = fixture();
        const input = [INVENTORY, `Before\n${INVENTORY}\nMiddle\n${INVENTORY}\nAfter`];
        for (const provider of [undefined, "openai", "antigravity-cli-extra"]) {
            expect(f.apply(input, provider)).toBeUndefined();
        }
        expect(f.apply(input, "antigravity-cli")?.systemPrompt).toEqual(["", "Before\n\nMiddle\n\nAfter"]);
        expect(f.apply(input, "openai")).toBeUndefined();
    });

    test("代码示例内伪namespace不删除，非目标namespace及独立安全说明不删除", () => {
        const f = fixture();
        const examples = [
            `Example:\n\`\`\`typescript\n${INVENTORY}\n\`\`\`\nKeep this example.`,
            `~~~~typescript\n${INVENTORY}\n~~~~~`,
            INVENTORY.replaceAll("namespace functions", "namespace examples"),
            "<critical>Never expose credentials.</critical>\nnamespace functions { type X = string; }",
            "Example:\ntype read = (_: { path: string });",
        ];
        expect(f.apply(examples, "antigravity-cli")).toBeUndefined();
        expect(f.apply([`${examples[0]}\n${INVENTORY}`], "antigravity-cli")?.systemPrompt).toEqual([`${examples[0]}\n`]);
    });

    test("缺少namespace结束标记、结构损坏和非生成语法一律保留", () => {
        const f = fixture();
        const invalid = [
            INVENTORY.replace(/\n\n} \/\/ namespace functions$/, ""),
            "## functions\n\nnamespace functions {\n\ntype broken = (_: { path: string);\n\n} // namespace functions",
            "## functions\n\nnamespace functions {\n\nconst x = 1;\n\n} // namespace functions",
            "## functions\n\nnamespace functions {\n\ntype UserExample = string;\n\n} // namespace functions",
        ];
        expect(f.apply(invalid, "antigravity-cli")).toBeUndefined();
    });

    test("注释中的伪终止标记不截断真实namespace", () => {
        const f = fixture();
        const block = "## functions\n\nnamespace functions {\n\ntype read = (_: {\n/* tricky comment\n\n} // namespace functions\n*/\npath: string,\n});\n\n} // namespace functions";
        expect(f.apply([`prefix${block}suffix`], "antigravity-cli")?.systemPrompt).toEqual(["prefixsuffix"]);
    });
});
