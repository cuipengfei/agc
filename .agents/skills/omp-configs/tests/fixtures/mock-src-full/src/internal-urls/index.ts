// Minimal stand-in for OMP's internal-urls/index.ts: dump-settings.mjs
// discovers handlers by the ProtocolHandler export suffix and reads the
// scheme from the class source (static scheme = "<scheme>").
export class CfgProtocolHandler {
	static scheme = "cfg";
}

export class OmpProtocolHandler {
	static scheme = "omp";
}
