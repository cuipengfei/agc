import { expect, test } from "bun:test";
import { homedir } from "node:os";
import * as path from "node:path";
import type {
    BeforeAgentStartEvent,
    ExtensionAPI,
    ExtensionContext,
    ExtensionRuntime,
} from "@oh-my-pi/pi-coding-agent";
import type antigravitySchemaAdapter from "../extensions/antigravity-schema-adapter.ts";
import type { projectAntigravityTools as projectAntigravityToolsFn } from "../extensions/antigravity-schema-adapter.ts";
const globalDir = path.resolve(process.env.BUN_INSTALL ?? path.join(homedir(), ".bun"), "install/global");
// 使用宿主当前安装路径与真实插件加载器，验证用户扩展的模块加载边界。
const { loadLegacyPiModule } = await import(Bun.resolveSync("@oh-my-pi/pi-coding-agent/extensibility/plugins/legacy-pi-compat", globalDir));
const EXTENSION_PATH = path.resolve(import.meta.dir, "../extensions/antigravity-schema-adapter.ts");
const { projectAntigravityTools, default: register } = await loadLegacyPiModule(EXTENSION_PATH) as {
    projectAntigravityTools: typeof projectAntigravityToolsFn;
    default: typeof antigravitySchemaAdapter;
};
const { toolWireSchema, normalizeSchemaForMCP } = await import(Bun.resolveSync("@oh-my-pi/pi-ai/utils/schema", globalDir));
// 从当前安装版本载入真实上下文构造器，避免自行定义事件上下文接口。
const { ExtensionRunner } = await import(Bun.resolveSync("@oh-my-pi/pi-coding-agent/extensibility/extensions/runner", globalDir));
const { SessionManager } = await import(Bun.resolveSync("@oh-my-pi/pi-coding-agent/session/session-manager", globalDir));

test("可空枚举只改变模型声明，保留原始参数与其他工具", () => {
    const source = { type: "object", properties: {
        topic: { default: null, anyOf: [{ type: "string", enum: ["general", "news"] }, { type: "null" }] },
    }, required: [] };
    const target = { name: "search", description: "Search", parameters: source };
    const other = { name: "read", description: "Read", parameters: { type: "object", properties: { path: { type: "string" } } } };
    const input = [target, other];
    const output = projectAntigravityTools(input);
    expect(output).not.toBe(input);
    expect(output[0]).not.toBe(target);
    expect(output[1]).toBe(other);
    expect(toolWireSchema(output[0]).properties.topic.enum).toEqual(["general", "news"]);
    expect(source.properties.topic.anyOf[1]).toEqual({ type: "null" });
    expect(projectAntigravityTools(input)[0].parameters).toBe(output[0].parameters);
});

test("遍历联合分支且不修改default和enum中的业务对象", () => {
    const parameters = { type: "object", properties: {
        nested: { anyOf: [{ type: "object", properties: { mode: { type: ["string", "null"], enum: ["a", null] } } }, { type: "null" }] },
        data: { type: "object", default: { enum: [null] } },
    } };
    const [output] = projectAntigravityTools([{ name: "nested", description: "", parameters }]);
    expect(output.parameters.properties.nested.anyOf[0].properties.mode.enum).toEqual(["a"]);
    expect(output.parameters.properties.data.default).toEqual({ enum: [null] });
    expect(parameters.properties.nested.anyOf[0].properties.mode.enum).toEqual(["a", null]);
});

test("无可空枚举时保持原引用，null-only声明明确失败", () => {
    const tools = [{ name: "read", description: "", parameters: { type: "object", properties: {} } }];
    expect(projectAntigravityTools(tools)).toBe(tools);
    expect(projectAntigravityTools(undefined)).toBeUndefined();
    expect(() => projectAntigravityTools([{ name: "bad", description: "", parameters: { enum: [null] } }])).toThrow("null-only enum");
});

type Handler = (event: BeforeAgentStartEvent, ctx: ExtensionContext) => Promise<void>;
type SelectedModel = NonNullable<ExtensionContext["model"]>;

function fixture(setModel: (model: SelectedModel) => Promise<boolean>) {
    let handler: Handler | undefined;
    let providerName: string | undefined;
    let providerApi: string | undefined;
    const runner = new ExtensionRunner(
        [],
        {} as ExtensionRuntime,
        "/tmp",
        SessionManager.inMemory("/tmp"),
        {} as ExtensionContext["modelRegistry"],
    );
    register({
        registerProvider(name: string, spec: { api?: string }) {
            providerName = name;
            providerApi = spec.api;
        },
        on(event: string, callback: Handler) {
            if (event === "before_agent_start") handler = callback;
        },
        setModel,
    } as unknown as ExtensionAPI);
    if (!handler) throw new Error("Schema handler was not registered");
    const run = handler;
    return {
        providerName,
        providerApi,
        apply(model?: SelectedModel) {
            return run({ type: "before_agent_start", prompt: "hello", systemPrompt: [] }, runner.createContext(model));
        },
    };
}

const baseModel = {
    id: "antigravity/gemini-3-flash-callback",
    name: "Gemini 3 Flash Callback",
    provider: "antigravity-cli",
    api: "antigravity-acp",
    reasoning: true,
    contextLimit: 1048576,
} as SelectedModel;

test("消费端对投影工具二次转换后嵌套枚举仍无 null，源参数保持 null 可选", () => {
    const source = { type: "object", properties: {
        topic: { default: null, anyOf: [{ type: "string", enum: ["general", "news", null] }, { type: "null" }] },
        nested: { type: "object", properties: { mode: { type: ["string", "null"], enum: ["a", "b", null] } } },
    }, required: [] };
    const normal = { type: "object", properties: { path: { type: "string" } }, required: ["path"] };
    const tools = [
        { name: "search", description: "Search", parameters: source },
        { name: "read", description: "Read", parameters: normal },
    ];
    const [projectedSearch, projectedRead] = projectAntigravityTools(tools);
    const wire = normalizeSchemaForMCP(toolWireSchema(projectedSearch)) as {
        properties: {
            topic: { default: unknown; enum: unknown[]; type: unknown[] };
            nested: { properties: { mode: { enum: unknown[]; type: unknown[] } } };
        };
        required: unknown[];
    };
    expect(wire.properties.topic.enum).toEqual(["general", "news"]);
    expect(wire.properties.topic.type).toContain("null");
    expect(wire.properties.topic.default).toBeNull();
    expect(wire.properties.nested.properties.mode.enum).toEqual(["a", "b"]);
    expect(wire.properties.nested.properties.mode.type).toContain("null");
    expect(wire.required).toEqual([]);
    // 二次转换不回写源参数：null 可选声明与默认值原样保留。
    expect(source.properties.topic.anyOf[0].enum).toEqual(["general", "news", null]);
    expect(source.properties.nested.properties.mode.enum).toEqual(["a", "b", null]);
    expect(source.properties.topic.default).toBeNull();
    // 无可空枚举的工具在整条链路上保持原引用、声明不变。
    expect(projectedRead).toBe(tools[1]);
});

test("before_agent_start 把未兼容的 antigravity-cli 切到兼容 api 且保留元数据，其余不切换", async () => {
    const calls: SelectedModel[] = [];
    const f = fixture(async model => { calls.push(model); return true; });
    expect(f.providerName).toBe("antigravity-cli");
    expect(f.providerApi).toBe("antigravity-schema-compat");
    await expect(f.apply(baseModel)).resolves.toBeUndefined();
    expect(calls).toEqual([{ ...baseModel, api: "antigravity-schema-compat" }]);
    expect(calls[0]).not.toBe(baseModel);
    for (const other of [
        { ...baseModel, provider: "openai" },
        { ...baseModel, provider: "google-antigravity" },
        { ...baseModel, api: "antigravity-schema-compat" },
    ] as SelectedModel[]) {
        await expect(f.apply(other)).resolves.toBeUndefined();
    }
    await expect(f.apply(undefined)).resolves.toBeUndefined();
    expect(calls).toHaveLength(1);
});

test("凭据不可用时 setModel 失败明确上抛而非吞掉", async () => {
    const f = fixture(async () => false);
    await expect(f.apply(baseModel)).rejects.toThrow("Antigravity credentials are unavailable");
});
