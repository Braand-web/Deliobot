import { HEADLESS_VERBS } from "./headless/args.ts";

export { HEADLESS_VERBS as HEADLESS_VERB_NAMES };

/** Where a command line goes: the OpenDeliobot account (`account login|logout|status`, and `login --email` or `--relay`
 * as before) and the other classic commands to cli.ts, the headless verbs and `help COMMAND` to headless/main.ts. */
export function routeCli(argv: readonly string[]): { headless: boolean; argv: string[] } {
  if (argv[0] === "account") return ["login", "logout", "status"].includes(argv[1] ?? "") ? { headless: false, argv: argv.slice(1) } : { headless: true, argv: ["help", "account"] };
  if (argv[0] === "help" && argv[1]) return { headless: !["sentinel", "config"].includes(argv[1]), argv: [...argv] };
  if (argv[0] === "login" && argv.some((arg) => /^--(?:email|relay)(?:=|$)/.test(arg))) return { headless: false, argv: [...argv] };
  return { headless: HEADLESS_VERBS.has(argv[0] ?? ""), argv: [...argv] };
}

export const HEADLESS_USAGE = `Drive a running workspace (scripts, CI, other agents):
  opendeliobot chat [BOT]                your bots and conversations in this terminal, live
  opendeliobot login [SERVER]            sign this terminal in once: Delio shows a card to allow it (logout, whoami, use NAME, servers)
  opendeliobot status                    every bot at a glance: working, waiting on you, paused, failed or idle, and its computer
  opendeliobot bots delete|pause|resume|stop (BOT… | --team T | --all)   act on bots; delete asks first (--yes, --dry-run)
  opendeliobot stop (BOT… | --team T | --all)   stop their work now, without pausing
  opendeliobot threads list|clear|delete|archive|unarchive BOT   a bot's conversations
  opendeliobot computers list|start|sleep       the bots' cloud computers
  opendeliobot doctor                    check the server answers and an engine is ready
  opendeliobot doctor --host             check this Linux machine can run a server (exit 7 if not)
  opendeliobot doctor --data [--fix]     check (and safely repair) this computer's data folder (exit 8 if a problem is left)
  opendeliobot bots | channels | models  your bots, your rooms, the engines and their models
  opendeliobot run BOT "do this"         give a bot one job and wait until it and every teammate it asked are done
  opendeliobot send BOT "text"           send one message and return at once
  opendeliobot wait BOT                  wait on work already running
  opendeliobot messages BOT              the latest messages of a conversation
  opendeliobot interrupt BOT [--tree]    press Stop (--tree: and every teammate on its job)
  opendeliobot export BOT --out DIR      write a job's transcripts, files and screens to DIR
  opendeliobot events [--job THREAD]     the server's live events as JSON lines
  opendeliobot team apply FILE           make the workspace match a team file (team export writes one)
  opendeliobot engine set claude --key-env ANTHROPIC_API_KEY   give it an engine without a screen
  opendeliobot connect URL --code CODE --out FILE              get a token for a workspace elsewhere
  opendeliobot token create NAME --out FILE [--expires 90d]    a token for CI that ends on its date (token list, token revoke ID)
  opendeliobot platform provision BOT --tenant T --name N --out FILE   install a bot for an embedded-platform tenant (on the server)
  opendeliobot new-bot | new-channel | set-model | edit | mcp
  opendeliobot completion                finish commands and names with Tab in your shell

  Server: --url URL (or OPENDELIOBOT_URL), --port N (or ODB_PORT), else the one you signed in to, else this computer's.
  Token: your opendeliobot login, or OPENDELIOBOT_TOKEN or --token-file FILE for scripts. --json prints one JSON document;
  progress goes to stderr (--quiet drops it). Exit: 0 done, 1 failed, 2 usage, 4 needs login, 5 not allowed,
  6 busy, 7 not found. opendeliobot help VERB for the details.`;

/** The usage text, its commands written the way this CLI was started (`npx opendeliobot …`). */
export function usage(prefix = "opendeliobot"): string {
  return USAGE.split("\n").map((line) => line.replace(/^(\s+)opendeliobot(?= )/, `$1${prefix}`)).join("\n");
}

export const USAGE = `opendeliobot — your team of AI bots, ready in a few steps

  opendeliobot                         set up once, then open your workspace
  opendeliobot setup [--data-dir DIR]
  opendeliobot start [the same options as serve]
  opendeliobot serve [--port 8799] [--data-dir DIR] [--label NAME]
                    [--public-url https://host | --domain HOST | --tunnel | --tailscale] [--lan] [--relay]
  opendeliobot pair  [--label NAME] [--phone [ios|android]] [--ttl 24h] [--public-url https://host] [--token-file FILE]
  opendeliobot devices [revoke ID] [--token-file FILE]
  opendeliobot --version
  opendeliobot account login [--email you@example.com] [--relay] | logout | status
  opendeliobot access list | add EMAIL [--chat-only] | remove EMAIL
  opendeliobot service install [the same way-in options as serve] [--port N] [--data-dir DIR] | uninstall
                    [--sentinel]   (the health scan below, every two minutes, instead of the server)
  opendeliobot sentinel [--data-dir DIR] [--out DIR] [--once] [--json]   (read-only health scan; see --help)
  opendeliobot config backups | restore NAME    (dated copies of the settings file; see --help)
  opendeliobot browser install [--with-deps] | status
  opendeliobot fleet init --domain HOST [--operator USER] | create NAME --admin EMAIL [--member EMAIL] [--brand FILE]
                    [--anthropic-key-file FILE] [--cap USD] [--license-key KEY] [--memory 1G]
                  | list | users NAME add|remove EMAIL [--chat-only] | suspend NAME | resume NAME
                  | delete NAME --yes [--keep-data] | upgrade   (all take --dry-run)
                  | agent [--socket PATH] [--group USER]   (root; installed by init --operator)

setup   choose AI access and optional phone access; keep existing bots and chats
start   same as opendeliobot: use your saved settings and open the workspace
serve   starts the server without prompts; in a terminal it prints a pairing
        code, the link to paste into the desktop app (＋ → Connect to a
        server) and a QR for a phone
pair    a new pairing code for the running server, with its link and QR
        (--phone: chat and approvals only; --ttl keeps it open up to 24h,
        still single use; --token-file: an admin's token, for a server
        that takes no commands from its own machine)
devices lists paired devices; "devices revoke ID" signs one out
account login signs this machine in to an Deliobot account (an emailed
        code) and reserves its public address for --tunnel; with --relay it
        reserves none, for serve --relay. account logout releases that
        address and signs out. account status: the running server, the
        address others reach it at, and whether that address answers as it
access  who may sign in with an emailed code at /pair: an address or
        @domain; --chat-only gives chat and approvals without settings.
        Takes effect at once, no restart.
service keep the server running across reboots: writes a systemd unit
        (Linux) or a launchd agent (macOS) for the same serve options and
        prints the commands that install it. Run from npx, it first
        installs a copy of this version next to your data for the service.
browser install: the bots' browser engine (agent-browser, pinned) into the
        data dir, and Chrome for Testing into the user's browser cache.
        --with-deps also installs
        the Linux libraries Chrome needs (run as root once). Then run
        browser install as the user running serve, from that user's home.
        status: what the current user and data directory have.
fleet   many client workspaces on one Linux server, each its own account,
        service, data folder, brand, sign-in list and keys at NAME.HOST
        behind the system Caddy. Plans are printed unless run as root;
        --dry-run always prints. Install the package permanently first.
        init --operator USER also installs the fleet agent, a root service
        on a Unix socket only USER may open, so the workspace running as
        USER manages the others from Settings → Installations.

Ways in (pick one; --lan can join any):
--public-url you already have HTTPS in front (cloudflared, Caddy, nginx):
             the link uses that address, after checking it reaches this
             server. http:// is accepted only for a private network address.
--lan        this network only, plain http: listens on this machine's
             private addresses and answers nobody on the open internet
--tailscale  serve over your tailnet: Tailscale terminates HTTPS and the
             link uses this machine's MagicDNS name (needs Tailscale signed in
             and HTTPS certificates enabled for the tailnet); the share ends
             when serve stops
--tunnel     serve at a public https://c-… address through a
             Cloudflare tunnel: no domain, no proxy, no open port. Run
             \`opendeliobot account login\` once on this machine first.
--domain     serve at https://HOST on your own domain: a pinned Caddy is
             downloaded once and run alongside the server, and gets the
             certificate itself. Point the domain's DNS at this machine and
             open ports 80 and 443.

--relay      phones only, and it can join any of the above except --tunnel:
             the Delio phone app pairs by QR through Delio Relay,
             end-to-end encrypted, with no address, open port or VPN. Run
             \`opendeliobot account login --relay\` once on this machine first. Not on a
             machine with a tunnel address: the relay stays off there.

--no-open   do not open a browser window
--no-pair   do not print a pairing code
--local     start locally this time, ignoring saved remote-access settings

${HEADLESS_USAGE}

Install once with \`npm install -g opendeliobot\`, then type \`opendeliobot\`.
Or run without a global install: \`npx opendeliobot\`. Node 24+ is required.
`;
