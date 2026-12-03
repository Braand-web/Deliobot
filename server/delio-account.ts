// A desktop app connected to a Delio account: it spends that account's credits through the Delio gateway for text
// (a "Delio" engine on OpenRouter's catalog) and, without a fal.ai key of its own, for images, video and music.
// Connecting is RFC 8628's device flow against Delio Admin: the app shows a code, the person approves it there.
import { redactSecretsInText } from "../shared/redact.ts";
import type { ModelSelection } from "../shared/wire.ts";
import type { AppConfig } from "./config.ts";
import type { InstanceConfigMap } from "./contracts.ts";

export const DELIO_INSTANCE = "delio";
export const DELIO_TOKEN_ENV = "ODB_DELIO_TOKEN";
/** Set by the packaged desktop app: the customer's own AI (their keys, their Claude, ChatGPT or other sign-ins) then
 * needs a Max or BYOK plan. */
export const DELIO_PLAN_GATE_ENV = "ODB_DELIO_PLAN_GATE";
export const OWN_AI_REFUSAL = "Your own AI accounts and keys come with the Max and BYOK plans. Choose a plan in Settings → Plan & billing, or use Delio.";

export interface DelioAccountView { email: string | null; credits: number; usedThisMonth: number; creditUsd?: number; plan: string | null; ownAi: boolean; paymentVersion?: number; ambassador?: boolean }
const DEVICE_TOKEN = /^odb_device_[A-Za-z0-9_-]{43}$/;
const SLUG = /^[a-z][a-z0-9-]{1,30}$/;
export const DEFAULT_DELIO_PORTAL = "https://compte.deliobot.fun";

export interface DelioConnection { portal: string; workspace: string; token: string; gateway: string }

/** The portal's origin: HTTPS, or plain HTTP on loopback for a local test portal. */
export function delioPortalOrigin(raw: string | undefined): string | null {
  try {
    const url = new URL(raw ?? "");
    const loopback = url.protocol === "http:" && ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
    if ((url.protocol !== "https:" && !loopback) || url.username || url.password || url.search || url.hash || url.pathname !== "/") return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function delioConnection(cfg: Pick<AppConfig, "delio">): DelioConnection | null {
  const portal = delioPortalOrigin(cfg.delio?.portal);
  const workspace = cfg.delio?.workspace ?? "";
  const token = cfg.delio?.token ?? "";
  if (!portal || !SLUG.test(workspace) || !DEVICE_TOKEN.test(token)) return null;
  return { portal, workspace, token, gateway: `${portal}/api/gateway/${workspace}` };
}

/** The "Delio" engine: OpenRouter's catalog through the gateway, Auto first. */
export function delioInstanceConfigs(cfg: Pick<AppConfig, "delio">): InstanceConfigMap {
  const connection = delioConnection(cfg);
  if (!connection) return {};
  return {
    [DELIO_INSTANCE]: {
      driver: "openai-compat", displayName: "Delio",
      config: { url: `${connection.gateway}/openrouter/v1`, apiKeyEnv: DELIO_TOKEN_ENV, provider: "", model: "auto" },
      environment: { [DELIO_TOKEN_ENV]: connection.token },
    },
  };
}

/** Cheap, multilingual and long-context: what Delio writes a bot's background memory text with. */
export const DELIO_HELPER_MODEL = "google/gemini-2.5-flash";

/** The helper model a connected Delio account provides unless the person switched the relay off. */
export function delioHelper(cfg: Pick<AppConfig, "delio" | "features">): { instanceId: string; model: string } | null {
  return delioConnection(cfg) && cfg.features?.delioMemoryRelay !== false ? { instanceId: DELIO_INSTANCE, model: DELIO_HELPER_MODEL } : null;
}

/** Media settings as the generators see them: the person's own fal.ai key wins, else the Delio account pays. */
export function withDelioMedia<T extends Pick<AppConfig, "delio" | "fal">>(cfg: T): T {
  if (cfg.fal?.key?.trim()) return cfg;
  const connection = delioConnection(cfg);
  return connection ? { ...cfg, fal: { key: connection.token, url: `${connection.gateway}/fal` } } : cfg;
}

interface PendingFlow { portal: string; deviceCode: string; userCode: string; verification: string; expiresAt: number; interval: number; nextPollAt: number; linked: boolean }

/** Where the person's browser comes back to this app once they signed in on the portal. */
export const DELIO_LINKED_PATH = "/delio-linked";
const LINK_NONCE = /^[A-Za-z0-9_-]{43}$/;

const REPORT_NOTE_MAX = 2000;
const REPORT_TRANSCRIPT_MAX = 200_000;

/** How long a Max or BYOK plan last seen by the portal keeps the person's own AI working while the portal is unreachable. */
const OWN_AI_GRACE_MS = 24 * 60 * 60_000;

export function createDelioAccount(deps: {
  config: () => AppConfig;
  save: (delio: AppConfig["delio"] | null) => void;
  label: () => string;
  /** This app's loopback address for DELIO_LINKED_PATH, when the person's browser runs on this computer; null elsewhere. */
  linkUrl?: () => string | null;
  env?: NodeJS.ProcessEnv;
  fetchImpl?: typeof fetch;
  now?: () => number;
}) {
  const fetchImpl = deps.fetchImpl ?? fetch;
  const now = deps.now ?? Date.now;
  let pending: PendingFlow | null = null;
  let flowVersion = 0;
  /** Set when the portal refused this app's token (revoked, expired or its account blocked): the app asks to connect again. */
  let tokenRefused = false;
  let lastOwnAi = 0;
  let credits: { key: string; at: number; view: DelioAccountView | null } | null = null;
  const connectionKey = (connection: DelioConnection) => `${connection.portal}/${connection.workspace}/${connection.token}`;
  const planGate = (deps.env ?? process.env)[DELIO_PLAN_GATE_ENV] === "1";

  async function post(url: string, body: unknown): Promise<{ status: number; body: Record<string, unknown> }> {
    const response = await fetchImpl(url, {
      method: "POST", headers: { "content-type": "application/json", accept: "application/json" }, body: JSON.stringify(body),
      redirect: "error", signal: AbortSignal.timeout(10_000),
    });
    const parsed = await response.json().catch(() => ({})) as Record<string, unknown>;
    return { status: response.status, body: parsed && typeof parsed === "object" ? parsed : {} };
  }

  /** `fromThisComputer`: the person asked from a window on this computer, whose browser can reach the loopback link. */
  async function start(portalRaw?: string, fromThisComputer = false): Promise<{ userCode: string; verification: string; expiresAt: number; codeNeeded: boolean }> {
    const portal = delioPortalOrigin(portalRaw || deps.env?.ODB_DELIO_ADMIN_URL || process.env.ODB_DELIO_ADMIN_URL || DEFAULT_DELIO_PORTAL);
    if (!portal) throw Object.assign(new Error("The Delio Admin address must be an HTTPS origin."), { status: 400 });
    const version = ++flowVersion;
    pending = null;
    tokenRefused = false;
    const linkUrl = fromThisComputer ? deps.linkUrl?.() ?? null : null;
    const answer = await post(`${portal}/api/device/start`, { label: deps.label(), ...(linkUrl ? { return_to: linkUrl } : {}) });
    if (version !== flowVersion) throw Object.assign(new Error("This connection attempt was replaced or cancelled."), { status: 409 });
    const { device_code: deviceCode, user_code: userCode, verification_uri_complete: verification, expires_in: expiresIn, interval } = answer.body;
    if (answer.status !== 200 || typeof deviceCode !== "string" || typeof userCode !== "string" || typeof verification !== "string" || !verification.startsWith(`${portal}/`)) {
      throw Object.assign(new Error("Delio Admin did not start the connection. Try again in a moment."), { status: 502 });
    }
    const seconds = typeof interval === "number" && interval > 0 ? interval : 3;
    const linked = Boolean(linkUrl) && answer.body.linked === true;
    pending = { portal, deviceCode, userCode, verification, expiresAt: now() + (typeof expiresIn === "number" ? expiresIn : 600) * 1000, interval: seconds * 1000, nextPollAt: 0, linked };
    return { userCode, verification, expiresAt: pending.expiresAt, codeNeeded: !linked };
  }

  /** The browser came back from the portal with a nonce: the app proves it holds the device code, then fetches its token. */
  async function linked(nonce: string): Promise<{ ok: boolean; portal: string | null }> {
    const flow = pending;
    if (!flow?.linked || !LINK_NONCE.test(nonce)) return { ok: false, portal: flow?.portal ?? null };
    const answer = await post(`${flow.portal}/api/device/confirm`, { device_code: flow.deviceCode, nonce }).catch(() => null);
    if (answer?.status !== 200 || pending !== flow) return { ok: false, portal: flow.portal };
    flow.nextPollAt = 0;
    const settled = await status();
    return { ok: settled.state === "connected", portal: flow.portal };
  }

  /** Where the connection stands; while a code waits, asks the portal at most once per its interval. */
  async function status(): Promise<{ state: "connected"; workspace: string; portal: string } | { state: "waiting"; userCode: string; verification: string; codeNeeded: boolean } | { state: "disconnected"; reason?: "denied" | "expired" }> {
    const connection = delioConnection(deps.config());
    if (connection && !pending) return { state: "connected", workspace: connection.workspace, portal: connection.portal };
    if (!pending) return tokenRefused ? { state: "disconnected", reason: "expired" } : { state: "disconnected" };
    const flow = pending;
    if (flow.expiresAt <= now()) { pending = null; return { state: "disconnected", reason: "expired" }; }
    if (now() >= flow.nextPollAt) {
      flow.nextPollAt = now() + flow.interval;
      const answer = await post(`${flow.portal}/api/device/token`, { device_code: flow.deviceCode }).catch(() => null);
      if (pending !== flow) {
        if (pending) return { state: "waiting", userCode: pending.userCode, verification: pending.verification, codeNeeded: !pending.linked };
        const current = delioConnection(deps.config());
        return current ? { state: "connected", workspace: current.workspace, portal: current.portal } : { state: "disconnected" };
      }
      if (answer?.status === 200 && typeof answer.body.token === "string" && DEVICE_TOKEN.test(answer.body.token) && typeof answer.body.workspace === "string" && SLUG.test(answer.body.workspace)) {
        deps.save({ portal: flow.portal, workspace: answer.body.workspace, token: answer.body.token });
        pending = null;
        credits = null;
        const saved = delioConnection(deps.config());
        return saved ? { state: "connected", workspace: saved.workspace, portal: saved.portal } : { state: "disconnected" };
      }
      if (answer && (answer.body.error === "access_denied" || answer.body.error === "expired_token")) {
        pending = null;
        return { state: "disconnected", reason: answer.body.error === "access_denied" ? "denied" : "expired" };
      }
    }
    return { state: "waiting", userCode: pending.userCode, verification: pending.verification, codeNeeded: !pending.linked };
  }

  let reading: { key: string; promise: Promise<DelioAccountView | null> } | null = null;
  async function read(connection: NonNullable<ReturnType<typeof delioConnection>>): Promise<DelioAccountView | null> {
    let view: DelioAccountView | null = null;
    try {
      const response = await fetchImpl(`${connection.portal}/api/workspace/${connection.workspace}/account`, {
        headers: { authorization: `Bearer ${connection.token}`, accept: "application/json" }, redirect: "error", signal: AbortSignal.timeout(5_000),
      });
      if (response.status === 401 || response.status === 403) {
        const current = delioConnection(deps.config());
        if (current && connectionKey(current) === connectionKey(connection)) {
          tokenRefused = true;
          credits = null;
          deps.save(null);
        }
        return null;
      }
      const body = response.ok ? await response.json() as { workspace?: unknown; email?: unknown; credits?: unknown; usedThisMonth?: unknown; plan?: unknown; ownAi?: unknown; paymentVersion?: unknown; ambassador?: unknown; creditUsd?: unknown } : null;
      if (body && typeof body.credits === "number" && typeof body.usedThisMonth === "number") {
        const current = delioConnection(deps.config());
        if (!current || connectionKey(current) !== connectionKey(connection)) return null;
        const email = typeof body.email === "string" && body.email.includes("@") && body.email.length <= 320 ? body.email.trim() : deps.config().delio?.email;
        const workspace = typeof body.workspace === "string" && SLUG.test(body.workspace) ? body.workspace : connection.workspace;
        if (email !== deps.config().delio?.email || workspace !== connection.workspace) deps.save({ ...deps.config().delio, portal: connection.portal, token: connection.token, workspace, ...(email ? { email } : {}) });
        view = { email: email ?? null, credits: body.credits, usedThisMonth: body.usedThisMonth, ...(typeof body.creditUsd === "number" && body.creditUsd > 0 ? { creditUsd: body.creditUsd } : {}), plan: typeof body.plan === "string" ? body.plan : null, ownAi: body.ownAi === true, ...(body.ambassador === true ? { ambassador: true } : {}),
          ...(Number.isSafeInteger(body.paymentVersion) && (body.paymentVersion as number) >= 0 ? { paymentVersion: body.paymentVersion as number } : {}) };
      }
    } catch { view = null; }
    const current = delioConnection(deps.config());
    if (!current || current.token !== connection.token || current.portal !== connection.portal) return null;
    credits = { key: connectionKey(current), at: now(), view };
    return view;
  }

  /** The account as last read: a reading older than a minute is answered at once and read again behind it, so no screen
   * waits on the portal. `fresh`: the person is back in the app, perhaps from paying, so a reading older than a few
   * seconds is read again before answering. */
  async function balance({ fresh = false }: { fresh?: boolean } = {}): Promise<DelioAccountView | null> {
    const connection = delioConnection(deps.config());
    if (!connection) return null;
    const key = connectionKey(connection);
    if (credits?.key !== key) credits = null;
    const age = credits ? now() - credits.at : Infinity;
    if (age < (fresh ? 5_000 : 60_000)) return credits!.view;
    if (!reading || reading.key !== key) {
      const next = { key, promise: Promise.resolve(null) as Promise<DelioAccountView | null> };
      next.promise = read(connection).finally(() => { if (reading === next) reading = null; });
      reading = next;
    }
    return credits && !fresh ? credits.view : reading.promise;
  }

  /** Whether this app may run AI other than Delio's: always without the plan gate, else only on a Max or BYOK plan. */
  async function ownAiAllowed(): Promise<boolean> {
    if (!planGate) return true;
    const account = await balance();
    if (account) {
      lastOwnAi = account.ownAi ? now() : 0;
      return account.ownAi;
    }
    // The portal cannot be reached: a plan seen allowing it a little while ago still does, so a short outage stops nobody.
    return lastOwnAi > 0 && now() - lastOwnAi < OWN_AI_GRACE_MS;
  }

  async function ownAiVisible(): Promise<boolean> {
    if (!planGate) return true;
    if (!delioConnection(deps.config())) return false;
    const account = await balance();
    return account === null || account.ownAi;
  }

  /** Refuses a turn on an engine other than Delio's when the plan does not include the customer's own AI. */
  async function assertOwnAi(instanceId: string): Promise<void> {
    if (instanceId === DELIO_INSTANCE || !planGate) return;
    const account = await balance();
    if (!account && await ownAiAllowed()) return;
    if (!account) throw Object.assign(new Error("Your Deliobot account could not be verified. Try again in a moment."), { status: 503, code: "account_unavailable" });
    if (account.ownAi) { lastOwnAi = now(); return; }
    throw Object.assign(new Error(OWN_AI_REFUSAL), { status: 402, code: "plan_required" });
  }

  /** Sends a problem report the person chose to send: their note and the conversation they named, with secrets masked.
   * Security: nothing leaves this computer unless the person presses Send in the report dialog. */
  async function report(input: { note: string; transcript: string; bot: string; appVersion: string; platform: string }): Promise<"sent" | "not-connected" | "too-many" | "failed"> {
    const connection = delioConnection(deps.config());
    if (!connection) return "not-connected";
    try {
      const response = await fetchImpl(`${connection.portal}/api/workspace/${connection.workspace}/report`, {
        method: "POST", redirect: "error", signal: AbortSignal.timeout(20_000),
        headers: { authorization: `Bearer ${connection.token}`, "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ ...input, note: redactSecretsInText(input.note).slice(0, REPORT_NOTE_MAX), transcript: redactSecretsInText(input.transcript).slice(-REPORT_TRANSCRIPT_MAX) }),
      });
      await response.body?.cancel().catch(() => undefined);
      return response.ok ? "sent" : response.status === 429 ? "too-many" : "failed";
    } catch { return "failed"; }
  }

  /** Sends a promo code the person typed to the portal for this app's workspace, then reads the account again so its plan and credits show. */
  async function redeemPromo(code: string): Promise<{ status: number; ok: boolean; message: string }> {
    const connection = delioConnection(deps.config());
    if (!connection) return { status: 409, ok: false, message: "not-connected" };
    try {
      const response = await fetchImpl(`${connection.portal}/api/workspace/${connection.workspace}/promo`, {
        method: "POST", redirect: "error", signal: AbortSignal.timeout(15_000),
        headers: { authorization: `Bearer ${connection.token}`, "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ code: code.trim().slice(0, 40) }),
      });
      const body = await response.json().catch(() => null) as { message?: unknown; error?: { message?: unknown } } | null;
      const message = response.ok ? body?.message : body?.error?.message;
      if (response.ok) await balance({ fresh: true });
      return { status: response.ok ? 200 : response.status === 401 || response.status === 429 ? response.status : 400, ok: response.ok, message: typeof message === "string" ? message.slice(0, 300) : "" };
    } catch {
      return { status: 502, ok: false, message: "" };
    }
  }

  return {
    start, linked, status, balance, ownAiAllowed, ownAiVisible, assertOwnAi, planGate, report, redeemPromo,
    /** Forgets the account here and revokes this app's token on the portal, so a copied token stops working too. */
    async disconnect() {
      const connection = delioConnection(deps.config());
      flowVersion += 1;
      pending = null;
      credits = null;
      deps.save(null);
      if (!connection) return;
      await fetchImpl(`${connection.portal}/api/workspace/${connection.workspace}/account`, {
        method: "DELETE", headers: { authorization: `Bearer ${connection.token}` }, redirect: "error", signal: AbortSignal.timeout(5_000),
      }).catch(() => undefined);
    },
  };
}

/** Before a turn on a plan without the customer's own AI: a bot on another engine moves to Delio's, the engine the plan
 * pays for, and a turn that still names another engine is refused. */
export function delioPlanTurnsFor(deps: {
  account: Pick<ReturnType<typeof createDelioAccount>, "ownAiAllowed" | "assertOwnAi">;
  bot: (botId: string, threadId: string) => { modelSelection: ModelSelection } | null | undefined;
  useDelio: (botId: string, selection: ModelSelection) => unknown;
}) {
  return {
    async before(botId: string, threadId: string): Promise<void> {
      const current = deps.bot(botId, threadId);
      if (!current || current.modelSelection.instanceId === DELIO_INSTANCE || await deps.account.ownAiAllowed()) return;
      try { await deps.account.assertOwnAi(current.modelSelection.instanceId); }
      catch (error) { if ((error as { code?: string }).code !== "plan_required") throw error; }
      deps.useDelio(botId, { instanceId: DELIO_INSTANCE, model: "auto" });
      await deps.account.assertOwnAi(deps.bot(botId, threadId)?.modelSelection.instanceId ?? current.modelSelection.instanceId);
    },
  };
}
