import { randomBytes } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { Billing, GRACE_MS, SIGNUP_GIFT_CREDITS } from "./plans.ts";
import { nodeDatabase } from "./sql-node.ts";
import { AdminStore } from "./store.ts";
import { MICRO, Wallet } from "./wallet.ts";

const DAY = 24 * 60 * 60_000;
const cleanups: Array<() => void> = [];
afterEach(() => { for (const cleanup of cleanups.splice(0)) cleanup(); });

function setup() {
  const dir = mkdtempSync(join(tmpdir(), "delio-change-"));
  const clock = { now: Date.parse("2026-11-18T12:00:00Z") };
  const store = new AdminStore({ db: nodeDatabase(join(dir, "a.db")), secret: randomBytes(32), now: () => clock.now });
  cleanups.push(() => { store.close(); rmSync(dir, { recursive: true, force: true }); });
  const wallet = new Wallet(store.db, { now: () => clock.now });
  const billing = new Billing(wallet, () => clock.now);
  store.createWorkspace({ slug: "acme", name: "Acme", tenantUrl: "https://a.test", ownerEmail: "o@a.test" }, "t");
  const pay = (plan: "max" | "starter" | "pro", cycle: "month" | "year") => {
    const order = billing.createOrder({ workspace: "acme", email: "o@a.test", kind: "plan", plan, cycle }, "XOF");
    billing.fulfil(order.id);
  };
  return { billing, wallet, clock, pay };
}

describe("changing plans while one is paid for", () => {
  it("keeps a yearly Max running to its end and starts the new plan after it, with its own credits then", () => {
    const { billing, wallet, clock, pay } = setup();
    pay("max", "year");
    const end = billing.subscription("acme").periodEnd;
    clock.now += 30 * DAY;
    pay("starter", "month");
    expect(billing.subscription("acme")).toMatchObject({ plan: "max", cycle: "year", periodEnd: end });
    expect(billing.startsAt("acme", "pro", "month")).toBe(end);
    clock.now = end + 1;
    const before = wallet.balance("acme");
    billing.grantDue();
    expect(billing.subscription("acme")).toMatchObject({ plan: "starter", status: "active" });
    expect(wallet.balance("acme") - before).toBe(1300 * MICRO);
  });

  it("moves a monthly plan up to a dearer one at once", () => {
    const { billing, pay } = setup();
    pay("starter", "month");
    pay("max", "month");
    expect(billing.subscription("acme")).toMatchObject({ plan: "max", status: "active" });
  });

  it("renews the same plan after the current period, and upgrades a trial at once", () => {
    const { billing, clock, pay } = setup();
    pay("pro", "month");
    const end = billing.subscription("acme").periodEnd;
    pay("pro", "month");
    expect(billing.subscription("acme").periodEnd).toBe(end + 30 * DAY);
    clock.now = end + 60 * DAY;
    billing.grantDue();
    expect(billing.startsAt("acme", "max", "month")).toBe(clock.now);
  });
});

describe("refunding a paid plan", () => {
  function paidOrder(billing: Billing, plan: "max" | "starter" | "pro", cycle: "month" | "year") {
    const order = billing.createOrder({ workspace: "acme", email: "o@a.test", kind: "plan", plan, cycle }, "XOF");
    billing.fulfil(order.id);
    return order;
  }

  it("A2: ends a refunded yearly plan at once, stops the monthly grants and removes the unspent credits", () => {
    const { billing, wallet, clock } = setup();
    const order = paidOrder(billing, "max", "year");
    wallet.charge("acme", 2000 * MICRO, "openrouter", "fixture");
    clock.now += 45 * DAY;
    expect(billing.grantDue()).toBe(1);
    expect(billing.markRefunded(order.id)).toBe(true);
    expect(billing.subscription("acme").status).toBe("expired");
    expect(billing.grantDue()).toBe(0);
    expect(wallet.balance("acme")).toBe(0);
  });

  it("A2: a cheaper plan queued behind the refunded one never starts", () => {
    const { billing, clock } = setup();
    const order = paidOrder(billing, "max", "year");
    paidOrder(billing, "starter", "month");
    expect(billing.markRefunded(order.id)).toBe(true);
    clock.now = billing.subscription("acme").periodEnd + GRACE_MS + DAY;
    billing.grantDue();
    expect(billing.subscription("acme").plan).toBe("max");
    expect(billing.subscription("acme").status).toBe("expired");
  });

  it("A4: a monthly upgrade starts at once even when a cheaper plan is queued, and the queue is cancelled", () => {
    const { billing, clock, pay } = setup();
    pay("pro", "month");
    const end = billing.subscription("acme").periodEnd;
    pay("starter", "month");
    expect(billing.startsAt("acme", "max", "month")).toBe(clock.now);
    pay("max", "month");
    expect(billing.subscription("acme")).toMatchObject({ plan: "max", status: "active" });
    clock.now = end + DAY;
    billing.grantDue();
    expect(billing.subscription("acme").plan).toBe("max");
  });
});

describe("plan ended and pending payments", () => {
  it("A1: after the plan ends, the balance still buys text and media, but no cloud computer", () => {
    const { billing, wallet, clock, pay } = setup();
    pay("starter", "month");
    const topup = billing.createOrder({ workspace: "acme", email: "o@a.test", kind: "topup", topup: "small" }, "XOF");
    billing.fulfil(topup.id);
    clock.now = billing.subscription("acme").periodEnd + GRACE_MS + DAY;
    expect(billing.allowance("acme")).toMatchObject({ gateway: true, media: true, computers: 0, computerHours: 0 });
    expect(wallet.balance("acme")).toBe((1300 + 4500) * MICRO);
  });

  it("A7: pending orders stay worth checking for the whole 14-day payment window", () => {
    const { billing, clock } = setup();
    const order = billing.createOrder({ workspace: "acme", email: "o@a.test", kind: "plan", plan: "max", cycle: "month" }, "XOF");
    billing.attachSession(order.id, "sess_fixture", "https://checkout.fixture.test/pay");
    clock.now += 10 * DAY;
    expect(billing.pending().map((item) => item.id)).toContain(order.id);
  });
});

describe("welcome gift and first payment", () => {
  it("a workspace that never paid gets no cloud computer", () => {
    const { billing } = setup();
    expect(billing.allowance("acme")).toMatchObject({ computers: 0, computerHours: 0, plan: null });
  });

  it("credits the welcome gift once per address", () => {
    const { billing, wallet } = setup();
    expect(billing.giftSignup("acme", "o@a.test")).toBe(true);
    expect(wallet.balance("acme")).toBe(SIGNUP_GIFT_CREDITS * MICRO);
    expect(billing.giftSignup("acme", "o@a.test")).toBe(false);
    expect(wallet.balance("acme")).toBe(SIGNUP_GIFT_CREDITS * MICRO);
    expect(wallet.ledger("acme", 5).map((row) => row.note)).toEqual([expect.stringContaining("Cadeau")]);
  });

  it("stops gifting for the day once the cap is reached", () => {
    const { billing, wallet, clock } = setup();
    for (let i = 0; i < 100; i++) {
      wallet.db.prepare("INSERT INTO signup_gifts (email, workspace, at) VALUES (?, ?, ?)").run(`friend${i}@a.test`, `w-${i}`, clock.now - 1);
    }
    expect(billing.giftSignup("acme", "o@a.test")).toBe(false);
    expect(wallet.balance("acme")).toBe(0);
    clock.now += DAY;
    expect(billing.giftSignup("acme", "o@a.test")).toBe(true);
  });
});
