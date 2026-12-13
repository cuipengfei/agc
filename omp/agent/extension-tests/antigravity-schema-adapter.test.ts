import { expect, test } from "bun:test";
import { homedir } from "node:os";
import * as path from "node:path";
import type { ExtensionAPI, ExtensionContext, ProviderConfig } from "@oh-my-pi/pi-coding-agent";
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
const { getProviderHooks, setProviderHooks } = await import(Bun.resolveSync("@oh-my-pi/pi-ai/provider-hooks", globalDir));
const { streamSimple } = await import(Bun.resolveSync("@oh-my-pi/pi-ai/stream", globalDir));
const { antigravityCliReplayedDigests } = await import(Bun.resolveSync("@oh-my-pi/pi-ai/providers/antigravity-cli", globalDir));
const { AgyHost } = await import(Bun.resolveSync("@oh-my-pi/pi-ai/providers/antigravity-cli/host", globalDir));
const { ModelRegistry } = await import(Bun.resolveSync("@oh-my-pi/pi-coding-agent/config/model-registry", globalDir));
const { AuthStorage } = await import(Bun.resolveSync("@oh-my-pi/pi-coding-agent/session/auth-storage", globalDir));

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

type SelectedModel = NonNullable<ExtensionContext["model"]>;

const baseModel = {
    id: "gemini-4-neon",
    name: "Gemini 4 Neon",
    provider: "antigravity-cli",
    api: "antigravity-acp",
    reasoning: true,
    contextWindow: 1048576,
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

test("通过 ProviderHooks.stream 原位注册 antigravity-cli，不改写 model.api 且保留 antigravityCliReplayedDigests 兼容", async () => {
    const events: string[] = [];
    let registeredName: string | undefined;
    let registeredConfig: ProviderConfig | undefined;
    register({
        registerProvider(name: string, config: ProviderConfig) {
            registeredName = name;
            registeredConfig = config;
        },
        on(event: string) {
            events.push(event);
        },
        async setModel() {
            throw new Error("should not call setModel");
        },
    } as unknown as ExtensionAPI);

    expect(registeredName).toBe("antigravity-cli");
    expect(registeredConfig?.api).toBeUndefined();
    expect(registeredConfig?.streamSimple).toBeUndefined();
    expect(typeof registeredConfig?.stream).toBe("function");
    expect(events).toEqual([]);
    if (!registeredName || !registeredConfig) throw new Error("Provider config was not registered");

    const auth = await AuthStorage.create(":memory:");
    const registry = new ModelRegistry(auth);
    const previousHook = getProviderHooks("antigravity-cli");
    try {
        registry.registerProvider(registeredName, registeredConfig, EXTENSION_PATH);
        expect(getProviderHooks("antigravity-cli")?.stream).toBe(registeredConfig.stream);
    } finally {
        setProviderHooks("antigravity-cli", previousHook);
    }

    // 回归校验：保留 model.api === "antigravity-acp" 时，宿主能够查询到活跃 AgyHost 的 replayedDigests；
    // 旧版改写成自定义 api 会令 antigravityCliReplayedDigests 返回 undefined，导致 /shake 误删 thinking。
    const host = new AgyHost("/tmp/fake-agy-dir");
    const digests = new Set(["digest-1"]);
    host.replayedDigests = () => digests;
    const sessions = new Map([["antigravity-acp:acct:sess-1", host]]);
    expect(antigravityCliReplayedDigests(baseModel, sessions, "sess-1")).toBe(digests);
    expect(
        antigravityCliReplayedDigests({ ...baseModel, api: "antigravity-schema-compat" } as SelectedModel, sessions, "sess-1"),
    ).toBeUndefined();
});

test("注册的 stream hook 无凭据时交由 streamAntigravityCli 明确报错，且不篡改原工具参数", async () => {
    let streamHook: ProviderConfig["stream"];
    register({
        registerProvider(_name: string, config: ProviderConfig) {
            streamHook = config.stream;
        },
    } as unknown as ExtensionAPI);
    if (!streamHook) throw new Error("Stream hook was not registered");

    const source = {
        type: "object",
        properties: {
            topic: { anyOf: [{ type: "string", enum: ["general", "news"] }, { type: "null" }] },
        },
    };
    const stream = streamHook(
        baseModel,
        {
            systemPrompt: [],
            messages: [],
            tools: [{ name: "search", description: "Search", parameters: source as never }],
        },
        {},
    );
    const final = await stream.result();
    expect(final.stopReason).toBe("error");
    expect(final.errorMessage).toContain("Antigravity CLI requires sign-in");
    expect(source.properties.topic.anyOf[1]).toEqual({ type: "null" });
});

test("真实 streamSimple 经由 ProviderHooks.stream 分发到扩展 hook，保留 antigravity-acp 且正确映射 reasoning", async () => {
    let registeredName: string | undefined;
    let registeredConfig: ProviderConfig | undefined;
    register({
        registerProvider(name: string, config: ProviderConfig) {
            registeredName = name;
            registeredConfig = config;
        },
    } as unknown as ExtensionAPI);
    if (!registeredName || !registeredConfig?.stream) throw new Error("Stream hook was not registered");

    const auth = await AuthStorage.create(":memory:");
    const registry = new ModelRegistry(auth);
    const catalogModel = registry.getAll().find(
        (m: SelectedModel) => m.provider === "antigravity-cli" && m.api === "antigravity-acp" && m.reasoning,
    );
    if (!catalogModel) throw new Error("Catalog antigravity-cli model not found");

    const previousHook = getProviderHooks("antigravity-cli");
    let intercepted: { api?: string; reasoning?: unknown } | undefined;
    try {
        registry.registerProvider(registeredName, registeredConfig, EXTENSION_PATH);
        const installed = getProviderHooks("antigravity-cli")?.stream;
        if (!installed) throw new Error("Provider hook was not installed");

        // 包装已安装的扩展 hook 以观测 streamSimple -> mapOptionsForApi -> hooks.stream 的真实传参，
        // 同时真正执行扩展 hook 体（触发 projectAntigravityTools 并交由 streamAntigravityCli 报错）。
        setProviderHooks("antigravity-cli", {
            stream(model, context, options) {
                intercepted = { api: model.api, reasoning: (options as { reasoning?: unknown }).reasoning };
                return installed(model, context, options);
            },
        });
        const source = {
            type: "object",
            properties: {
                topic: { anyOf: [{ type: "string", enum: ["general", "news"] }, { type: "null" }] },
            },
        };
        const stream = streamSimple(
            catalogModel,
            {
                systemPrompt: [],
                messages: [],
                tools: [{ name: "search", description: "Search", parameters: source as never }],
            },
            { reasoning: "high" },
        );
        const final = await stream.result();
        expect(intercepted).toEqual({ api: "antigravity-acp", reasoning: "high" });
        expect(catalogModel.api).toBe("antigravity-acp");
        expect(final.stopReason).toBe("error");
        expect(final.errorMessage).toContain("Antigravity CLI requires sign-in");
        expect(source.properties.topic.anyOf[1]).toEqual({ type: "null" });
    } finally {
        setProviderHooks("antigravity-cli", previousHook);
    }
});
