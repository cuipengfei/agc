import { readFileSync, writeFileSync } from "node:fs";

export function loadKeybindingsFile(path: string, writeBackPath?: string) {
	let config: Record<string, unknown>;
	try {
		config = JSON.parse(readFileSync(path, "utf8"));
	} catch {
		return { config: {}, persistedPath: path };
	}
	const migrated = Object.hasOwn(config, "quit");
	if (migrated) {
		config["tui.quit"] = config.quit;
		delete config.quit;
	}
	if (writeBackPath !== undefined && (migrated || writeBackPath !== path)) {
		writeFileSync(writeBackPath, JSON.stringify(config));
	}
	return { config, persistedPath: writeBackPath ?? path };
}
