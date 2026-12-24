// Credential env names and the strippers that keep them out of child processes. Lives apart from
// config.ts so the lists can grow (one name per engine) without that file growing with them.

/** Workspace credential env names; spawned engine CLIs must never inherit them. */
export const WORKSPACE_CREDENTIAL_ENV = [
  "XAI_API_KEY",
  "MISTRAL_API_KEY",
  "ODB_MINIMAX_API_KEY",
  "CEREBRAS_API_KEY",
  "ODB_GROQ_API_KEY",
  "ODB_GREENFERENCE_API_KEY",
  "ODB_MODELGO_API_KEY",
  "ODB_META_API_KEY",
  "ODB_DEEPSEEK_API_KEY",
  "ODB_ANTHROPIC_API_KEY",
  "ODB_ANTHROPIC_API_URL",
  "ODB_HOSTED_MODEL_TOKEN",
  "ODB_HOSTED_MODELS",
  "OPENAI_COMPAT_API_KEY",
  "OPENAI_COMPAT_URL",
  "ODB_OPENAI_API_KEY",
  "ODB_OPENROUTER_API_KEY",
  "ODB_FAL_KEY",
  "ODB_DELIO_TOKEN",
  "BOX_TOKEN", "ODB_BOAT_SIGN_IN", "ODB_MCP_SIGN_IN_KEY",
  "OPENCODE_API_KEY",
  "ODB_TTS_KEY",
  "ODB_FISH_AUDIO_API_KEY",
  "ODB_GEMINI_API_KEY",
  "ODB_CARTESIA_API_KEY",
  "ODB_JEV_API_KEY",
  "ODB_OPENROUTER_DECIDER_KEY",
  "ODB_WORKERS_AI_TOKEN",
  "ODB_CUSTOM_DECIDER_KEY",
  "ODB_OPENAI_IMAGE_KEY",
  "ODB_CUSTOM_IMAGE_KEY",
  "ODB_GEMINI_IMAGE_KEY",
  "ODB_OPENAI_LIVE_KEY", "ODB_TREG_KEY", "ODB_POSTIZ_API_KEY", "ODB_HINDSIGHT_API_KEY",
  "COMPOSIO_API_KEY",
  "ODB_COMPOSIO_BROKER_TOKEN",
  "ODB_CLOUD_BOAT_TOKEN",
  "ODB_CLOUD_VOICE_TOKEN",
  "ODB_CLOUD_DECIDER_TOKEN",
  "ODB_CLOUD_AI_TOKEN", "ODB_CLOUD_X_TOKEN", "ODB_CLOUD_HOSTING_TOKEN", "ODB_CLOUD_CONNECTED_APPS_GRANT",
  // Not credentials, but they point a shell-capable agent at app-owned state.
  "ODB_BROWSER_CONNECTION", "ODB_USER_DATA", "ODB_BOAT_API",
] as const;

/** Operator secrets only this process reads, plus every `ODB_CLOUD_` var (the underscore leaves out ODB_CLOUDFLARED_PATH). */
export const CONTROL_PLANE_ENV = ["ODB_LICENSE_KEY", "ODB_INSTALLATION_CREDENTIAL"] as const;
export const CONTROL_PLANE_ENV_PREFIX = "ODB_CLOUD_";

/** Names compare case-insensitively because Windows environments do. */
export function stripControlPlaneEnv(env: Record<string, string | undefined>): void {
  for (const key of Object.keys(env)) {
    const name = key.toUpperCase();
    if (name.startsWith(CONTROL_PLANE_ENV_PREFIX) || (CONTROL_PLANE_ENV as readonly string[]).includes(name)) delete env[key];
  }
}

export function stripWorkspaceCredentialEnv(env: Record<string, string | undefined>): void {
  stripCredentialEnv(env, WORKSPACE_CREDENTIAL_ENV);
  stripControlPlaneEnv(env);
}

/** Provider keys, whatever their spelling: for a process that may hold none of them (a configured MCP server). */
export function stripProviderCredentialEnv(env: Record<string, string | undefined>): void {
  stripCredentialEnv(env, PROVIDER_CREDENTIAL_ENV);
}

/** Deletes every spelling of the named secrets: a copied Windows environment keeps a variable's own casing
 * (`openai_api_key`), which an exact-name delete misses and the child still reads. A name in `keep` survives
 * only in exactly that spelling. */
export function stripCredentialEnv(env: Record<string, string | undefined>, names: readonly string[], keep: ReadonlySet<string> = new Set()): void {
  const secret = new Set(names.map((name) => name.toUpperCase()));
  for (const key of Object.keys(env)) if (secret.has(key.toUpperCase()) && !keep.has(key)) delete env[key];
}

const DESKTOP_STORE_KEY_ENV: ReadonlySet<string> = new Set(["MISTRAL_API_KEY", "CEREBRAS_API_KEY", "OPENAI_COMPAT_API_KEY", "ODB_OPENAI_API_KEY", "ODB_OPENROUTER_API_KEY", "ODB_FAL_KEY"]);

/** A key an operator set on the server. Security: under the desktop app these variables hold workspace keys from its
 * encrypted store, which reach only the instances the workspace routes, never one with a URL of its own. */
export function operatorEnvKey(name: string, env: NodeJS.ProcessEnv = process.env): string | undefined {
  return env.ODB_DESKTOP_PARENT === "1" && DESKTOP_STORE_KEY_ENV.has(name) ? undefined : env[name];
}

/** A connection inherits the workspace OPENAI_COMPAT_MODEL and _PROVIDER only at the workspace server's address (or none): another server can't serve them. */
export function onWorkspaceServer(url: unknown, workspaceUrl: string | undefined): boolean {
  const bare = (value: string) => value.trim().replace(/\/+$/u, "");
  return typeof url !== "string" || !url.trim() || bare(url) === bare(workspaceUrl || "https://openrouter.ai/api/v1");
}

/** Env a provider CLI may read as its billing identity; a foreign key must never move a subscription CLI onto API billing. */
export const PROVIDER_CREDENTIAL_ENV = [
  "CLINE_API_KEY",
  "ANTHROPIC_API_KEY",
  "FACTORY_API_KEY",
  "GEMINI_API_KEY",
  "GOOGLE_API_KEY",
  "KIMI_API_KEY",
  "MOONSHOT_API_KEY",
  "MINIMAX_API_KEY",
  "OPENAI_API_KEY",
  "OPENCODE_API_KEY",
  "XAI_API_KEY",
  "MISTRAL_API_KEY",
  "CEREBRAS_API_KEY",
  "GROQ_API_KEY",
  "GREENFERENCE_API_KEY",
  "MODELGO_API_KEY",
  "META_API_KEY",
  "DEEPSEEK_API_KEY",
  "CURSOR_API_KEY",
  "CURSOR_AUTH_TOKEN",
  "QODER_PERSONAL_ACCESS_TOKEN",
] as const;

/** Provider keys OpenCode reads from its environment (with ANTHROPIC_API_KEY set it lists Anthropic's models). */
export const OPENCODE_PROVIDER_ENV = [
  "CLINE_API_KEY",
  "ANTHROPIC_API_KEY",
  "OPENAI_API_KEY",
  "GEMINI_API_KEY",
  "GOOGLE_API_KEY",
  "KIMI_API_KEY",
  "MOONSHOT_API_KEY",
  "MINIMAX_API_KEY",
  "GROQ_API_KEY",
  "DEEPSEEK_API_KEY",
] as const;
