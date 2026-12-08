# OpenCode v2.4.6 发布说明摘录

> Source: `https://github.com/anomalyco/opencode/releases/tag/v2.4.6`（via `info-tracker` `20261208T121059.296530Z.json`）
> Collected: 2026-12-08
> Published: 2026-12-08

## Highlights

- **Audio and video file reading**: Read supported audio and video files directly with the `read` tool on Gemini native APIs (`generate-content` and `interactions`), with dedicated rolling media budgets and compaction size estimates (#68384, #68388).
- **Automatic media and payload recovery**: Sessions recover automatically when a provider rejects too many attachments or an oversized request body by trimming older inline media before falling back to compaction, and password-protected PDFs are caught before send (#68824, #68911).
- **Inline attachment mentions in Desktop**: Pasting an image in the composer inserts an `@filename` pill at the cursor, typing `@` lists current attachments with thumbnails, and `Alt+Click` on an attachment inserts a mention (#68157).
- **Managed policy to disable remote access**: Enterprise admins can deny `experimental.server.pair` (`*`) to block pairing links, paired sessions, non-loopback requests, and remote tunnel startup while keeping local access working (#68919).

## Core

### Improvements

- Detect and read 15 supported audio and video formats inline on Gemini native routes (`generate-content` and `interactions`), with rolling budgets (60 MiB / 4 clips down to 30 MiB / 2 clips) and size-based compaction token estimates (#68384, #68388, #68645).
- Add `experimental.server.pair` managed policy action to turn off server pairing, paired sessions, non-loopback HTTP requests, and remote tunnel startup (#68919).
- Add the `classify` Code Mode tool when decision models are available, add `"decision"` to `opencode.models`, and enable `opencode.session.interrupt` without `full_codemode` (#68644, #68976).
- Upgrade the Code Mode JavaScript engine (`psychoscript`) from `0.11.0` to `0.15.0` and prepend a notice when `agent()` leaves a session's Code Mode guide (#68975, #68959, #68998).
- Allow subagent prompt automations to set a target `model` (`providerID/modelID[#variant]`) and report live `running` status for active shell and code automation runs (#68503, #68521).
- Infer `http://` for loopback and `https://` for remote bare `--server` hosts, rejecting non-`http(s)` schemes at parse time (#68410).
- Forward session goal changes to ACP clients via `session_info_update` metadata (`opencode/goal`) (#68394).
- Bundle `models.dev` catalogs (`anthropic`, `openai`, `opencode`) in `@opencode/ai`, cache version-fenced compiled gzipped snapshots in KV, and refresh the bundled catalog snapshot (#68242, #68631, #68583).
- Read `GEMINI_API_KEY` and `GOOGLE_API_KEY` fallbacks for the Google provider in `@opencode/ai` (#68544).
- Extend `@mention` attachment labeling and deduplication to PDF, audio, and video prompt attachments (#68157).

### Bug fixes

- Recover sessions automatically from provider media-count (`media-limit`) and payload-too-large rejections by learning route or session bounds with cache-preserving headroom and falling back to compaction when no media remains (#68824).
- Replace password-protected PDFs with an error notice before sending them to providers so stored files do not fail subsequent turns, ignoring non-array `/ID` entries after the trailer (#68911, #69022).
- Sniff image magic bytes and validate inline base64 on tool outputs and outbound model requests to repair mislabeled image MIME types and reject empty, malformed, or non-image payloads (#69008).
- Classify OpenCode Go 403 subscription refusals (paused, lapsed, ended) as `provider.go-access` instead of credential errors so ACP editors stop asking users to log in again and prompts are restored to the composer (#68522).
- Replay OpenAI Responses `function_call` and `custom_tool_call` items with `status: "completed"` and preserve continuation chains when `max_output_tokens` changes value (#68992, #68610).
- Keep enabled `@ai-sdk/*` providers' own environment and settings instead of forcing keyless mode when no stored credential exists (#68585).
- Strip MIME parameters from MCP file results and classify stored media by bare MIME type (#68361, #68390).
- Connect to Dropbox MCP without the `?codemode` query parameter to avoid 429 rate limits (#68582).
- Tighten audio/video magic-byte checks to avoid UTF-16LE BOM false positives (#68384).

## TUI, Desktop, SDK & Extensions

- TUI: Show OpenCode Go 5-hour, weekly, and monthly allowance windows in `/usage` (#68413); list each slash command once in autocomplete while still matching aliases (#68880); add `prompt.hints` setting (`Input -> Shortcut hints`) to hide shortcut hints below the prompt (#68395).
- Desktop: Show OpenCode Go usage on the connected provider row in Settings and add `/usage` (#68413); pop Settings into a separate window with `mod+shift+,` (#67970); allow folding question dock header (#68559); cache custom theme background colors in `localStorage` (#68561).
- SDK: Add `@opencode/sdk/environment` and `@opencode/sdk/environment/effect` subpaths and promote `Environment`, `Workspace`, `Tool.RegistrationError` into `@opencode/schema` (#68443, #68435); filter RPC event subscriptions upstream inside the shared event hub (#68027).
- Extensions: Preserve rejected Promise errors from plugin OAuth `authorize` and `refresh` handlers (#68827); keep `providerMetadata` compatibility alongside `native` on plugin session hook messages (#68531).
