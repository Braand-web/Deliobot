import { describe, expect, it } from "vitest";

import { mayRename, offersChief, schedulableBots } from "./team-people";

const OLIVE = { email: "olive@acme.test", name: "Olive", role: "owner", you: true as const };
const bots = [
  { id: "scout", yourAccess: "edit" },
  { id: "payroll", yourAccess: "view" },
  { id: "olives-delio", defaultBot: { person: "Olive@acme.test" }, yourAccess: "edit" },
  { id: "bobs-delio", defaultBot: { person: "bob@acme.test" }, yourAccess: "edit" },
  { id: "archived", hidden: true, yourAccess: "edit" },
];

describe("schedulableBots", () => {
  it("on a team lists only the bots the person can chat with, their own Delio and no teammate's", () => {
    expect(schedulableBots(bots, { me: OLIVE }).map((bot) => bot.id)).toEqual(["scout", "olives-delio"]);
  });

  it("keeps the bot a routine being changed already has", () => {
    expect(schedulableBots(bots, { me: OLIVE }, "payroll").map((bot) => bot.id)).toEqual(["scout", "payroll", "olives-delio"]);
  });

  it("off a team lists every bot shown", () => {
    expect(schedulableBots(bots, null).map((bot) => bot.id)).toEqual(["scout", "payroll", "olives-delio", "bobs-delio"]);
  });
});

describe("mayRename", () => {
  const member = { admin: false, me: OLIVE };
  it("off a team, anyone renames any bot", () => {
    expect(mayRename({ yourAccess: undefined }, null)).toBe(true);
  });

  it("on a team: an admin any bot, a member only one they can edit or their own Delio", () => {
    expect(mayRename({ yourAccess: "chat" }, { admin: true, me: OLIVE })).toBe(true);
    expect(mayRename({ yourAccess: "chat" }, member)).toBe(false);
    expect(mayRename({ yourAccess: "view" }, member)).toBe(false);
    expect(mayRename({ yourAccess: "edit" }, member)).toBe(true);
    expect(mayRename({ yourAccess: "chat", defaultBot: { person: "Olive@acme.test" } }, member)).toBe(true);
    expect(mayRename({ yourAccess: "chat", defaultBot: { person: "bob@acme.test" } }, member)).toBe(false);
  });
});

describe("offersChief", () => {
  it("offers the Chief of Staff choice to a team's admins for the team's bots, never for a person's own Delio or to a member", () => {
    expect(offersChief({}, null)).toBe(true);
    expect(offersChief({ defaultBot: { person: "a@acme.test" } }, null)).toBe(true);
    expect(offersChief({}, { admin: true })).toBe(true);
    expect(offersChief({ defaultBot: { person: "a@acme.test" } }, { admin: true })).toBe(false);
    expect(offersChief({}, { admin: false })).toBe(false);
  });
});
