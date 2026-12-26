# AWS Quick 自身域名的 Clash 出口定向

> Raw: [AWS Quick 自身域名的 Clash 出口定向：4 条规则落地与验收](../../raw/proxy-ops/2026-12-27-aws-quick-domain-routing-for-us-access.md)
> Updated: 2026-12-27

## 新增规则

本机 `aws-quick2api` 网关走 OAuth 账号池访问 AWS Quick 云端，默认规则下相关域名走香港组。新增 4 条规则定向到美国 `agy` 组：

```
DOMAIN-SUFFIX,plato.ai.aws.dev,agy
DOMAIN,quick.aws.com,agy
DOMAIN,oidc.us-east-1.amazonaws.com,agy
DOMAIN,identitycenter.amazonaws.com,agy
```

编辑了订阅规则增强文件（`prepend` 86→90 条）与 `clash-verge.yaml`，编辑前备份。

## 校验与热重载

`verge-mihomo.exe -t` 校验通过 → `PUT :9097/configs?force=true` 热重载（`204`）→ `/rules` 从 823→827 条 → 关闭 1 条存量连接 → 重启网关服务。实测 4/4 个 AWS Quick 域名走美国链路（`TLS_OK`），2/2 个对照域名（YouTube、GitHub Copilot）仍走香港，未误伤。

## 已知待办

需要在 Clash Verge GUI 里对订阅点一次"重新应用"，把规则同步进 Service 磁盘缓存，否则服务重启可能回退旧缓存。本次未验证该操作后的持久化效果。

## See Also

- [Antigravity 节点出口与域名定向：本机会话证据](../../raw/proxy-ops/2026-11-18-antigravity-egress-and-domain-routing.md) — 同方法论（按产品域名单独定向出口）的另一先例，目标产品与域名不同，未合并
