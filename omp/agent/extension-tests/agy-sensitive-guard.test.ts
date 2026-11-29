import { expect, test } from "bun:test";
import { mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import * as path from "node:path";
import { pathToFileURL } from "node:url";

const globalDir = path.resolve(process.env.BUN_INSTALL ?? path.join(homedir(), ".bun"), "install/global");
// 使用当前宿主插件加载器测试真实扩展入口。
const { loadLegacyPiModule } = await import(Bun.resolveSync("@oh-my-pi/pi-coding-agent/extensibility/plugins/legacy-pi-compat", globalDir));
const { default: register } = await loadLegacyPiModule(path.resolve(import.meta.dir, "../extensions/agy-sensitive-guard.ts"));
const handlers: Array<(event: unknown, ctx: unknown) => Promise<{ block?: boolean } | undefined>> = [];
register({ on(event: string, handler: typeof handlers[number]) { if (event === "tool_call") handlers.push(handler); } });
async function blocked(toolName: string, input: unknown, cwd: string = "/tmp"): Promise<boolean> {
    const ctx = { cwd };
    for (const handler of handlers) if ((await handler({ toolName, input }, ctx))?.block) return true;
    return false;
}

test("阻断直接读取含凭据的 MCP 配置，普通文本读取仍可用", async () => {
    const config = path.join(homedir(), ".omp/agent/mcp.json");
    expect(await blocked("read", { path: `${config}:1` })).toBe(true);
    expect(await blocked("read", { path: `/tmp/notes.txt;${config}:2-3:raw` })).toBe(true);
    expect(await blocked("grep", { path: config, pattern: "key" })).toBe(true);
    expect(await blocked("read", { path: "/tmp/notes.txt" })).toBe(false);
    expect(await blocked("read", { path: path.join(homedir(), ".omp/agent/.env") })).toBe(true);
    expect(await blocked("read", { path: path.join(homedir(), ".omp/agent/models.yml") })).toBe(true);
    for (const relative of [".codex/auth.json", ".prime/agent/auth.json", ".local/share/opencode/auth.json"]) {
        expect(await blocked("read", { path: path.join(homedir(), relative) })).toBe(true);
    }
    expect(await blocked("read", { path: pathToFileURL(config).href })).toBe(true);
    expect(await blocked("read", { path: "https://example.invalid/text" })).toBe(false);
    expect(await blocked("read", null)).toBe(false);
    expect(await blocked("read", "unexpected")).toBe(false);
    expect(await blocked("read", {})).toBe(false);
    expect(await blocked("read", { path: 42 })).toBe(false);
    expect(await blocked("read", { path: "" })).toBe(false);
});

test("读取包含受保护文件的祖先目录会被阻断，兄弟前缀路径不误伤", async () => {
    const dir = path.join(homedir(), ".omp/agent");
    expect(await blocked("read", { path: dir })).toBe(true);
    expect(await blocked("grep", { path: dir, pattern: "key" })).toBe(true);
    expect(await blocked("read", { path: pathToFileURL(dir).href })).toBe(true);
    expect(await blocked("read", { path: ".omp/agent" }, homedir())).toBe(true);
    expect(await blocked("read", { path: path.join(homedir(), ".omp/agent-backup/auth.json") })).toBe(false);
    expect(await blocked("grep", { path: path.join(homedir(), ".omp/agent-backup"), pattern: "key" })).toBe(false);
    expect(await blocked("read", { path: import.meta.path })).toBe(false);
});

test("grep 省略 path 时按 cwd 默认范围判定", async () => {
    expect(await blocked("grep", { pattern: "key" }, homedir())).toBe(true);
    expect(await blocked("grep", { pattern: "key" })).toBe(false);
});

test("grep 纯排除项按 cwd 判定，字面 ! 路径保持正常搜索语义", async () => {
    expect(await blocked("grep", { path: "!notes", pattern: "key" }, homedir())).toBe(true);
    expect(await blocked("grep", { path: "!notes;!drafts", pattern: "key" }, homedir())).toBe(true);
    expect(await blocked("grep", { path: "!notes", pattern: "key" }, "/tmp")).toBe(false);
    expect(await blocked("grep", { path: "/tmp;!notes", pattern: "key" }, homedir())).toBe(false);
    expect(await blocked("grep", { path: "/tmp;!notes;.omp/agent", pattern: "key" }, homedir())).toBe(true);

    const root = await mkdtemp(path.join(tmpdir(), "agy-guard-test-"));
    try {
        await symlink(homedir(), path.join(root, "!home"));
        expect(await blocked("grep", { path: "!home", pattern: "key" }, root)).toBe(true);
    } finally {
        await rm(root, { recursive: true, force: true });
    }
});

test("链接链路指向受保护路径仍阻断，无关断链放行", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "agy-guard-test-"));
    try {
        const alias = path.join(root, "home");
        await symlink(homedir(), alias);
        expect(await blocked("read", { path: path.join(alias, ".omp/agent/auth.json") })).toBe(true);
        // 目录别名本身是受保护文件的祖先目录。
        expect(await blocked("grep", { path: alias, pattern: "key" })).toBe(true);
        const finalAlias = path.join(root, "config");
        await symlink(path.join(homedir(), ".omp/agent/mcp.json"), finalAlias);
        expect(await blocked("read", { path: finalAlias })).toBe(true);
        // 两跳链路指向可能不存在的受保护文件。
        const hop2 = path.join(root, "hop2");
        const hop1 = path.join(root, "hop1");
        await symlink(path.join(homedir(), ".codex/auth.json"), hop2);
        await symlink(hop2, hop1);
        expect(await blocked("read", { path: hop1 })).toBe(true);
        // 无关 dangling symlink 交给工具自行处理。
        const dangling = path.join(root, "dangling");
        await symlink(path.join(root, "missing"), dangling);
        expect(await blocked("read", { path: dangling })).toBe(false);
        // 缺失目录和普通文件下的无效子路径交给读取工具报错。
        expect(await blocked("read", { path: path.join(dangling, "notes.txt") })).toBe(false);
        const ordinary = path.join(root, "notes.txt");
        await writeFile(ordinary, "public notes");
        expect(await blocked("read", { path: path.join(ordinary, "child") })).toBe(false);
        // 循环链接无法安全解析，沿用阻断。
        const loopA = path.join(root, "loop-a");
        const loopB = path.join(root, "loop-b");
        await symlink(loopB, loopA);
        await symlink(loopA, loopB);
        expect(await blocked("read", { path: loopA })).toBe(true);
    } finally {
        await rm(root, { recursive: true, force: true });
    }
});

test("阻断直接执行可能回显凭据的 agy MCP 命令", async () => {
    expect(await blocked("bash", { command: "agy mcp list" })).toBe(true);
    expect(await blocked("bash", { command: "env agy mcp add example https://example.invalid" })).toBe(true);
    expect(await blocked("bash", { command: "printf ok; env CHECK=1 agy mcp list | head" })).toBe(true);
    expect(await blocked("bash", { command: "agy --help" })).toBe(false);
    for (const input of [null, {}, "agy mcp list", { command: 42 }]) expect(await blocked("bash", input)).toBe(false);
});
