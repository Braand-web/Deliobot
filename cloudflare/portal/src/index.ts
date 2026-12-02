// Deliobot's customers' portal on Cloudflare: one Durable Object holds the portal and its SQLite database, every request
// goes through it, and an alarm runs the once-a-minute billing sweep and the Composio broker's hourly one.
import { DurableObject, WorkerEntrypoint } from "cloudflare:workers";

import "./fetch-redirects.ts";

import { createAdminApp, type AdminApp } from "../../../apps/admin/src/app.ts";
import type { SiteBucket } from "../../../apps/admin/src/app-hosting.ts";
import { cloudflareSaas, type DomainSettings } from "../../../apps/admin/src/app-domains.ts";
import { portalSettings } from "../../../apps/admin/src/env-config.ts";
import { serveFetch } from "../../../apps/admin/src/fetch-adapter.ts";
import { catalog } from "../../../apps/admin/src/plans.ts";
import { diagnose, diagnosticsAllowed } from "./diagnostics.ts";
import { handleSetup, SETTINGS_KEY, SETUP_DONE_KEY, SETUP_FIELDS, SETUP_OPENED_KEY, tokenDigest } from "./setup.ts";
import { durableObjectDatabase } from "../../../apps/admin/src/sql.ts";
import type { VisitInput } from "../../../apps/admin/src/traffic.ts";
import { AdminStore } from "../../../apps/admin/src/store.ts";
import curious from "../../../src/assets/delio-steel/cursor.curious-88.webp";
import happy from "../../../src/assets/delio-steel/cursor.happy-88.webp";
import idle from "../../../src/assets/delio-steel/cursor-88.webp";
import sad from "../../../src/assets/delio-steel/cursor.sad-88.webp";

interface Env extends Record<string, unknown> {
  PORTAL: DurableObjectNamespace<Portal>;
  /** The bucket the sites Worker serves published apps from. */
  SITES?: R2Bucket;
  COMPOSIO_SWEEP?: { run(): Promise<void> };
}

const SWEEP_MS = 60_000;
const COMPOSIO_SWEEP_MS = 3_600_000;
const COMPOSIO_SWEPT_KEY = "composio-swept-at";
const ASSETS = new Map<string, Uint8Array>([
  ["/assets/delio-idle.webp", new Uint8Array(idle)], ["/assets/delio-happy.webp", new Uint8Array(happy)],
  ["/assets/delio-sad.webp", new Uint8Array(sad)], ["/assets/delio-curious.webp", new Uint8Array(curious)],
]);

/** Custom domains stay off until the operator gives the portal a Cloudflare token allowed to edit the zone's custom hostnames. */
function domainSettings(env: Record<string, unknown>): { domains?: DomainSettings } {
  const { DELIO_SAAS_ZONE_ID: zoneId, DELIO_SAAS_TOKEN: token, DELIO_SAAS_TARGET: target, DELIO_SITES_SUFFIX: ownSuffix } = env;
  return typeof zoneId === "string" && zoneId && typeof token === "string" && token && typeof target === "string" && target && typeof ownSuffix === "string"
    ? { domains: { saas: cloudflareSaas({ zoneId, token, fallbackOrigin: target }), target, ownSuffix } } : {};
}

function r2Sites(bucket: R2Bucket): SiteBucket {
  return {
    has: async (key) => (await bucket.head(key)) !== null,
    put: async (key, bytes, contentType) => { await bucket.put(key, bytes, contentType ? { httpMetadata: { contentType } } : undefined); },
    delete: async (key) => { await bucket.delete(key); },
  };
}

const unavailable = () => new Response(
  "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><title>Deliobot</title>" +
  "<body style='font:16px system-ui;display:grid;place-items:center;min-height:90vh;text-align:center'><div><h1>Bientôt disponible</h1>" +
  "<p>Les inscriptions ouvrent très prochainement. <a href='https://deliobot.fun'>Retour à deliobot.fun</a></p></div>",
  { status: 503, headers: { "content-type": "text/html; charset=utf-8", "retry-after": "3600" } });

/** The operators' console answers only on its own host, a customer's portal never serves it. */
function consoleHost(env: Env): string | null {
  return typeof env.DELIO_ADMIN_CONSOLE_URL === "string" && env.DELIO_ADMIN_CONSOLE_URL ? new URL(env.DELIO_ADMIN_CONSOLE_URL).host : null;
}

export class Portal extends DurableObject<Env> {
  private app: AdminApp | null = null;
  private operatorsConsole: { host: string; app: AdminApp } | null = null;
  private stored: Record<string, string> = {};
  private setupDone = false;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    void ctx.blockConcurrencyWhile(async () => {
      this.stored = (await ctx.storage.get<Record<string, string>>(SETTINGS_KEY)) ?? {};
      const token = typeof env.SETUP_TOKEN === "string" ? env.SETUP_TOKEN : "";
      this.setupDone = Boolean(token) && (await ctx.storage.get<string>(SETUP_DONE_KEY)) === await tokenDigest(token);
      this.start();
      if (this.app && !(await ctx.storage.getAlarm())) await ctx.storage.setAlarm(Date.now() + SWEEP_MS);
    });
  }

  private baseEnv(): Record<string, string> {
    return Object.fromEntries(Object.entries(this.env).filter(([name, value]) => typeof value === "string" && name !== "SETUP_TOKEN")) as Record<string, string>;
  }

  /** The keys the operators' console sets: shown only as set or not and their last four characters, saved over the setup page's. */
  private keyStore() {
    return {
      fields: SETUP_FIELDS.filter((field) => field.name !== "DELIO_ADMIN_OPERATORS").map((field) => ({ name: field.name, label: field.label, secret: field.secret })),
      status: () => {
        const merged = { ...this.baseEnv(), ...this.stored };
        return Object.fromEntries(SETUP_FIELDS.map((field) => [field.name, { set: Boolean(merged[field.name]), tail: field.secret ? (merged[field.name] ?? "").slice(-4) : "" }]));
      },
      save: async (values: Record<string, string>) => {
        const next = { ...this.stored };
        for (const [name, value] of Object.entries(values)) {
          if (!SETUP_FIELDS.some((field) => field.name === name) || name === "DELIO_ADMIN_OPERATORS") continue;
          if (value) next[name] = value; else delete next[name];
        }
        portalSettings({ ...this.baseEnv(), ...next });
        await this.ctx.storage.put(SETTINGS_KEY, next);
        this.stored = next;
        this.start();
      },
    };
  }

  /** Builds the portal from the Worker's settings, with those saved by the setup page on top. */
  private start(): void {
    try {
      const base = this.baseEnv();
      const settings = portalSettings({ ...base, ...this.stored, ...(base.DELIO_ADMIN_OPERATORS ? { DELIO_ADMIN_OPERATORS: base.DELIO_ADMIN_OPERATORS } : {}) });
      for (const warning of settings.warnings) console.warn(`delio-admin: ${warning}`);
      const store = new AdminStore({ db: durableObjectDatabase(this.ctx.storage), secret: Buffer.from(settings.secret ?? "") });
      this.app = createAdminApp({ store, publicUrl: settings.publicUrl, operators: settings.operators, mailer: settings.mailer, gateway: settings.gateway, gifts: settings.gifts, ambassadors: settings.ambassadors,
        payments: settings.payments, assets: ASSETS, waitUntil: work => this.ctx.waitUntil(work), ...(settings.signup ? { signup: settings.signup } : {}),
        ...(this.env.SITES && typeof base.DELIO_SITES_SUFFIX === "string" ? { sites: { bucket: r2Sites(this.env.SITES), suffix: base.DELIO_SITES_SUFFIX, ...domainSettings(base) } } : {}) });
      const consoleUrl = base.DELIO_ADMIN_CONSOLE_URL ? new URL(base.DELIO_ADMIN_CONSOLE_URL) : null;
      this.operatorsConsole = consoleUrl && settings.operators.size > 0 ? { host: consoleUrl.host, app: createAdminApp({ store, publicUrl: consoleUrl, keys: this.keyStore(),
        operators: settings.operators, mailer: settings.mailer, gateway: settings.gateway, payments: settings.payments, assets: ASSETS, console: true, waitUntil: work => this.ctx.waitUntil(work),
        ...(this.env.SITES && typeof base.DELIO_SITES_SUFFIX === "string" ? { sites: { bucket: r2Sites(this.env.SITES), suffix: base.DELIO_SITES_SUFFIX, ...domainSettings(base) } } : {}) }) } : null;
    } catch (error) {
      this.app = null;
      this.operatorsConsole = null;
      console.error(`delio-admin: not configured: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async fetch(request: Request): Promise<Response> {
    if (new URL(request.url).pathname === "/__diagnostics" && diagnosticsAllowed(request, this.env.DIAG_TOKEN)) {
      const orders = [...this.ctx.storage.sql.exec("SELECT id, kind, plan, cycle, amount, currency, status, session_id IS NOT NULL AS has_session, substr(checkout_url, 1, 30) AS checkout_host, created_at, paid_at FROM orders ORDER BY created_at DESC LIMIT 15")];
      const settings = { ...this.baseEnv(), ...this.stored };
      const latest = [...this.ctx.storage.sql.exec<{ session_id: string; checkout_url: string }>("SELECT session_id, checkout_url FROM orders WHERE session_id IS NOT NULL ORDER BY created_at DESC LIMIT 1")][0];
      return Response.json({ ...await diagnose(settings, String(this.env.DELIO_ADMIN_URL ?? ""), latest), orders }, { headers: { "cache-control": "no-store" } });
    }
    const host = new URL(request.url).host;
    if (host === consoleHost(this.env)) {
      if (!this.operatorsConsole) return new Response("Not found.", { status: 404 });
      return serveFetch(this.operatorsConsole.app, request, request.headers.get("cf-connecting-ip") ?? "unknown");
    }
    const setup = await handleSetup(request, {
      setupToken: typeof this.env.SETUP_TOKEN === "string" ? this.env.SETUP_TOKEN : undefined, done: this.setupDone, stored: this.stored, baseEnv: this.baseEnv(),
      openedAt: async () => {
        const digest = await tokenDigest(String(this.env.SETUP_TOKEN));
        const opened = await this.ctx.storage.get<{ digest: string; at: number }>(SETUP_OPENED_KEY);
        if (opened?.digest === digest) return opened.at;
        const at = Date.now();
        await this.ctx.storage.put(SETUP_OPENED_KEY, { digest, at });
        return at;
      },
      save: async (settings) => {
        await this.ctx.storage.put(SETTINGS_KEY, settings);
        await this.ctx.storage.put(SETUP_DONE_KEY, await tokenDigest(String(this.env.SETUP_TOKEN)));
        this.stored = settings;
        this.setupDone = true;
        this.start();
        if (this.app && !(await this.ctx.storage.getAlarm())) await this.ctx.storage.setAlarm(Date.now() + SWEEP_MS);
      },
    });
    if (setup) return setup;
    if (!this.app && new URL(request.url).pathname === "/api/public/plans") {
      const rate = Number(this.env.DELIO_ADMIN_XOF_PER_USD);
      return Response.json(catalog(rate > 0 ? rate : undefined), { headers: { "access-control-allow-origin": "*", "cache-control": "public, max-age=300" } });
    }
    if (!this.app) return unavailable();
    return serveFetch(this.app, request, request.headers.get("cf-connecting-ip") ?? "unknown");
  }

  recordVisits(visits: VisitInput[]): number {
    return this.app?.recordVisits(Array.isArray(visits) ? visits : []) ?? 0;
  }

  async alarm(): Promise<void> {
    try { await this.app?.sweep(); } catch (error) { console.error("delio-admin: billing sweep failed", error); }
    await this.sweepComposio();
    await this.ctx.storage.setAlarm(Date.now() + SWEEP_MS);
  }

  private async sweepComposio(): Promise<void> {
    const now = Date.now();
    if (!this.env.COMPOSIO_SWEEP || now - ((await this.ctx.storage.get<number>(COMPOSIO_SWEPT_KEY)) ?? 0) < COMPOSIO_SWEEP_MS) return;
    await this.ctx.storage.put(COMPOSIO_SWEPT_KEY, now);
    try { await this.env.COMPOSIO_SWEEP.run(); } catch (error) { console.error("delio-apps: hourly sweep failed", error); }
  }
}

const portal = (env: Env) => env.PORTAL.get(env.PORTAL.idFromName("portal"));

/** The portal's pages people open, counted for the console's traffic and conversion figures. */
const COUNTED_PATHS = new Set(["/", "/login", "/signup", "/pay", "/billing", "/device"]);

function visitOf(request: Request, site: VisitInput["site"], kind: VisitInput["kind"]): VisitInput {
  const url = new URL(request.url);
  const cf = (request as Request & { cf?: { country?: string; city?: string } }).cf;
  return { site, kind, path: url.pathname, referrer: request.headers.get("referer"), utmSource: url.searchParams.get("utm_source"),
    ip: request.headers.get("cf-connecting-ip") ?? "", userAgent: request.headers.get("user-agent") ?? "", country: cf?.country ?? null, city: cf?.city ?? null };
}

/** Lets the site's Worker report its page views over a service binding; nothing else can reach it. */
export class TrafficIntake extends WorkerEntrypoint<Env> {
  async record(visits: VisitInput[]): Promise<number> {
    return portal(this.env).recordVisits(visits.slice(0, 50));
  }
}

/** Account and console pages are for signed-in people, not search results: every answer here says so. */
async function unindexed(response: Response): Promise<Response> {
  const headers = new Headers(response.headers);
  headers.set("x-robots-tag", "noindex, nofollow");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const purpose = request.headers.get("sec-purpose") ?? request.headers.get("purpose") ?? "";
    if (request.method === "GET" && COUNTED_PATHS.has(url.pathname) && url.host !== consoleHost(env) && !/prefetch/i.test(purpose)) {
      ctx.waitUntil(portal(env).recordVisits([visitOf(request, "compte", "view")]).catch(() => 0));
    }
    if (url.pathname === "/robots.txt") return new Response("User-agent: *\nDisallow: /\n", { headers: { "content-type": "text/plain; charset=utf-8" } });
    return unindexed(await portal(env).fetch(request));
  },
} satisfies ExportedHandler<Env>;
