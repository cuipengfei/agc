# GitHub Copilot computer use 与 VS Code Voice Mode 摘录

> Source: https://docs.github.com/en/copilot/how-tos/github-copilot-app/computer-use
> Source: https://blog.github.com/changelog/2026-12-15-github-copilot-computer-use-available-on-linux-and-in-the-cloud-select-an-option/
> Source: https://code.visualstudio.com/docs/configure/accessibility/voice
> Source: https://code.visualstudio.com/docs/agent-customization/language-models
> Source: https://github.com/microsoft/vscode/pull/339150
> Collected: 2026-12-19
> Published: 2026-12-15 (GitHub Changelog); 2026-10-15 (VS Code PR #339150 merged); 其他页面日期 Unknown

## GitHub Docs《Using the GitHub Copilot app to interact with desktop applications》

> With computer use, allow Copilot to interact with desktop applications from the GitHub Copilot app, on your computer or in a cloud session.
>
> > [!NOTE]
> > Computer use is in public preview and subject to change.

> Copilot can interact with desktop applications on your behalf by reading accessible application content and visual context, clicking controls, entering and editing text, pressing keys, scrolling, dragging, and navigating workflows across applications.
>
> This capability is useful for workflows in legacy and GUI-only software that do not provide an API, command-line interface, or MCP integration. It is available for local sessions on macOS, Windows, and Linux, and for cloud sessions.

> In local sessions, Copilot interacts with applications in the background where possible, so you can continue working in other applications. On Windows, it brings the target application into focus only when needed, then restores the previously active window.

> In a cloud session, Copilot can use computer use in its cloud sandbox, a Linux environment hosted by GitHub that includes a desktop and a preinstalled web browser. Copilot can run, test, and debug applications and complete workflows in the browser, without you setting them up on your computer. You can watch Copilot work and take control when you want to step in.
>
> In cloud sessions, computer use is turned on by default and tool permission controls are not available.

> On Linux, computer use turns on the desktop's accessibility setting if it's off and leaves it on after computer use stops.

## GitHub Changelog《GitHub Copilot now supports computer use in cloud sessions》

December 15, 2026.

> You can now ask GitHub Copilot to run, test, and debug applications in the cloud without setting them up on your machine.
>
> With computer use, Copilot can interact directly with desktop applications and use the preinstalled web browser in its cloud sandbox. Copilot can also share screenshots and videos of these interactions so you can review how your changes look and behave.
>
> Computer use is available across Copilot surfaces that support cloud sessions, including the GitHub Copilot app, Visual Studio Code, github.com, and GitHub Mobile.

## VS Code Docs《Voice support》

> Voice Mode is a feature that lets you have a hands-free, spoken conversation with an agent while it works on your code. Unlike dictation, which only converts speech to text, Voice Mode also reads the agent's responses aloud and listens for follow-up requests.

> Voice Mode is rolling out gradually and might not be available to every eligible account immediately. Hosted Voice Mode requires an eligible individual GitHub Copilot plan and is not available with Copilot Business or Copilot Enterprise. The OpenAI bring your own key (BYOK) option can be used without hosted Voice Mode entitlement when client BYOK is permitted.

> Voice Mode can use an OpenAI Live model with your own API key. This Experimental option uses your OpenAI account and incurs OpenAI usage charges. Your account and organization policies must permit client BYOK.
>
> 1. Add an OpenAI model from the built-in provider and enter your OpenAI API key.
> 2. Set `agents.voice.useBYOKVoiceModel` to an OpenAI Live model ID that your key can access, such as `gpt-live-1`. Model access depends on your OpenAI account and key.
> 3. Start Voice Mode from the chat or agent session that you want to use.
>
> Leave `agents.voice.useBYOKVoiceModel` empty to use hosted Voice Mode. If you configure a BYOK model and the key, model, or policy check fails, Voice Mode reports the error and doesn't silently switch to the hosted service.
>
> The OpenAI Live model handles the spoken conversation. The model selected in the chat or agent session remains the coding model that processes your requests.

> With an OpenAI Live model configured, Voice Mode can answer read-only questions about your tracked agent sessions without submitting a coding request.

## VS Code Docs《AI language models in VS Code》

> To use an OpenAI Live model for spoken agent conversations, configure Voice Mode with your own OpenAI key.

## microsoft/vscode PR #339150《chat: enable OpenAI BYOK Voice Mode》

Merged Oct 15, 2026.

> Adds OpenAI GPT Live as a BYOK Voice Mode provider over WebRTC and hardens the full voice lifecycle across regular workbench chat and the Agents window

> | Scenario | Expected behavior |
> | --- | --- |
> | Start Voice Mode with a configured, available GPT Live model | Connect directly to OpenAI over WebRTC and show which configured model/provider is in use. |
> | No BYOK voice model is configured | Use the existing hosted Voice Mode eligibility and connection path. |
> | A configured model is unavailable, the API key is rejected, or provider validation fails | Stop startup and show a sanitized error. Do **not** fall back to hosted Voice Mode. |

> Keeps explicitly configured BYOK failures terminal and user-visible. It never silently changes the provider or billing path to hosted Voice Mode.

> Handles cancellation, stale connection attempts, WebRTC lifecycle, audio muting/autoplay fallback, speaking state, and accessibility help.

> Voice transcripts do not navigate between sessions. Phrases such as “switch to the chocolate session” are preserved and submitted as ordinary chat requests.

> The OpenAI Live model handles the spoken conversation. The model selected in the chat or agent session remains the coding model that processes your requests.
