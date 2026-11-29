# OMP LSP 工具卡片的 null 参数崩溃与修复版本

> Sources: 本机日志、打包文件偏移与随包源码取证，2026-11-27; `can1357/oh-my-pi#20663`、`#20664`, 2026-11-26; GitHub 发布元数据与 OMP 19.3.0 随包源码，2026-11-29
> Raw: [OMP LSP 工具卡片的 null 参数崩溃](../../raw/omp-tools/2026-11-27-omp-lsp-renderer-null-new-name-crash.md); [LSP 修复的发布包含关系](../../raw/omp-tools/2026-11-29-omp-lsp-fix-release.md)
> Updated: 2026-11-29

## Overview

OMP `19.3.0` 已包含修复 PR `#20664`，presenter 用 `args?.new_name ?? undefined` 处理模型发出的可选空参数，可启用 `lsp.enabled: true`。旧版 `19.2.1` 会把 `new_name: null` 交给字符串绘制函数，抛出 `TypeError: null is not an object (evaluating 'e.includes')` 并以 `kind: fatal` 结束进程。

## OMP 19.2.1 的崩溃链

四个环节，全部一手可查：

1. schema 允许缺省：`src/lsp/types.ts` 的 `new_name: "string?"`。
2. presenter 原样透传：`src/ui/tools/lsp.tsx` 的 `lspTerm` 返回 `newName: args?.new_name`，`callMeta` 也只判 `args.new_name !== undefined`。
3. 绘制层判空不足：`src/ui/styles/tools/lsp.ts` 第 72 行 `if (term.newName !== undefined)`，null 能通过。
4. 字符串方法收到 null：`pi-tui` 的 `replaceTabs` 直接 `text.includes("\t")`，抛出 TypeError。

打包后的对应位置是 `dist/cli.js` 的 `290:34096`（`replaceTabs`）与 `21924:818`（卡片 head 拼接处）。

崩溃会话里那次调用是 `references` 查询，`query`、`new_name`、`payload` 全为 `null`，`line` 为 `48`，`timeout` 为 `20`。

`!== undefined` 与 `!= null` 在 TypeScript 里不等价，可选参数的 schema 也不阻止 `null` 进来。

## 定位方法

本轮实际走的顺序，可以复用：

1. 读日志拿异常消息与完整 stack。
2. 用 stack 里的 `行:列` 取 `dist/cli.js` 附近字符片段，按片段认出压缩后的函数体（本例 `function Je(e){return e.includes("\t")?...}`）。
3. 到随包 `src/` 读同名函数，确认类型签名与判空写法。
4. 回到崩溃会话 JSONL 找那次工具调用的实际参数，确认 null 从哪来。

## 版本选择与工具启用

OMP `19.3.0` 的 presenter 将 `new_name: null` 转成 `undefined`，本机 `lsp.enabled` 已恢复为 `true`，配置回读与仓库同步已完成。

仍使用 `19.2.1` 时，`lsp.enabled: false` 会使 LSP 工具不注册，代价是该次运行没有 LSP 诊断、符号查询与跳转。升级到包含修复的版本后可重新启用。

## 修复与发布包含关系

[PR #20664](https://github.com/can1357/oh-my-pi/pull/20664) 于 `2026-11-26T18:01:07Z` 合并，合并提交为 `9fff679aa6f4d995e5744673d2b2a732b070a899`。[v19.3.0](https://github.com/can1357/oh-my-pi/releases/tag/v19.3.0) 于 `2026-11-29T00:31:19Z` 发布。GitHub compare 返回 `behind_by: 0`，merge base 正是该合并提交，确认发布 tag 包含修复。修复同时将 `new_name` 与 `line` 声明为可空，并加入 null 与省略参数绘制一致的回归测试。

## 证据边界

旧版崩溃来自日志、打包片段、随包源码与调用参数记录；发布包含关系来自 GitHub PR、release 与 compare 元数据。当前启用状态来自配置回读。此次维护没有重放旧版崩溃会话。

## See Also

- [OMP 内建工具全集、会话暴露边界与内部地址空间](builtin-tools-and-internal-urls.md)
