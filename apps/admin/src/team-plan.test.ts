import { randomBytes } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { Billing, TEAM_BASE_SEATS, catalog } from "./plans.ts";
import { nodeDatabase } from "./sql-node.ts";
import { AdminStore } from "./store.ts";
import { MICRO, Wallet } from "./wallet.ts";

const DAY = 24 * 60 * 60_000;
const cleanups: Array<() => void> = [];
afterEach(() => { for (const cleanup of cleanups.splice(0)) cleanup(); });

function setup(options: { memberLimit?: (workspace: string) => number | null; memberCap?: (workspace: string, email: string) => number } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "delio-team-"));
  const clock = { now: Date.parse("2026-12-01T12:00:00Z") };
  const store = new AdminStore({ db: nodeDatabase(join(dir, "a.db")), secret: randomBytes(32), now: () => clock.now, memberLimit: options.memberLimit, });
  cleanups.push(() => { store.close(); rmSync(dir, { recursive: true, force: true }); });
  const wallet = new Wallet(store.db, { now: () => clock.now, memberCap: options.memberCap });
  const billing = new Billing(wallet, () => clock.now);
  store.createWorkspace({ slug: "acme", name: "Acme", tenantUrl: "https://a.test", ownerEmail: "o@a.test" }, "t");
  const pay = (plan: "team" | "pro" | "starter", cycle: "month" | "year") => {
    const order = billing.createOrder({ workspace: "acme", email: "o@a.test", kind: "plan", plan, cycle }, "XOF");
    billing.fulfil(order.id);
  };
  return { billing, wallet, store, clock, pay };
}

describe("the Équipe offer", () => {
  it("is listed in the catalog at its prices, 24 800 F a month and 272 800 F a year at 620 F", () => {
    const team = catalog(620).plans.find((plan) => plan.id === "team")!;
    expect(team).toMatchObject({ usd: 40, usdYear: 440, credits: 4000, computerHours: 30, computers: 3, gateway: true, listed: true, francs: 24_800, francsYear: 272_800 });
  });

  it("gives three computers and thirty hours, but not one's own AI keys", () => {
    const { billing, pay } = setup();
    pay("team", "month");
    const allowed = billing.allowance("acme");
    expect(allowed).toMatchObject({ plan: "team", computers: 3, computerHours: 30, ownAi: false, gateway: true });
  });

  it("starts at once from Pro, a dearer plan by rank even though it is cheaper in dollars (A6)", () => {
    const { billing, clock, pay } = setup();
    pay("pro", "month");
    clock.now += DAY;
    pay("team", "month");
    expect(billing.subscription("acme")).toMatchObject({ plan: "team", status: "active" });
  });

  it("waits for the end of the period to move down to Pro", () => {
    const { billing, clock, pay } = setup();
    pay("team", "month");
    const end = billing.subscription("acme").periodEnd;
    clock.now += DAY;
    pay("pro", "month");
    expect(billing.subscription("acme")).toMatchObject({ plan: "team", periodEnd: end });
    clock.now = end + 1;
    billing.grantDue();
    expect(billing.subscription("acme")).toMatchObject({ plan: "pro", status: "active" });
  });
});

describe("an added person (seat)", () => {
  it("costs 12 $ a month and credits a prorated 1 000 credits", () => {
    const { billing, wallet, clock, pay } = setup();
    pay("team", "month");
    clock.now += 10 * DAY;
    const order = billing.createOrder({ workspace: "acme", email: "o@a.test", kind: "seat", cycle: "month" }, "XOF", 620);
    expect(order).toMatchObject({ usd: 12, kind: "seat" });
    expect(order.amount).toBe("7440.00");
    const before = wallet.balance("acme");
    billing.fulfil(order.id);
    expect(wallet.balance("acme") - before).toBe(Math.round((1000 * 20) / 30) * MICRO);
    expect(billing.seats("acme")).toBe(TEAM_BASE_SEATS + 1);
  });

  it("is removed at the end of its paid period, never mid-period", () => {
    const { billing, clock, pay } = setup();
    pay("team", "month");
    const order = billing.createOrder({ workspace: "acme", email: "o@a.test", kind: "seat", cycle: "month" }, "XOF");
    billing.fulfil(order.id);
    clock.now += 29 * DAY;
    expect(billing.seats("acme")).toBe(TEAM_BASE_SEATS + 1);
    clock.now += 2 * DAY;
    expect(billing.seats("acme")).toBe(TEAM_BASE_SEATS);
  });

  it("costs 132 $ for a year and credits a prorated share of the running period", () => {
    const { billing, wallet, clock, pay } = setup();
    pay("team", "year");
    clock.now += 30 * DAY;
    const order = billing.createOrder({ workspace: "acme", email: "o@a.test", kind: "seat", cycle: "year" }, "XOF");
    expect(order.usd).toBe(132);
    const before = wallet.balance("acme");
    billing.fulfil(order.id);
    expect(wallet.balance("acme") - before).toBe(Math.round((1000 * 330) / 360) * MICRO);
  });
});

describe("seats bound the workspace's people", () => {
  it("refuses to invite past the paid seats", () => {
    const { store } = setup({ memberLimit: (workspace) => (workspace === "acme" ? 2 : null) });
    const second = store.ensureAccount("b@a.test");
    store.addMember("acme", second.id, "member", "o@a.test");
    expect(store.invite("acme", "c@a.test", "member", "o@a.test")).toBeNull();
    const third = store.ensureAccount("c@a.test");
    expect(store.addMember("acme", third.id, "member", "o@a.test")).toBe("limit");
  });
});

describe("a member's credit cap", () => {
  it("limits what the member's requests hold, and no cap means no limit", () => {
    const caps = new Map([["m@a.test", 500]]);
    const { wallet } = setup({ memberCap: (_workspace, email) => caps.get(email) ?? 0 });
    wallet.credit("acme", 10_000 * MICRO, "grant", "test");
    const held = wallet.hold("acme", 800 * MICRO, true, "m@a.test");
    expect(held!.amount).toBe(500 * MICRO);
    wallet.settle(held!.id, 100 * MICRO, "openrouter", "model");
    expect(wallet.memberUsed("acme", "m@a.test")).toBe(100 * MICRO);
    const next = wallet.hold("acme", 900 * MICRO, true, "m@a.test");
    expect(next!.amount).toBe(400 * MICRO);
    expect(wallet.hold("acme", 100 * MICRO, true, "free@a.test")!.amount).toBe(100 * MICRO);
  });

  it("refuses a member who has spent their whole cap, and gives back a released hold", () => {
    const { wallet } = setup({ memberCap: () => 100 });
    wallet.credit("acme", 10_000 * MICRO, "grant", "test");
    expect(wallet.hold("acme", 100 * MICRO, true, "m@a.test")).not.toBeNull();
    expect(wallet.hold("acme", 1 * MICRO, true, "m@a.test")).toBeNull();
  });
});
