// Minimal stand-in for OMP's cli/command-help.ts: dump-settings.mjs
// discovers commands by the Help export suffix (camelCase export -> kebab id).
export const servicesHelp = { description: "List available services" };
export const configListHelp = { description: "List configuration values" };
export const versionHelp = { description: "Show the installed version" };
