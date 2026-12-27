# Plannotator 0.29.56 Markdown 视觉块渲染、HTML 清洗边界与升版 CLI 绕行实测

> Source: 本机 `/home/cpf/.local/bin/plannotator`（v0.29.56）前端打包 bundle 源码核查与多文件有序会话实测（2026-12-27）
> Collected: 2026-12-27
> Published: 2026-12-27

## 1. HTML 清洗器（DOMPurify）白名单与行内 `style=` 边界

从本机 `/home/cpf/.local/bin/plannotator`（v0.29.56）内置前端 bundle 核查 HTML 渲染与清洗逻辑（`n$e`、`r$e`、`J_e`、`t$e`）：

- 允许的 HTML 属性白名单 `ALLOWED_ATTR`（`jde`）包含：`href`、`src`、`alt`、`title`、`rel`、`target`、`width`、`height`、`align`、`open`、`controls`、`poster`、`muted`、`loop`、`playsinline`、`type`、`srcset`、`media`、`sizes`——**不含 `style`**。
- 仅通过 DOMPurify hook（`uponSanitizeAttribute` / `afterSanitizeAttributes`）对特定 `SPAN` 的 `style`（`P$` 解析白名单样式）与 `FONT` 的 `color`（`D$` 解析，经 `t$e` 转为 `<span style="color: ...">`）做受限特判；普通任意行内 HTML `style=` 无法直接透传。
- 允许的标签白名单 `ALLOWED_TAGS`（`Ide`）包含 `mark`、`small`、`kbd`、`details`、`summary`、`blockquote`、`table` 等常规语义标签。

## 2. 原生彩色视觉块：GitHub Alerts 与 Directive 容器

从内置文档字符串与前端组件（`M$e`、`S$e`、`Qde`、`Dde`）核实，Plannotator 原生支持两类带彩色边框与样式的 Markdown 块级语法，且块内保持正常划词批注：

1. **GitHub 风格 Alerts**：
   - `> [!NOTE]`、`> [!TIP]`、`> [!WARNING]`、`> [!CAUTION]`、`> [!IMPORTANT]`
   - 自定义标题正则 `S$e` 支持在第二行写可选 emoji + 加粗自定义标题（如 `> 🔁 **未增新观点 · 重复第 X 章**`），随后空一行 `>` 即可作为块正文。
   - 嵌套块渲染器 `Qde` 支持在 Alert 内部完整渲染嵌套段落、嵌套 `>` 引用块、列表与指令块。
   - 实测验证：在 5 份双语长章节 Markdown 中写入 15 处 `> [!WARNING]` / `> [!NOTE]`（`badHeaders=0`），经 Plannotator 打开后彩色左竖线、自定义标题与块内嵌套英文引用均正常显示并支持批注回传（会话回传 11 条批注）。
2. **Directive 容器**：如 `:::tip` ... `:::` 等容器语法，渲染为带 `directive directive-<kind>` 样式的卡片块。

## 3. OMP 扩展升版需 `/restart` 时的 CLI 绕行路径

- 当本机 `/home/cpf/.local/bin/plannotator` 在长会话中途升级（实测发生于 `0.29.51 -> 0.29.52` 与 `0.29.55 -> 0.29.56`），OMP 内置 `plannotator` 工具调用会直接报错退出码 1：`Plannotator was updated from 0.29.55 to 0.29.56 while Oh My Pi was running. Type /restart to load the new version.`
- 若用户不希望执行 `/restart` 打断当前会话，可直接通过独立二进制后台启动有序多文件审阅会话：
  `/home/cpf/.local/bin/plannotator annotate <file1> <file2> ... --gate --json --title "<title>"`
- 实测该命令直接返回本地监听 URL（如 `http://localhost:44779`），用户提交批注或点击 Approve 后进程以退出码 0 退出并在 stdout 输出结构化 JSON 反馈。
- 顺带核实本机 skill 归属：`/home/cpf/.agents/skills/plannotator-annotate/SKILL.md` 与 `/home/cpf/.claude/skills/plannotator-annotate/SKILL.md` 不在 `~/.agents/.skill-lock.json` 中，但其修改时间与 `/home/cpf/.local/bin/plannotator` 升级时间仅差 10 秒（均在 `2026-12-27 11:11:49–11:11:59`），且二进制内嵌了 `plannotator-annotate` 技能列表，由 `plannotator` 升级器同步覆写；因此本地修改该文件会在下次升级时被覆盖，不应直接手改。
