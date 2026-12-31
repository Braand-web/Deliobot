import { createHmac, randomBytes } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { createAdminApp } from "./app.ts";
import type { MailMessage } from "./mail.ts";
import { priceIn } from "./plans.ts";
import { verifySasPayWebhook } from "./saspay.ts";
import { AdminStore } from "./store.ts";
import { nodeDatabase } from "./sql-node.ts";
import { operatorConsole } from "./test-console.ts";

const SECRET = "whsec_test_secret";
const DAY = 24 * 60 * 60_000;
const cleanups: Array<() => void | Promise<void>> = [];
afterEach(async () => { for (const cleanup of cleanups.splice(0).reverse()) await cleanup(); });

/** A SasPay stand-in: checkout sessions the test marks paid, and every request it got. */
function fakeSasPay(options: { beforeStatus?: () => Promise<void>; chatCost?: number } = {}) {
  const sessions = new Map<string, { status: string; body: Record<string, unknown> }>();
  const calls: Array<{ url: string; method: string; auth: string | null; body: unknown }> = [];
  let next = 0;
  const fetchImpl = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(String(input));
    const body = init?.body ? JSON.parse(String(init.body)) as Record<string, unknown> : undefined;
    calls.push({ url: url.href, method: init?.method ?? "GET", auth: new Headers(init?.headers).get("authorization"), body });
    if (url.pathname === "/api/v1/checkout-sessions/" && init?.method === "POST") {
      const id = `cs_${++next}`;
      sessions.set(id, { status: "PENDING", body: body! });
      return Response.json({ success: true, data: { id, checkout_url: `https://pay.saspay.me/checkout/${id}`, status: "PENDING" }, code: 201 }, { status: 201 });
    }
    const status = /^\/api\/v1\/checkout-sessions\/([^/]+)\/status\/$/.exec(url.pathname);
    if (status) {
      await options.beforeStatus?.();
      return Response.json({ success: true, data: { id: status[1], status: sessions.get(status[1]!)?.status ?? "PENDING" } });
    }
    if (url.host === "openrouter.test" && url.pathname === "/api/v1/chat/completions") {
      const events = [
        { choices: [{ delta: { content: "Bon" } }] },
        { choices: [], usage: { prompt_tokens: 10, completion_tokens: 2, cost: options.chatCost ?? 0.01 } },
      ].map((event) => `data: ${JSON.stringify(event)}\n\n`).join("") + "data: [DONE]\n\n";
      return new Response(events, { headers: { "content-type": "text/event-stream" } });
    }
    return new Response("{}", { status: 404 });
  }) as typeof fetch;
  return { fetchImpl, sessions, calls, pay: (id: string) => { sessions.get(id)!.status = "PAID"; } };
}

async function portal(saspay: ReturnType<typeof fakeSasPay>, clock: { now: number }) {
  const dir = mkdtempSync(join(tmpdir(), "delio-payments-"));
  const store = new AdminStore({ db: nodeDatabase(join(dir, "admin.db")), secret: randomBytes(32), now: () => clock.now });
  const mail: MailMessage[] = [];
  const server: Server = createServer();
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  cleanups.push(() => new Promise<void>((done) => server.close(() => { store.close(); rmSync(dir, { recursive: true, force: true }); done(); })));
  const app = createAdminApp({ store, publicUrl: new URL(origin), operators: new Set(["ops@delio.test"]), mailer: { send: async (message) => void mail.push(message) },
    fetchImpl: saspay.fetchImpl, now: () => clock.now,
    gateway: { openrouterKey: "sk-or", openrouterUrl: "https://openrouter.test/api/v1" },
    payments: { saspayKey: "sk_test_operator", webhookSecret: SECRET, currency: "XOF", apiUrl: "https://saspay.test/api/v1" } });
  server.on("request", app);
  let cookie = "";
  const post = async (path: string, form: Record<string, string>) => {
    const response = await fetch(new URL(path, origin), { method: "POST", redirect: "manual", body: new URLSearchParams(form).toString(),
      headers: { origin, "content-type": "application/x-www-form-urlencoded", ...(cookie ? { cookie } : {}) } });
    const set = response.headers.getSetCookie()[0];
    if (set) cookie = set.split(";")[0]!;
    return response;
  };
  const get = (path: string) => fetch(new URL(path, origin), { redirect: "manual", headers: cookie ? { cookie } : {} });
  const signIn = async (email: string) => {
    cookie = "";
    await post("/login", { email, next: "/" });
    const code = /Deliobot est (\d{4}) (\d{4})/.exec(mail.at(-1)!.text)!;
    await post("/login/verify", { email, code: code[1]! + code[2]!, next: "/" });
  };
  const ops = await operatorConsole({ store, operators: new Set(["ops@delio.test"]), mailer: { send: async (message) => void mail.push(message) }, now: () => clock.now }, mail);
  cleanups.push(ops.close);
  await ops.post("/workspaces", { slug: "acme", name: "Acme", tenantUrl: "https://acme.example.test", ownerEmail: "boss@acme.test" });
  const token = /odb_workspace_[A-Za-z0-9_-]{43}/.exec(await (await ops.post("/billing/token", { workspace: "acme" })).text())![0];
  await signIn("boss@acme.test");
  const webhook = (event: unknown, options: { secret?: string; age?: number } = {}) => {
    const body = JSON.stringify(event);
    const timestamp = String(Math.floor(clock.now / 1000) - (options.age ?? 0));
    const signature = createHmac("sha256", options.secret ?? SECRET).update(`${timestamp}.${body}`).digest("hex");
    return fetch(new URL("/api/saspay/webhook", origin), { method: "POST", body, headers: { "content-type": "application/json", "x-webhook-signature": signature, "x-webhook-timestamp": timestamp, "x-webhook-event": "transaction.success" } });
  };
  const account = async () => (await fetch(new URL("/api/workspace/acme/account", origin), { headers: { authorization: `Bearer ${token}` } })).json() as Promise<{ credits: number; gateway: boolean; media: boolean; plan: string | null; paymentVersion: number }>;
  const chat = () => fetch(new URL("/api/gateway/acme/openrouter/v1/chat/completions", origin), { method: "POST", body: "{}", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" } });
  const image = () => fetch(new URL("/api/gateway/acme/fal/fal-ai/flux/schnell", origin), { method: "POST", body: "{}", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" } });
  /** Writes a subscription directly, the way a legacy BYOK subscriber's row looks. */
  const grantPlan = (plan: string, days = 30) => {
    store.db.prepare(`INSERT INTO subscriptions (workspace, plan, cycle, period_end, reminded, monthly_credits, next_grant_at, grants_left, origin_order, started_at)
      VALUES ('acme', ?, 'month', ?, 0, 0, NULL, 0, NULL, ?)
      ON CONFLICT (workspace) DO UPDATE SET plan = excluded.plan, cycle = 'month', period_end = excluded.period_end, reminded = 0`)
      .run(plan, clock.now + days * DAY, clock.now);
  };
  return { post, get, webhook, account, chat, image, mail, sweep: () => app.sweep(), signIn, grantPlan,
    subscription: () => store.db.prepare("SELECT plan, cycle, period_end AS periodEnd FROM subscriptions WHERE workspace = 'acme'").get() };
}

describe("SasPay webhook signature", () => {
  it("accepts SasPay's HMAC of timestamp and body, and refuses another secret, another body or an old delivery", () => {
    const now = 1_800_000_000_000;
    const body = Buffer.from('{"event":"transaction.success","data":{"id":"t1"}}');
    const timestamp = String(now / 1000);
    const signature = createHmac("sha256", SECRET).update(`${timestamp}.${body}`).digest("hex");
    expect(verifySasPayWebhook(body, { signature, timestamp }, SECRET, now)).toBe(true);
    expect(verifySasPayWebhook(body, { signature, timestamp }, "other", now)).toBe(false);
    expect(verifySasPayWebhook(Buffer.from(`${body} `), { signature, timestamp }, SECRET, now)).toBe(false);
    expect(verifySasPayWebhook(body, { signature, timestamp }, SECRET, now + 301_000)).toBe(false);
    expect(verifySasPayWebhook(body, { timestamp }, SECRET, now)).toBe(false);
  });

  it("charges dollar prices in CFA francs at the operator's rate, rounded up to a whole franc", () => {
    expect(priceIn(5, "XOF")).toBe("3000.00");
    expect(priceIn(1.5, "XAF", 607)).toBe("911.00");
    expect(priceIn(49, "USD")).toBe("49.00");
  });
});

describe("plans paid through SasPay", () => {
  it("serves an active Max account while an abandoned checkout's status is stalled", async () => {
    let stall = false;
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    const saspay = fakeSasPay({ beforeStatus: () => stall ? gate : Promise.resolve() });
    const clock = { now: Date.now() };
    const target = await portal(saspay, clock);
    await target.post("/billing/checkout", { workspace: "acme", kind: "plan", plan: "max", cycle: "year" });
    saspay.pay("cs_1");
    expect(await target.account()).toMatchObject({ plan: "max", ownAi: true });
    await target.post("/billing/checkout", { workspace: "acme", kind: "topup", topup: "small" });
    clock.now += 5_001;
    stall = true;
    try {
      const read = await Promise.race([target.account(), new Promise<never>((_resolve, reject) => setTimeout(() => reject(new Error("account blocked by SasPay")), 1500))]);
      expect(read).toMatchObject({ plan: "max", ownAi: true, paymentVersion: 1 });
    } finally { release(); }
  });

  it("refreshes billing after a late payment without a webhook or a checkout return, and credits it once", async () => {
    const clock = { now: Date.now() };
    const saspay = fakeSasPay();
    const target = await portal(saspay, clock);
    const before = await target.get("/billing?workspace=acme");
    expect(before.status).toBe(303);
    expect(before.headers.get("location")).toBe("opendeliobot://cloud");
    expect(await before.text()).not.toContain('action="/billing/checkout"');

    await target.post("/billing/checkout", { workspace: "acme", kind: "plan", plan: "trial" });
    expect(await (await target.get("/api/billing/status?workspace=acme")).json()).toEqual({ paymentVersion: 0, pending: true });
    clock.now += 5 * 60_000;
    saspay.pay("cs_1");
    const confirmed = await Promise.all(Array.from({ length: 4 }, () => target.get("/api/billing/status?workspace=acme").then(answer => answer.json())));
    expect(confirmed).toEqual(Array.from({ length: 4 }, () => ({ paymentVersion: 1, pending: false })));
    expect(await target.account()).toMatchObject({ credits: 300, plan: "trial", paymentVersion: 1 });
    expect((await target.get("/billing?workspace=acme")).headers.get("location")).toBe("opendeliobot://cloud");
    await target.webhook({ event: "transaction.success", data: { id: "late-delivery" } });
    await target.sweep();
    expect(await target.account()).toMatchObject({ credits: 300, paymentVersion: 1 });
    expect(saspay.calls.filter(call => call.url.endsWith("/cs_1/status/"))).toHaveLength(2);
  });

  it("updates a connected app's account when checkout never returns", async () => {
    const clock = { now: Date.now() };
    const saspay = fakeSasPay();
    const target = await portal(saspay, clock);
    await target.post("/billing/checkout", { workspace: "acme", kind: "topup", topup: "small" });
    expect(await target.account()).toMatchObject({ credits: 0, paymentVersion: 0 });
    saspay.pay("cs_1");
    clock.now += 5_001;
    expect(await target.account()).toMatchObject({ credits: 4500, paymentVersion: 1 });
    expect(await target.account()).toMatchObject({ credits: 4500, paymentVersion: 1 });
  });

  it("only verifies the workspace the signed-in person is allowed to refresh", async () => {
    const clock = { now: Date.now() };
    const saspay = fakeSasPay();
    const target = await portal(saspay, clock);
    await target.post("/billing/checkout", { workspace: "acme", kind: "plan", plan: "trial" });
    await target.signIn("another@delio.test");
    await target.get("/pay?plan=pro");
    const other = (saspay.calls.at(-1)!.body as { metadata: { workspace: string } }).metadata.workspace;
    saspay.pay("cs_1");
    saspay.pay("cs_2");
    expect(await (await target.get(`/api/billing/status?workspace=${other}`)).json()).toEqual({ paymentVersion: 1, pending: false });
    expect(saspay.calls.filter(call => call.url.endsWith("/cs_1/status/"))).toHaveLength(0);
    expect((await target.get("/api/billing/status?workspace=acme")).status).toBe(403);
    await target.signIn("boss@acme.test");
    expect(await target.account()).toMatchObject({ credits: 300, paymentVersion: 1 });
  });

  it("keeps pending and failed payments uncredited and refuses another account's billing status", async () => {
    const clock = { now: Date.now() };
    const saspay = fakeSasPay();
    const target = await portal(saspay, clock);
    await target.post("/billing/checkout", { workspace: "acme", kind: "plan", plan: "pro" });
    expect(await (await target.get("/api/billing/status?workspace=acme")).json()).toEqual({ paymentVersion: 0, pending: true });
    expect(await target.account()).toMatchObject({ credits: 0, plan: null, paymentVersion: 0 });
    saspay.sessions.get("cs_1")!.status = "FAILED";
    clock.now += 5_001;
    expect(await (await target.get("/api/billing/status?workspace=acme")).json()).toEqual({ paymentVersion: 0, pending: false });
    const checked = saspay.calls.length;
    await target.signIn("outsider@delio.test");
    expect((await target.get("/api/billing/status?workspace=acme")).status).toBe(403);
    expect(saspay.calls).toHaveLength(checked);
    expect(await target.account()).toMatchObject({ credits: 0, plan: null, paymentVersion: 0 });
  });

  it("runs the five-dollar trial once, credits it on a signed webhook only once, then sells and renews Pro by the month", async () => {
    const clock = { now: Date.now() };
    const saspay = fakeSasPay();
    const target = await portal(saspay, clock);

    const trial = await target.post("/billing/checkout", { workspace: "acme", kind: "plan", plan: "trial" });
    expect(trial.status).toBe(303);
    expect(trial.headers.get("location")).toBe("https://pay.saspay.me/checkout/cs_1");
    const created = saspay.calls[0]!;
    expect(created.auth).toBe("Bearer sk_test_operator");
    expect(created.body).toMatchObject({ amount: "3000.00", currency: "XOF", customer_email: "boss@acme.test", metadata: { workspace: "acme" } });
    expect(String((created.body as { return_url: string }).return_url)).toMatch(/\/billing\/return\?order=ord_/);

    expect((await target.webhook({ event: "transaction.success", data: { id: "t1" } }, { secret: "forged" })).status).toBe(403);
    expect((await target.webhook({ event: "transaction.success", data: { id: "t1" } }, { age: 600 })).status).toBe(403);
    expect((await target.webhook({ event: "transaction.success", data: { id: "t1" } })).status, "signed, but SasPay still says pending").toBe(200);
    expect((await target.account()).credits).toBe(0);

    saspay.pay("cs_1");
    expect((await target.webhook({ event: "transaction.success", data: { id: "t2" } })).status).toBe(200);
    expect((await target.account()).credits).toBe(300);
    await target.webhook({ event: "transaction.success", data: { id: "t3" } });
    expect((await target.account()).credits, "a second confirmation changes nothing").toBe(300);
    expect(target.subscription()).toMatchObject({ plan: "trial" });
    expect((await target.post("/billing/checkout", { workspace: "acme", kind: "plan", plan: "trial" })).status, "one trial per account and workspace").toBe(409);

    const pro = await target.post("/billing/checkout", { workspace: "acme", kind: "plan", plan: "pro", cycle: "month" });
    expect(saspay.calls.at(-1)!.body, "49 USD at 600 francs").toMatchObject({ amount: "29400.00" });
    saspay.pay("cs_2");
    const order = /order=(ord_[^&"]+)/.exec(String((saspay.calls.at(-1)!.body as { return_url: string }).return_url))![1];
    expect(new URL(pro.headers.get("location")!).pathname).toBe("/checkout/cs_2");
    const returned = await (await target.get(`/billing/return?order=${order}`)).text();
    expect(returned, "the return confirms with SasPay, says so, and offers the app").toContain("Paiement reçu");
    expect(returned).toContain('href="opendeliobot://cloud"');
    expect((await target.account()).credits).toBe(5800);
    expect(target.subscription()).toMatchObject({ plan: "pro", cycle: "month" });

    await target.post("/billing/checkout", { workspace: "acme", kind: "plan", plan: "pro", cycle: "month" });
    saspay.pay("cs_3");
    await target.sweep();
    expect((await target.account()).credits, "the sweep confirms payments whose webhook never came").toBe(11300);
    expect(target.subscription(), "a renewal adds 30 days after the current period").toMatchObject({ periodEnd: clock.now + 60 * DAY });
  });

  it("retires the external pricing page and sends its legacy address to the app", async () => {
    const target = await portal(fakeSasPay(), { now: Date.now() });
    const response = await target.get("/billing?workspace=acme");
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("opendeliobot://cloud");
    expect(await response.text()).not.toContain("Choisir");
  });

  it("sells a year for the price of eleven months and grants its credits month by month", async () => {
    const clock = { now: Date.now() };
    const saspay = fakeSasPay();
    const target = await portal(saspay, clock);
    await target.post("/billing/checkout", { workspace: "acme", kind: "plan", plan: "starter", cycle: "year" });
    expect(saspay.calls.at(-1)!.body).toMatchObject({ amount: "99000.00", description: "Deliobot Starter · 1 an" });
    saspay.pay("cs_1");
    await target.sweep();
    expect((await target.account()).credits).toBe(1300);

    clock.now += 29 * DAY;
    await target.sweep();
    expect((await target.account()).credits, "the next month has not begun").toBe(1300);
    clock.now += 1 * DAY;
    await target.sweep();
    expect((await target.account()).credits).toBe(2600);

    clock.now += 400 * DAY;
    await target.sweep();
    expect((await target.account()).credits, "twelve months, then nothing more").toBe(12 * 1300);
    expect((await target.account()).gateway, "the year is over and the credits stay spendable (D1)").toBe(true);
  });

  it("reminds at 7 days, 3 days and the last day of a period, each stage once", async () => {
    const clock = { now: Date.now() };
    const saspay = fakeSasPay();
    const target = await portal(saspay, clock);
    await target.post("/billing/checkout", { workspace: "acme", kind: "plan", plan: "pro" });
    saspay.pay("cs_1");
    await target.sweep();
    const count = () => target.mail.filter((message) => message.subject.includes("se termine bientôt")).length;

    clock.now += 22 * DAY;
    await target.sweep();
    expect(count(), "8 days left: nothing yet").toBe(0);
    clock.now += 1 * DAY;
    await target.sweep();
    expect(count(), "7 days left: the first reminder").toBe(1);
    await target.sweep();
    expect(count(), "the 7-day reminder is sent once").toBe(1);
    clock.now += 4 * DAY;
    await target.sweep();
    expect(count(), "3 days left: the second reminder").toBe(2);
    clock.now += 2.5 * DAY;
    await target.sweep();
    expect(count(), "the last day: the third reminder").toBe(3);
  });

  it("warns the admins once when the balance falls to 20 % of the month's credits", async () => {
    const clock = { now: Date.now() };
    const saspay = fakeSasPay({ chatCost: 2.2 });
    const target = await portal(saspay, clock);
    await target.post("/billing/checkout", { workspace: "acme", kind: "plan", plan: "pro" });
    saspay.pay("cs_1");
    await target.sweep();
    const count = () => target.mail.filter((message) => message.subject.includes("peu de crédits")).length;
    for (let i = 0; i < 4; i++) await target.chat();
    expect(await target.account()).toMatchObject({ credits: 1100 });
    expect(count(), "4 400 credits spent of 5 500: not below 20 % yet").toBe(0);
    await target.sweep();
    expect(count()).toBe(1);
    expect(target.mail.filter((message) => message.subject.includes("peu de crédits")).map((message) => message.to)).toEqual(["boss@acme.test"]);
    await target.sweep();
    expect(count(), "the low-balance warning is sent once per period").toBe(1);
  });

  it("reminds admins before a period ends, keeps a week of grace, then leaves the credits usable (D1); BYOK never spends Deliobot credits", async () => {
    const clock = { now: Date.now() };
    const saspay = fakeSasPay();
    const target = await portal(saspay, clock);
    await target.post("/billing/checkout", { workspace: "acme", kind: "plan", plan: "pro" });
    saspay.pay("cs_1");
    await target.sweep();
    expect((await target.account()).gateway).toBe(true);

    clock.now += 28 * DAY;
    await target.sweep();
    expect(target.mail.filter((message) => message.subject.includes("se termine bientôt")).map((message) => message.to)).toEqual(["boss@acme.test"]);
    await target.sweep();
    expect(target.mail.filter((message) => message.subject.includes("se termine bientôt")), "once per period").toHaveLength(1);

    clock.now += 5 * DAY;
    expect((await target.account()).gateway, "inside the grace week").toBe(true);
    clock.now += 7 * DAY;
    expect((await target.account()).gateway, "after the grace, the balance still buys text (D1)").toBe(true);
    expect((await target.chat()).status, "the workspace still has credits to spend").toBe(200);

    await target.signIn("boss@acme.test");
    target.grantPlan("byok");
    expect((await target.chat()).status, "BYOK uses the workspace's own keys").toBe(402);
    expect((await target.account()).media, "BYOK still makes images, video and music in credits").toBe(true);
    const image = await target.image();
    expect(await image.json()).not.toMatchObject({ error: { code: "plan_inactive" } });
  });

  it("no longer sells BYOK: a new purchase is refused, its subscriber keeps and renews it", async () => {
    const clock = { now: Date.now() };
    const saspay = fakeSasPay();
    const target = await portal(saspay, clock);
    const refused = await target.post("/billing/checkout", { workspace: "acme", kind: "plan", plan: "byok" });
    expect(refused.status, "a new BYOK purchase is refused").toBe(409);
    expect(await refused.text()).toContain("plus vendue");

    target.grantPlan("byok");
    const renewal = await target.post("/billing/checkout", { workspace: "acme", kind: "plan", plan: "byok" });
    expect(renewal.status, "its subscriber renews BYOK").toBe(303);
    expect(saspay.calls.at(-1)!.body).toMatchObject({ description: "Deliobot BYOK · 1 mois" });
  });

  it("sells top-ups priced in dollars and charged in CFA francs, credited once SasPay confirms them", async () => {
    const clock = { now: Date.now() };
    const saspay = fakeSasPay();
    const target = await portal(saspay, clock);
    await target.post("/billing/checkout", { workspace: "acme", kind: "topup", topup: "small" });
    expect(saspay.calls.at(-1)!.body).toMatchObject({ amount: "12000.00", currency: "XOF" });
    saspay.pay("cs_1");
    await target.sweep();
    expect((await target.account()).credits).toBe(4500);
  });

  it("opens SasPay's checkout in one click from the site or the app, signing in first and making a newcomer's workspace", async () => {
    const clock = { now: Date.now() };
    const saspay = fakeSasPay();
    const target = await portal(saspay, clock);
    const own = await target.get("/pay?workspace=acme&plan=pro&cycle=year");
    expect(own.status).toBe(303);
    expect(own.headers.get("location")).toBe("https://pay.saspay.me/checkout/cs_1");
    expect(saspay.calls.at(-1)!.body).toMatchObject({ currency: "XOF", metadata: { workspace: "acme" } });
    expect((await target.get("/pay?topup=small")).headers.get("location")).toBe("https://pay.saspay.me/checkout/cs_2");

    await target.signIn("new@delio.test");
    const fresh = await target.get("/pay?plan=trial");
    expect(fresh.headers.get("location")).toBe("https://pay.saspay.me/checkout/cs_3");
    expect(saspay.calls.at(-1)!.body).toMatchObject({ customer_email: "new@delio.test", metadata: { workspace: expect.stringMatching(/^me-/) } });
    expect(saspay.calls.at(-1)!.body, "no country is imposed: SasPay offers every country it serves").not.toHaveProperty("country");
  });

  it("tells someone signed in with another address whose workspace it is, and switches address back to the same page", async () => {
    const clock = { now: Date.now() };
    const target = await portal(fakeSasPay(), clock);
    await target.signIn("someone-else@delio.test");
    for (const path of ["/billing?workspace=acme&plan=trial", "/pay?workspace=acme&plan=pro"]) {
      const answer = await target.get(path);
      expect(answer.status).toBe(403);
      const html = await answer.text();
      expect(html).toContain("Cet espace appartient à une autre adresse");
      expect(html).toContain("someone-else@delio.test");
    }
    const out = await target.post("/logout", { next: "/billing?workspace=acme&plan=trial" });
    expect(out.headers.get("location")).toBe(`/login?next=${encodeURIComponent("/billing?workspace=acme&plan=trial")}`);
    expect((await target.post("/logout", {})).headers.get("location")).toBe("/login");
  });

  it("publishes the catalog in dollars with its franc prices; only Starter, Pro, Team and Max are listed for the site", async () => {
    const clock = { now: Date.now() };
    const target = await portal(fakeSasPay(), clock);
    const response = await target.get("/api/public/plans");
    expect(response.headers.get("access-control-allow-origin")).toBe("*");
    const body = await response.json() as { plans: Array<{ id: string; usd: number; usdYear: number | null; francs: number; listed: boolean }>; topups: Array<{ credits: number; francs: number }> };
    expect(body.plans.filter((plan) => plan.listed).map((plan) => plan.id)).toEqual(["starter", "pro", "team", "max"]);
    expect(body.plans.find((plan) => plan.id === "pro")).toMatchObject({ usd: 49, usdYear: 539, francs: 29400 });
    expect(body.topups.map((pack) => pack.credits)).toEqual([4500, 13500]);
  });
});
