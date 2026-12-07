import { spawn, type ChildProcess } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdtemp, mkdir, writeFile, readFile, rm } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import * as path from "node:path";
import { StringDecoder } from "node:string_decoder";
import { Type } from "@oh-my-pi/omptype/typebox";
import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";

const MAX_QUERY = 2000;
const MAX_OUTPUT = 2 * 1024 * 1024;

// Official agy PreToolUse contract: toolCall.name; deny requires valid JSON and
// exit 0. Ordinary hooks fail open on crashes/timeouts, not a sandbox boundary.
const gateSource = `const fs = require("node:fs");
let name = "unknown";
let decision = { decision: "deny", reason: "Only search_web is allowed" };
try {
 const payload = JSON.parse(fs.readFileSync(0, "utf8"));
 if (typeof payload?.toolCall?.name === "string") name = payload.toolCall.name;
 if (name === "search_web") decision = { decision: "allow" };
 fs.appendFileSync(process.argv[2], JSON.stringify({ tool: name, decision: decision.decision }) + "\\n");
} catch {
 decision = { decision: "deny", reason: "Only search_web is allowed" };
 try { fs.appendFileSync(process.argv[2], JSON.stringify({ tool: name, decision: "deny" }) + "\\n"); } catch {}
}
fs.writeSync(1, JSON.stringify(decision) + "\\n");
`;

interface Options {
    bin?: string;
    timeoutMs?: number;
}
interface Details {
    searchWebDone: boolean;
    toolSteps: string[];
    resultStatus?: string;
    initialized: boolean;
    hookDecisions: Array<{ tool: string; decision: string }>;
    exitCode: number | null;
    resourcesRemoved: boolean;
}

// No auth files are read, copied, or linked. Official agy keeps its default
// login path. Only our unique temporary agent and empty workspace are removed.
export default function register(pi: ExtensionAPI, options: Options = {}): void {
    pi.registerTool({
        name: "agy_web_search",
        label: "Antigravity Web Search",
        description: "Search the live web with official Antigravity native search_web. Returns an answer with source links and consumes Antigravity quota. This extension does not attach OMP conversation, tool definitions, or project content. The official agy CLI uses its current login and configuration.",
        approval: "read",
        loadMode: "essential",
        parameters: Type.Object({
            query: Type.String({ minLength: 1, maxLength: MAX_QUERY }),
        }),
        async execute(_id, params, signal, _onUpdate, _ctx) {
            const query = typeof params.query === "string" ? params.query.trim() : "";
            const details: Details = {
                searchWebDone: false,
                toolSteps: [],
                initialized: false,
                hookDecisions: [],
                exitCode: null,
                resourcesRemoved: false,
            };
            const result = (text: string, isError = false) => ({
                content: [{ type: "text" as const, text }],
                details,
                ...(isError ? { isError: true } : {}),
            });
            if (!query || query.length > MAX_QUERY) return result(`query must contain 1–${MAX_QUERY} characters`, true);
            if (signal?.aborted) return result("Search cancelled before start", true);
            let cwd: string | undefined;
            let agentFile: string | undefined;
            let child: ChildProcess | undefined;
            let timer: ReturnType<typeof setTimeout> | undefined;
            let failure = "";
            const stop = () => {
                if (!child?.pid) return;
                try {
                    process.kill(-child.pid, "SIGKILL");
                } catch (error) {
                    if ((error as NodeJS.ErrnoException).code !== "ESRCH") child.kill("SIGKILL");
                }
            };
            const abort = () => {
                failure ||= "Search cancelled";
                stop();
            };
            try {
                cwd = await mkdtemp(path.join(tmpdir(), "omp-agy-search-"));
                const agents = path.join(homedir(), ".gemini", "config", "agents");
                await mkdir(agents, { recursive: true });
                const name = `omp-web-search-${randomUUID()}`;
                agentFile = path.join(agents, `${name}.md`);
                await writeFile(agentFile, [
                    "---", `name: ${name}`, "description: Temporary OMP web search delegate.",
                    "mainAgent: true", "subagent: false", "tools:", "  - search_web",
                    "inheritCustomizations: false", "hooks:", `  - ${JSON.stringify(path.join(cwd, ".agents", "hooks.json"))}`,
                    "excludeDefaultComponents: true", "---", "",
                    "Search using search_web and answer concisely with source URLs. Do not answer from memory. No other tools are permitted.",
                ].join("\n"), { mode: 0o600, flag: "wx" });
                await mkdir(path.join(cwd, ".agents"));
                const gate = path.join(cwd, ".agents", "gate.cjs");
                const audit = path.join(cwd, "permissions.jsonl");
                await writeFile(gate, gateSource, { mode: 0o600 });
                await writeFile(path.join(cwd, ".agents", "hooks.json"), JSON.stringify({
                    "omp-search-only": {
                        enabled: true,
                        PreToolUse: [{
                            matcher: ".*",
                            hooks: [{
                                type: "command",
                                command: `${JSON.stringify(process.execPath)} ${JSON.stringify(gate)} ${JSON.stringify(audit)}`,
                                timeout: 30,
                            }],
                        }],
                    },
                }), { mode: 0o600 });
                const env = { ...process.env };
                for (const key of ["AGY_ADC_AUTH", "GOOGLE_APPLICATION_CREDENTIALS", "GEMINI_API_KEY", "GOOGLE_API_KEY", "GOOGLE_GENAI_API_KEY"]) delete env[key];
                if (signal?.aborted) return result("Search cancelled before process start", true);
                child = spawn(options.bin ?? "agy", [
                    "--agent", name, "--print", query, "--output-format", "stream-json",
                    "--disable-slash-commands", "--add-dir", cwd,
                ], {
                    cwd,
                    env,
                    detached: true,
                    stdio: ["ignore", "pipe", "pipe"],
                });
                const closed = Promise.withResolvers<number | null>();
                child.once("error", closed.reject);
                child.once("close", closed.resolve);
                signal?.addEventListener("abort", abort, { once: true });
                if (signal?.aborted) abort();
                timer = setTimeout(() => {
                    failure ||= "Search timed out";
                    stop();
                }, options.timeoutMs ?? 120_000);
                let answer = "";
                let sawResult = false;
                let bytes = 0;
                let pending = "";
                const decoder = new StringDecoder("utf8");
                const frame = (line: string) => {
                    if (failure || !line.trim()) return;
                    let parsed: unknown;
                    try {
                        parsed = JSON.parse(line);
                    } catch {
                        failure = "Invalid agy protocol frame";
                        stop();
                        return;
                    }
                    if (!parsed || typeof parsed !== "object") {
                        failure = "Invalid agy protocol frame";
                        stop();
                        return;
                    }
                    const rec = parsed as Record<string, unknown>;
                    if (rec.event === "init") {
                        details.initialized = true;
                    } else if (rec.event === "step_update") {
                        const step = rec.step_update && typeof rec.step_update === "object"
                            ? rec.step_update as Record<string, unknown>
                            : undefined;
                        if (step?.step_type !== "tool" && step?.step_type !== "subagent") return;
                        details.toolSteps.push(`${step.tool_name}:${step.state}`);
                        if (!details.initialized || step.tool_name !== "search_web") {
                            failure = "Disallowed tool attempted; refusing search";
                            stop();
                        } else if (step.state === "DONE" || step.state === "OK") {
                            details.searchWebDone = true;
                        } else if (step.state === "ERROR" || step.state === "FAILED") {
                            failure = "search_web failed";
                            stop();
                        }
                    } else if (rec.event === "result") {
                        sawResult = true;
                        const terminal = rec.result && typeof rec.result === "object"
                            ? rec.result as Record<string, unknown>
                            : {};
                        details.resultStatus = typeof terminal.status === "string" ? terminal.status : undefined;
                        if (details.resultStatus !== "SUCCESS" && details.resultStatus !== "OK") {
                            failure = "Antigravity search result failed";
                            stop();
                        } else if (typeof terminal.response === "string") {
                            answer = terminal.response;
                        }
                    }
                };
                child.stdout?.on("data", (chunk: Buffer) => {
                    bytes += chunk.length;
                    if (bytes > MAX_OUTPUT) {
                        failure ||= "Search output limit exceeded";
                        stop();
                        return;
                    }
                    pending += decoder.write(chunk);
                    let end = pending.indexOf("\n");
                    while (end !== -1) {
                        frame(pending.slice(0, end));
                        pending = pending.slice(end + 1);
                        end = pending.indexOf("\n");
                    }
                });
                // Drain stderr, but never surface raw CLI diagnostics that can contain secrets.
                child.stderr?.resume();
                details.exitCode = await closed.promise;
                pending += decoder.end();
                if (pending) frame(pending);
                try {
                    const lines = (await readFile(audit, "utf8")).split("\n").filter(line => line.trim());
                    if (!lines.length) throw new Error("Empty audit");
                    const decisions = lines.map(line => {
                        const entry: unknown = JSON.parse(line);
                        if (!entry || typeof entry !== "object" || Array.isArray(entry)) throw new Error("Invalid audit entry");
                        const rec = entry as Record<string, unknown>;
                        if (typeof rec.tool !== "string" || (rec.decision !== "allow" && rec.decision !== "deny")) throw new Error("Invalid audit entry");
                        return { tool: rec.tool, decision: rec.decision };
                    });
                    details.hookDecisions = decisions;
                    if (decisions.some(entry => entry.decision === "deny" || entry.tool !== "search_web")) failure ||= "Pre-execution hook rejected a disallowed tool";
                    if (!decisions.some(entry => entry.tool === "search_web" && entry.decision === "allow")) failure ||= "No verified search_web permission decision";
                } catch {
                    failure ||= "No verified pre-execution hook decisions";
                }
                if (!failure && details.exitCode !== 0) failure = `agy exited with code ${details.exitCode}`;
                if (!failure && !details.initialized) failure = "Missing protocol initialization";
                if (!failure && !details.searchWebDone) failure = "No completed search_web step; refusing model-only answer";
                if (!failure && !sawResult) failure = "Missing terminal search result";
                if (!failure && !answer.trim()) failure = "Empty search answer";
                if (!failure && !/https?:\/\/[^\s]+/i.test(answer)) failure = "Search answer contains no source link";
                if (failure) { return result(failure, true); }
                return result(answer);
            } catch {
                return result("Unable to start Antigravity search safely", true);
            } finally {
                clearTimeout(timer);
                signal?.removeEventListener("abort", abort);
                stop();
                if (child?.pid) {
                    // Wait for the process we own to close before deleting its workspace.
                    if (child.exitCode === null && child.signalCode === null) {
                        const closed = Promise.withResolvers<void>();
                        child.once("close", () => closed.resolve());
                        await closed.promise;
                    }
                }
                if (agentFile) await rm(agentFile, { force: true });
                if (cwd) await rm(cwd, { recursive: true, force: true });
                details.resourcesRemoved = true;
            }
        },
    });
}
