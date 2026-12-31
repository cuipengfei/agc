import { expect, test } from "bun:test";
import { spawnSync } from "node:child_process";

const executable = new URL("./uv-bun", import.meta.url).pathname;

test("--check shows latest status and colorful layer banners in a real terminal", () => {
  const versions = [
    ["plannotator", "backnotprop/plannotator"],
  ].map(([tool, repo]) => {
    const local = spawnSync(tool, ["--version"], { encoding: "utf8" });
    expect(local.status).toBe(0);
    const release = spawnSync("gh", ["api", `repos/${repo}/releases/latest`], {
      encoding: "utf8",
      timeout: 20_000,
    });
    expect(release.status).toBe(0);
    const { tag_name } = JSON.parse(release.stdout);
    const localVersion = local.stdout.trim().split(" ").at(-1);
    return [tool, localVersion, tag_name.replace(/^v/, "")];
  });
  const env = { ...process.env };
  delete env.NO_COLOR;
  env.TERM = "xterm-256color";
  const result = spawnSync("script", ["-q", "-e", "-c", `${executable} --check`, "/dev/null"], {
    encoding: "utf8",
    env,
    timeout: 300_000,
    maxBuffer: 16 * 1024 * 1024,
  });
  expect(result.error).toBeUndefined();
  expect(result.status).toBe(0);
  const output = result.stdout.replace(/\r\n/g, "\n");
  const mise = output.split("== [3/13]")[1]?.split("== [4/13]")[0];
  expect(mise).toContain("mise (self + tools)");
  expect(mise).toContain("current:");
  expect(mise).toContain("upgrade: MISE_SELF_UPDATE_MINIMUM_RELEASE_AGE=0s mise self-update -y");
  expect(mise).toContain("upgrade: MISE_MINIMUM_RELEASE_AGE=0s mise upgrade --global");
  for (const tool of ["yazi", "rtk", "tuios", "sip"]) {
    expect(mise).toContain(tool);
  }
  const selfUpdate = output.split("== [4/13]")[1]?.split("== [5/13]")[0];
  expect(selfUpdate).toContain("agy:");
  expect(selfUpdate).toContain("plannotator:");
  expect(selfUpdate).toContain("herdr:");
  expect(selfUpdate).toContain("hc:");
  expect(selfUpdate).toContain("umans:");
  expect(selfUpdate).toContain("witr:");
  expect(selfUpdate).toContain("px0:");
  expect(selfUpdate).toContain("upgrade: herdr update && hc update && umans upgrade && agy update");
  expect(selfUpdate).toContain("upgrade: official plannotator installer --no-minimal --non-interactive");
  expect(selfUpdate).toContain("upgrade: gh release download pranshuparmar/witr assets and install to /usr/local");
  expect(selfUpdate).toContain("upgrade: px0 --update (and restart px0.service if active)");
  for (const [tool, local, latest] of versions) {
    expect(selfUpdate).toContain(local === latest
      ? `${tool}: already latest (${local}), skip`
      : `${tool}: upgrade available (${local} -> ${latest})`);
  }
  const [checkOutput, summary] = output.split("== summary (check) ==");
  const [, pluginOutput] = checkOutput.split("== [12/13] OpenCode plugins ==");
  const [opencode, omo] = pluginOutput?.split("== [13/13] OMO extensions & models ==") ?? [];
  expect(omo).toBeDefined();
  if (spawnSync("which", ["opencode"], { env }).status === 0) {
    expect(opencode).toMatch(/^  opencode plugin check$/m);
    expect(opencode).toContain("upgrade: opencode plugin update");
    expect(opencode).not.toMatch(/^  opencode plugin update$/m);
  } else {
    expect(opencode).toContain("opencode not found, skip");
  }
  if (spawnSync("which", ["omo"], { env }).status === 0) {
    expect(omo).toContain("checking installed OMO extensions...");
    expect(omo).toContain("upgrade: omo update --extensions --no-approve");
    expect(omo).toContain("upgrade: omo update --models");
    expect(summary).toMatch(/\[omo\]\s+OMO model catalogs\s+\(refresh on --up\)/);
  } else {
    expect(summary).toMatch(/\[omo\]\s+OMO extensions & models\s+\(omo not installed\)/);
  }
  expect(summary).toContain("== done (check) ==");
  const layers = ["GLOBAL", "UV", "MISE", "SELF-UPDATE", "APT", "PROJECTS", "TOKSCALE", "SKILLS", "CODEX", "OMP", "HERDR", "OPENCODE", "OMO"];
  for (const [index, name] of layers.entries()) {
    const art = spawnSync("figlet", ["-f", "Small", `${index + 1} ${name}`], { encoding: "utf8" });
    expect(art.status).toBe(0);
    expect(output.includes(art.stdout.trimEnd())).toBe(true);
  }
  expect(output.includes("\x1b[96m")).toBe(true);
}, 330_000);
