# AWS Quick 自身域名的 Clash 出口定向：4 条规则落地与验收

> Source: 本机 Clash Verge Rev 订阅文件实改记录；`verge-mihomo.exe -t` 校验；`PUT :9097/configs?force=true` 热重载；本机实测 TLS-443 直连结果
> Collected: 2026-12-27
> Published: Unknown

## 背景

本机 `aws-quick2api` 网关走 OAuth 账号池访问 AWS Quick 云端；默认代理规则下 AWS Quick 相关域名走用户原有的香港（HK）组，考虑到区域可用性，将其单独定向到美国（`agy`）组。

## 新增规则

在当前订阅（`RUknitOCY0wZ` / "红魔馆网络"）的规则增强文件里新增 4 条 `DOMAIN`/`DOMAIN-SUFFIX` 规则，目标均为 `agy` 组：

```
DOMAIN-SUFFIX,plato.ai.aws.dev,agy
DOMAIN,quick.aws.com,agy
DOMAIN,oidc.us-east-1.amazonaws.com,agy
DOMAIN,identitycenter.amazonaws.com,agy
```

## 编辑的文件

- `/mnt/c/Users/39764/AppData/Roaming/io.github.clash-verge-rev.clash-verge-rev/profiles/rSaJ1SEfKznp.yaml`（`prepend` 从 86 条增至 90 条，0 重复）
- `/mnt/c/Users/39764/AppData/Roaming/io.github.clash-verge-rev.clash-verge-rev/clash-verge.yaml`

编辑前备份至 `/tmp/clash-bak-20261227-024617/`（含两个文件改动前版本，权限 `0600`）。

## 校验与热重载流程

1. `verge-mihomo.exe -t` 配置校验，返回 `rc=0`。
2. `PUT http://127.0.0.1:9097/configs?force=true`（`payload` 模式）热重载，返回 `HTTP 204`。
3. 运行态 `/rules` 从 823 条增至 827 条，4 条新规则排在 `[86]`–`[89]`，位于 `[459] DomainKeyword(amazon)` 之前；各主选择组（`红魔馆网络=香港自动`、`💬AI代理=agy`、`agy=美国01-海外中转-0.6倍率`、`📺YouTube=红魔馆网络`、`Copilot故障转移=香港自动`）保持不变。
4. 关闭 1 条存量香港连接（`plato.ai.aws.dev`，`DELETE 204`），重启 `aws-quick2api.service`（状态 `active`）。

## 实时验收结果

实测连接存活期间查 `/connections`：

- 4/4 个 AWS Quick 相关域名（`qbs-cell5ae04b7f-...plato.ai.aws.dev`、`quick.aws.com`、`oidc.us-east-1.amazonaws.com`、`identitycenter.amazonaws.com`）均 `TLS_OK`，链路命中 `['美国01-海外中转-0.6倍率', 'agy']`。
- 2/2 个对照域名（`api.business.githubcopilot.com`、`www.youtube.com`）均 `TLS_OK`，仍走香港链路，证明规则未误伤其他域名。
- 同批次实测的网关对话请求（切换后首次真实请求）均返回 `HTTP 200`。

## 已知待办（未完成，需人工操作）

需要在 Clash Verge GUI 里对"红魔馆网络"订阅点一次"重新应用"，把这 4 条规则同步进 Clash Verge Service 的磁盘缓存；否则 Clash 服务重启后可能回退到旧缓存规则。本次未验证该 GUI 操作后的持久化效果。

另外，`github.com`/`api.github.com`（更新检查器，6 小时缓存）有意保留在香港路径，未加入 `agy`。
