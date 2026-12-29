# Armin Ronacher《Endings and Beginnings》年终演进与 2026 开源维护者分化一手核查

- **Source**: Armin Ronacher 2026 博客系列（`lucumr.pocoo.org`）+ Yorik van Havre、Paul Battley、Lucas Larroche（Pico CSS）、Sindre Sorhus、Jeremy Kahn、Morten Linderud 一手原帖与仓库状态 + *The Register* 对 Lorenzo Stoakes 采访
- **Collected**: 2026-12-27（2026-12-29 整理入库）
- **Published**: 2026-02-13 至 2026-12-27

## 一、Armin Ronacher 2026 年终文与全年观点演进

- **年终长文**：Armin Ronacher 于 `2026-12-27` 发表《Endings and Beginnings》（`https://lucumr.pocoo.org/2026/12/27/endings-and-beginnings/`）。
- **核心转向**：
  - 承认自己 `2026-01` 对「模型能力已见顶」的判断错误。
  - 推翻自己 `2026-02-13`《The Final Bottleneck》（`https://lucumr.pocoo.org/2026/2/13/the-final-bottleneck/`，当时举 OpenClaw 积压 `2,500+` 未审 PR 为例称人类审码与担责是最终瓶颈）的旧论；到年底认为人类正在离开日常编码循环（leaving the loop），新的硬瓶颈变成**编译与验证系统太慢**（当前验证动辄数分钟，而 agent 迭代需要毫秒级反馈）。
  - 关联前文还涵盖 `2026-04-11`《The Center Has a Bias》、《2026-06-13`《Americans Only》、《2026-06-23`《The Coming Loop》与 `2026-12-13`《A Language For Nobody》（注：原文写 Anthropic 将 Python 迁至 Rust 为 `mostly automated`，非完全自动）。
- **原文关于老兵离场的克制措辞**：原文未称「集体退出」，实际表述为："Some of them that haven’t made the move yet will leave the industry rather than adopt these tools."、"Many of the people I worked with, learned from and spent time with have made the opposite choice."、"Too many times have I heard some of my colleagues either jokingly or seriously express that they will become farmers or just live in a cottage."

## 二、2026 开源维护者应对 AI 的四类分化实证

核查公开一手原件后，2026 年并非单一「集体退出」，而是四类截然不同的动作：

### 1. 因原则立场彻底反对 AI 而主动退场或归档

- **Yorik van Havre（FreeCAD 近 20 年核心维护者，2026-07-24）**：个人博文 `https://yorik.uncreated.net/2026-002-stepping-out-of-freecad-maintaining` 宣布退出维护团队并辞去 FPA 主席职务；因主张全面 `"no AI"` 禁令未获多数维护者支持而选择退出。
- **Paul Battley（Ruby 资深作者，`threedaymonk/htmlentities` 累计 `2.46` 亿次下载，2026-10-18）**：个人原博 `https://po-ru.com/2026/10/18/why-im-no-longer-updating-this-repository` 与 GitHub 实查确认 `threedaymonk/htmlentities` 为 `Archived: true`，共归档名下 `28` 个 Ruby 仓库；文中引用 Matz 早期名言并统计 Ruby 近期约 `32.4%` 提交带 AI 披露或 bot co-author，拒绝继续向被大公司「露天开采（strip-mined）」的公共池无偿供稿，结尾写明："You want changes? Go ask your agent or something. I’m out."

### 2. 因定位被 AI 替代叠加重写成本高而理性归档

- **Lucas Larroche（Pico CSS，`picocss/pico`，`16,783` stars，GitHub 实查 `Archived: true`，2026-10-04）**：官网公告 `https://picocss.com/docs/maintenance` 宣布 `v2.1.1` 为终版；并列两条理由——AI 已可直接生成轻量、独立、无障碍的 HTML 与所需 CSS，且跟进现代 CSS（去 Sass、OKLCH、cascade layers、Popover、anchor positioning 与原生裁剪编译器）等于推倒重写，因此理性收尾，非反 AI 抗议。

### 3. 留在开源但主动关闸／卸掉非核心审稿以挡 AI slop 过载

- **Lorenzo Stoakes（Linux 内核内存管理审稿人，2026-11-13）**：*The Register* 专访 `https://www.theregister.com/ai-and-ml/2026/11/13/another-linux-kernel-developer-steps-back-from-some-duties-due-to-overload/5309628` 引述其 LKML 原邮件与回应，明确其**保留全部四项内存管理维护者职务**（memory mapping、locking、madvise、reverse mapping），原话为："I am retaining my maintainerships and have no plans on giving those up, I just want my inbox to be less horrendous." 卸掉的是维护范围外的通用审稿，因 AI 生成补丁涨至审稿量约一半。同篇报道还引述 Greg Kroah-Hartman 在 2026 Open Source Summit 上表示希望将 LTS 长期支持内核从 `6` 个缩减到 `2`–`4` 个。（注：`lore.kernel.org` 原始页面因 Anubis JS 工作量证明反爬未直读，以 *The Register* 记者直访引语为准。）
- **Sindre Sorhus（npm 生态高产维护者，2026-10-01）**：Bluesky 原帖 `https://bsky.app/profile/sindresorhus.com/post/3mwtgzhv7uk2t` 宣布关闭全仓外部 PR（保留 issue 与自行维护），原话为："Due to AI, I have disabled external pull requests on all my repos. Open source, as we have known it, was fun while it lasted."
- **Jeremy Kahn（`Chitchatter` 维护者，2026-12-18）**：个人博文 `https://jeremyckahn.github.io/posts/closing-down-my-open-source/` 声明自己是 pro-AI，但因不堪每日应对陌生人的 AI 传话筒垃圾 PR 而关闭外部 PR，仅留 issue。
- **Daniel Stenberg（`curl` 创始人）**：`2025-05` 宣布封禁提交 AI slop 漏洞报告者，`2026-06` 因连续四个月垃圾报告压力宣布 7 月起暂停处理漏洞报告休整（`https://openresource.dev/articles/ai-slop-contribution-policy/`）。

### 4. 排假与反面对照组（拥抱 AI 或立规矩重构流程）

- **排假关联**：Arch Linux 维护者 Morten Linderud 于 `2026-08` 辞职时社区有人归因于 AI，但核对其原始辞职邮件 `https://www.mail-archive.com/arch-dev-public@lists.archlinux.org/msg01492.html` 通篇未提 AI，仅称 "It’s time to let go"。
- **深度拥抱并重构护栏的老兵**：Linus Torvalds（`2026-01` 尝试 vibe coding 脚本，`2026-10` 亲自提交首份 LLM 辅助内核补丁并确立允许 AI 辅助、严打 AI slop、人类担责的路线）、Mitchell Hashimoto（`https://mitchellh.com/writing/my-ai-adoption-journey` 及为 Ghostty 打造确定性信任门禁 `Vouch`）、Salvatore "Antirez" Sanfilippo（`https://antirez.com/news/154`）、Armin Ronacher 本人；另 Zig、NetBSD、Gentoo 等社区选择以明文政策界定 AI 贡献边界（`https://kristoff.it/blog/contributor-poker-and-ai/`）。
