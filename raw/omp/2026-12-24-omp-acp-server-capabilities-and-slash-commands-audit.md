# OMP ACP Server Mode (`omp acp`) Capabilities, Limits, and Slash-Command Audit

> Source: `can1357/oh-my-pi` upstream repository (`site/src/routes/docs/pages/acp.mdx`, `docs/tools/ask.md`, `packages/coding-agent/src/commands/acp.ts`, `main.ts`, `modes/acp/*`, `slash-commands/*`); GitHub code search for `ClientSideConnection`; local `omp --version`; local Bun runtime import of BUILTIN_SLASH_COMMANDS_INTERNAL from @oh-my-pi/pi-coding-agent 19.8.11 and file-by-file diff against upstream can1357/oh-my-pi main (a3ee8733b028, 2026-12-23T16:24:48Z)
> Collected: 2026-12-24
> Published: 2026-12-24

## Local CLI Snapshot (2026-12-24)

- `omp --version`: `omp/19.8.11`

## ClientSideConnection Usage Across `can1357/oh-my-pi`

GitHub code search (`gh search code --repo can1357/oh-my-pi ClientSideConnection`) matched only:

```json
[
  "packages/ai/src/providers/antigravity-cli/acp.ts",
  "packages/ai/src/providers/antigravity-cli/host.ts",
  "packages/coding-agent/test/acp-agent.test.ts",
  "packages/coding-agent/test/acp-dispose-interrupted-turn.test.ts",
  "packages/coding-agent/test/acp-lazy-startup.test.ts",
  "packages/coding-agent/test/acp-queued-close.test.ts",
  "packages/utils/src/acp/connection.ts",
  "packages/utils/test/acp.test.ts"
]
```

## Official Documentation: `site/src/routes/docs/pages/acp.mdx` (full 188 lines)

```mdx
1: ---
2: group: Build & integrate
3: slug: acp
4: title: Editors (ACP)
5: lede: Add omp to Zed, JetBrains IDEs, or any other ACP editor and work with it in the editor's agent panel.
6: ---
7: 
8: The [Agent Client Protocol (ACP)](https://agentclientprotocol.com) lets an editor host a coding agent in its own panel. The editor shows the conversation, the diffs, and the permission prompts. omp does the work, with the models, credentials, settings, and skills you already use in the terminal.
9: 
10: There is nothing to install besides omp. The editor starts omp for you as a background process each time you open a thread. You do not run a server or open a port.
11: 
12: Use this when you want omp next to your code in an editor. For omp's own interface, run `omp` in a terminal. To drive omp from your own program, see [RPC](/docs/rpc).
13: 
14: ## Before you start
15: 
16: 1. [Install omp](/docs/install) on the machine where the editor runs your project.
17: 2. Sign in to a model provider. Run `omp` in a terminal, type `/login`, and finish the sign-in. See [Providers](/docs/providers).
18: 3. Find the full path to omp. Editors launched from the dock or start menu often do not see your shell's `PATH`.
19: 
20: ```sh
21: command -v omp
22: ```
23: 
24: Every editor needs the same two values:
25: 
26: | Field | Value |
27: | --- | --- |
28: | Command | `omp`, or the full path from `command -v omp` |
29: | Arguments | `acp` |
30: 
31: ## Add omp to Zed
32: 
33: 1. Open the command palette and run **agent: open settings**.
34: 2. Go to **External Agents**, click **Add Agent**, and choose **Add Custom Agent**. Zed opens your settings file.
35: 3. Add an `omp` entry under `agent_servers`:
36: 
37: ```json
38: {
39:   "agent_servers": {
40:     "omp": {
41:       "type": "custom",
42:       "command": "omp",
43:       "args": ["acp"],
44:       "env": {}
45:     }
46:   }
47: }
48: ```
49: 
50: 4. Open the Agent Panel, start a new thread, and choose **omp**.
51: 
52: If Zed reports that the command was not found, replace `"omp"` with the full path. To pass a provider API key only to omp, put it in `env`.
53: 
54: ## Add omp to a JetBrains IDE
55: 
56: JetBrains IDEs with AI Assistant read custom agents from `~/.jetbrains/acp.json`.
57: 
58: 1. Open the **AI Chat** tool window.
59: 2. Click the menu button in its upper-right corner and choose **Add Custom Agent**. The IDE creates `acp.json` and opens it.
60: 3. Add omp, using the full path to the executable:
61: 
62: ```json
63: {
64:   "agent_servers": {
65:     "omp": {
66:       "command": "/full/path/to/omp",
67:       "args": ["acp"],
68:       "env": {}
69:     }
70:   }
71: }
72: ```
73: 
74: 4. Pick **omp** from the agent list in AI Chat.
75: 
76: JetBrains documents the file's other options in [Agent Client Protocol (ACP)](https://www.jetbrains.com/help/ai-assistant/acp.html).
77: 
78: ## Add omp to another editor
79: 
80: Any ACP client works the same way: add a custom agent whose command is `omp` and whose only argument is `acp`. The protocol site keeps a [list of clients](https://agentclientprotocol.com/get-started/clients).
81: 
82: When the editor asks how to sign in, omp offers two choices:
83: 
84: - **Use existing local credentials**: use the sign-ins and API keys omp already has. Choose this if you followed the steps above.
85: - **Set up omp in terminal**: open omp's own sign-in flow in a terminal. Offered only by editors that can launch one.
86: 
87: The model keys you configured for the editor's built-in assistant are not shared with omp. omp uses its own.
88: 
89: ## Work in a thread
90: 
91: Type a request the way you would in the terminal:
92: 
93: ```text
94: Rename issueToken to mintToken across this project, update every caller, and run the tests for the auth package.
95: ```
96: 
97: omp streams its answer into the panel. What happens around it depends on what the editor supports:
98: 
99: | If the editor supports | omp does this |
100: | --- | --- |
101: | File access | Reads files through the editor, so it sees unsaved changes, and writes through the editor, so you see the edits in open buffers. |
102: | Terminals | Runs shell commands in the editor's terminal. |
103: | Images and attached context | Accepts images and files you attach to a message. |
104: | Session history | Lists your earlier threads, and lets you reopen, fork, or close them. |
105: 
106: Without file access, omp reads and writes the files on disk, so save your buffers first. Without terminals, omp runs commands itself and reports the output.
107: 
108: A thread is a normal omp session. You can pick it up later in the terminal with `omp --resume`. See [Sessions](/docs/sessions).
109: 
110: ### Switch mode, model, and thinking level
111: 
112: omp gives the editor three controls. Where they appear depends on the editor.
113: 
114: | Control | Choices |
115: | --- | --- |
116: | **Mode** | **Default**, or **Plan** to investigate and write a plan before any file changes. |
117: | **Model** | Every model omp can use with your current sign-ins. |
118: | **Thinking** | **Off**, **Auto**, or a level the selected model supports. |
119: 
120: Choose **Plan** from the mode control to start in plan mode. omp shows you the finished plan and waits for your approval before it edits anything. See [Plan mode](/docs/plan).
121: 
122: ### Use slash commands
123: 
124: The editor's command menu lists the omp slash commands that work without the terminal UI, such as `/compact` and `/mcp`, along with your skills and custom commands. Commands that open a terminal screen, such as `/login` and `/quit`, are not listed. Sign in from a terminal instead.
125: 
126: ## Approve what omp does
127: 
128: In an editor, omp asks before it does the things that are hardest to undo:
129: 
130: - running a shell command;
131: - deleting a file;
132: - moving or renaming a file, including inside a larger edit.
133: 
134: The editor shows the request with four answers: **Allow once**, **Always allow**, **Reject**, and **Always reject**. An "always" answer lasts for the current thread only. Ordinary edits to file contents do not ask.
135: 
136: If you reject a request, close the prompt, or the editor cannot show it, the action does not run.
137: 
138: To stop the prompts for a project you trust, opt in explicitly. Either set the approval mode in your [settings](/docs/settings):
139: 
140: ```yaml
141: tools:
142:   approvalMode: yolo
143: ```
144: 
145: or add a flag to the editor's launch arguments:
146: 
147: ```json
148: {
149:   "command": "omp",
150:   "args": ["acp", "--approval-mode", "yolo"]
151: }
152: ```
153: 
154: A tool you have set to `prompt` or `deny` in `tools.approval` still prompts or is blocked.
155: 
156: To be asked about more than the list above, choose a stricter mode such as `always-ask`. Those extra questions need an editor that can show omp's approval form; in an editor that cannot, the tool call is refused. See [Tool approvals](/docs/approvals).
157: 
158: ## Settings and MCP servers
159: 
160: omp reads the same settings in an editor as in the terminal: your global settings, plus the project settings of the folder the thread works in. Any launch flag you add after `acp` applies to every thread from that editor, for example `--model` or `--config extra.yml`.
161: 
162: MCP servers are the exception. In an ACP thread the editor decides which MCP servers omp gets, and omp does not load the servers from its own MCP configuration. Add the server in the editor's settings and start a new thread. See [MCP servers](/docs/mcp).
163: 
164: ## Troubleshooting
165: 
166: | Symptom | Fix |
167: | --- | --- |
168: | The editor says the command was not found | Use the full path printed by `command -v omp` as the command. For a remote project, install and sign in to omp on the remote machine. |
169: | The thread opens but no model answers | omp has no usable sign-in. Run `omp` in a terminal, type `/login`, then start a new thread. API keys set only in your shell profile may not reach an editor started from the dock; put them in the agent's `env`. |
170: | The model you want is missing from **Model** | The list contains only models your sign-ins unlock. Sign in to that provider, then start a new thread. |
171: | omp does not see unsaved changes | The editor does not give agents file access. Save the file first. |
172: | A permission prompt never appears and the action fails | The editor did not answer the request. Update the editor, or set an approval mode as shown above. |
173: | MCP tools are missing | Configure the server in the editor, not only in omp, then start a new thread. |
174: | Running `omp acp` in a terminal prints `omp acp: ACP server speaking JSON-RPC over stdio.` and waits | That is expected. The command is meant to be started by an editor, not by hand. Press `Ctrl+C`. |
175: | You need to see what the editor and omp said to each other | In Zed, run **dev: open acp logs**. omp writes its own logs under `~/.omp/logs/`. |
176: 
177: ## For people building an ACP client
178: 
179: `omp acp` speaks ACP over stdio: JSON-RPC, one message per line. Keep stdout for the protocol and read diagnostics from stderr. `omp --mode acp` is the same thing.
180: 
181: omp supports creating, listing, loading, resuming, forking, and closing sessions. It accepts images and embedded context in prompts, and MCP servers over stdio, HTTP, and SSE. It uses the client's file system and terminal capabilities when the client advertises them, and it requests permission through the standard permission request. Message schemas are in the [ACP specification](https://agentclientprotocol.com).
182: 
183: ## Related
184: 
185: - [Tool approvals](/docs/approvals): approval modes and per-tool policies
186: - [Plan mode](/docs/plan): what the **Plan** mode does
187: - [Providers](/docs/providers): sign in before your first thread
188: - [RPC](/docs/rpc): omp's own protocol, for hosts that are not editors
```

## `packages/coding-agent/src/commands/acp.ts` (lines 1-80)

```ts
1: /**
2:  * Run omp as an ACP (Agent Client Protocol) server over stdio.
3:  *
4:  * Thin wrapper around the launch flow that forces `mode: "acp"` unless the
5:  * ACP terminal-auth flag asks the same command to open the interactive TUI.
6:  */
7: 
8: import { Command } from "@oh-my-pi/pi-utils/cli";
9: import { type Args as ParsedArgs, parseArgs, reportCliUsageError } from "../cli/args";
10: import { acpHelp as commandHelp } from "../cli/command-help";
11: import { runRootCommand } from "../main";
12: import { prepareAcpTerminalAuthArgs } from "../modes/acp/terminal-auth";
13: 
14: export default class Acp extends Command {
15: 	static description = commandHelp.description;
16: 	static strict = false;
17: 
18: 	async run(): Promise<void> {
19: 		const { args, terminalAuth } = prepareAcpTerminalAuthArgs(this.argv);
20: 		let parsed: ParsedArgs;
21: 		try {
22: 			parsed = parseArgs(args);
23: 		} catch (error) {
24: 			if (reportCliUsageError(error)) {
25: 				process.exitCode = 2;
26: 				return;
27: 			}
28: 			throw error;
29: 		}
30: 		if (!terminalAuth) {
31: 			parsed.mode = "acp";
32: 		}
33: 		await runRootCommand(parsed, args);
34: 	}
35: }
```

## `packages/coding-agent/src/modes/acp/acp-mode.ts` (lines 1-80)

```ts
1: import * as stream from "node:stream";
2: import { inspect } from "node:util";
3: import { getLogsDir, postmortem } from "@oh-my-pi/pi-utils";
4: import { AgentSideConnection, ndJsonStream, type Stream } from "@oh-my-pi/pi-utils/acp";
5: import type { ExtensionUIContext } from "../../extensibility/extensions/types";
6: import type { AgentSession } from "../../session/agent-session";
7: import { AcpAgent } from "./acp-agent";
8: 
9: /** Session and deferred tool UI hook created for an ACP client workspace. */
10: export interface AcpSessionHandle {
11: 	session: AgentSession;
12: 	setToolUIContext: (uiContext: ExtensionUIContext, hasUI: boolean) => void;
13: }
14: 
15: /**
16:  * Creates sessions requested by an ACP client.
17:  *
18:  * Session-only results remain supported for embedders that do not need the
19:  * deferred interactive-prompt bridge.
20:  */
21: export type AcpSessionFactory = (
22: 	cwd: string,
23: 	options?: { interactivePrompts?: boolean },
24: ) => Promise<AgentSession | AcpSessionHandle>;
25: 
26: /** Creates an ACP connection and exposes its agent when process-level teardown must own it. */
27: export function createAcpConnection(
28: 	transport: Stream,
29: 	createSession: AcpSessionFactory,
30: 	initialSession?: AgentSession,
31: 	onAgent?: (agent: AcpAgent) => void,
32: ): AgentSideConnection {
33: 	return new AgentSideConnection(connection => {
34: 		const agent = new AcpAgent(connection, createSession, initialSession);
35: 		onAgent?.(agent);
36: 		return agent;
37: 	}, transport);
38: }
39: 
40: /**
41:  * Redirects stray stdout traffic to stderr so it can never corrupt the JSON-RPC channel.
42:  */
43: function isolateProtocolStdout(): NodeJS.WriteStream {
44: 	// fd 1 is the JSON-RPC transport — the same invariant rpc-mode guards by
45: 	// suppressing notifications. Extensions, dependencies, and console.log all
46: 	// target process.stdout; a single OSC title or BEL spliced into the stream
47: 	// desyncs frame parsing and the client times out. Capture the real stdout
48: 	// for the transport, then detour every other writer to stderr.
49: 	const protocolStdout = process.stdout;
50: 	const stderrSink = new stream.Writable({
51: 		write(chunk, _encoding, callback) {
52: 			process.stderr.write(chunk, callback);
53: 		},
54: 	}) as unknown as NodeJS.WriteStream;
55: 	Object.defineProperty(process, "stdout", { value: stderrSink, configurable: true, writable: true });
56: 	// Node's bootstrap console bound to the original stdout object; rebind so
57: 	// extension console.log calls are detoured away from fd 1 as well.
58: 	(globalThis.console as unknown as { log: (...args: unknown[]) => void }).log = (...args) =>
59: 		process.stderr.write(`${formatConsoleArgs(args)}\n`);
60: 	return protocolStdout;
61: }
62: 
63: function formatConsoleArgs(args: unknown[]): string {
64: 	return args
65: 		.map(arg => {
66: 			if (typeof arg === "string") return arg;
67: 			if (arg instanceof Error) return arg.stack ?? `${arg.name}: ${arg.message}`;
68: 			return inspect(arg, { depth: 2, breakLength: 120 });
69: 		})
70: 		.join(" ");
71: }
72: 
73: /** Serves ACP over stdio until the peer disconnects, then awaits session teardown before exit. */
74: export async function runAcpMode(createSession: AcpSessionFactory, initialSession?: AgentSession): Promise<void> {
75: 	// Humans who run `omp acp` by hand see a silent process and assume it is
76: 	// broken (stdout is the JSON-RPC transport, so nothing may be printed
77: 	// there). When stdin is a TTY no ACP client is attached — say so on stderr
78: 	// before the transport starts.
79: 	if (process.stdin.isTTY) {
80: 		process.stderr.write(
```

## `packages/coding-agent/src/main.ts` (`createAcpSessionFactory` & cold-revive excerpts)

```ts
591: /**
592:  * Build the per-`session/new` factory used by ACP mode. ACP clients own MCP servers exclusively
593:  * (`session/new.mcpServers`), so on-disk `.mcp.json` discovery is off or host tools would shadow them (#1234).
594:  */
595: export function createAcpSessionFactory(args: AcpSessionFactoryOptions): AcpSessionFactory {
596: 	const { apiKey } = args.parsedArgs;
597: 	// The launch names the key's provider (a model or the launch scope); without one, only an
598: 	// explicit CLI pattern names it, by the model it resolves to at session creation.
599: 	let apiKeyProvider = args.apiKeyProvider ?? args.baseOptions.model?.provider;
600: 	const bindApiKey = (provider: string | undefined, key: string) => {
601: 		if (!provider) throw new CliUsageError(API_KEY_REQUIRES_MODEL);
602: 		// Auth storage is shared by every session/new. Never copy one CLI key to a second provider.
603: 		if (apiKeyProvider && apiKeyProvider !== provider) {
604: 			throw new CliUsageError(`--api-key is bound to ${apiKeyProvider}, not ${provider}`);
605: 		}
606: 		args.authStorage.keys.setRuntime(provider, key);
607: 		apiKeyProvider = provider;
608: 	};
609: 	return async (cwd, factoryOptions) => {
610: 		// A long-running ACP server outlives rule and context-file edits; each session/new re-reads them.
611: 		resetCapabilities();
612: 		const nextSettings = await args.settings.cloneForCwd(cwd);
613: 		// The clone carries the launch cwd's preset: put it on this workspace's before its scope and default resolve.
614: 		nextSettings.setSessionModelPreset(
615: 			startupSessionModelPreset(nextSettings, undefined, args.baseOptions.modelPreset),
616: 		);
617: 		const hydrateStartupModelCaches = args.modelRegistry.createStartupModelCacheHydrator();
618: 		const nextOptions = { ...args.baseOptions, hydrateStartupModelCaches };
619: 		if (args.parsedArgs.models === undefined) {
620: 			const scope = await resolveScopedModels(
621: 				args.parsedArgs,
622: 				args.modelRegistry,
623: 				nextSettings,
624: 				hydrateStartupModelCaches,
625: 			);
626: 			applyStartupScopedModels(nextOptions, args.parsedArgs, scope, nextSettings, false);
627: 		}
628: 		if (apiKey) {
629: 			if (!apiKeyProvider && !nextOptions.modelPattern) throw new CliUsageError(API_KEY_REQUIRES_MODEL);
630: 			if (nextOptions.model) bindApiKey(nextOptions.model.provider, apiKey);
631: 		}
632: 
633: 		const nextSessionManager = SessionManager.create(
634: 			cwd,
635: 			args.sessionDir ?? (await SessionManager.getDefaultSessionDirAsync(cwd)),
636: 		);
637: 		// The launch-cwd title prompt does not apply: re-discover `TITLE_SYSTEM.md` for this workspace (PR #3736).
638: 		const titleSystemPrompt = await resolvePromptInput(discoverTitleSystemPromptFile(cwd), "title system prompt");
639: 		const eventBus = new EventBus();
640: 		const trustedExtensions = args.parsedArgs.trustedExtensions?.length
641: 			? await loadTrustedSessionExtensions(args.baseOptions, cwd, eventBus)
642: 			: undefined;
643: 		if (trustedExtensions) assertTrustedExtensionsLoaded(trustedExtensions.errors);
644: 		// Like every top-level session, it holds process-wide effects on its own project's settings until disposed.
645: 		const { session: nextSession, setToolUIContext } = await args.createSession({
646: 			...nextOptions,
647: 			cwd,
648: 			sessionManager: nextSessionManager,
649: 			settings: nextSettings,
650: 			authStorage: args.authStorage,
651: 			modelRegistry: args.modelRegistry,
652: 			agentId: `acp:${nextSessionManager.getSessionId()}`,
653: 			// ACP defers `ask` and reserve-policy confirmation until client capabilities are known.
654: 			interactivePrompts: factoryOptions?.interactivePrompts,
655: 			deferUsageReserveConfirmation: true,
656: 			enableMCP: false,
657: 			titleSystemPrompt,
658: 			eventBus,
659: 			preloadedExtensions: trustedExtensions,
660: 		});
661: 		const runner = nextSession.extensionRunner;
662: 		const reparsedArgs = applyExtensionFlags(
663: 			runner && {
664: 				getFlags: () => runner.getFlags(),
665: 				setFlagValue: (name, value) => {
---
2536: 
2537: 		// Cold revive: a `parked` subagent restored from disk has no in-memory reviver, so install one bound to
2538: 		// this top-level session that rebuilds it from its JSONL. Not in ACP: one global factory cannot serve
2539: 		// several concurrent top-level sessions.
2540: 		const reviveContext = {
2541: 			session,
2542: 			authStorage,
2543: 			modelRegistry,
2544: 			settings: settingsInstance,
2545: 			enableLsp: sessionOptions.enableLsp ?? true,
2546: 			eventBus,
```

## `packages/coding-agent/src/modes/acp/acp-agent.ts` (`ACP_HOST_FEATURES` & command dispatch excerpts)

```ts
150: const ACP_PLAN_MODE_ID = "plan";
151: /** `/plan` drives the session mode; ACP runs no loop or goal controller. */
152: const ACP_HOST_FEATURES: Record<SlashCommandHostFeature, boolean> = { plan: true, loop: false, goal: false };
153: const DEFAULT_PLAN_FILE_URL = "local://PLAN.md";
154: const APPROVE_OPTION = "Approve and execute";
155: const REFINE_OPTION = "Refine plan";
---
1507: 	async #runPromptOrCommand(record: ManagedSessionRecord, text: string, images: AgentImageContent[]): Promise<void> {
1508: 		const promptTurn = record.promptTurn;
1509: 		const skillResult = await this.#tryRunSkillCommand(record, text, images);
1510: 		if (skillResult || !this.#ownsSettlement(record, promptTurn)) {
1511: 			return;
1512: 		}
1513: 
1514: 		const builtinResult = await executeAcpBuiltinSlashCommand(text, {
1515: 			session: record.session,
1516: 			sessionManager: record.session.sessionManager,
1517: 			settings: record.session.settings,
1518: 			cwd: record.session.sessionManager.getCwd(),
1519: 			signal: promptTurn.abortController.signal,
1520: 			output: output => this.#emitCommandOutput(record, promptTurn, output),
1521: 			refreshCommands: () => this.#trackCommandDelivery(promptTurn, () => this.#emitAvailableCommandsUpdate(record)),
1522: 			reloadPlugins: () => this.#reloadPluginState(record, promptTurn),
1523: 			// `/mcp reauth` writes config-file credentials: reconnect the live
1524: 			// manager's entry (with its client-supplied auth surface cleared, a
1525: 			// pending automatic attempt superseded, and a name-collision with a
1526: 			// config file entry left alone) via the shared engine helper.
1527: 			reconnectMcpServer: async (name, selected) => {
1528: 				const state = await reconnectMcpManagerServer(record.mcpManager, name, selected);
1529: 				// The tools-changed callback that fired during the reconnect only
1530: 				// *enqueued* the session refresh onto `record.mcpRefreshChain` —
---
3109: 	async #buildAvailableCommands(session: AgentSession): Promise<AvailableCommand[]> {
3110: 		return toAcpAvailableCommands(await buildAvailableSlashCommands(session, ACP_HOST_FEATURES));
3111: 	}
3112: 
3113: 	#toSessionInfo(session: StoredSessionInfo): SessionInfo {
---
3188: 		await this.#connection.sessionUpdate({
3189: 			sessionId,
3190: 			update: {
3191: 				sessionUpdate: "available_commands_update",
3192: 				availableCommands: await this.#buildAvailableCommands(record.session),
3193: 			},
3194: 		});
3195: 		await this.#connection.sessionUpdate({
3196: 			sessionId,
3197: 			update: {
3198: 				sessionUpdate: "session_info_update",
3199: 				title: record.session.sessionName,
3200: 				updatedAt: record.session.sessionManager.getHeader()?.timestamp,
3201: 			},
3202: 		});
3203: 	}
3204: 
3205: 	async #emitAvailableCommandsUpdate(record: ManagedSessionRecord): Promise<void> {
3206: 		await this.#connection.sessionUpdate({
3207: 			sessionId: record.protocolSessionId,
3208: 			update: {
3209: 				sessionUpdate: "available_commands_update",
3210: 				availableCommands: await this.#buildAvailableCommands(record.session),
3211: 			},
3212: 		});
3213: 	}
3214: 
```

## `docs/tools/ask.md` (ACP-relevant lines 34-49 and 76-79)

```markdown
34: - "Other" answers: every radio group and checkbox group of two or more options (not `<select>`) whose options include none labelled "Other…" gets a UI-supplied free-text "Other" answer (`ChoiceField.other`). The trimmed text is a radio group's value (`"db": "MySQL 8"`) or is appended to a checkbox group's array (`["ci", "terraform"]`); blank text is no answer. The fallback adds an `Other (type your own)` row that opens `input`; collab guests get the same row with an editor; ACP adds an optional `<name>_other` string property.
35: - Option notes: press `n` (`Alt+N` in a dropdown) on the highlighted option, or in Tern click **＋ Add note** or the saved note under an option. Its editor opens in place without choosing the option. `Shift+Enter` starts a new line. Press `Enter` or click away to save; a blank note is removed. `Escape` discards the edit. Clicking another option’s note saves this one and opens the other. In a swipe deck, `↑` adds a note to a card.
36: - Notes follow the JSON under `Option notes:` and are in `details.notes` (`{ name, question, option, value?, unchosen?, text }[]`). A note on an unchosen option carries `unchosen: true` and no value, and reads `(not chosen)`. A card's note carries its side label and `true`/`false`, or `Skip` and no value when skipped. The fallback, collab guests and ACP collect no notes.
37: - Pasted images: paste from the clipboard or paste an image-file path into a text field, an Other answer or an option note. Password fields do not accept images. Tern and the TUI display each attachment as the composer’s colored image icon and number. Arrow keys move across the whole chip; deleting it removes the image. Escape discards unsaved changes to an option note. On submission the tool writes `[Image #N, WxH]` references into the answer text and sends the corresponding images as separate content blocks. Text-only models also receive descriptions when `images.describeForTextModels` is enabled.
38: - `details: AskToolDetails`: `{ answers: { name, question, answer }[]; notes?; timedOut? }`, one answer per named field in form order, then one per named card (`answer` is the card's side label, `""` when skipped). `question` is the field's label, else the text block right before it, else its section legend, else its name; `answer` shows option labels instead of values.
39: - Cancellation and headless cases throw instead of returning a structured success result. The tool does not stream updates.
40: 
41: ## Flow
42: 
43: 1. Registration requires `ask.enabled` and `AskTool.createIf()` requires `session.canPromptUser ?? session.hasUI` (or a headless fork advertising `ask`).
44: 2. `execute()` requires `context.hasUI` and `context.ui`. Without them a headless fork gets a `ToolError` telling its model to put open questions in its final answer; any other session aborts the context and throws `ToolAbortError("Ask tool requires interactive mode")`.
45: 3. The form is parsed. A form without a named control returns an error text result rather than throwing.
46: 4. It reads `ask.timeout` (seconds; `0` disables) and disables the timeout entirely while plan mode is enabled.
47: 5. If the session has a local UI and `ask.notify` is not `off`, it sends a terminal notification: `Waiting for input`. When `speech.enabled` is true, it speaks the field questions.
48: 6. When the UI supplies `formDialog`, the whole form opens at once: the interactive TUI shows `HtmlFormDialog` (it validates on submit; any key resets the countdown), ACP clients with form elicitation get one elicitation with a property per field, and RPC hosts get one `form` request carrying the HTML without opt-in. In Tern, a form with two or more top-level `<fieldset>`s shows one tab per fieldset plus a Review tab; a field outside the fieldsets gets a tab of its own, with the context before it. Question tabs end in a Hide/Cancel/Next bar and Submit lives only on Review. Each tab's content scrolls above that bar, which stays in view, and `app.ask.hide` (`Alt+H`) or Hide collapses the form to one row.
49:    A form with a `<booldeck>` deck opens as a swipe deck instead: one card on top of the stack, decided right (yes), left (no) or skipped, and noted from up; a decision moves on to the next undecided card (wrapping around), and down steps back a card. A card stepped back to keeps its verdict and note until changed, so `Enter` sends once every card has a verdict, wherever the deck stands. The TUI draws the deck as 3D cards rasterized into characters (pictures as coloured characters on the face): the deck deals its top card askew and it settles, a decided card rolls and turns off its side stamped with its verdict while the next one rises, and a card stepped back to flies back, still stamped; letters move whole with the card, breaking across rows while it is tilted. It also shows what the card before the top one got (`»` skipped, `✎` when noted), the top card's note under it, a pip per card and the keys (`←`/`h`/`n` no, `→`/`l`/`y` yes, `s` skip, `↑`/`k` note, `↓`/`j`/`Backspace`/`u` back; a held key decides one card). An open note takes the keys: `Enter` saves it (blank removes it), `Escape` keeps the saved one. Tern draws Tinder-style cards the pointer throws (`actions.swipe`, up skips), stamps, a revisited card's verdict and each card's note on its face, and round back/no/note/yes/skip buttons; the note button opens an editor under the deck with Keep/Save, and a button deciding the card saves an open note. Each pip previews its card on hover (question, text, verdict, note) and brings it on top on a click (`go:<card>`). Submit sends the cards decided so far. ACP asks each card as an optional boolean; RPC hosts answer each card with a boolean.
---
76: - `execute` first waits for every earlier call of its batch (`ctx.toolCall.earlierSettled`), an earlier `ask` included, because the dialog surface is shared.
77: - A `<booldeck>` form holds only cards (hidden inputs aside); a deck beside other named controls, a card without a `name`, or two cards sharing one returns an error text result naming each problem, before anything is shown.
78: - Pictures load in the background while the form is open: at most 10 MiB each, remote ones within 10 s; PNG, JPEG, GIF, WebP and SVG. One that fails shows its `alt` and the reason. Only the interactive TUI/Tern form draws them; the fallback prompts and ACP show none.
79: 
```

## `packages/coding-agent/src/slash-commands/acp-builtins.ts`

```ts
1: import { BUILTIN_SLASH_COMMANDS_INTERNAL, lookupBuiltinSlashCommand } from "./builtin-registry";
2: import { parseSlashCommand } from "./helpers/parse";
3: import type { AcpBuiltinSlashCommandResult, SlashCommandRuntime } from "./types";
4: 
5: export type { AcpBuiltinSlashCommandResult } from "./types";
6: 
7: /**
8:  * All names (primary + aliases) that are reserved by ACP builtins. Used to
9:  * filter out extension commands that would shadow a builtin or its alias at
10:  * dispatch time (e.g. `models` is an alias for `/model`, so an extension
11:  * registering `models` would appear in the palette but execute the builtin).
12:  */
13: export const ACP_BUILTIN_RESERVED_NAMES: ReadonlySet<string> = new Set(
14: 	BUILTIN_SLASH_COMMANDS_INTERNAL.filter(c => c.handle !== undefined).flatMap(c => [c.name, ...(c.aliases ?? [])]),
15: );
16: 
17: /**
18:  * Whether an extension command named `name` would be captured by ACP builtin
19:  * dispatch before reaching the extension handler. Beyond exact name/alias
20:  * collisions, `parseSlashCommand` treats `:` as a name/args separator, so a
21:  * colon-namespaced name whose prefix is a handled builtin (e.g. `model:foo`)
22:  * executes the `/model` builtin with `foo` as args. Such names must not be
23:  * advertised to ACP clients.
24:  */
25: export function isAcpBuiltinShadowedName(name: string): boolean {
26: 	if (ACP_BUILTIN_RESERVED_NAMES.has(name)) return true;
27: 	const colon = name.indexOf(":");
28: 	return colon !== -1 && ACP_BUILTIN_RESERVED_NAMES.has(name.slice(0, colon));
29: }
30: 
31: /**
32:  * Dispatch a slash command in ACP/text mode. Returns:
33:  * - `false` when no builtin matched (or matched a TUI-only entry); the caller
34:  *   should forward the input as a prompt.
35:  * - `{ consumed: true }` when the command handled the input entirely.
36:  * - `{ prompt }` when the command was handled but a residual prompt should be
37:  *   sent to the model.
38:  */
39: export async function executeAcpBuiltinSlashCommand(
40: 	text: string,
41: 	runtime: SlashCommandRuntime,
42: ): Promise<AcpBuiltinSlashCommandResult> {
43: 	const parsed = parseSlashCommand(text);
44: 	if (!parsed) return false;
45: 	const command = lookupBuiltinSlashCommand(parsed.name);
46: 	if (!command?.handle) return false;
47: 	const result = await command.handle(parsed, runtime);
48: 	if (result === undefined) return { consumed: true };
49: 	return result;
50: }
```

## `packages/coding-agent/src/slash-commands/available-commands.ts`

```ts
1: import type { AvailableCommand } from "@oh-my-pi/pi-utils/acp";
2: import type { EffectiveExtensionRoots } from "../capability/types";
3: import type { SkillsSettings } from "../extensibility/settings";
4: import type { LoadedCustomCommand } from "../extensibility/custom-commands";
5: import type { ExtensionRunner } from "../extensibility/extensions";
6: import { getSkillSlashCommandName, type Skill } from "../extensibility/skills";
7: import { type FileSlashCommand, loadSlashCommands } from "../extensibility/slash-commands";
8: import { ACP_BUILTIN_RESERVED_NAMES, isAcpBuiltinShadowedName } from "./acp-builtins";
9: import { compactInputHint } from "./builtin-lifecycle";
10: import { BUILTIN_SLASH_COMMANDS_INTERNAL } from "./builtin-registry";
11: import type { SlashCommandHostFeature } from "./types";
12: 
13: export type AvailableSlashCommandSource = "builtin" | "skill" | "extension" | "custom" | "mcp_prompt" | "file";
14: 
15: export interface InternalAvailableSlashCommand {
16: 	name: string;
17: 	aliases?: string[];
18: 	description?: string;
19: 	input?: { hint: string };
20: 	subcommands?: Array<{ name: string; description?: string; usage?: string }>;
21: 	source: AvailableSlashCommandSource;
22: }
23: 
24: export interface AvailableCommandsSession {
25: 	readonly extensionRunner?: ExtensionRunner;
26: 	readonly customCommands: ReadonlyArray<LoadedCustomCommand>;
27: 	readonly mcpPromptCommands?: ReadonlyArray<LoadedCustomCommand>;
28: 	readonly skills: ReadonlyArray<Skill>;
29: 	readonly skillsSettings?: SkillsSettings;
30: 	readonly effectiveExtensionRoots?: EffectiveExtensionRoots;
31: 	setSlashCommands(slashCommands: FileSlashCommand[]): void;
32: 	sessionManager: { getCwd(): string };
33: 	/** Whether Spotlight may serve the session; `/compact` advertises its `spotlight` mode only then. */
34: 	isSpotlightCompactionAvailable(): boolean;
35: }
36: 
37: /**
38:  * @param hostFeatures what the calling host can run; a builtin needing another feature is not listed
39:  */
40: export async function buildAvailableSlashCommands(
41: 	session: AvailableCommandsSession,
42: 	hostFeatures: Readonly<Record<SlashCommandHostFeature, boolean>>,
43: 	loadFileCommands: (cwd: string) => Promise<FileSlashCommand[]> = cwd =>
44: 		loadSlashCommands({ cwd, extensionRoots: session.effectiveExtensionRoots }),
45: ): Promise<InternalAvailableSlashCommand[]> {
46: 	const commands: InternalAvailableSlashCommand[] = [];
47: 	const seenNames = new Set<string>();
48: 	const appendCommand = (command: InternalAvailableSlashCommand): void => {
49: 		if (seenNames.has(command.name)) return;
50: 		seenNames.add(command.name);
51: 		commands.push(command);
52: 	};
53: 
54: 	for (const command of BUILTIN_SLASH_COMMANDS_INTERNAL) {
55: 		if (!command.handle) continue;
56: 		if (command.hostFeature && !hostFeatures[command.hostFeature]) {
57: 			// Still dispatched as a builtin, so no other command may be listed under its names.
58: 			for (const name of [command.name, ...(command.aliases ?? [])]) seenNames.add(name);
59: 			continue;
60: 		}
61: 		let { subcommands } = command;
62: 		let hint = command.acpInputHint ?? command.inlineHint;
63: 		// As in its TUI completions, `/compact` names `spotlight` only where Spotlight may serve the session.
64: 		if (command.name === "compact" && subcommands && !session.isSpotlightCompactionAvailable()) {
65: 			subcommands = subcommands.filter(mode => mode.name !== "spotlight");
66: 			hint = compactInputHint(subcommands);
67: 		}
68: 		appendCommand({
69: 			name: command.name,
70: 			aliases: command.aliases,
71: 			description: command.acpDescription ?? command.description,
72: 			input: hint ? { hint } : undefined,
73: 			subcommands: subcommands?.map(({ name, description, usage }) => ({ name, description, usage })),
74: 			source: "builtin",
75: 		});
76: 		// ACP dispatch resolves builtin aliases before `session.prompt()` sees the
77: 		// input, so a custom/file command sharing an alias would be advertised but
78: 		// never run. Reserve aliases here too; TUI-only builtins are skipped above,
79: 		// so their aliases stay available.
80: 		for (const alias of command.aliases ?? []) seenNames.add(alias);
81: 	}
82: 
83: 	if (session.skillsSettings?.enableSkillCommands) {
84: 		for (const skill of session.skills) {
85: 			appendCommand({
86: 				name: getSkillSlashCommandName(skill),
87: 				description: skill.description || `Run ${skill.name} skill`,
88: 				input: { hint: "arguments" },
89: 				source: "skill",
90: 			});
91: 		}
92: 	}
93: 
94: 	const runner = session.extensionRunner;
95: 	if (runner) {
96: 		for (const command of runner.getRegisteredCommands(ACP_BUILTIN_RESERVED_NAMES)) {
97: 			if (isAcpBuiltinShadowedName(command.name)) continue;
98: 			appendCommand({
99: 				name: command.name,
100: 				description: command.description ?? "(extension command)",
101: 				input: { hint: "arguments" },
102: 				source: "extension",
103: 			});
104: 		}
105: 	}
106: 
107: 	for (const command of session.customCommands) {
108: 		const source: AvailableSlashCommandSource = command.path?.startsWith("mcp:") ? "mcp_prompt" : "custom";
109: 		appendCommand({
110: 			name: command.command.name,
111: 			description: command.command.description,
112: 			input: { hint: "arguments" },
113: 			source,
114: 		});
115: 	}
116: 
117: 	const fileCommands = await loadFileCommands(session.sessionManager.getCwd());
118: 	session.setSlashCommands(fileCommands);
119: 	for (const command of fileCommands) {
120: 		appendCommand({
121: 			name: command.name,
122: 			description: command.description,
123: 			input: command.argumentHint ? { hint: command.argumentHint } : undefined,
124: 			source: "file",
125: 		});
126: 	}
127: 
128: 	return commands;
129: }
130: 
131: export function toAcpAvailableCommands(commands: readonly InternalAvailableSlashCommand[]): AvailableCommand[] {
132: 	return commands.map(command => ({
133: 		name: command.name,
134: 		description: command.description ?? "",
135: 		input: command.input,
136: 	}));
137: }
```

## Complete Built-in Slash Command Audit (Runtime Enumeration of `BUILTIN_SLASH_COMMANDS_INTERNAL`)

### 1. Local `omp/19.8.11` Runtime Enumeration (`@oh-my-pi/pi-coding-agent/src/slash-commands/builtin-registry.ts`)

Enumerated directly in Bun by importing `BUILTIN_SLASH_COMMANDS_INTERNAL`, `ACP_BUILTIN_RESERVED_NAMES`, and all 8 `BUILTIN_*_SLASH_COMMANDS` module arrays (`sum == 95`):

- Total built-in commands (`19.8.11`): `95`
- ACP-working built-ins (`typeof handle === 'function'` and `hostFeature` not in `loop`/`goal`): `52`
- ACP host-gated disabled built-ins (`ACP_HOST_FEATURES = { plan: true, loop: false, goal: false }`): `3`
- TUI-only built-ins (`handle` undefined, `handleTui` only): `40`
- `ACP_BUILTIN_RESERVED_NAMES` size (`19.8.11`): `61` (`55` handled primary names + `6` aliases: `models`, `refresh`, `cd`, `worktree`, `plugin`, `force:`)
- Helper registrations in `builtin-modes.ts`: `speedToggle('fast', ...)` (line `625`) and `speedToggle('ultrafast', ...)` (line `626`) spread `...replyHandlers(...)` (lines `193`, `210`); `/slow` (line `635`), `/skillful` (line `652`), and `/extended-context` (line `680`) also spread `...replyHandlers(...)`, attaching both `handle` and `handleTui`. `temperature` and `top_k` are subcommand parameters of `/sampling`, not standalone built-in slash commands.

#### Per-Module Breakdown (`19.8.11`)

- `builtin-modes.ts`: total `24` (`15` ACP-working, `3` host-gated, `6` TUI-only)
- `builtin-collaboration.ts`: total `11` (`6` ACP-working, `0` host-gated, `5` TUI-only)
- `builtin-session.ts`: total `23` (`10` ACP-working, `0` host-gated, `13` TUI-only)
- `builtin-commit.ts`: total `1` (`1` ACP-working, `0` host-gated, `0` TUI-only)
- `builtin-lifecycle.ts`: total `27` (`16` ACP-working, `0` host-gated, `11` TUI-only)
- `builtin-marketplace.ts`: total `2` (`2` ACP-working, `0` host-gated, `0` TUI-only)
- `builtin-skills.ts`: total `1` (`0` ACP-working, `0` host-gated, `1` TUI-only)
- `builtin-control.ts`: total `6` (`2` ACP-working, `0` host-gated, `4` TUI-only)

#### ACP-Working Built-ins (`19.8.11`: 52)

`/security`, `/plan`, `/model`, `/switch`, `/fast`, `/ultrafast`, `/slow`, `/skillful`, `/extended-context`, `/computer`, `/ratchet`, `/prewalk`, `/modelpreset`, `/sampling`, `/effort`, `/advisor`, `/export`, `/trace`, `/dump`, `/share`, `/browser`, `/todo`, `/session`, `/jobs`, `/usage`, `/stats`, `/perf`, `/changelog`, `/tools`, `/context`, `/mcp`, `/commit`, `/ssh`, `/fresh`, `/compact`, `/reload`, `/shake`, `/handoff`, `/pin`, `/unpin`, `/retry`, `/memory`, `/rename`, `/move`, `/wt`, `/add-dir`, `/remove-dir`, `/dirs`, `/marketplace`, `/plugins`, `/force`, `/forget-approvals`

#### ACP Host-Gated Disabled Built-ins (3)

`/goal` (`hostFeature: goal`), `/guided-goal` (`hostFeature: goal`), `/loop` (`hostFeature: loop`)

#### TUI-Only Built-ins (40)

`/settings`, `/setup`, `/plan-review`, `/vibe`, `/precise`, `/queue`, `/collab`, `/join`, `/leave`, `/copy`, `/open`, `/secrets`, `/schedule`, `/hotkeys`, `/extensions`, `/agents`, `/git`, `/local`, `/hub`, `/branch`, `/fork`, `/tree`, `/login`, `/logout`, `/new`, `/clear`, `/delete`, `/resume`, `/btw`, `/tan`, `/omfg`, `/cleanse`, `/debug`, `/exit`, `/restart`, `/skills`, `/live`, `/record`, `/pause`, `/quit`

### 2. Upstream `can1357/oh-my-pi` `main` (`a3ee8733b028`, `2026-12-23T16:24:48Z`) Diff vs Local `19.8.11`

File-by-file diff across all 15 `.ts` files in `packages/coding-agent/src/slash-commands/` plus `packages/coding-agent/src/modes/acp/acp-agent.ts`:

- `14` of `15` files in `slash-commands/` and `modes/acp/acp-agent.ts` are byte-for-byte identical between `19.8.11` and `main` (`a3ee8733b028`).
- Only `builtin-modes.ts` adds `1` new command on `main`: `/text-tools` (lines `667-694` on `main`, `acpDescription: 'Allow tool calls written as text (dangerous)'`, `acpInputHint: '[on|off|reset|status]'`, spreads `...replyHandlers(...)` with no `hostFeature` restriction, so it is ACP-working).
- Upstream `main` (`a3ee8733b028`) totals: `96` built-in commands = `53` ACP-working (`builtin-modes.ts` becomes `25` total / `16` ACP-working; adds `/text-tools`) + `3` host-gated + `40` TUI-only; `ACP_BUILTIN_RESERVED_NAMES` becomes `62`.

## Supplementary Source Excerpts

### `packages/coding-agent/src/slash-commands/builtin-registry.ts` (lines 1-125)

```ts
1: import { clearSubmittedText, restoreDetachedDraft } from "./helpers/draft";
2: import type { AutocompleteItem, SlashCommand } from "../autocomplete/autocomplete";
3: import { COLLAB_GUEST_ALLOWED_COMMANDS } from "../collab/guest";
4: import { reportTextView } from "../modes/controllers/command-views";
5: import type { InteractiveModeContext } from "../modes/types";
6: import type { AgentSession } from "../session/agent-session";
7: import { BUILTIN_COLLABORATION_SLASH_COMMANDS } from "./builtin-collaboration";
8: import { BUILTIN_COMMIT_SLASH_COMMANDS } from "./builtin-commit";
9: import {
10: 	buildArgumentCompletions,
11: 	buildCompactArgumentCompletions,
12: 	buildCompactInlineHint,
13: 	buildDirectoryArgumentCompletions,
14: 	buildEffortArgumentCompletions,
15: 	buildEffortInlineHint,
16: 	buildLocalFileArgumentCompletions,
17: 	buildMcpArgumentCompletions,
18: 	buildReloadArgumentCompletions,
19: 	buildModelRoleCompletions,
20: 	buildStaticInlineHint,
21: 	buildSubcommandInlineHint,
22: } from "./builtin-completions";
23: import { BUILTIN_CONTROL_SLASH_COMMANDS } from "./builtin-control";
24: import { BUILTIN_LIFECYCLE_SLASH_COMMANDS } from "./builtin-lifecycle";
25: import { BUILTIN_MARKETPLACE_SLASH_COMMANDS, reloadTuiPluginState } from "./builtin-marketplace";
26: import { BUILTIN_MODE_SLASH_COMMANDS } from "./builtin-modes";
27: import { BUILTIN_SESSION_SLASH_COMMANDS } from "./builtin-session";
28: import { BUILTIN_SKILLS_SLASH_COMMANDS } from "./builtin-skills";
29: import { parseSlashCommand } from "./helpers/parse";
30: import { isSubagentCommand } from "./subagent-commands";
31: import type {
32: 	BuiltinSlashCommand,
33: 	ParsedSlashCommand,
34: 	SlashCommandResult,
35: 	SlashCommandRuntime,
36: 	SlashCommandSpec,
37: 	TuiSlashCommandRuntime,
38: } from "./types";
39: 
40: export type { BuiltinSlashCommand, SubcommandDef } from "./types";
41: 
42: /** TUI-specific runtime accepted by `executeBuiltinSlashCommand`. */
43: export type BuiltinSlashCommandRuntime = TuiSlashCommandRuntime;
44: 
45: export interface TuiBuiltinSlashCommand
46: 	extends BuiltinSlashCommand, Pick<SlashCommand, "runInline" | "getInlineArgumentCompletions"> {
47: 	getArgumentCompletions?: (prefix: string) => AutocompleteItem[] | null | Promise<AutocompleteItem[] | null>;
48: 	getInlineHint?: (argumentText: string) => string | null;
49: 	getAutocompleteDescription?: () => string | undefined;
50: }
51: 
52: const BUILTIN_SLASH_COMMAND_REGISTRY: ReadonlyArray<SlashCommandSpec> = [
53: 	...BUILTIN_MODE_SLASH_COMMANDS,
54: 	...BUILTIN_COLLABORATION_SLASH_COMMANDS,
55: 	...BUILTIN_SESSION_SLASH_COMMANDS,
56: 	...BUILTIN_COMMIT_SLASH_COMMANDS,
57: 	...BUILTIN_LIFECYCLE_SLASH_COMMANDS,
58: 	...BUILTIN_MARKETPLACE_SLASH_COMMANDS,
59: 	...BUILTIN_SKILLS_SLASH_COMMANDS,
60: 	...BUILTIN_CONTROL_SLASH_COMMANDS,
61: ];
62: 
63: const BUILTIN_SLASH_COMMAND_LOOKUP = new Map<string, SlashCommandSpec>();
64: for (const command of BUILTIN_SLASH_COMMAND_REGISTRY) {
65: 	BUILTIN_SLASH_COMMAND_LOOKUP.set(command.name, command);
66: 	for (const alias of command.aliases ?? []) {
67: 		BUILTIN_SLASH_COMMAND_LOOKUP.set(alias, command);
68: 	}
69: }
70: 
71: export const BUILTIN_SLASH_COMMAND_RESERVED_NAMES: ReadonlySet<string> = new Set(BUILTIN_SLASH_COMMAND_LOOKUP.keys());
72: 
73: /** Builtin command metadata used for slash-command autocomplete and help text. */
74: export const BUILTIN_SLASH_COMMAND_DEFS: ReadonlyArray<BuiltinSlashCommand> = BUILTIN_SLASH_COMMAND_REGISTRY.map(
75: 	command => ({
76: 		name: command.name,
77: 		aliases: command.aliases,
78: 		allowArgs: command.allowArgs === true,
79: 		allowFileArgs: command.allowFileArgs,
80: 		modelArgument: command.modelArgument,
81: 		// Getter: some descriptions name keys, formatted at read time (theme/preset may change).
82: 		get description() {
83: 			return command.description;
84: 		},
85: 		icon: command.icon,
86: 		subcommands: command.subcommands,
87: 		subcommandOptional: command.subcommandOptional,
88: 		inlineHint: command.inlineHint,
89: 		getTuiAutocompleteDescription: command.getTuiAutocompleteDescription,
90: 	}),
91: );
92: 
93: function materializeTuiBuiltinSlashCommand(
94: 	cmd: BuiltinSlashCommand,
95: 	runtime?: TuiSlashCommandRuntime,
96: ): TuiBuiltinSlashCommand {
97: 	const materialized: TuiBuiltinSlashCommand = { ...cmd };
98: 	const { subcommands, inlineHint } = cmd;
99: 	// `/mcp`, `/effort`, and `/compact` narrow their declarative lists to live
100: 	// session state so the dropdown never offers a value the session cannot use.
101: 	if (subcommands && runtime && cmd.name === "mcp") {
102: 		materialized.getArgumentCompletions = buildMcpArgumentCompletions(subcommands, runtime);
103: 		materialized.getInlineHint = buildSubcommandInlineHint(subcommands);
104: 	} else if (subcommands && runtime && cmd.name === "effort") {
105: 		materialized.getArgumentCompletions = buildEffortArgumentCompletions(runtime);
106: 		materialized.getInlineHint = buildEffortInlineHint(runtime);
107: 	} else if (subcommands && runtime && cmd.name === "compact") {
108: 		materialized.getArgumentCompletions = buildCompactArgumentCompletions(subcommands, runtime);
109: 		materialized.getInlineHint = buildCompactInlineHint(subcommands, runtime);
110: 	} else if (subcommands && runtime && cmd.name === "reload") {
111: 		materialized.getArgumentCompletions = buildReloadArgumentCompletions(subcommands, runtime);
112: 		materialized.getInlineHint = buildSubcommandInlineHint(subcommands);
113: 	} else if (subcommands) {
114: 		const options = { optional: cmd.subcommandOptional };
115: 		materialized.getArgumentCompletions = buildArgumentCompletions(subcommands, options);
116: 		materialized.getInlineHint = buildSubcommandInlineHint(subcommands, options);
117: 	} else {
118: 		const complete =
119: 			cmd.name === "move"
120: 				? buildDirectoryArgumentCompletions()
121: 				: runtime && cmd.name === "local"
122: 					? buildLocalFileArgumentCompletions(runtime)
123: 					: runtime && cmd.modelArgument
124: 						? buildModelRoleCompletions(runtime)
125: 						: undefined;
```

### `packages/coding-agent/src/modes/acp/acp-client-bridge.ts` (UI bridge & elicitation hits)

```ts
92: 		finishPermissionToolCall: (toolCallId, status) =>
93: 			connection.sessionUpdate({ sessionId, update: { sessionUpdate: "tool_call_update", toolCallId, status } }),
138: 		...(toolCall.status ? { status: toolCall.status as ToolCallUpdate["status"] } : {}),
```
