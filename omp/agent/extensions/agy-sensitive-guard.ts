import { readlink } from "node:fs/promises";
import { homedir } from "node:os";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import type { ExtensionAPI, ExtensionContext, ToolCallEvent, ToolCallEventResult } from "@oh-my-pi/pi-coding-agent";
import { normalizePathLikeInput, probeLiteralPathExistsSync, resolveReadPath, resolveSyscallTarget, splitDelimitedPathEntry, splitPathAndSelPreferringLiteral, splitPathAndSelPreferringLiteralSync } from "@oh-my-pi/pi-coding-agent/tools/path-utils";

async function canonical(candidate: string): Promise<string> {
    const resolved = await resolveSyscallTarget(candidate, true);
    if (resolved === null) throw new Error("unable to resolve path");
    return resolved;
}

const protectedPaths = [
    ".omp/agent/mcp.json",
    ".omp/agent/.env",
    ".omp/agent/auth.json",
    ".omp/agent/models.yml",
    ".codex/auth.json",
    ".prime/agent/auth.json",
    ".local/share/opencode/auth.json",
].map(item => path.join(homedir(), item));
const agyMcpCommand = /(?:^|[;&|])\s*(?:env\s+(?:[A-Za-z_][A-Za-z0-9_]*=\S+\s+)*)?(?:[^\s;&|]*\/)?agy\s+mcp\s+(?:list|add)(?=$|[\s;&|])/;
const reason = "已阻断可能输出凭据的操作。查看 OMP MCP 服务状态，请在 AGC 仓库运行 bun tools/agy-acp-diagnose/cli.ts mcp-status。";

const LINK_HOP_LIMIT = 40;

// 用 path.relative 区分祖先目录与同名前缀的兄弟路径。
function withinBase(base: string, target: string): boolean {
    const rel = path.relative(base, target);
    return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

// 断链逐跳解析，既保留受保护目标的判定，也放行无关的缺失路径。
async function landingProtected(start: string, targets: string[]): Promise<boolean> {
    let current = start;
    for (let hops = 0; hops < LINK_HOP_LIMIT; hops++) {
        const real = await resolveSyscallTarget(current, true);
        if (real !== null) return targets.some(target => withinBase(real, target));
        let linked: string;
        try {
            linked = await readlink(current);
        } catch (error) {
            const code = (error as NodeJS.ErrnoException | undefined)?.code;
            return code !== "ENOENT" && code !== "ENOTDIR";
        }
        current = path.resolve(path.dirname(current), linked);
    }
    return true;
}

async function protectedInput(input: string, cwd: string, toolName: "read" | "grep"): Promise<boolean> {
    const targets = await Promise.all(protectedPaths.map(canonical));
    const normalized = normalizePathLikeInput(input);
    const candidates = (await splitDelimitedPathEntry(normalized, cwd, { exclusionParts: toolName === "grep" })) ?? [normalized];
    const included = toolName === "grep"
        ? candidates.filter(candidate =>
            !candidate.startsWith("!") ||
            probeLiteralPathExistsSync(splitPathAndSelPreferringLiteralSync(candidate, cwd).path, cwd) !== "missing"
        )
        : candidates;
    for (const candidate of included.length > 0 ? included : [cwd]) {
        const raw = candidate.startsWith("file://") ? fileURLToPath(candidate) : candidate;
        if (/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) continue;
        const clean = (await splitPathAndSelPreferringLiteral(raw, cwd)).path;
        if (await landingProtected(await resolveReadPath(clean, cwd), targets)) return true;
    }
    return false;
}

function guardCommand(input: unknown): ToolCallEventResult | void {
    if (input && typeof input === "object" && "command" in input && typeof input.command === "string" && agyMcpCommand.test(input.command)) return { block: true, reason };
}

function readInputPath(input: unknown): string | undefined {
    if (!input || typeof input !== "object" || !("path" in input) || typeof input.path !== "string" || !input.path) return;
    return input.path;
}

async function guard(event: ToolCallEvent, ctx: ExtensionContext): Promise<ToolCallEventResult | void> {
    if (event.toolName === "bash") return guardCommand(event.input);
    if (event.toolName !== "read" && event.toolName !== "grep") return;
    // grep 省略 path 时默认搜索 cwd，隐式范围同样要过判定。
    const input = readInputPath(event.input) ?? (event.toolName === "grep" ? ctx.cwd : undefined);
    if (!input) return;
    try {
        if (await protectedInput(input, ctx.cwd, event.toolName)) return { block: true, reason };
    } catch {
        return { block: true, reason: "无法安全确认读取目标，已阻断该操作。" };
    }
}

export default function agySensitiveGuard(pi: ExtensionAPI): void {
    pi.on("tool_call", guard);
}
