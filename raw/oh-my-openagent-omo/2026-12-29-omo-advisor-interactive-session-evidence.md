# OmO 交互会话的逐轮 Advisor 送达证据

> Source: 2026-12-29 本机 OmO 交互会话、会话 JSONL 和已安装插件的 `package.json`
> Collected: 2026-12-29
> Published: Unknown

用户要核实的是每轮检查主 agent 的 Advisor。会话先收到 Kibitzer 的记忆提醒，随后收到一条针对主 agent 回复的旁审意见：

> 你把 Kibitzer 的记忆召回当成了「advisor 跑通」的证据

只读核对的工具输出摘录：

```text
pi-omplike-advisor 1.0.2
```

```json
{"type": "custom_message", "customType": "advisory", "timestamp": "2026-12-28T20:55:55.556Z"}
```

第一条来自本机安装目录内的插件包元数据。第二条是从 `PI_SESSION_FILE` 指向的当前会话 JSONL 中提取的字段。该记录的消息正文以 `<advisory severity="concern"` 开头，包含上面的摘句。时间戳保留原始 UTC；按本机 UTC+8 换算，事件发生在 2026-12-29。

本次核对验证了一条针对主 agent 回复的 Advisor 意见送回原会话。没有检查每轮的触发情况，也没有读取当前 Advisor 的实际模型路由。
