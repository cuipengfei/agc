# block-cya-and-br.md 事后提醒机制、正则放宽与本机 judge 配置实测

> Source: 本机 OMP 源码核验、`/home/cpf/.omp/agent/config.yml` 直读与 `omp/agent/rules/block-cya-and-br.md` 修改实录（commit `b777186a61`）
> Collected: 2026-12-24
> Published: 2026-12-24

## 一、`block-cya-and-br.md` 的真实执行路径

本机 OMP 源码 `src/export/ttsr.ts:8-10` 与 `src/session/ttsr-coordinator.ts:664-710` 表明：声明了 `question` 字段的 TTSR 规则不在流中确定性中断，而是在模型回复完成后先用 `condition` 正则预筛，命中后交由 judge 模型判定，判违规时只发送一条不中断当前生成的 `aside` 事后提醒。

因此 `block-cya-and-br.md` 无法拦住模型第一次说错，零容忍要求仍须在常驻规则（`/home/cpf/.claude/CLAUDE.md`）与 Watchdog（`/home/cpf/.omp/agent/WATCHDOG.md`）保留。

## 二、`block-cya-and-br.md` 正则漏网修复与措辞对齐

原规则 `condition` 第一条正则末尾写为：

```text
(?:不能证明|无法证明|不能直接证明|不能据此断定|不意味着|不能得出|并不能说明|不足以说明|没有单一研究证明|不代表所有场景、所有客户端、未来调用都成立)
```

该写法要求整串完整出现，正文只写「这不代表所有场景。」时正则预筛 0 命中，judge 根本不会触发。

2026-12-24 修复（commit `b777186a61`）：

- 正则末项放宽为 `不代表所有场景`（`question` 字段已排除引用规则原文、讨论禁词本身及代码块示例，放宽不引入额外误报）。
- frontmatter `description` 由 `"拦住回复正文里的十句推卸责任免责套话与 HTML <br> 换行"` 改为 `"回复发出后检查十句推卸责任免责套话与 HTML <br> 换行，命中时发事后提醒"`。
- 正文首句由 `"正文踩了两条输出红线，改干净再发："` 改为 `"刚才的回复踩了两条输出红线，补正一下，后面回复也避开："`，与事后提醒机制一致。

## 三、本机 `/home/cpf/.omp/agent/config.yml` 当前 judge 与 advisor 配置核实

2026-12-24 直读 `/home/cpf/.omp/agent/config.yml` 实测结果（取代 `wiki/omp-ttsr/ttsr-and-judge.md:112` 中 `modelRoles.judge: typesafe-zen/jev-1.13` 的旧记录）：

- 第 94 行：`advisor: sensenova/deepseek-v4.1-flash:max`（`fallbackChains.advisor` 为 `aistudio-local/gemini-helium`、`copilot-api/gpt-6.1-terra`）。
- 第 98 行：`judge: copilot-api/microsoft-decision-1-1`。
- 第 284–290 行 `fallbackChains.judge`：
  1. `copilot-api/gpt-6-luna-decisions`
  2. `google/gemini-decision-1`
  3. `typesafe-zen/jev-1.13-free`
  4. `@tiny`
  5. `@smol`
  6. `@default`

注：本次仅读取配置文件核实「配置首选与回退链」，未翻查当日 `omp usage` 实际调用日志。
