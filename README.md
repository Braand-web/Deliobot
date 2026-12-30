# Deliobot

Deliobot is a chat app for running a team of AI agents. Every bot in the
sidebar is a real agent with its own model, its own computer and its own
connected apps; Delio, the team's helper, keeps the work moving.

The app's open-source edition is called OpenDeliobot.

## Development

Requires Node.js 24 and pnpm 10.

```bash
pnpm install
```

```bash
pnpm dev:server
| Layer | Where | What it does |
|---|---|---|
| Drivers | `server/drivers/` | One per provider: Claude and Codex over their local CLIs (stream-JSON / JSON-RPC), the ACP engines, and Grok Build (its SDK in an engine process of its own, driven over ACP), plus a cloud-computer agent. Unknown drivers degrade to "unavailable", never crash the fleet. |
| Harness | `server/harness/` | Registry (configs → live instances) and the fan-in event bus every client folds. |
| API | `server/index.ts` | Bots, turns, approvals, model catalog, computer lifecycle, connectors, config — HTTP + SSE. |
| Voice | `server/tts/` | ElevenLabs, Fish Audio, Grok (xAI), built-in Mac voices, or local Chatterbox. Cloud keys stay on the harness; markdown is rewritten into something worth hearing before it is spoken. |
| App | `src/` | The chat shell. Server-backed store, one reducer, zero client-side transports. |
| Desktop | `electron/` | macOS, Windows, and Ubuntu shells with an embedded harness and platform capabilities; Apple speech stays macOS-only, Ubuntu Xorg has opt-in local control, and Wayland remains fail-closed. |

### Orchestrate Deliobot over MCP

Deliobot ships a stdio MCP server for external clients such as Claude Desktop and Cursor. It exposes a
deliberately bounded team control plane: inspect bots and channels, read/search compact transcript pages,
create and configure bots/channels/tasks, send work, wait for completion, switch models, and interrupt turns.
It does **not** expose approval grants, deletion, arbitrary settings, credentials, or computer lifecycle.

See [MCP server setup and tool reference](docs/mcp-server.md).

### Chat with your bots in a terminal

`opendeliobot chat` puts every bot, room and conversation in one terminal window,
live. Write to a bot, add to what it is doing, and approve or answer what it
asks, without leaving the keyboard. [How it works](docs/headless-cli.md#chat).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/site/terminal-chat-dark.webp">
  <img src="docs/screenshots/site/terminal-chat-light.webp" alt="opendeliobot chat: every bot on the left, a conversation on the right, and a reply being typed under it" width="900">
</picture>

### Run it from scripts and CI

The `opendeliobot` command drives a running workspace without a screen: set a
team up from a file, give a bot one job, wait until it and every teammate it
asked are done, and export what they made. One JSON document with `--json`,
and exit codes a script can branch on.

```sh
opendeliobot team apply team.yaml
opendeliobot run "Room Lead" "Rehearse the launch of https://example.com" --export ./out
```

```bash
pnpm dev
```

Requirements: **macOS, Windows, or Ubuntu 24.04 x64**, **Node 24+**, **pnpm**, and at least one engine: an agent CLI — [`claude`](https://claude.com/claude-code) or
[`codex`](https://github.com/openai/codex) — installed and logged in, or Grok Build, which ships with the app and
signs in from it. They appear in the model picker automatically.

Package the desktop application:

```sh
pnpm package:mac      # macOS: DMG + ZIP; requires Swift/Xcode tools
pnpm package:win      # Windows: installer + ZIP
pnpm package:linux    # Linux x64: .deb + .rpm + AppImage + verified CUA runtime
```

### Desktop capability status

| Capability | macOS | Windows x64 | Ubuntu 24.04 Xorg | Ubuntu 24.04 Wayland |
|---|---|---|---|---|
| Packaged app, embedded harness, local agent CLIs | Supported | Supported | Beta | Beta |
| Composio and Boat/cloud computers | Supported | Supported | Beta | Beta |
| Explicit preview-only local screen capture | Supported | Unavailable | Beta | Beta |
| Bot control of this computer | Supported | Supported | Beta, explicit opt-in | Disabled: Wayland safety gate (Omarchy with Cua's Hyprland plugin: experimental) |
| Native on-device dictation | Supported | Unavailable | Planned | Planned |
| Dictation and Take turns calls through Fish Audio (needs a Fish Audio key) | Not used, on-device instead | Supported | Supported | Supported |

On Windows, choose **This computer** to let a bot control the local desktop. The packaged app includes its own
CUA driver and SDK; a separate Cua installation is not required. Local bot control is available even though the
preview-only screen capture above is unavailable. See [Computer use & browser use](docs/computer-use-integration.md).

The Linux preview is user-initiated and never enables local bot control or Auto routing. On Xorg, the reviewed Cua
Driver 0.63.3 runtime starts only after explicit opt-in and without its full-screen cursor overlay. On Wayland the
app never starts it and clears legacy opt-ins while that real-seat safety gate remains unresolved. Chat, preview,
Cloud, and Local VM remain available on both sessions. See the [Ubuntu Desktop guide](docs/linux-desktop.md) and tracking
issues [#29](https://github.com/milind-soni/Deliobot/issues/29),
[#345](https://github.com/milind-soni/Deliobot/issues/345), and
[#113](https://github.com/milind-soni/Deliobot/issues/113).

The Linux packager downloads only the tag-pinned upstream archive during the build, verifies its size, SHA-256,
complete member allowlist, and inner executable hashes, then packages only the CLI and cursor-theme sidecar. The
installed app never downloads or self-updates native automation code. Cua's MIT notice, Inter's SIL OFL, a generated
third-party license report, and a CycloneDX inventory ship with the runtime. See
[`third_party/cua-driver/`](third_party/cua-driver/) for the reviewed provenance record.

These credentials are optional — local chat works without them. Paste a key once in **App Settings** (gear
in the sidebar footer) when you want to enable its integration:

| Credential | What it enables | Where to get it |
|---|---|---|
| Composio project key (`ak_…`) | Connect Gmail, GitHub, Slack, Notion, and other apps to your bots | [Deliobot Composio setup](docs/composio.md) |
| Boat API key | Give bots an isolated remote Linux computer with a desktop and terminal | [Boat API key guide](https://docs.boat.dev/api-keys) |
| ElevenLabs key | Read replies aloud, and call your bots | [ElevenLabs API keys](https://elevenlabs.io/app/settings/api-keys) |
| Fish Audio key | Read replies aloud with Fish Audio voices, and call your bots | [Fish Audio API keys](https://fish.audio/app/api-keys/) |

Composio and Boat are third-party services with their own accounts and terms. Boat is a paid service after
its trial, and using a cloud computer may incur charges.

```sh
pnpm typecheck     # app + server
pnpm test          # unit, driver, API, and desktop capability tests
pnpm build         # typecheck + production build
pnpm check:electron # syntax-check Electron main/preload files
pnpm package:win   # Windows installer + zip → release/
pnpm package:linux # Linux x64 .deb + .rpm + AppImage → release/
```

### Triggers: schedules and webhooks

A trigger is "when something happens, a bot does something". Tell a bot "every weekday at 9, send me a summary
of my inbox" or "whenever our form calls, draft a reply" and it sets the trigger up in that turn with
its `trigger` tool (no confirmation; the chat shows a live card with Edit, Pause and Undo). **Triggers**, first in
the sidebar, lists every schedule and webhook, with a calendar and the run history. Bots manage them with
`trigger_info` (list, app events), `trigger` (create, update, pause, resume, run now) and `delete_trigger`; a webhook a bot makes never shows the bot its secret:
the person copies the link from the card or the Triggers page.

Schedules (routines) can run once, on selected weekdays, or every 5–1,440 minutes, using either a bot's configured
model/computer or the Cloud VM runner. Interval schedules stay aligned to their chosen start time and skip
an occurrence when the previous run is still active, so slow work cannot build an unbounded queue. A
separate optional Advanced run limit can safely stop stuck work; no timeout is imposed unless one is chosen.
The existing duration field remains calendar/display metadata. Webhook triggers are independent from schedules
but reuse the same queued task executor and calendar
receipts.

**App events** start a bot when something happens in a connected app ("whenever I get an email from Acme, draft
a reply"). The bot finds the app's events with `trigger_info` (`action: "events"`) and calls `trigger` with
`action: "create"` and `when: "app_event"`; the person can also choose **New → Set it up yourself → When something happens in an app**.
Composio sends each event to Deliobot's connected-apps service, which queues it; the app collects the queue
with a long poll, so a desktop needs no public address and events wait while it is closed. Gmail is checked every
15 minutes; Slack, GitHub and other push apps arrive at once. A desktop keeps up to 500 events a day and a paid
Cloud 2,000; what is skipped shows on the automation. App events need the included connected apps: a server
using its own Composio key cannot watch apps yet. Details: [docs/composio.md](docs/composio.md#app-events).

Deliobot starts a webhook-only receiver on `127.0.0.1:8800` by default (or one port above `ODB_PORT`).
Set `ODB_WEBHOOK_PORT` to choose another port. A webhook secret is shown once when the trigger is created
or rotated. Bearer authentication is recommended so the secret stays out of request URLs and most access
logs; a single capability URL remains available for senders that cannot configure headers. The receiver
exposes only `/health` and secret `/hooks/...` endpoints; it never exposes the app's broader API.
Deliobot must remain running to accept a delivery. For public internet delivery, proxy only this
dedicated receiver through a hosted relay or a tool such as Tailscale Funnel.

## Status

Early but real — the loop works end to end: message → agent → streamed reply → tools → approvals →
computer use. macOS, Windows, and Ubuntu 24.04 x64 have released builds; Ubuntu remains a beta with the
capability limits above. Rough edges to expect: hosted/mobile connectivity is still being built, and webhook
triggers currently use the local receiver rather than an always-on hosted relay.
Hosted voice needs an ElevenLabs, Fish Audio, or xAI key; built-in Mac and local Chatterbox voices need no cloud key. Take-turns calls and the composer mic listen on-device on macOS and through Fish Audio speech-to-text on Windows and Linux (the same Fish Audio key as voices). See [`docs/voice-mode.md`](docs/voice-mode.md) for the design and the known gaps.

Contributions welcome — the driver SPI in [`server/contracts.ts`](server/contracts.ts) is deliberately
small; adding a provider is one file in [`server/drivers/`](server/drivers/) plus a one-line registration.
No code needed at all for your own engines: any ACP-speaking CLI or OpenAI-compatible endpoint
plugs in through config — see [`docs/custom-engines.md`](docs/custom-engines.md).
Users can add their own MCP tool servers with zero code via [`docs/custom-mcp-servers.md`](docs/custom-mcp-servers.md).
For configuration switches, defaults and model-call implications, see [Feature switches](docs/feature-flags.md).
To run bots on OpenRouter, Fireworks AI, DeepSeek, Cline or your own OpenAI- or Anthropic-compatible provider,
see [Other model providers](apps/docs/content/docs/providers/model-providers.mdx).

## Privacy

Settings → Privacy starts with **Off the grid** (off by default, or `ODB_OFF_THE_GRID=1` on a server): on, Delio sends
nothing about you or how you use it. Under it are two switches, both on by default. **Share usage data** sends anonymous
product events and @devs bug reports; turning it off also asks Gemini CLI,
Qwen Code and Kimi CLI to turn off their own telemetry. **Daily check-in** sends one anonymous event a day so active installs can be counted. Never
keys, names, addresses or conversations. On a server, `ODB_TELEMETRY=0` or `DO_NOT_TRACK=1` turns the first off for every
page, and `ODB_DAILY_CHECKIN=0` the second. [`docs/analytics.md`](docs/analytics.md) lists everything each one sends and
every host Delio contacts.

## Support the project

Deliobot is free and open source. If it does real work for you, you can
[support its development through GitHub Sponsors](https://github.com/sponsors/milind-soni)
with a one-time contribution or a monthly sponsorship. Your support helps fund ongoing development
and maintenance; Deliobot remains free and open source.

## Run from a terminal or on a server

With Node 24 or newer, install once and run:

```sh
npm install -g opendeliobot
opendeliobot
```

Or use `npx opendeliobot` without a global install. First launch guides you with
arrow-key choices: choose AI access, sign in or paste a hidden API key, choose
a model, and optionally connect a phone. Next time, the same command reuses your
saved setup and opens Deliobot on this computer. Keep the terminal open: Ctrl-C,
closing the window or a dropped SSH connection stops the server, not your saved
work. In a second window,
[`opendeliobot chat`](#chat-with-your-bots-in-a-terminal) talks to your bots. Use
`--no-open` to skip opening the browser.

Phone access is optional and defaults to skipping. Choose an explicitly
approved managed public HTTPS endpoint protected by pairing, an existing
Tailscale connection, or your own HTTPS reverse proxy. Both native apps pair from
this flow: the QR is an app link when you are connecting an Android phone, and the
iOS app takes either that or the web link. A browser works on either phone. A phone
cannot use a localhost link. `--local` ignores saved remote access for one launch;
`--no-pair` suppresses phone prompts and invitations but does not disable a saved
remote connection.

The web UI can also be installed from Safari or Chrome as a standalone phone
app. See [Install the phone web app](docs/phone-web-app.md) for Home Screen
installation and pairing.

Run `opendeliobot setup` to reconfigure without resetting bots or conversations;
the saved model default applies only to new bots. Native setup confirms provider
sign-in; API setup asks before a potentially billable test message. API keys
from `opendeliobot setup` and the server are saved as plaintext, not encrypted,
in private `config.json` (`0600` on Unix). The packaged desktop app keeps your
AI provider and service keys encrypted through the operating system instead;
its `config.json` still holds OpenCode provider keys, keys given to one engine,
and MCP header values in plaintext (a key a bot set from a secret card is kept
in the Vault, and `config.json` holds only a pointer to it).
See the [short setup guide](docs/cli-onboarding.md) for account differences,
phone choices, credential storage, and cancellation.

For a server on a VPS or an always-on computer, run `npx opendeliobot serve`
with one way in: `--public-url` behind your own cloudflared, Caddy or nginx,
`--domain` for a certificate on your own domain, `--tailscale` for your
tailnet, `--lan` for this network only, or `--tunnel` (after
`npx opendeliobot account login`) for a free Delio web address. It prints one
pairing link; paste it into the desktop app under **＋ → Connect to a
server**. The short path for each install method (npx, Docker, a service) is
at the top of [docs/self-hosting.md](docs/self-hosting.md); a server from
scratch is [docs/deploy-vps.md](docs/deploy-vps.md).

## License

Apache License 2.0, see [LICENSING.md](LICENSING.md). The mascot, the icon and
the 3D model they are rendered from are in [`brand/delio/`](brand/delio/).
