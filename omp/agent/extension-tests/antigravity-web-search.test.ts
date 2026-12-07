import { afterAll, expect, test } from "bun:test";
import { watch } from "node:fs";
import { mkdtemp, writeFile, readFile, rm, access } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import * as path from "node:path";

const globalDir = path.resolve(process.env.BUN_INSTALL ?? path.join(homedir(), ".bun"), "install/global");
// Intentionally exercise the installed OMP plugin-loading boundary and runtime-selected global installation.
const { loadLegacyPiModule } = await import(Bun.resolveSync("@oh-my-pi/pi-coding-agent/extensibility/plugins/legacy-pi-compat", globalDir));
const { default: register } = await loadLegacyPiModule(path.resolve(import.meta.dir, "../extensions/antigravity-web-search.ts"));
const root = await mkdtemp(path.join(tmpdir(), "agy-search-test-"));
const bin = path.join(root, "agy");
const metadata = path.join(root, "metadata.json");
await writeFile(bin, `#!/usr/bin/env bun
const fs = require("node:fs");
const cp = require("node:child_process");
const p = require("node:path");
const args = process.argv.slice(2);
const get = key => args[args.indexOf(key) + 1];
const query = get("--print");
const name = get("--agent");
const agent = p.join(require("node:os").homedir(), ".gemini", "config", "agents", name + ".md");
const cwd = process.cwd();
const md = fs.readFileSync(agent, "utf8");
if (!md.includes("tools:\\n  - search_web\\n") || !md.includes("hooks:") || !md.includes(JSON.stringify(p.join(cwd, ".agents", "hooks.json"))) || /^(model|inheritMcp|agents|skills|rules|mcpServers):/m.test(md) || args.includes("--dangerously-skip-permissions") || args.includes("--gemini-dir")) process.exit(9);
const hooks = JSON.parse(fs.readFileSync(p.join(cwd, ".agents", "hooks.json"), "utf8"));
const command = hooks["omp-search-only"].PreToolUse[0].hooks[0].command;
const gate = input => { const result = cp.spawnSync(command, { shell: true, input, encoding: "utf8" }); if (result.status !== 0) throw Error("gate failed"); return JSON.parse(result.stdout).decision; };
const checks = query === "no-hook" ? [] : [gate(JSON.stringify({toolCall:{name:"search_web"}}))];
if (query === "hook-denial") checks.push(gate(JSON.stringify({toolCall:{name:"run_command"}})), gate("invalid"));
fs.writeFileSync(${JSON.stringify(metadata)}, JSON.stringify({ cwd, agent, pid: process.pid, checks, query }));
const emit = value => process.stdout.write(JSON.stringify(value) + "\\n");
if (query !== "no-init") emit({event:"init", init:query === "missing-manifest" ? {} : {tools:query === "bad-isolation" ? ["search_web","run_command"] : ["search_web"]}});
if (["timeout", "cancel"].includes(query)) { setInterval(() => {}, 1000); }
else if (query === "nonzero") process.exit(7);
else if (query === "illegal") { emit({event:"step_update",step_update:{step_type:"tool",tool_name:"run_command",state:"ACTIVE"}}); setInterval(()=>{},1000); }
else {
 if (query !== "no-search") emit({event:"step_update",step_update:{step_type:"tool",tool_name:"search_web",state:query === "tool-failed" ? "ERROR" : "DONE"}});
 const response = query === "empty" ? "" : query === "no-source" ? "中文搜索回答" : "中文搜索回答 https://example.com/来源";
 const bytes = Buffer.from(JSON.stringify({event:"result",result:{status:query === "failed" ? "ERROR" : "SUCCESS",response}}));
 const split = bytes.indexOf(Buffer.from("中")) + 1;
 process.stdout.write(bytes.subarray(0,split));
 setTimeout(()=>process.stdout.write(bytes.subarray(split)),20);
}
`, { mode: 0o700 });
afterAll(() => rm(root, { recursive: true, force: true }));

interface Result {
    isError?: boolean;
    content: Array<{ type: string; text: string }>;
    details: {
        initialized: boolean;
        hookDecisions: Array<{ tool: string; decision: string }>;
        searchWebDone: boolean;
        resourcesRemoved: boolean;
        resultStatus?: string;
    };
}
interface Tool {
    name: string;
    approval: string;
    loadMode: string;
    execute(id: string, params: { query: string }, signal?: AbortSignal): Promise<Result>;
}
function tool(timeoutMs = 3000, executable = bin): Tool {
    let registered: Tool | undefined;
    register({
        registerTool(value: Tool) {
            registered = value;
        },
    }, { bin: executable, timeoutMs });
    if (!registered) throw Error("tool not registered");
    return registered;
}
async function removedResources() {
    const info = JSON.parse(await readFile(metadata, "utf8"));
    await expect(access(info.cwd)).rejects.toThrow();
    await expect(access(info.agent)).rejects.toThrow();
    expect(() => process.kill(info.pid, 0)).toThrow();
    return info;
}

test("真实OMP loader注册read/essential独立搜索工具", () => {
    const registered = tool();
    expect(registered.name).toBe("agy_web_search");
    expect(registered.approval).toBe("read");
    expect(registered.loadMode).toBe("essential");
});
test("真实实现：UTF8分片、无末尾换行、前置hook、资源清理", async () => {
    const result = await tool().execute("ok", { query: "utf8" });
    expect(result.isError).toBeUndefined();
    expect(result.content[0].text).toBe("中文搜索回答 https://example.com/来源");
    expect(result.details.initialized).toBe(true);
    expect(result.details.searchWebDone).toBe(true);
    expect(result.details.resultStatus).toBe("SUCCESS");
    expect(result.details.resourcesRemoved).toBe(true);
    expect((await removedResources()).checks).toEqual(["allow"]);
});
for (const [query, message] of [
    ["nonzero", "code 7"],
    ["no-search", "No completed search_web"],
    ["tool-failed", "search_web failed"],
    ["failed", "result failed"],
    ["empty", "Empty search"],
    ["illegal", "Disallowed tool"],
    ["no-hook", "No verified pre-execution hook decisions"],
    ["no-init", "Disallowed tool"],
    ["hook-denial", "hook rejected"],
    ["no-source", "no source link"],
]) {
    test(`失败关闭与资源回收：${query}`, async () => {
        const result = await tool().execute(query, { query });
        expect(result.isError).toBe(true);
        expect(result.content[0].text).toContain(message);
        await removedResources();
    });
}
test("init清单不作为工具权限依据", async () => {
    for (const query of ["bad-isolation", "missing-manifest"]) {
        const result = await tool().execute(query, { query });
        expect(result.isError).toBeUndefined();
        expect(result.details.initialized).toBe(true);
        expect(result.details.hookDecisions).toContainEqual({ tool: "search_web", decision: "allow" });
        await removedResources();
    }
});
test("不存在的agy启动失败并回收临时文件", async () => {
    const result = await tool(3000, path.join(root, "nonexistent-agy")).execute("missing-bin", { query: "test" });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain("Unable to start Antigravity search safely");
    expect(result.details.resourcesRemoved).toBe(true);
}, 3000);
// These integration cases intentionally exercise real cross-process cancellation and deadlines; fake timers cannot drive a child process.
test("超时终止自己创建的进程并清理", async () => {
    const result = await tool(700).execute("timeout", { query: "timeout" });
    expect(result.content[0].text).toContain("timed out");
    await removedResources();
});
test("取消终止自己创建的进程并清理", async () => {
    const controller = new AbortController();
    const operation = tool().execute("cancel", { query: "cancel" }, controller.signal);
    const timer = setTimeout(() => controller.abort(), 700);
    try {
        expect((await operation).content[0].text).toContain("cancelled");
        await removedResources();
    } finally {
        clearTimeout(timer);
    }
});
test("预取消与无效query不启动进程", async () => {
    const controller = new AbortController();
    controller.abort();
    expect((await tool().execute("aborted", { query: "x" }, controller.signal)).isError).toBe(true);
    expect((await tool().execute("empty", { query: " " })).isError).toBe(true);
    expect((await tool().execute("long", { query: "x".repeat(2001) })).isError).toBe(true);
});
test("准备临时agent期间取消，绝不spawn进程", async () => {
    await rm(metadata, { force: true });
    const controller = new AbortController();
    const watcher = watch(path.join(homedir(), ".gemini", "config", "agents"), (_event, filename) => {
        if (filename?.startsWith("omp-web-search-")) controller.abort();
    });
    try {
        const result = await tool().execute("cancel-before-spawn", { query: "cancel-before-spawn" }, controller.signal);
        expect(result.isError).toBe(true);
        expect(result.content[0].text).toContain("before process start");
        expect(result.details.resourcesRemoved).toBe(true);
        await expect(access(metadata)).rejects.toThrow();
    } finally {
        watcher.close();
    }
});
