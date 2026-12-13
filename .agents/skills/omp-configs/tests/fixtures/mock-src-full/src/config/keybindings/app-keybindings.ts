// Minimal stand-in for OMP's config/keybindings/app-keybindings.ts.
// Ids starting with "tui." map to scope "tui", everything else to "app".
export const KEYBINDINGS = {
	"app.openSettings": { defaultKeys: ["ctrl+,"], description: "Open the settings panel" },
	"tui.quit": { defaultKeys: ["ctrl+q"], description: "Quit the TUI" },
	"tui.switchTab": { defaultKeys: ["ctrl+t"], description: "Switch to the next tab" },
};
