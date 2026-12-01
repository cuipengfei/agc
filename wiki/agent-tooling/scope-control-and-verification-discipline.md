# 配置与代码任务的范围控制、恢复与验证

> Sources: 本机会话记录与仓库状态核对, 2026-11-28；正式提交规则、全量测试与 GitHub Issue can1357/oh-my-pi#20904 公开讨论，2026-11-28
> Raw: [一次配置任务的范围蔓延与恢复](../../raw/agent-tooling/2026-11-28-scope-control-and-verification-lessons.md); [GPT-6.1 Sol 的命中与请求间隔](../../raw/copilot-gateway/2026-11-28-gpt-sol-cache-interval-from-usage-history.md); [正式提交前的全量验证与宿主窄检查冲突](../../raw/agent-tooling/2026-11-28-full-suite-before-formal-commit.md); [agy 配置文件地图与权限模式摘录](../../raw/ai-coding-agents/2026-12-02-agy-config-file-map-and-permission-modes.md)
> Updated: 2026-12-02

## Overview

一次「只改 OMP」的配置任务被扩展成三个宿主（OpenCode、Prime、OMO）的同类清理，停止指令到达前已改写仓库副本与部分来源文件。恢复靠仓库里被 git 跟踪的副本作基线，48 处角色引用回填原值，仓库状态回到任务前。一处凭据对应关系无法证明，保留为未解决。

## 边界要写进任务描述

「同一来源」「同源配置」不构成扩展授权。用户点名哪个宿主，就只动哪个宿主。

派发子任务时，把这句话写进任务描述本身。子任务看不到主对话，它只按收到的文字判断范围；「清理本机相关 provider」这种表述会被合理地读成全部同类宿主。

## 恢复用仓库副本，不用会话记录

仓库里被 git 跟踪的副本是任务前的可靠基线。`git show HEAD:<path>` 读出原文，再用文件编辑工具整体写回，一次到位，不依赖回忆或零散的编辑片段。

来源文件不能整体覆盖，里面有自己的凭据与本地差异；在受影响的块内点对点逆编辑即可。

本次恢复了 5 个仓库文件与对应来源文件，48 处角色引用逐字段回填，`git status --short` 对那三个目录无输出。

## 无法证明的地方要说明

Prime 来源里一个 provider 在恢复时重建，其凭据复制自同文件另一条目。任务前没有该条目的凭据指纹，仓库副本里两处都只有脱敏占位符。

这种情形记录为未解决，不用推断填补。

## 长等待要设停止条件

保温重放的首次判定失败后，剩余等待只会得到一个已知结论。实验设计里给每个阶段设一个「判定失败即停」的条件，比给一个总时长更有效。

## 统计字段不等于事实分类

本机用量统计库把输入预测等辅助调用也记成主会话。辅助调用会真实发往上游并可能刷新缓存，把它当普通对话样本会系统性高估缓存存活。

同一份数据里，`agent_type` 为 `main` 的 5,630 条记录中有 203 条其实是辅助请求。判断样本身份要用解析器读条目类型。

## 测性能要固定在真实链路

同一模型、同一参数，经代理与绕过代理给出相反结果。测保温就在用户实际使用的链路上测。

## 提交与推送前按阶段决定检查范围

项目规则区分 WIP 与正式提交：WIP 用定向检查；正式代码提交在最后一次修改后，按顺序运行 `bun run lint:all --fix`、`bun run build`、`bun run test` 全量套件、`bun run typecheck`、`bun run lint:all`。

用户明确要求全量回归时，按点名执行。宿主窄检查提示的条件是 `when one of those answers the question`；改动覆盖与全仓回归是两个问题，定向测试回答前者，不能回答后者。

本会话中，`79fbe24254` 涉及 17 个文件，提交前定向 lint、typecheck 和 9 个测试文件的结果为 211 pass、0 fail，正式五项未执行。后续在 `e7c29f803c` 上执行全量，结果为 5404 pass、0 fail、24080 次断言、267 个测试文件、106.34 秒；该结果绑定该 HEAD。

发现宿主默认与仓库阶段要求或用户点名命令冲突时，应在提交或声称完成前说明；局部通过不写成正式检查通过。

公开讨论见 [Issue can1357/oh-my-pi#20904](https://github.com/can1357/oh-my-pi/issues/20904) 和本会话的[第一条评论](https://github.com/can1357/oh-my-pi/issues/20904#issuecomment-7238203135)、[第二条评论](https://github.com/can1357/oh-my-pi/issues/20904#issuecomment-7238311117)。

## 批注确认不等于执行授权

Plannotator 批注里的「👍 Looks good」表示这段文字本身没问题，不代表其中出现的命令已经获批执行。本会话中一条 `ln -s` 写在建议文本里并收到该批注，随后被当作已授权运行，磁盘上多出一条软链接。

可复用判据是动作留下的状态：读文件、查命令行帮助、检索文档不改动任何东西，可以直接做；建软链接、写配置文件、`git add`、改 manifest 会在磁盘或索引里留下痕迹，需要用户在同一轮里明确要求执行，或者先问一句。

评审反馈说「这段文字没问题」，执行反馈才说「按这个做」。两种反馈出现在同一个界面上时，按文字内容判断它在评审什么，不从出现位置推断授权。

## See Also

- [持久任务库与会话 todo 的分工](durable-backlog-vs-session-todo.md)
- [OMP 缓存保温的调度、门槛与实测边界](../prompt-caching/omp-cache-warming-tuning.md) — 链路差异的实测来源
- [Copilot 网关 cache retention 字段实测与 GPT 间隔统计](../prompt-caching/copilot-gateway-cache-retention-forensics.md) — 辅助请求混入主会话的数据细节
