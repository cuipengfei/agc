# 状态栏段、预设与生效门

> Sources: 本机 `@oh-my-pi/pi-coding-agent` 19.4.9 安装源码直读, 2026-12-09; 本机 `/home/cpf/.omp/agent/config.yml` 改动与 `Settings.loadReadOnly` 实测, 2026-12-09
> Raw: [OMP 19.4.9 状态栏段、预设解析与徽章取证](../../raw/omp-config/2026-12-09-omp-19-4-9-status-line-segments-and-presets.md)
> Updated: 2026-12-09

## Overview

OMP 的状态栏由 29 个可配置段、运行时自动追加的 2 个徽章和一层预设覆盖逻辑组成。两个门槛必须分清：段列表（`leftSegments`/`rightSegments`）只在 `preset: custom` 下被采用，其他预设直接用自己的列表；而 `segmentOptions` 在任何预设下都会与预设值合并。渲染还取决于输入框形状——`composer.shape: claude` 把状态栏放在顶部横线右端（`top-rule-chip`），中间上下文进度条整段不画，`contextLine` 的取值因此看不出差别。另有一个已废的段 `subagents`：有子代理时渲染器插入自动徽章并跳过该段，无子代理时该段自身返回空，配置与否结果相同。

## 段列表与选项是两套门槛

`effectiveStatusSettings` 的判定写成两条不同的表达式：

```ts
leftSegments: custom ? (settings.leftSegments ?? preset.leftSegments) : preset.leftSegments,
segmentOptions: options as StatusLineSegmentOptions,
```

`options` 由预设值与用户值逐段浅合并，不区分预设。所以「删掉一个段」必须切 `custom`，「改一个段的显示细节」不必。

`default` 预设的左段是 `pi`、`vim`、`model`、`mode`、`collab`、`stream`、`path`、`git`、`pr`、`context_pct`、`cost`，右段只有 `session_name`。这解释了一个常见误判：文件里写着 `rightSegments: []` 的 `default` 配置，实际仍然显示会话名，因为空数组在该预设下根本不参与计算。

`custom` 预设自身的 `segmentOptions` 是空对象，但 `path`、`git`、`model`、`pi` 在各自的渲染函数里已有代码级默认（缩写、分支与三类计数、思考档位、profile 名），所以切到 `custom` 时不必把一长串默认值抄进配置，只写真正要改的项即可。

## 交集与冗余的判定

- `context_pct` 在窗口已知时输出 `<百分比>%/<窗口>`（例如 `25.0%/200K`；开局未发请求时直接输出窗口值）。`context_total` 输出窗口值，压缩后靠 ` ×N` 提供增量信息。两者并排会重复窗口值，只有在需要看到压缩次数时才值得同时保留。
- `time` 与 `usage` 对应的 `segmentOptions` 只在对应段真的进入段列表时才参与渲染；不进列表就是闲置配置。
- 在 `time` 的选项里，`showSeconds: true` 是唯一与代码默认不同的取值（`clock()` 默认不显示秒）。`usage.showResetCredits: true` 也与默认行为一致（代码只在显式 `false` 时丢弃重置徽记）。其余 `pi`、`model`、`path`、`git` 的显式值与默认等价。

显式写出这些等价值的代价是：将来上游若调整某个默认值，显式值会把旧行为锁住。这是按取值机制推断，未实测升级过程。

## 形状决定 `contextLine` 是否生效

`contextLine` 的描述符原文限定为 `(box composer only)`。在渲染侧，`embedded` 的成立条件是同时满足非 `chip`、模式为 `embedded`、窗口大于零、段中同时存在上下文档和非上下文档且非徽章。`top-rule-chip` 分支直接跳过 `gauge()` 调用，只拼左右两组。因此 `claude` 与 `rule` 形状下 `annotated` 与 `embedded` 视觉相同，把值改回默认不会立刻改变外观，属于对齐 schema 的预备动作。

`transparent` 的作用范围也一样有限：它只替换标签底色（去掉主题 `statusLineBg`）；底部独立栏本来就不填底色，所以该开关在 `claude` 形状下只影响顶部那枚标签。

## 自动徽章与已废的 `subagents` 段

`statusSegs` 在有运行中子代理时构造 `subagent-badge` 插到右侧分组首位，同时在遍历段列表时执行 `if (badge && id === "subagents") return []`。没子代理时 `segmentView("subagents")` 返回 null。两条路径合起来使该段的配置完全无效，`full` 与 `nerd` 预设里仍保留它属于历史遗留。

`jobs` 徽章的计数排除了已经计入子代理集合的后台任务：

```ts
if (job.type !== "task" || job.agentId === undefined || !subagents.has(job.agentId)) jobs++;
```

所以同一个子代理不会被两个徽章各计一次。`jobs` 带监控卡片时会追加标题、趋势文字和宽度为 `JOB_GLANCE_SPARK_CELLS = 8` 的迷你折线。

## 从底部状态栏移除 `cost`

最小配方是把 `preset` 切到 `custom`，在 `leftSegments` 里去掉 `cost`、保留 `model.showProvider: true`，不必补 `context_total`。生效后常规终端 TUI 的底部栏不再有费用数字。

边界在 Tern 原生 composer：它的 `usage` 槽位自己调用 `segmentView("cost", …)`，并把 `cost` 列入 `HOMED`（不在 composer 的 extras 里重复显示），这段逻辑不读段列表，所以费用仍会出现在原生栏中。

## 本机验证配方

`Settings.loadReadOnly({ agentDir, cwd })` 返回设置管理器实例，没有按键取值的方法；直接调用 `s.get("statusLine.preset")` 会得到 `TypeError: s.get is not a function`。正确做法是遍历注册表描述符：

```js
for (const setting of orderedSettings()) {
	const effective = setting.get(settings);
	const configured = settings.isConfigured(setting);
}
```

验证时把取出的 `statusLine.*` 值交给 `effectiveStatusSettings`，再断言生效结果。哨兵要选非空洞的值，本次用 `modelRoles` 键数 `16` 与 `composer.shape`；没有哨兵的等价检查可能在空结果上假通过。脚本若用模板字符串拼接模块路径再 `await import`，会命中项目内的 `ts-no-dynamic-import` 风格规则，改用静态 `import` 即可。

## 证据边界

以下两条属于推断，未做对应实测：上游调整默认值后显式配置会锁住旧行为；段在窄屏下的隐藏先后顺序（由 `statusSegs` 的 priority 计算推出，未在窄窗口里观察）。段与图标的对应来自 `symbols.json` 的 `unicode` 与 `nerd` 两档，实际字形以宿主终端是否注入私有区码位为准。

## See Also

- [OMP 状态栏 cost 段的三段金额组成](../omp/status-line-cost-segments.md)
- [OMP 界面图标：三档 symbolPreset 与 Glyph Protocol](../omp/symbol-presets-and-glyph-protocol.md)
- [OMP hook-status footer：主题着色与变化提示](../omp-extensibility/hook-status-footer-patterns.md)
