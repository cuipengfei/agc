import { describe, expect, test } from "bun:test";
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { walkSchema, buildRows, redact, descGaps, coverageGaps, diffSnapshots } from "./lib.mjs";
import { collectMain } from "./sources/main.mjs";
import { collectTui } from "./sources/tui.mjs";
import { pluginOperations, inspectPlugins } from "./sources/plugins.mjs";
import { extractSurfaces, cliSurface } from "./surfaces.mjs";
import { gapReport } from "./report-gaps.mjs";
import { collectSnapshot } from "./dump-settings.mjs";
import { mkdirSync } from "node:fs";
const v = "2.5.1";
const schema = { type: "object", properties: { keybinds: { type: "object", properties: { "app.exit": { type: "string", default: "ctrl+c" } } } } };
const id = "opencode.tui:keybinds/app.exit";
const ev = { repository: "anomalyco/opencode", version: v, sources: { "keybind.ts": { sha256: "a".repeat(64) } }, keys: { [id]: ["keybind.ts"] } };
const defaults = { [id]: { known: true, value: "ctrl+c", evidence: "固定版本键位" } };
const tr = { "opencode.tui:keybinds": { label: "键位", desc: "键位设置" }, [id]: { label: "退出", desc: "退出应用" }, _groups: { keybinds: "键位" } };
describe("多来源配置合同", () => {
  test("literal 点名保留真实路径，namespace 分离，覆盖等于默认", () => {
    const rows = buildRows(schema, [{ type: "document", path: "cli.json", info: { keybinds: { "app.exit": "ctrl+c" } } }], defaults, tr, ev, v, v, { namespace: "opencode.tui" });
    expect(rows.find(r => r.id === id).pathSegments).toEqual(["keybinds", "app.exit"]);
    expect(rows.find(r => r.id === id).state).toBe("default-explicit");
    expect(rows.find(r => r.id === id).configuredValue).toBe("ctrl+c");
  });
  test("ref 闭包变化触及 record/items/union，oneOf 不重复生成 ID", () => {
    const s = { $defs: { Value: { type: "string" } }, properties: { list: { type: "array", items: { $ref: "#/$defs/Value" } }, choice: { oneOf: [{ properties: { x: { type: "string" } } }, { properties: { x: { type: "integer" } } }] } } };
    const before = walkSchema(s, { namespace: "opencode.main" });
    s.$defs.Value.type = "integer";
    expect(walkSchema(s, { namespace: "opencode.main" })[0].fingerprint).not.toBe(before[0].fingerprint);
    expect(before.filter(r => r.key === "choice.x")).toHaveLength(1);
  });
  test("服务停止时拒绝 api 调用和启动进程", () => {
    const calls = [];
    expect(() => collectMain({ run: args => { calls.push(args); return "stopped\n"; }, evidence: ev })).toThrow(/runtimeUnavailable/);
    expect(calls).toEqual([["service", "status"]]);
  });
  test("已运行服务先查 discovery，三 API 与版本一致", () => {
    const calls = [];
    const result = collectMain({ evidence: ev, run: args => {
      calls.push(args);
      if (args[0] === "service") return "http://localhost:3000\n";
      if (args[0] === "--version") return "opencode v2.5.1\n";
      return JSON.stringify(args.at(-1) === "/api/info" ? { version: v } : args.at(-1).startsWith("/api/config") ? [] : { components: { schemas: {} } });
    } });
    expect(result.version).toBe(v);
    expect(calls[0]).toEqual(["service", "status"]);
    expect(calls.filter(c => c.includes("GET")).map(c => c.at(-1))).toEqual(["/api/info", "/openapi.json", `/api/config?location%5Bdirectory%5D=${encodeURIComponent(process.cwd())}`]);
    for (const [index, call] of calls.entries()) {
      if (call.includes("GET")) {
        expect(call).toEqual(["api", "GET", call.at(-1)]);
        expect(calls[index - 1]).toEqual(["service", "status"]);
      }
    }
  });
  test("初次发现后服务停止时拒绝 api 调用", () => {
    const calls = [];
    let statusChecks = 0;
    expect(() => collectMain({ evidence: ev, run: args => {
      calls.push(args);
      if (args[0] === "service") return ++statusChecks === 1 ? "http://localhost:3000\n" : "stopped\n";
      if (args[0] === "--version") return "opencode v2.5.1\n";
      throw new Error("unexpected invocation");
    } })).toThrow(/runtimeUnavailable/);
    expect(statusChecks).toBe(2);
    expect(calls.some(c => c[0] === "api")).toBe(false);
  });
  test("TUI 文件只读，环境覆盖单列来源且后者优先", () => {
    const dir = mkdtempSync(join(tmpdir(), "oc-tui-"));
    try {
      const path = join(dir, "cli.json"); const text = '{"theme":{"name":"dark"},"keybinds":{"app.exit":"ctrl+c"}}'; writeFileSync(path, text);
      const r = collectTui({ path, content: '{"theme":{"name":"light"}}', schema, version: v });
      expect(r.docs.map(d => d.path)).toEqual([path, "OPENCODE_CLI_CONFIG_CONTENT"]);
      expect(r.merged.theme.name).toBe("light"); expect(readFileSync(path, "utf8")).toBe(text);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
  test("插件增删有序，相对基准保持，OMO 不冒充 active runtime", () => {
    const docs = [{ type: "document", path: "/config/opencode.json", info: { plugins: ["a", "oh-my-openagent", "./plugin"] } }, { type: "document", path: "/project/opencode.json", info: { plugins: ["-a", "a", "-./plugin"] } }];
    expect(pluginOperations(docs).map(p => p.package)).toEqual(["oh-my-openagent", "./plugin", "a"]);
    const links = inspectPlugins(pluginOperations(docs), { version: v, pluginReviews: { "5.1.108": { availability: "notice-only", sources: {} } }, packageInfo: name => name === "oh-my-openagent" ? { version: "5.1.108", exports: { "./server": "./server.js", "./tui": "./tui.js" } } : null });
    const omo = links.find(p => p.package === "oh-my-openagent");
    expect(omo).toMatchObject({ availability: "notice-only", configOwner: "omo-configs", schemaOwner: "omo-configs", loadedVersion: null });
    expect(omo.entrypoints.server).toBe("./server.js");
  });
});
describe("插件运行状态", () => {
  test("目录记录区分已加载、失败和未知版本", () => {
    const plugins = pluginOperations([{ type: "document", path: "/config/opencode.json", info: { plugins: ["oh-my-openagent@latest"] } }]);
    const source = { type: "package", target: "oh-my-openagent@latest", version: "5.1.108" };
    const inspect = loaded => inspectPlugins(plugins, { version: v, loaded, pluginReviews: { "5.1.108": { availability: "notice-only", sources: {} } }, packageInfo: () => ({ name: "oh-my-openagent", version: "5.1.108", exports: { "./server": "./server.js" } }) })[0];
    expect(inspect([{ source, state: { status: "active" } }])).toMatchObject({ loadedVersion: "5.1.108", activation: "active", availability: "notice-only", configOwner: "omo-configs", schemaOwner: "omo-configs" });
    expect(inspect([{ source, state: { status: "failed" } }])).toMatchObject({ activation: "failed", availability: "inactive" });
    expect(inspect([]).loadedVersion).toBeNull();
    expect(inspect([{ source: { ...source, version: "5.1.48" }, state: { status: "active" } }])).toMatchObject({ installedVersion: "5.1.108", loadedVersion: "5.1.48", availability: "unknown" });
  });
});
describe("安全与报告门禁", () => {
  test("本地 URL query/fragment、Cookie、未知键中的密钥都遮蔽", () => {
    const output = redact({ note: "http://localhost:3000/x?token=private#secret", headers: { Cookie: "session=private" }, unknown: "sk-live-abcdefghijklmnopqrstuvwxyz", command: "curl -H 'Authorization: Bearer qZ9'" });
    expect(JSON.stringify(output)).not.toContain("private"); expect(JSON.stringify(output)).not.toContain("abcdefghijklmnopqrstuvwxyz");
    expect(JSON.stringify(output)).not.toContain("qZ9");
    expect(redact("http://localhost:3000/x?limit=3")).toBe("http://localhost:3000/x?limit=3");
  });
  test("label 和 desc 双必填，Tier-1 阻断，Tier-2 无翻译门禁", () => {
    expect(descGaps([{ id }], { [id]: { desc: "说明" } })).toEqual([`${id}.label`]);
    const s = { settings: [], surfaces: { slashCommands: { tier: 1, status: "ok", items: [{ id: "init" }] }, cliCommands: { tier: 2, status: "ok", items: [{ id: "service" }] } } };
    expect(coverageGaps(s, { _surfaces: {} }).translationMissing).toEqual(["slashCommands:init"]);
  });
  test("无同版假升级 diff，所有 surface 增删独立报告", () => {
    const prev = { version: "2.4.6", settings: [], surfaces: { agents: { tier: 1, items: [{ id: "old", fingerprint: "x" }] } } };
    const fresh = { version: v, settings: [], surfaces: { agents: { tier: 1, items: [{ id: "build", fingerprint: "y" }] } } };
    expect(diffSnapshots(prev, fresh).surfaces.agents.added).toEqual(["build"]);
    expect(diffSnapshots(prev, fresh).surfaces.agents.removed).toEqual(["old"]);
  });
  test("HTML 缺译保留旧产物，补齐后 script 内容安全", () => {
    const dir = mkdtempSync(join(tmpdir(), "oc-html-"));
    try {
      const snapshot = join(dir, "settings.json"), output = join(dir, "settings.html"), translations = join(dir, "tr.json");
      writeFileSync(output, "previous");
      const s = { version: v, settings: [{ id, key: "keybinds/app.exit", group: "keybinds", label: "退出", desc: "说明", configuredValue: "</script><img src=x onerror=alert(1)>" }], surfaces: {}, pluginLinks: [] };
      writeFileSync(snapshot, JSON.stringify(s)); writeFileSync(translations, JSON.stringify({ [id]: { desc: "说明" } }));
      const run = () => spawnSync(process.execPath, [join(import.meta.dir, "render-html.mjs"), snapshot, output, "--translations", translations], { encoding: "utf8" });
      expect(run().status).toBe(1); expect(readFileSync(output, "utf8")).toBe("previous");
      writeFileSync(translations, JSON.stringify(tr)); expect(run().status).toBe(0);
      new Function(readFileSync(output, "utf8").match(/<script>([\s\S]*?)<\/script>/)[1]);
      expect(readFileSync(output, "utf8")).toContain("\\u003c/script>"); expect(readFileSync(output, "utf8")).not.toContain("<img src=x");
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});
describe("隔离差异与帮助行为", () => {
  test("CLI 帮助递归，别名和参数保留，危险动作从不执行", () => {
    const calls = [];
    const result = cliSurface(args => {
      calls.push(args);
      if (args.length === 1) return "DESCRIPTION\n  root\nUSAGE\n  opencode <subcommand>\nSUBCOMMANDS\n  service          Manage service\n  upgrade, update  Upgrade\n";
      if (args[0] === "service" && args.length === 2) return "USAGE\n  opencode service <subcommand>\nSUBCOMMANDS\n  start    Start\n  status   Status\n";
      return "USAGE\n  opencode " + args.slice(0,-1).join(" ") + " [flags]\n";
    });
    expect(result.items.map(r=>r.id)).toEqual(["opencode", "opencode service", "opencode service start", "opencode service status", "opencode upgrade"]);
    expect(result.items.find(r=>r.id === "opencode upgrade").aliases).toContain("update");
    expect(result.items.find(r=>r.id === "opencode service start").args).toBe("opencode service start [flags]");
    expect(calls.every(c=>c.at(-1)==="--help")).toBe(true);
  });
  test.each(["slashCommands", "keybindings", "agents", "mentions"])("所有 Tier-1 双字段翻译门禁：%s", name => {
    const snapshot = { settings: [], surfaces: { [name]: { tier: 1, items: [{ id: "sample" }] }, internalTools: { tier: 2, items: [{ id: "read" }] }, internalUrls: { tier: 2, items: [{ id: "opencode:///api" }] }, cliCommands: { tier: 2, items: [{ id: "service" }] } } };
    expect(coverageGaps(snapshot, { _surfaces: {} }).translationMissing).toEqual([`${name}:sample`]);
    expect(coverageGaps(snapshot, { _surfaces: { [name]: { sample: { label: "标题" } } } }).translationMissing).toEqual([`${name}:sample.desc`]);
    expect(coverageGaps(snapshot, { _surfaces: { [name]: { sample: { label: "标题", desc: "说明" } } } }).translationMissing).toEqual([]);
  });
  test("无基线和同版基线明确标记，旧 fields ID 迁移不伪造删除", () => {
    const fresh = { version: v, settings: [{ id: "opencode.main:update", key: "update" }], surfaces: {} };
    const tr = { "opencode.main:update": { label: "更新", desc: "更新策略" } };
    expect(gapReport(fresh, tr).comparison.status).toBe("unavailable");
    expect(gapReport(fresh, tr, fresh).comparison.status).toBe("same-version");
    const report = gapReport(fresh, tr, { version: "2.4.6", fields: [{ key: "update" }] });
    expect(report.comparison.added).toEqual([]); expect(report.comparison.removed).toEqual([]);
  });
  test("TUI JSONC 与 legacy tabs 各层规范化，环境覆盖后者优先", () => {
    const dir = mkdtempSync(join(tmpdir(), "oc-jsonc-"));
    try {
      const path=join(dir,"cli.json"), text='{/*comment*/"tabs":{"enabled":false,},}'; writeFileSync(path,text);
      const result=collectTui({path,content:'{"tabs":{"mode":"on"}}',schema,version:v});
      expect(result.docs[0].info.tabs).toEqual({mode:"off"}); expect(result.merged.tabs.mode).toBe("on");
      expect(readFileSync(path,"utf8")).toBe(text);
    } finally { rmSync(dir,{recursive:true,force:true}); }
  });
  test("源码注册提取区分 server/TUI、工具/命令与废弃键位", () => {
    const dir=mkdtempSync(join(tmpdir(),"oc-source-"));
    const put=(path,text)=>{mkdirSync(join(dir,path,".."),{recursive:true});writeFileSync(join(dir,path),text);};
    try {
      put("packages/tui/src/config/index.tsx", 'export const AttentionSoundName = Schema.Literals(["done"])\nexport const MiniWorkSpinner = Schema.Literals(["block"])\nexport const Plugin = Schema.Union([Schema.String])\nexport const DiffSource = Schema.Union([Vcs.Mode])\nexport const Cursor = Schema.Struct({style:Schema.String})\nexport const Info = Schema.Struct({keybinds:TuiKeybind.KeybindOverrides})');
      put("packages/tui/src/config/keybind.ts", 'const KeyStroke = Schema.Struct({name:Schema.String})\nconst BindingObject = Schema.StructWithRest(Schema.Struct({key:Schema.Union([Schema.String,KeyStroke])}),[Schema.Record(Schema.String,Schema.Unknown)])\nconst BindingItem = Schema.Union([Schema.String,KeyStroke,BindingObject])\nexport const BindingValueSchema = Schema.Union([Schema.Literal(false),Schema.Literal("none"),BindingItem,Schema.Array(BindingItem)])\nexport const Definitions = {"app.exit":keybind("ctrl+c","Exit"),"session.share":keybind("none","Deprecated: removed")}');
      put("packages/tui/src/prompt/mention.ts", "input.files;input.agents;input.skills");
      put("packages/tui/src/app.tsx", 'slash: {name:"new",aliases:["clear"]}');
      put("packages/core/src/plugin/command.ts", '["init","init"], ["review","review"]');
      put("packages/core/src/plugin/agent.ts", 'editor.update(Agent.defaultID, (item) => { item.mode = "primary"\n})\neditor.update(Agent.ID.make("explore"), (item) => { item.mode = "subagent"\n})');
      put("packages/core/src/tool/plugin/automation.ts", 'ctx.tool.transform(editor=>{editor.add({name:"create", options:{namespace:"automation"}, execute:()=>{}})})\nctx.command.transform(editor=>{editor.add({name:"automation", execute:()=>{}})})');
      put("packages/schema/src/config/flag.ts", 'opencode:///api localOnly');
      const result=extractSurfaces(dir);
      expect(result.surfaces.slashCommands.items.map(i=>i.id)).toEqual(["server:automation","server:init","server:review","tui:new"]);
      expect(result.surfaces.internalTools.items.map(i=>i.id)).toEqual(["automation.create"]);
      const branches = result.tui.schema.properties.keybinds.properties["app.exit"].anyOf;
      expect(branches.some(branch => branch.const === false)).toBe(true);
      expect(branches.some(branch => branch.type === "boolean" && !("const" in branch) && !("enum" in branch))).toBe(false);
      expect(result.surfaces.keybindings.items.find(i=>i.id==="session.share").availability).toBe("declared-only");
      expect(result.surfaces.agents.items.find(i=>i.id==="explore").mode).toBe("subagent");
    } finally {rmSync(dir,{recursive:true,force:true});}
  });
});
test("平台覆盖影响默认比较但不改写证据资产", () => {
  const dir=mkdtempSync(join(tmpdir(),"oc-platform-"));
  try {
    const path=join(dir,"cli.json"); writeFileSync(path,JSON.stringify({keybinds:{"terminal.suspend":"none"}}));
    const defs={"opencode.main:update":{known:true,value:"notify",evidence:"默认通知"},"opencode.tui:keybinds/terminal.suspend":{known:true,value:"ctrl+z",evidence:"默认挂起"}};
    const evidence={repository:"anomalyco/opencode",version:v,sources:{"fixture.ts":{sha256:"a".repeat(64)}},keys:Object.fromEntries(Object.keys(defs).map(k=>[k,["fixture.ts"]])),tuiSchema:{properties:{keybinds:{properties:{"terminal.suspend":{type:"string"}}}}},surfaces:{keybindings:{tier:1,status:"ok",items:[{id:"terminal.suspend",platform:"linux",defaultKeys:"ctrl+z",baseDefaultKeys:"ctrl+z",platformOverrides:{win32:"none"},fingerprint:"old"}]}}};
    const translations={"opencode.main:update":{label:"更新",desc:"更新策略"},"opencode.tui:keybinds":{label:"键位",desc:"按键映射"},"opencode.tui:keybinds/terminal.suspend":{label:"挂起",desc:"挂起终端"},_groups:{update:"更新",keybinds:"键位"},_surfaces:{keybindings:{"terminal.suspend":{label:"挂起",desc:"挂起终端"}}}};
    const run=args=>args[0]==="service"?"http://localhost:3000":args[0]==="--version"?"opencode v2.5.1":args.at(-1)==="--help"?"USAGE\n  opencode\n":JSON.stringify(args.at(-1)==="/api/info"?{version:v}:args.at(-1)==="/openapi.json"?{properties:{update:{type:"string"}}}:args.at(-1).startsWith("/api/config")?[]:{data:[]});
    const result=collectSnapshot({defaults:defs,translations,evidence,run,tuiPath:path,tuiContent:"{}",platform:"win32"});
    expect(result.settings.find(r=>r.id==="opencode.tui:keybinds/terminal.suspend")).toMatchObject({default:"none",state:"default-explicit"});
    expect(result.surfaces.keybindings.items[0].defaultKeys).toBe("none");
    expect(defs["opencode.tui:keybinds/terminal.suspend"].value).toBe("ctrl+z");
  } finally {rmSync(dir,{recursive:true,force:true});}
});
test.each(["null","[]","false","42"])("TUI 非对象输入不能当作空配置：%s",content=>{expect(()=>collectTui({path:"/missing/isolated/cli.json",content,schema,version:v})).toThrow(/解析失败/);});
