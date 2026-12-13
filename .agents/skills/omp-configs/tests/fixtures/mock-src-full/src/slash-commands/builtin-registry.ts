// Minimal stand-in for OMP's slash-commands/builtin-registry.ts.
export const BUILTIN_SLASH_COMMANDS = [
	{
		name: "compact",
		aliases: ["/cmp"],
		description: "Compact the conversation",
		allowArgs: true,
		subcommands: [{ name: "status", description: "Show compaction status" }],
		inlineHint: "compact [status]",
	},
	{ name: "theme", description: "Switch the UI theme", allowArgs: false },
	{ name: "worktree", aliases: [], description: "Manage git worktrees", allowArgs: true },
];
