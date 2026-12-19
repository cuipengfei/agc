# OMP 19.8.4 纯语音输出实用性核查与中文改写风险

> Source: 本机 `omp/19.8.4`（`/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src/`）源码直读与 `~/.omp/agent/config.yml` 检查
> Collected: 2026-12-19
> Published: Unknown

## 本机当前配置与两套输出机制

- 本机 OMP 版本：`19.8.4`。
- 当前 `speech.*` 配置：`speech.enabled: false`、`speech.mode: assistant`、`speech.enhanced: false`、`speech.cloud` 默认关闭；未配置 `modelRoles.speech`，直接打开只会走纯英文 `local/phonon-31m`，中文回复不会出声。
- **Speech Vocalizer（纯输出朗读）**：独立于 `stt.enabled`，只读助手输出，不占用麦克风。
- **`/live`（GPT-Live 双向语音通话）**：活跃期间暂停 Vocalizer；`src/live/controller.ts:364-365` 的 `toggleMute()` 可在通话中静音麦克风并保留输出（UI 接了 `onToggleMute`），但它不是普通回复朗读模式，仍走双向通话会话与对话接管逻辑。

## `SpeakableStream` 过滤与长内容分段行为

来自 `src/tts/speakable.ts`、`src/tts/vocalizer.ts` 与 `src/tts/settings.ts`：

- **表格与代码块**：过滤规则识别行首 `|` 的表格行与行首代码围栏（```` ``` ```` / `~~~`）并跳过；无前导竖线或缩进的 Markdown 表格/代码块不一定跳过。
- **列表**：无序列表符号 `- * +` 不读；有序列表读成序号；列表正文照读。
- **链接、路径与格式**：链接只读标签或域名，裸 URL 只读域名；文件路径缩为文件名；行内代码去掉反引号后保留内容；粗体、斜体与 HTML 标签去掉。
- **工具调用与工具输出**：不读，只读助手正文（`speech.mode: all` 额外读 thinking）。
- **长内容分段**：
  - `speech.enhanced: false`（机械清理）：不对整条回复做摘要或截断，可读正文按最多 280 字符一段连续读到底。
  - `speech.enhanced: true`（按块改写）：`src/tts/speech-enhancer.ts` 对每个 Markdown 块单独改写，不做全文总结；单块超过 `MAX_BLOCK_CHARS`（4000 字符）时只把首尾各 2000 字符交给改写模型，中间省略；改写结果可能精简或省略内容，改写失败或超时（`REWRITE_TIMEOUT_MS` 6000ms）回退机械清理。
- **中文分句限制**：分句正则只认英文标点加空格（`.!?` 加空格），中文靠换行、140/280 字符硬切或 1000 毫秒停顿切段，可能在一句话中间截断。

## `speech.enhanced` 的英文改写提示词风险

- 内置改写提示词 `src/prompts/system/speech-rewrite.md` 为全英文，只要求自然口语改写，没有保留原语言约束。
- 中文回复开启 `speech.enhanced: true` 时，经 tiny/smol 模型改写后可能被转为英文再送 TTS；中文输出应保持 `speech.enhanced: false`，英文回复才考虑开启。

## 实用性边界与未验证项

- 短回复（一两段自然语言结论、状态汇报）：适合配合 `speech.mode: yield`（轮末播报）边看别处边听。
- 长内容（含表格、列表、代码块）：核心信息常落在表格和代码块中（标准行首格式会被跳过），剩余正文只能线性听完、无法跳读或定位，实用性低。
- **未验证项**：本轮未修改 `~/.omp/agent/config.yml`，未实际播放试听，也未测中文 TTS 真实听感与首音延迟。
