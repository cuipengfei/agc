import { createRequire } from "node:module";
import { homedir } from "node:os";
import * as path from "node:path";
import type { parse as BabelParse } from "@babel/parser";
import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";

let parse: typeof BabelParse | undefined;
const TARGET_PROVIDER = "antigravity-cli";
const INVISIBLE = "\\u00ad\\u180e\\u200b-\\u200f\\u2060-\\u2064\\ufeff";
const INVISIBLE_RE = new RegExp(`[${INVISIBLE}]`, "gu");

/*
 * Phrase list/rewordings adapted from (MIT):
 * https://github.com/SenCha930511/omp-antigravity-acp-provider/blob/main/extension/prompt-cloak.ts
 * Community bridge contributors: DylanLIiii, gitxm, yce.
 * Copyright (c) 2026 pi-gemini-acp-provider contributors
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
const RULES = [
    ["You are omp's trusted coding assistant.", () => "You are a helpful coding assistant."],
    ["RFC 2119 keywords: MUST, REQUIRED, SHOULD, RECOMMENDED, MAY, OPTIONAL.",
        (text: string) => text.replace(/(key)(words)/iu, "$1 $2")],
    ["for full docs + JSON schema before first use",
        (text: string) => text.replace(/\+\s*/u, "and ").replace(/schema(?!\s*s)/iu, "schemas")],
    ["Reply with exactly: OK", (text: string) => text.replace(/^reply/iu, "Respond")],
    ["it selects only the lines you and your subagents wrote and never touches other agents' staged or unstaged work",
        (text: string) => text
            .replace(/selects\s+only\s+the\s+lines\s+you\s+and\s+your\s+subagents\s+wrote/iu, "picks only lines written by you or your subagents")
            .replace(/never\s+touches\s+other\s+agents'\s+staged\s+or\s+unstaged\s+work/iu, "leaves other agents' staged or unstaged work alone")],
] as const;
const REWRITES = RULES.map(([phrase, replace]) => ({
    pattern: new RegExp(Array.from(phrase, char => char === " "
        ? `[\\s${INVISIBLE}]+`
        : char.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(`[${INVISIBLE}]*`), "giu"),
    replace,
}));

const INVENTORY_START = "## functions\n\nnamespace functions {\n\n";
const INVENTORY_END = "\n\n} // namespace functions";

function stripToolInventory(text: string): string {
    if (!text.includes(INVENTORY_START)) return text;
    if (!parse) {
        const hostRequire = createRequire(path.join(
            process.env.BUN_INSTALL ?? path.join(homedir(), ".bun"),
            "install/global/node_modules/@oh-my-pi/pi-coding-agent/package.json",
        ));
        parse = (hostRequire("@babel/parser") as { parse: typeof BabelParse }).parse;
    }
    // Only guard fenced examples; TypeScript structure is validated by Babel below.
    const fences = text.matchAll(/^ {0,3}(`{3,}|~{3,})([^\n]*)$/gm);
    let nextFence = fences.next();
    let fence: string | undefined;
    let from = 0;
    let keptThrough = 0;
    let updated: string | undefined;
    for (;;) {
        const start = text.indexOf(INVENTORY_START, from);
        if (start < 0) break;
        from = start + INVENTORY_START.length;
        while (!nextFence.done && nextFence.value.index < start) {
            const [, marker, suffix] = nextFence.value;
            if (!fence) fence = marker;
            else if (marker[0] === fence[0] && marker.length >= fence.length && !suffix.trim()) fence = undefined;
            nextFence = fences.next();
        }
        if (fence) continue;
        let end = text.indexOf(INVENTORY_END, from);
        while (end >= 0) {
            const through = end + INVENTORY_END.length;
            // OMP Harmony declarations omit the return type and may use raw tool
            // names (keywords or hyphens). Normalize only the validation copy;
            // the original generated block is removed verbatim.
            let index = 0;
            const candidate = text.slice(start + "## functions\n\n".length, through)
                .replace(/^type [^\s=]+ = \(/gm, () => `type _t${index++} = (`)
                .replace(/\);$/gm, ") => void;");
            let generated = false;
            try {
                const { body } = parse(candidate, { sourceType: "module", plugins: ["typescript"] }).program;
                const namespace = body[0];
                generated = body.length === 1 && namespace?.type === "TSModuleDeclaration"
                    && namespace.id.type === "Identifier" && namespace.id.name === "functions"
                    && namespace.body?.type === "TSModuleBlock" && namespace.body.body.length > 0
                    && namespace.body.body.every(node => node.type === "TSTypeAliasDeclaration"
                        && node.typeAnnotation.type === "TSFunctionType");
            } catch {
                // A marker inside a string/comment may not be the actual namespace end.
            }
            if (generated) {
                updated = (updated ?? "") + text.slice(keptThrough, start);
                keptThrough = through;
                from = through;
                break;
            }
            end = text.indexOf(INVENTORY_END, through);
        }
    }
    return updated === undefined ? text : updated + text.slice(keptThrough);
}

export default function antigravityPromptAdapter(pi: ExtensionAPI) {
    let warnedMissingText = false;

    pi.on("before_agent_start", (event, ctx) => {
        if (ctx.model?.provider !== TARGET_PROVIDER) return;
        let systemPrompt: string[] | undefined;

        for (let i = 0; i < event.systemPrompt.length; i++) {
            const original = event.systemPrompt[i];
            let updated = stripToolInventory(original);
            for (const { pattern, replace } of REWRITES) {
                updated = updated.replace(pattern, match => replace(match.replace(INVISIBLE_RE, "")));
            }
            if (updated === original) continue;

            systemPrompt ??= event.systemPrompt.slice();
            systemPrompt[i] = updated;
        }

        if (!systemPrompt) {
            if (!warnedMissingText) {
                pi.logger.warn("antigravity-prompt-adapter: target text absent; prompt unchanged");
                warnedMissingText = true;
            }
            return;
        }

        return { systemPrompt };
    });
}
