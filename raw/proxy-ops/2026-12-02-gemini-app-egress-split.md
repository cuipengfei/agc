# Gemini 应用页面分流不一致与地区提示：诊断与修复（2026-12-02）

> Source: 本机 Clash Verge Rev 运行态（`external-controller` 的 `/rules`、`/proxies`、`/configs`、`/connections`），2026-12-02 只读查询与热重载；本机订阅的规则覆盖文件 `profiles/<rules uid>.yaml`；Windows Chrome（CDP 9224）页面请求捕获；独立 mihomo 实例（`PROBE` 选择组，17897 / 19097）；OMP browser 工具与 `report_issue` 记录
> Collected: 2026-12-02
> Published: 不适用（本机实测）

## 1. 症状

2026-12-02 观察到：同一 Google 账号、同一台机器，普通 Chrome 打开 `https://gemini.google.com/` 显示「Gemini 目前不支持你所在的地区。敬请期待！」，而同一浏览器打开已有对话深链接 `https://gemini.google.com/app/<conversation>` 正常可用。新启动的测试 Chrome（全部请求强制走单一代理）两个地址都正常。

## 2. 观察到的分流

运行态规则查询结果：`gemini.google.com` 命中 `agy` 组（当时自动选中日本01-海外中转-0.6倍率）；其余页面请求域名命中 `📺YouTube` 组，链路为 `📺YouTube → 红魔馆网络 → 香港自动`。

页面实际访问的 17 个域名：

```text
accounts.google.com
gemini.google.com
gemini.gstatic.com
waa-pa.clients6.google.com
www.gstatic.com
fonts.gstatic.com
ogads-pa.clients6.google.com
lh3.googleusercontent.com
www.google.com
www.googletagmanager.com
ssl.gstatic.com
ogs.google.com
signaler-pa.clients6.google.com
play.google.com
analytics.google.com
www.google-analytics.com
ad.doubleclick.net
```

`accounts.google.com`、`gemini.google.com` 已在 `agy`；其余 15 个在修复前走 `📺YouTube`。

## 3. 修复

订阅的规则覆盖文件为 `prepend` / `append` / `delete` 三段结构，生效的是 `prepend`。修复前该文件已有 8 条 Antigravity 相关规则（`antigravity.google`、`accounts.google.com`、`oauth2.googleapis.com`、`www.googleapis.com`、`daily-cloudcode-pa.googleapis.com`、`cloudcode-pa.googleapis.com`、`aicode.googleapis.com`、`gemini.google.com`）。

用户先补 `gemini.gstatic.com` 与 `waa-pa.clients6.google.com` 两条，普通 Chrome 随即恢复。随后把其余 13 个域名全部写入同一 `prepend` 段，最终 23 条规则，覆盖观察到的 17 个页面域名。

验证顺序：

1. 覆盖文件 YAML 结构与去重检查（`prepend`/`append`/`delete` 三段、每个域名恰好一条）。
2. 合并后的运行配置交给 `verge-mihomo.exe -t` 做原生校验，退出码 0。
3. `PUT /configs?force=true` 热重载，返回 204。
4. 重新拉 `/rules`，逐条确认 17 个域名都优先命中 `agy`。
5. 复查 `agy` 仍为 `URLTest`、`fixed` 为空。
6. 删除受影响域名的既有连接，让新请求走新规则。

## 4. 负结果

匿名无头浏览器逐节点测试从未复现地区提示：可用的约 6 个节点（测试被中止）在两个地址上都未出现地区文案，页面表现为登录提示 + 输入组件。唯一的 503 来自 mihomo 的 `/proxies/<node>/delay` 测速接口，不是完整页面加载。

登录态的测试 Chrome 在全部请求同出口的情况下两个地址均正常，因此「分流不一致」是当前唯一被观察到的差异；是否还存在浏览器缓存、扩展或站点数据的影响未单独隔离。

早先两条判断已撤回：其一称「测试切节点导致用户看到横幅」，实际用户报告早于测试启动；其二称「10 个节点全部验证」，实际约 6 个后被中止。

## 5. 可复用的隔离测试环境

- 独立 mihomo：复制生产节点定义，只开 `mixed-port 17897` 与 `external-controller 127.0.0.1:19097`，关闭 TUN，`proxy-groups` 只留一个 `select` 组 `PROBE`，规则 `MATCH,PROBE`。这样切换节点不影响生产自动组。
- 浏览器：Windows Chrome 用独立临时 profile 启动，参数含 `--remote-debugging-port=9224` 与 `--proxy-server=http://127.0.0.1:17897`，登录一次即可保留会话；OMP 通过 CDP 接管。
- 每节点每页面重复三次，并用 `/connections` 的 `chains` 字段确认请求确实经过被选中的节点。

## 6. 踩坑

- `browser.open({app:'chromium', argv:['--proxy-server=…']})` 在复用已有共享 Chromium 进程时被忽略；必须用 `browser.createBrowserContext({proxyServer})` 为每个上下文单独指定代理。
- `browser.pages()` 返回的对象与回调里的 `page` 不保证同一引用，按 `!==` 过滤关闭会误关受管标签，表现为「页面被自己关掉」。已通过 `report_issue` 上报。
- WSL 下 `headed: true` 需要图形显示；本机最终改用 Windows Chrome + CDP，而不是 WSL 内 Chromium。

## 7. 证据边界

规则链、命中结果、热重载与校验均为运行态直读。页面域名来自登录态 Chrome 的网络事件捕获，只记录域名、路径（对话 ID 已替换为 `<conversation>`）与状态码，未记录 Cookie、请求头或对话正文。地区提示的判定机制在服务端，本次未抓取判定请求体，因此「同服务必须同出口」是观察到的相关性，不是被证明的因果。
