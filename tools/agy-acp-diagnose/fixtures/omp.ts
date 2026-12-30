#!/usr/bin/env bun
import { stat } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

const globalDir = join(process.env.BUN_INSTALL ?? join(homedir(), ".bun"), "install/global");
// OMP 安装路径由 BUN_INSTALL 决定，使用当前版本的真实 Host。
const { AgyHost } = await import(Bun.resolveSync("@oh-my-pi/pi-ai/providers/antigravity-cli/host", globalDir));
const { StepWriter } = await import(Bun.resolveSync("@oh-my-pi/pi-ai/providers/antigravity-cli/step-writer", globalDir));
const { AssistantMessageEventStream } = await import(Bun.resolveSync("@oh-my-pi/pi-ai/utils/event-stream", globalDir));
const { getLogsDir } = await import(Bun.resolveSync("@oh-my-pi/pi-utils/dirs", globalDir));
if (!getLogsDir().startsWith(join(process.env.XDG_STATE_HOME!, "omp"))) throw new Error("OMP logs are not isolated");
await stat(join(process.env.XDG_STATE_HOME!, "omp"));
const host = new AgyHost();
const model = { id: "fixture-model", api: "antigravity-acp", provider: "antigravity-cli", cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 } };
const writer = new StepWriter(model, new AssistantMessageEventStream());
try {
    await host.step(model, {
        systemPrompt: ["SENSITIVE_SYSTEM_SENTINEL\nSAFE_LINE"],
        tools: [{ name: "search", description: "SENSITIVE_TOOL_SENTINEL", parameters: { type: "object", properties: {} } }],
        messages: [{ role: "user", content: [{ type: "text", text: "Say OK only." }], timestamp: Date.now() }],
    }, { geminiDir: process.env.FAKE_GEMINI_DIR!, reasoning: "medium" }, writer);
} catch (error) {
    // 捕获响应端故意不提供模型文本。
    if (!(error instanceof Error && error.message === "Antigravity CLI ended the request without a usable response")) throw error;
} finally {
    await host.dispose();
}
