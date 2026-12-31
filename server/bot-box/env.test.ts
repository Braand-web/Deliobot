import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { BOX_ENV_NAMES, BOX_ENV_NEVER, BOX_ENV_ODB_NAMES, BOX_ENV_ODB_PREFIXES, boxEnvironment, boxEnvironmentAllows, instanceEnvNames, spawnAllowEnv, } from "./env.ts";

/** Every other `ODB_` name the server's code knows: decided to stay on the server, never in a bot's environment. A name
 * ending in `_` is a family (`ODB_CLOUD_*`). */
const SERVER_ONLY_ODB: ReadonlySet<string> = new Set([
  // A slow server's saved answers live in the server's data folder, which a box does not show: a boxed bot's proxies
  // wait for their servers as before (mcp-list-front.ts).
  "ODB_MCP_LIST_CACHE", "ODB_MCP_LIST_WAIT_MS",
  // The workspace bot limit, read once by the server at start (server/bot-limit.ts).
  "ODB_MAX_WORKSPACE_BOTS",
  "ODB_CONTEXT_COMMANDS",
  // The origin the embedded platform's admin route may arrive on, read by the server only (server/bot-api-host.ts).
  "ODB_PLATFORM_ADMIN_ORIGIN",
  "ODB_HEAR_NO_VERBATIM",
  // The Slack worker's relay token, read once by the server at start and removed from its environment (server/index.ts).
  "ODB_SLACK_RELAY_TOKEN",
  // The Windows workers a stopped Codex turn left, handed only to the server's own PowerShell check (server/windows-cli-tree.ts).
  "ODB_CAPTURED_WORKERS",
  // Point and ask's development switches, read by the desktop app only.
  "ODB_POINT_DEV_INPUT", "ODB_POINT_SIMULATED", "ODB_POINT_VOICE_FILE",
  "ODB_COMPOSIO_WEB", "ODB_ACP_LIMIT_QUIET_MS", "ODB_ACP_NO_SIGNS_STOP_MS", "ODB_ACP_PLAN_LINES", "ODB_ACP_QUIET_NOTICE_MS",
  "ODB_ACP_QUIET_TICK_MS", "ODB_TASK_WORKSPACE_RETENTION", "ODB_CONVERSATION_FOLDER_CLEANUP", "ODB_ORPHAN_SWEEP", "ODB_ORPHAN_SWEEP_MAX_SHARE", "ODB_IDLE_RECLAIM", "ODB_CLOUD_TURN_CAP", "ODB_ACP_SESSION_IDLE_", "ODB_ACP_SHARED_RECYCLE_MS", "ODB_ADMIN_", "ODB_ADMIN_MEMBERSHIP",
  "ODB_ADMIN_URL", "ODB_ADMIN_WORKSPACE", "ODB_AGENT_BROWSER_PATH", "ODB_AGY_RUNTIMES", "ODB_AGY_STOP", "ODB_AI_CHECKS", "ODB_ANTHROPIC_API_KEY", "ODB_ANTIGRAVITY_NATIVE_CLI",
  "ODB_ANTHROPIC_API_URL", "ODB_APP_VERSION", "ODB_GROK_BUILD_DIR", "ODB_GROK_BUILD_TEST_SDK", "ODB_COPILOT_TEST_SDK", "ODB_ATTACHMENTS_MAX_BYTES", "ODB_AZURE_OPENAI_LIVE_DEPLOYMENT",
  "ODB_AZURE_OPENAI_LIVE_ENDPOINT", "ODB_BACKGROUND_TEXT_MAX", "ODB_BENCH", "ODB_BOAT_API", "ODB_BOAT_SIGN_IN", "ODB_MCP_SIGN_IN_KEY", "ODB_CLOUD_FOCUS_WAKE", "ODB_ENGINE_PRESTART", "ODB_BOTS_FULL_SAVE", "ODB_BOTS_SAVE_CHECK", "ODB_THREAD_ROWS", "ODB_THREAD_ROWS_CHECK", "ODB_REGISTRY_RECOVERY", "ODB_BOT_BOX", "ODB_BOT_BROWSER", "ODB_BOX_SELF_CHECK_MUTATE", "ODB_SERVER_IMAGE", "ODB_BOT_MEMORY_MAX_MB", "ODB_BOX_CANARY", "ODB_BRAND_FILE", "ODB_WELCOME_FILE",
  "ODB_BROWSER_CGROUP", "ODB_BROWSER_CONNECTION", "ODB_BROWSER_HOLD_IDLE_MS", "ODB_BROWSER_IDLE_HANDOVER_MS", "ODB_BROWSER_LANG", "ODB_BROWSER_LEGACY_SHELL", "ODB_HOST_LOCALE",
  "ODB_BROWSER_MAX_RUNNING", "ODB_BROWSER_MEMORY_MAX", "ODB_BROWSER_SANDBOX", "ODB_BROWSER_SCREEN", "ODB_BROWSER_TIMEZONE", "ODB_BROWSER_TIMING",
  "ODB_BUG_REPORT_URL", "ODB_CACHE_CAP_APP", "ODB_CACHE_CAP_TOOLS", "ODB_CACHE_ROOT", "ODB_CACHE_SWEEP", "ODB_CADDY_PATH", "ODB_CARTESIA_API_KEY", "ODB_CHECKPOINT_GIT_MAX", "ODB_CHROME_LAUNCHER_ARGS", "ODB_CHROME_PATH", "ODB_CLAUDE_AUTOCOMPACT",
  "ODB_CLAUDE_INHERIT_USER_CONFIG", "ODB_CLAUDE_SESSION_IDLE_", "ODB_CLAUDE_USER_HOOKS", "ODB_CLI_OWNER_STDIN", "ODB_CLI_PREFIX", "ODB_HOST_COMMAND", "ODB_KEYS_KEPT", "ODB_CLINE_PROVIDER",
  "ODB_CLOUDFLARED_PATH", "ODB_CLOUD_", "ODB_CLOUD_ADMIN_URL", "ODB_CLOUD_AI_TOKEN", "ODB_CLOUD_AI_URL",
  "ODB_CLOUD_BOAT_TOKEN", "ODB_CLOUD_BOAT_URL", "ODB_CLOUD_BROWSER", "ODB_CLOUD_BROWSER_RUNNER", "ODB_CLOUD_BOOTSTRAP_SECRET", "ODB_CLOUD_CAPS_DROPPED",
  "ODB_CLOUD_CLIENT_IP_HEADER", "ODB_CLOUD_COMPUTER_AUTO_REPLACE", "ODB_CLOUD_COMPUTER_DEAD_CONFIRM_MS", "ODB_CLOUD_COMPUTER_IDLE_MS", "ODB_CLOUD_COMPUTER_START_BUDGET_MS",
  "ODB_CLOUD_CONNECTED_APPS_GRANT", "ODB_CLOUD_DECIDER_TOKEN", "ODB_CLOUD_DECIDER_URL", "ODB_CLOUD_EDGE_ACME_EMAIL",
  "ODB_CLOUD_EDGE_ACME_FALLBACK_ONLY", "ODB_CLOUD_EDGE_BIN", "ODB_CLOUD_EDGE_CERT_ISSUERS",
  "ODB_CLOUD_EDGE_CLIENT_IP_HEADER", "ODB_CLOUD_EDGE_CONFIG", "ODB_CLOUD_EDGE_HOLD", "ODB_CLOUD_EDGE_STORAGE",
  "ODB_CLOUD_EDGE_TLS", "ODB_CLOUD_EDGE_TRUSTED_PROXIES", "ODB_CLOUD_EXPORT_ONLY", "ODB_CLOUD_HARDEN", "ODB_CLOUD_HOSTING_TOKEN", "ODB_CLOUD_HOSTING_URL",
  "ODB_CLOUD_HOME", "ODB_CLOUD_IMAGE", "ODB_CLOUD_LEGACY_ORIGINS", "ODB_CLOUD_MACHINE_ID", "ODB_CLOUD_MOVES",
  "ODB_CLOUD_PUBLIC_HOST", "ODB_CLOUD_ROLE", "ODB_CLOUD_SECRETS_FD", "ODB_CLOUD_CLOCK_FD", "ODB_CLOUD_STAGING",
  "ODB_CLOUD_STOPPED_HOLD_DAYS", "ODB_CLOUD_TEAM_ID", "ODB_CLOUD_TEAM_LANGUAGE", "ODB_CLOUD_TEAM_NAME",
  "ODB_CLOUD_TRUSTED_PROXIES", "ODB_CLOUD_TUNNEL_BIN", "ODB_CLOUD_TUNNEL_TOKEN", "ODB_CLOUD_VOICE_TOKEN",
  "ODB_CLOUD_VOICE_URL", "ODB_CLOUD_X_TOKEN", "ODB_CLOUD_X_URL", "ODB_CODEX_LAUNCH_SLOTS", "ODB_CODEX_SESSION_IDLE_", "ODB_CODEX_SESSION_KEEP", "ODB_COMPANION_DIR", "ODB_PI_SESSION_KEEP",
  "ODB_COMPANION_HOSTED_URL", "ODB_COMPANION_INTERNAL_ORIGIN", "ODB_COMPANION_PORT", "ODB_COMPANION_ROUTES",
  "ODB_COMPANION_TAILNET_NAME", "ODB_COMPOSIO_API", "ODB_COMPOSIO_BROKER", "ODB_COMPOSIO_BROKER_TOKEN",
  "ODB_COMPOSIO_BROKER_URL", "ODB_COMPOSIO_TOOLKITS_API", "ODB_COMPOSIO_WEB", "ODB_COMPUTER_CALL_ACT_WITHIN_MS",
  "ODB_COMPUTER_CALL_WAIT_MS", "ODB_COMPUTER_WAIT_MAX_MS", "ODB_CONTROL_PLANE_URL", "ODB_CONTROL_PORT",
  "ODB_CREDENTIAL_STORE", "ODB_CUSTOM_DECIDER_KEY", "ODB_CUSTOM_IMAGE_KEY", "ODB_CUSTOM_LIVE_ENDPOINT", "ODB_CUSTOM_LIVE_MODEL", "ODB_DATA_DIR", "ODB_DECISION_RETENTION_DAYS",
  "ODB_DEEPSEEK_API_KEY", "ODB_DEEPSEEK_SPEECH_API", "ODB_DESKTOP_LAUNCH_ID", "ODB_DESKTOP_PACKAGED", "ODB_DESKTOP_PARENT", "ODB_DEVS_STATUS_MS",
  "ODB_CLAUDE_SIGN_IN", "ODB_DEV_TRUST_LOCAL_BROWSER", "ODB_DISABLE_ANNOUNCEMENTS", "ODB_UPGRADE_PROMPTS", "ODB_DISABLE_MODEL_CATALOG_FETCH", "ODB_DISABLE_MODEL_MANIFEST_FETCH", "ODB_DUCKDB_DIR", "ODB_DUCKDB_MAX_TEMP_SIZE",
  "ODB_DUCKDB_MEMORY_LIMIT", "ODB_ELEVENLABS_API", "ODB_ENGINE_SESSION_SWEEP", "ODB_ENGINE_TAG", "ODB_ENTERPRISE_DIR",
  "ODB_ENVIRONMENT_LABEL", "ODB_EOF", "ODB_EXTENSION_IDS", "ODB_EVENT_LOG_BATCH_LINES", "ODB_EVENT_LOG_DRAIN_THREADS", "ODB_EVENT_LOG_QUEUE_BYTES", "ODB_EVENT_LOG_QUEUE_EVENTS",
  "ODB_FIRST_REPLY_NOTICE_MS", "ODB_FISH_AUDIO_API", "ODB_FISH_AUDIO_API_KEY", "ODB_FISH_LIVE_AGENT_ID", "ODB_FISH_LIVE_URL", "ODB_FLEET_SOCKET", "ODB_GATE_",
  "ODB_GEMINI_API_KEY", "ODB_GEMINI_IMAGE_KEY", "ODB_HINDSIGHT_API_KEY", "ODB_HINDSIGHT_API_URL", "ODB_HINDSIGHT_LOCAL_URL", "ODB_GEMINI_LIVE_MODEL", "ODB_GEMINI_LIVE_URL", "ODB_GEMINI_TTS_API", "ODB_GOAL_WAIT_MAX_MS",
  "ODB_GREENFERENCE_API_KEY", "ODB_GROQ_API_KEY", "ODB_HANDOFF_DECIDE_WAIT_MS", "ODB_HANDOFF_MAX_FAILURES", "ODB_HANDOFF_MAX_TURNS", "ODB_HELPER_INSTANCE", "ODB_HELPER_MODEL", "ODB_HOOKS", "ODB_HOOK_",
  "ODB_HOSTED_", "ODB_HOSTED_MODELS", "ODB_HOSTED_MODEL_TOKEN", "ODB_HOSTED_MODEL_URL", "ODB_IDLE_ENGINES_MAX", "ODB_IMAGE", "ODB_IMAGE_ENGINES", "ODB_INSTALLED_BY", "ODB_INSTALLATION_CREDENTIAL",
  "ODB_JEV_API_KEY", "ODB_LAN", "ODB_LAUNCHER_PATH", "ODB_LAUNCHER_SOURCE", "ODB_LENT_COMMAND", "ODB_LICENSE_KEY", "ODB_LICENSE_REFRESH", "ODB_LINUX_GPU", "ODB_LIVE_PROVIDER", "ODB_LOCAL_VM_UPDATE_WAIT_MS", "ODB_LOCAL_VM_PATH_MAP",
  "ODB_LOOPBACK_TRUST", "ODB_LOOP_GUARD", "ODB_LOOP_GUARD_STOP_AT", "ODB_LOOP_GUARD_UNATTENDED_STOP_AT", "ODB_META_API_KEY", "ODB_MINIMAX_API_KEY", "ODB_MODELGO_API_KEY", "ODB_NETLIFY_API_URL", "ODB_OPENAI_API_KEY",
  "ODB_OPENAI_IMAGE_KEY", "ODB_OPENAI_LIVE_KEY", "ODB_OPENAI_LIVE_URL", "ODB_OPENROUTER_API_KEY",
  "ODB_OPENROUTER_DECIDER_KEY", "ODB_OWN_MCP_HTTP", "ODB_SESSION_TOOL_BUDGET", "ODB_PERSON_FIRST_MS", "ODB_PHONE_PUSH", "ODB_PHONE_RELAY", "ODB_PHONE_RELAY_URL", "ODB_PHONE_SECRET_PUBLIC_KEY", "ODB_PODMAN_SERVICE", "ODB_PORT", "ODB_SERVES_TUNNEL", "ODB_POSTIZ_API_KEY",
  "ODB_POSTIZ_CLOUD_URL", "ODB_PROCESS_ID", "ODB_PUBLIC_IPV4", "ODB_PUBLIC_URL", "ODB_PUSH_CREDENTIAL", "ODB_QUOTA_SWITCH",
  "ODB_REPLAY_TOOL_HISTORY", "ODB_ROOM_SESSIONS", "ODB_SAFETY_FLOOR", "ODB_SERVE_READY_TIMEOUT_MS", "ODB_SERVER_COMPILE_CACHE", "ODB_SERVER_NAME",
  "ODB_SERVER_UPDATE_DIR",
  "ODB_SESSION_IDLE_MIN_MS", "ODB_SESSION_IDLE_MS", "ODB_SESSION_MAX_DAYS", "ODB_SESSION_TTL_DAYS",
  "ODB_SHARED_WORKSPACE_FULL_ACCESS", "ODB_SIGNIN_EMAILS", "ODB_SIGNIN_MEMBER_EMAILS", "ODB_SIGNIN_SMTP_FROM",
  "ODB_SIGNIN_SMTP_URL", "ODB_SKILLS_DIR", "ODB_SMOKE_BUNDLED_CUA", "ODB_SMOKE_CUA", "ODB_SMOKE_KEEP_OPEN",
  "ODB_SMOKE_TEST", "ODB_SSE_HEARTBEAT_MS", "ODB_STATIC_DIR", "ODB_SYNC_ROOT", "ODB_TAILNET_ADDRESSES", "ODB_TAILNET_CUSTOM_DOMAIN", "ODB_TAILNET_NAME", "ODB_TAILNET_SERVED", "ODB_TEAM_AWAY_WINDOW_MS", "ODB_TOOL_RESULTS_SWEEP",
  "ODB_TEAM_PRESENCE_GRACE_MS", "ODB_TEST_APP_FILES_DISK", "ODB_TEST_COOKIE_KEY", "ODB_TEST_INTERNAL_CAPABILITY_KEY", "ODB_TEST_LOOPBACK_CLOUD", "ODB_TEST_ORG_LIBRARY_KEY",
  "ODB_TEST_PLAN_USAGE_FILE", "ODB_TEST_POST_TITLE_FAILS", "ODB_TEST_TAILNET_STAND_IN", "ODB_THREAD_CACHE_MB", "ODB_THREAD_LOG_CAP", "ODB_THREAD_LOG_CUT", "ODB_THREAD_LOG_SWEEP", "ODB_TOOL_STALL_MS", "ODB_TREG_KEY", "ODB_TREG_URL", "ODB_TTS_DEFAULT_VOICE",
  "ODB_TTS_KEY", "ODB_TUNNEL_ORIGIN_PORT", "ODB_TUNNEL_SOCKET", "ODB_TURNS_MAX_RUNNING", "ODB_TURN_STALL_MS", "ODB_UNATTENDED_TURN_MAX_DENIALS", "ODB_UNATTENDED_TURN_MAX_MS", "ODB_UNATTENDED_TURN_MAX_REQUESTS", "ODB_UNDER_IMAGE_INIT", "ODB_UPDATE_CHANNEL", "ODB_UPDATE_INSTALL",
  "ODB_USAGE_CAP_DAILY_TOKENS", "ODB_USAGE_CAP_DAILY_USD", "ODB_USAGE_CAP_MONTHLY_TOKENS", "ODB_USAGE_CAP_MONTHLY_USD",
  "ODB_USAGE_CAP_STOPS", "ODB_USAGE_DATA_OPTED_OUT", "ODB_TELEMETRY", "ODB_DAILY_CHECKIN", "ODB_OFF_THE_GRID", "ODB_USER_DATA", "ODB_WARM_SUMMARY", "ODB_WARM_SUMMARY_TIME_SCALE", "ODB_BOARD_TIME_SCALE", "ODB_WEBHOOK_PORT", "ODB_WEBHOOK_PUBLIC_URL", "ODB_WEBHOOK_SOCKET",
  "ODB_WORKERS_AI_TOKEN", "ODB_XAI_TTS_API",
  "ODB_BURST_PART_MAX_RESTARTS", "ODB_CHIEF_INCIDENT_TURNS_PER_HOUR", "ODB_ROUTINE_FAILURES_BEFORE_SPACING", "ODB_ROUTINE_FAILURE_SPACING_MAX_MS",
  "ODB_ROUTINE_FAILURE_SPACING_MS", "ODB_ROUTINE_GOAL_RUN_LIMIT_HOURS", "ODB_ROUTINE_RESTART_STAGGER_MS", "ODB_ROUTINE_RUN_LIMIT_HOURS",
  "ODB_STARTUP_ROUTINE_GAP_MS",
  "ODB_FAL_KEY", "ODB_FAL_URL", "ODB_DELIO_ADMIN_URL", "ODB_DELIO_FEATURE_DEFAULTS", "ODB_DELIO_PLAN_GATE", "ODB_DELIO_TOKEN", "ODB_CODING_GOAL_MAX_TURNS",
]);

const ROOT = new URL("../../", import.meta.url);

/** The `ODB_` names in the code the server runs, and in what starts it (the desktop app). */
function knownOdbNames(): string[] {
  const files = execFileSync("git", ["ls-files", "server", "shared", "packages", "enterprise/server", "electron"], { cwd: ROOT, encoding: "utf8" })
    .split("\n").filter((file) => /\.(?:ts|mts|mjs|cjs|js)$/.test(file) && !/\.test\.|\/testing\/|node-test/.test(file));
  const names = new Set<string>();
  for (const file of files) for (const match of readFileSync(new URL(file, ROOT), "utf8").matchAll(/\bODB_[A-Z0-9_]+\b/g)) names.add(match[0]);
  return [...names].sort();
}

describe("the box's environment allow-list", () => {
  it("keeps what an engine needs and drops the server's own settings and the control plane", () => {
    const kept = boxEnvironment({
      PATH: "/usr/bin", HOME: "/data", LANG: "C.UTF-8", TZ: "Europe/Berlin", LC_ALL: "C", TERM: "xterm",
      ANTHROPIC_API_KEY: "sk-ant-1", ANTHROPIC_BASE_URL: "http://127.0.0.1:18080/b/t/anthropic", CLAUDE_CONFIG_DIR: "/data/.claude",
      OPENAI_API_KEY: "sk-1", CODEX_HOME: "/data/.codex", ODB_HOOK_URL: "http://127.0.0.1:8799/api/internal/hook", ODB_COMMS_TOKEN: "cap",
      HTTPS_PROXY: "http://127.0.0.1:3128", NO_PROXY: "127.0.0.1", NPM_CONFIG_LOGLEVEL: "error", ELECTRON_RUN_AS_NODE: "1",
      ODB_CLOUD_BOOTSTRAP_SECRET: "s", ODB_CLOUD_MACHINE_ID: "m", ODB_CLOUD_ADMIN_URL: "https://a", ODB_LICENSE_KEY: "k",
      ODB_DATA_DIR: "/data/.opendeliobot", ODB_PORT: "8799", ODB_LOOPBACK_TRUST: "owner", AWS_SECRET_ACCESS_KEY: "aws", SSH_AUTH_SOCK: "/x",
      SOME_RANDOM_NAME: "x", EMPTY: undefined,
    });
    expect(Object.keys(kept).sort()).toEqual([
      "ANTHROPIC_API_KEY", "ANTHROPIC_BASE_URL", "CLAUDE_CONFIG_DIR", "CODEX_HOME", "ELECTRON_RUN_AS_NODE", "HOME", "HTTPS_PROXY", "LANG", "LC_ALL",
      "NO_PROXY", "NPM_CONFIG_LOGLEVEL", "ODB_COMMS_TOKEN", "ODB_HOOK_URL", "OPENAI_API_KEY", "PATH", "TERM", "TZ",
    ]);
  });

  it("a denied name loses even against an allowing list or prefix, and the never-list beats everything", () => {
    expect(boxEnvironmentAllows("ODB_COMMS_TOKEN")).toBe(true);
    expect(boxEnvironmentAllows("ODB_COMMS_TOKEN", new Set(["ODB_COMMS_TOKEN"]))).toBe(false);
    expect(boxEnvironmentAllows("ANTHROPIC_API_KEY", new Set(["ANTHROPIC_API_KEY"]))).toBe(false);
    expect(boxEnvironmentAllows("ODB_COMPOSIO_BROKER_TOKEN")).toBe(false);
    for (const name of BOX_ENV_NEVER) expect(boxEnvironmentAllows(name), name).toBe(false);
    expect(boxEnvironmentAllows("ODB_CLOUD_ANYTHING")).toBe(false);
    expect(boxEnvironmentAllows("ODB_CLOUDFLARED_PATH")).toBe(false);
    expect(BOX_ENV_NAMES.has("PATH")).toBe(true);
  });

  // The CLI's session token and server address (server/headless/client.ts, scripts/mcp-server.ts): an operator may put
  // them in the server's environment, and nothing that runs in a box reads them. The engines' own OPENDELIOBOT_ keys
  // (OPENDELIOBOT_CODEX_API_KEY, OPENDELIOBOT_CHATGPT_TOKEN) still pass, and a spawn's allowEnv never lifts these two.
  it("keeps the CLI's session token and server address on the server, and the engines' OPENDELIOBOT_ keys in the box", () => {
    const kept = boxEnvironment(
      { OPENDELIOBOT_TOKEN: "odb_sess_x", OPENDELIOBOT_URL: "http://127.0.0.1:8799", OPENDELIOBOT_CODEX_API_KEY: "k", OPENDELIOBOT_CHATGPT_TOKEN: "t" },
      new Set(), new Set(["OPENDELIOBOT_TOKEN", "OPENDELIOBOT_URL"]),
    );
    expect(Object.keys(kept).sort()).toEqual(["OPENDELIOBOT_CHATGPT_TOKEN", "OPENDELIOBOT_CODEX_API_KEY"]);
  });

  it("keeps what Antigravity's runtime is started with: its harness, its file storage switch and the browser hook", () => {
    for (const name of ["ANTIGRAVITY_HARNESS_PATH", "AGY_ACP_FORCE_FILE_STORAGE", "BROWSER", "GEMINI_HOME"]) expect(boxEnvironmentAllows(name), name).toBe(true);
  });

  it("keeps Qoder's inherited sign-in and config folders, so a boxed qodercli finds the account the server sees", () => {
    for (const name of ["QODER_CONFIG_DIR", "QODER_CLI_HOME"]) expect(boxEnvironmentAllows(name), name).toBe(true);
    expect(boxEnvironmentAllows("QODER_PERSONAL_ACCESS_TOKEN", new Set(), new Set(["QODER_PERSONAL_ACCESS_TOKEN"]))).toBe(true);
  });

  it("passes Qoder's and Copilot's inherited tokens only into a spawn that vouches for them, never into another engine's box", () => {
    expect(boxEnvironmentAllows("QODER_PERSONAL_ACCESS_TOKEN")).toBe(false);
    expect(spawnAllowEnv({}, { COPILOT_GITHUB_TOKEN: "t", GH_TOKEN: "g" }, ["COPILOT_GITHUB_TOKEN", "GH_TOKEN"])).toEqual(["COPILOT_GITHUB_TOKEN"]);
    expect(boxEnvironment({ QODER_PERSONAL_ACCESS_TOKEN: "t", QODER_CONFIG_DIR: "/q" })).toEqual({ QODER_CONFIG_DIR: "/q" });
    expect(spawnAllowEnv({ K: "k" }, { K: "k", QODER_PERSONAL_ACCESS_TOKEN: "t", CLINE_API_KEY: "c" }, ["QODER_PERSONAL_ACCESS_TOKEN", "CLINE_API_KEY"])).toEqual(["K", "QODER_PERSONAL_ACCESS_TOKEN"]);
    expect(spawnAllowEnv({}, {}, ["QODER_PERSONAL_ACCESS_TOKEN"])).toEqual([]);
  });

  it("keeps what Antigravity's native CLI is started with: no self-update, and the SSH_CONNECTION that keeps its sign-in in the profile", () => {
    for (const name of ["AGY_CLI_DISABLE_AUTO_UPDATE", "SSH_CONNECTION"]) expect(boxEnvironmentAllows(name), name).toBe(true);
    expect(boxEnvironment({ SSH_CONNECTION: "127.0.0.1 0 127.0.0.1 0", AGY_CLI_DISABLE_AUTO_UPDATE: "1" })).toEqual({ SSH_CONNECTION: "127.0.0.1 0 127.0.0.1 0", AGY_CLI_DISABLE_AUTO_UPDATE: "1" });
    // A server started over SSH: its own session's addresses never reach a box.
    expect(boxEnvironment({ SSH_CONNECTION: "203.0.113.7 51234 10.0.0.5 22", PATH: "/usr/bin" })).toEqual({ PATH: "/usr/bin" });
  });

  it("keeps the keys one spawn vouches for, under any name, past the allow-list and the deny, never past the never-list or ODB_", () => {
    const deny = new Set(["OPENCODE_API_KEY", "ODB_COMPOSIO_BROKER_TOKEN"]);
    const allow = new Set(["NANO_GPT_API_KEY", "OPENCODE_API_KEY", "ODB_LICENSE_KEY", "ODB_CLOUD_AI_TOKEN", "ODB_COMPOSIO_BROKER_TOKEN"]);
    const env = { NANO_GPT_API_KEY: "n", OPENCODE_API_KEY: "o", ODB_LICENSE_KEY: "l", ODB_CLOUD_AI_TOKEN: "c", ODB_COMPOSIO_BROKER_TOKEN: "b", DEEPSEEK_API_KEY: "d" };
    expect(boxEnvironment(env, deny, allow)).toEqual({ NANO_GPT_API_KEY: "n", OPENCODE_API_KEY: "o" });
    expect(boxEnvironment(env, deny)).toEqual({});
  });

  it("vouches only for the names the engine instance's own environment set, with its own value", () => {
    expect(instanceEnvNames({ NANO_GPT_API_KEY: "n", OPENCODE_API_KEY: "o", GONE: "g" }, { NANO_GPT_API_KEY: "n", OPENCODE_API_KEY: "server's", PATH: "/usr/bin" }))
      .toEqual(["NANO_GPT_API_KEY"]);
  });

  it("passes only the ODB_ names a boxed process reads; an operator's own settings stay on the server", () => {
    const kept = boxEnvironment({
      ODB_SIGNIN_SMTP_URL: "smtp://user:pass@mail.example.com", ODB_SIGNIN_EMAILS: "a@example.com", ODB_PHONE_SECRET_PUBLIC_KEY: "k",
      ODB_TEST_INTERNAL_CAPABILITY_KEY: "k", ODB_PUBLIC_URL: "https://x", ODB_SOMETHING_NEW: "x", ODB_EXTRA_PATH: "/opt/tools/bin",
      ODB_MCP_TOKEN_BROWSER: "t", ODB_GATE_CONFIG_ab12: "{}", ODB_REMOTE_MCP_CONFIG_cd34: "{}", ODB_HARNESS_URL: "http://127.0.0.1:8799",
    });
    expect(Object.keys(kept).sort()).toEqual(["ODB_EXTRA_PATH", "ODB_GATE_CONFIG_ab12", "ODB_HARNESS_URL", "ODB_MCP_TOKEN_BROWSER", "ODB_REMOTE_MCP_CONFIG_cd34"]);
  });

  it("every ODB_ name the server knows has a decision: passed to a bot's box or kept on the server", () => {
    // A name written out in full under a passed prefix (one MCP server's token) is passed with that prefix.
    const passed = (name: string) => BOX_ENV_ODB_NAMES.has(name) || BOX_ENV_ODB_PREFIXES.some((prefix) => name.startsWith(prefix));
    const undecided = knownOdbNames().filter((name) => !passed(name) && !SERVER_ONLY_ODB.has(name));
    expect(undecided, "add each to BOX_ENV_ODB_NAMES in env.ts if a bot's engine, hook or MCP proxy reads it, else to SERVER_ONLY_ODB here").toEqual([]);
    expect([...BOX_ENV_ODB_NAMES].filter((name) => SERVER_ONLY_ODB.has(name))).toEqual([]);
    for (const name of SERVER_ONLY_ODB) if (!name.endsWith("_")) expect(boxEnvironmentAllows(name), name).toBe(false);
  });

  it("returns a fresh object, never the caller's", () => {
    const source = { PATH: "/usr/bin" };
    const kept = boxEnvironment(source);
    kept.PATH = "/changed";
    expect(source.PATH).toBe("/usr/bin");
  });
});
