import { createRequire } from "node:module";
import { homedir } from "node:os";
import * as path from "node:path";
import type { Context, Model, Tool } from "@oh-my-pi/pi-ai";
import { type AntigravityCliOptions, streamAntigravityCli } from "@oh-my-pi/pi-ai/providers/antigravity-cli";
import { normalizeSchemaForMCP, toolWireSchema } from "@oh-my-pi/pi-ai/utils/schema";
import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import type schemaTraverse from "json-schema-traverse";

const hostRequire = createRequire(path.join(process.env.BUN_INSTALL ?? path.join(homedir(), ".bun"), "install/global/node_modules/@oh-my-pi/pi-ai/package.json"));
const traverse: typeof schemaTraverse = hostRequire("json-schema-traverse");

const projectedSchemas = new WeakMap<object, Tool["parameters"]>();

// Antigravity 拒绝枚举中的 null；只修改模型声明，保留原工具的参数校验。
export function projectAntigravityTools(tools: Context["tools"]): Context["tools"] {
    if (!tools) return tools;
    let projected: Tool[] | undefined;
    for (let i = 0; i < tools.length; i++) {
        const tool = tools[i];
        let parameters = projectedSchemas.get(tool.parameters);
        if (!parameters) {
            const wire = normalizeSchemaForMCP(toolWireSchema(tool)) as Record<string, unknown>;
            let needsProjection = false;
            traverse(wire, { cb(schema) { needsProjection ||= Array.isArray(schema.enum) && schema.enum.includes(null); } });
            parameters = tool.parameters;
            if (needsProjection) {
                const copy = structuredClone(wire);
                traverse(copy, { cb(schema) {
                    if (!Array.isArray(schema.enum) || !schema.enum.includes(null)) return;
                    const values = schema.enum.filter(value => value !== null);
                    if (values.length === 0) throw new Error(`Antigravity cannot advertise null-only enum: ${tool.name}`);
                    schema.enum = values;
                } });
                parameters = copy as Tool["parameters"];
            }
            projectedSchemas.set(tool.parameters, parameters);
        }
        if (parameters === tool.parameters) continue;
        projected ??= tools.slice();
        projected[i] = { ...tool, parameters };
    }
    return projected ?? tools;
}

export default function antigravitySchemaAdapter(pi: ExtensionAPI) {
    // 使用 ProviderHooks.stream 原位拦截请求，保持 model.api === "antigravity-acp"，
    // 避免破坏 antigravityCliReplayedDigests 等按 api 判定的宿主逻辑。
    pi.registerProvider("antigravity-cli", {
        stream(model, context, options) {
            const target = model.provider === "antigravity-cli";
            return streamAntigravityCli(
                model as Model<"antigravity-acp">,
                target ? { ...context, tools: projectAntigravityTools(context.tools) } : context,
                options as AntigravityCliOptions,
            );
        },
    });
}
