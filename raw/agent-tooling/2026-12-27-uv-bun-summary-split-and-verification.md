# uv-bun 汇总契约、职责拆分与实装版本验收

> Source: 2026-12-27 本机会话第 10–15 轮，用户需求、委派与测试原始记录、本机 uv-bun 源码、宿主机 `--check` 输出
> Collected: 2026-12-27
> Published: Unknown

## 用户需求与交接记录

第 10 轮用户原话：`enhance it, the whole thing, when done, should tell us which ones checked, which ones already up to date, which ones failed, which ones upgraded from which version to which version, prefer clean and well formatted output`。

第 13 轮用户原话：`why so slow? split mece? parallel? orchestrate  ? answer me first,then continue`。第 14 轮要求按 SoC / SRP 拆分 `uv-bun`，点名当时为 `1,581` 行单文件。工具记录先启动一个实现 worker；多次等待时它仍在处理单文件各段。随后启动独立测试 worker，共用输出契约；拆分阶段先定 `runtime.js` 和 `summary.js` 的导出，再按文件分派包管理/自更新、服务、项目/插件三个不重叠任务，最后统一接线、执行测试。没有同条件的单线/并行计时对照。

## 最终入口与模块

本机 `/home/cpf/.local/bin/uv-bun` 为 63 行入口，模块位于 `/home/cpf/.local/lib/uv-bun/`：`runtime.js`、`summary.js`、`packages.js`、`self-update.js`、`tern.js`、`go-services.js`、`projects.js`、`plugins.js`。`goServiceTargets` 与网关更新逻辑迁到 `go-services.js`；`px0`、`hc` 留在 `self-update.js`；Herdr 插件在 `plugins.js`，真实 `--check` 的段标题为 `== [11/11] Herdr plugins ==`。入口仍负责 `flock` 并以 `fileURLToPath(import.meta.url)` 自重启；隔离用例设置 `UV_BUN_LOCKED=1`，当时未单独用替身 `flock` 验证入参。

`--check` 与 `--up` 共用结果记录和格式化。记录包含 `section`、`name`、`kind` 及可选的 `from`、`to`、`version`、`detail`。源码中非零动作有失败记录，结尾按 `process.exitCode` 输出 `completed with errors` 或 `done`。最终宿主机 `/tmp/uv-bun-summary-check.log` 摘录：

```text
== summary (check) ==
  checked: 35 | available: 1 | up to date: 15 | checked only: 19 | failed: 0

  Updates available (1)
    [global]       oh-my-codex                    0.31.4 -> 0.31.5
```

这里的 `0.31.4 -> 0.31.5` 是发现的更新，不是已安装结果。

## 分类缺陷与回归证据

审查时发现先前的表达式 `packageVersion(root, name) || to`：替身升级命令没有写入包，报告却用目标版本输出 `Upgraded`。修复覆盖 Bun 全局、OpenCode 配置目录及按包组织的缓存目录。最终 `summary.js` 原文摘录：

```js
const actual = packageVersion(root, name);
if (!actual) return record(section, displayName, "failed", { from: beforeInstalled ?? from, detail: `installed version unavailable after upgrade (expected ${to})` });
const before = beforeInstalled ?? from.replace(/^[~^=v]+/, "");
if (actual === before) return record(section, displayName, "up-to-date", { version: actual, detail: `unchanged (target ${to})` });
record(section, displayName, "upgraded", { from: before, to: actual });
```

`packageVersion` 读取 `node_modules/<pkg>/package.json`。安装前优先采实装版本，读不到时才以去掉简单前缀的声明值为基线；对升级后的版本无目标值兜底。回归替身在临时目录中写包的 `package.json`：目标 `2.0.0`、实际写入 `2.0.1` 的用例期待 `1.0.0 -> 2.0.1`；另有原版本不变、`^1.0.0` 声明、版本文件缺失和不可解析用例。未变化目前列在 `Up to date` 下，行内说明 `unchanged (target …)`；该分组可能包含尚未达到目标的包。

CLI 或原先有版本的插件在升级后读不到版本时记录 `post-upgrade version unavailable`。OMP、Codex 和 Herdr 的同一已安装插件前后都存在却都没报告版本时，记录 `Checked` / `no version reported`；插件消失走单独的失败分支。宿主机 `--check` 列表中的 `graphify-pi` 没有版本字段，此情形的 `--up` 分类由隔离回归覆盖。

## 末次编辑后验证

`fix-pkg-verify` 子代理工具输出节录：`SUMMARY: 80 pass 0 fail Ran 80 tests across 5 files.` 真实 PTY 测试工具输出 `1 pass 0 fail 47 expect() calls`。最终宿主机 `uv-bun --check` 退出 `0`，原输出为 `checked: 35 | available: 1 | up to date: 15 | checked only: 19 | failed: 0`。最终模块版未在宿主机执行 `--up`；早期真机 ACP 升级与 mise 迁移运行属于较早版本。
