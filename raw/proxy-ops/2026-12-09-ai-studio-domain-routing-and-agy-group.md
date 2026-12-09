# AI Studio 域名分流与 agy 组注入（2026-12-09）

> Source: 本机 Clash Verge Rev 配置、mihomo `/rules` 与 `/connections` 实测；agy 会话 315dd7f1-622c-4003-baa8-1052c744db2b 中的操作记录，2026-12-09
> Collected: 2026-12-09
> Published: Unknown

## 1. 当前订阅与配置文件

- 当前订阅：`RUknitOCY0wZ`（`红魔馆网络`）。
- 规则增强文件：`rSaJ1SEfKznp.yaml`。
- 扩展脚本：`sp3Cp6NUswJp.js`。
- `merge` 与 `groups` 增强文件为空。
- 生效配置：`clash-verge.yaml`；controller `127.0.0.1:9097`；mixed 端口 `7897`。

## 2. 修改前的命中链路

mihomo `/rules` 返回 670 条。实际命中：

| 域名 | 命中规则 | 出口 |
|---|---|---|
| `alkalimakersuite-pa.clients6.google.com` | `[24] Domain` | `agy`（美国） |
| `generativelanguage.googleapis.com` | `[25] Domain` | `agy`（美国） |
| `waa-pa.clients6.google.com` | `[10] Domain` | `agy`（美国） |
| `aistudio.google.com` | `[89] DomainSuffix, google.com` | `📺YouTube` → `红魔馆网络` → `香港自动` → 香港节点 |
| `alkalimakersuiteapplets.pa.clients6.google.com` | `[89] DomainSuffix, google.com` | 同上，香港节点 |
| `webchannel-alkalimakersuite-pa.clients6.google.com` | `[89] DomainSuffix, google.com` | 同上，香港节点 |
| `makersuite.google.com` | `[48] Domain` | `💬AI代理` → `红魔馆网络` → `香港自动` → 香港节点 |
| `apis.google.com`、`clients6.google.com`、`people-pa.clients6.google.com`、`feedback-pa.clients6.google.com` | `[89] DomainSuffix, google.com` | 香港节点 |
| `auditrecording-pa.googleapis.com` | `[91] DomainSuffix, googleapis.com` | 香港节点 |

AI Studio 生成服务因此报 `HTTP 403、协议错误码 7: Region not supported`。

## 3. 修改

`rSaJ1SEfKznp.yaml` 的 `prepend` 增加 9 条规则：

```yaml
DOMAIN,aistudio.google.com,agy
DOMAIN,alkalimakersuiteapplets.pa.clients6.google.com,agy
DOMAIN,webchannel-alkalimakersuite-pa.clients6.google.com,agy
DOMAIN,makersuite.google.com,agy
DOMAIN,apis.google.com,agy
DOMAIN,clients6.google.com,agy
DOMAIN,people-pa.clients6.google.com,agy
DOMAIN,feedback-pa.clients6.google.com,agy
DOMAIN,auditrecording-pa.googleapis.com,agy
```

`sp3Cp6NUswJp.js` 给 `💬AI代理` 的 `select` 组注入 `agy` 并放在首位：

```js
var aiGroup = groups.find(function (group) {
  return group.name === "💬AI代理";
});
if (aiGroup && aiGroup.type === "select" && Array.isArray(aiGroup.proxies) && !aiGroup.proxies.includes("agy")) {
  aiGroup.proxies.unshift("agy");
}
```

保持不动的分流：

- `📺YouTube` 继续走 `红魔馆网络` → `香港自动` → 香港节点。
- GitHub 与 GitHub Copilot 继续走香港；`/connections` 抓到链路 `['香港01-海外中转', '香港自动', '红魔馆网络']`。
- `agy` 仍是 4 个美国节点的 url-test 组，节点延迟 316–4999 毫秒。

## 4. 验收

- `node --check sp3Cp6NUswJp.js` 通过。
- `verge-mihomo.exe -t` 返回 `rc=0`。
- `PUT /configs?force=true` 返回 `HTTP 204`，热重载生效。
- 实时命中：AI Studio 域名落在 `[24]–[34] Domain`，出口 `agy`；YouTube 落在 `[88]`/`[94]`，出口香港；GitHub/Copilot 落在 `[433] DomainKeyword(github)`，出口香港。
- `/api/status` 为 `RUNNING`、`ready: true`、版本 `v0.3.18`。
- 热重载后 `agy` 选中 `美国04|日沪专线|NF`；若该节点再次报 `Region not supported`，从 `agyNodes` 剔除。

## 5. 边界

- 规则命中与出口实测是 2026-12-09 的一次快照；订阅更新后 UID 与节点可能变化。
- `agy` 组是 url-test，节点会按延迟自动切换；单次命中的节点不代表长期固定。
