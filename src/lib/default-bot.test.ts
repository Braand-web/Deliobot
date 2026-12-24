import { describe, expect, it } from "vitest";

import { chiefFor, meetsDelio, createChiefPatch, hiddenFromSidebar, INTRO_CHIPS, introChips, myDefaultBot, setupSteps, someoneElsesDefaultBot } from "./default-bot";
import { partitionSidebarBots } from "./sidebar-layout";
import type { DefaultBotFields } from "../../shared/default-bot";

const bot = (id: string, fields: DefaultBotFields = {}): DefaultBotFields & { id: string } => ({ id, ...fields });

describe("Delio in the sidebar", () => {
  it("leaves out a Delio whose Show switch is off, and on a Team Cloud other people's, but keeps the viewer's own", () => {
    const bots = [
      bot("delio", { defaultBot: {} }),
      bot("ada-delio", { defaultBot: { person: "ada@example.com" } }),
      bot("bea-delio", { defaultBot: { person: "bea@example.com" } }),
      bot("writer"),
    ];
    const shown = (viewerEmail: string | null) => partitionSidebarBots(bots, { viewerEmail }).unsectionedBots.map((entry) => entry.id);
    expect(shown("ada@example.com")).toEqual(["delio", "ada-delio", "writer"]);
    expect(shown(null)).toEqual(["delio", "writer"]);
    bots[0] = bot("delio", { defaultBot: {}, sidebarHidden: true });
    expect(shown(null)).toEqual(["writer"]);
    expect(hiddenFromSidebar(bots[0]!, null)).toBe(true);
    expect(someoneElsesDefaultBot(bots[2]!, "ADA@example.com".toLowerCase())).toBe(true);
  });

  it("keeps a regular bot left with Delio's Show switch off (demoted while hidden) in the sidebar", () => {
    const bots = [bot("demoted", { sidebarHidden: true }), bot("writer")];
    expect(hiddenFromSidebar(bots[0]!, null)).toBe(false);
    expect(partitionSidebarBots(bots, { viewerEmail: null }).unsectionedBots.map((entry) => entry.id)).toEqual(["demoted", "writer"]);
  });

  it("finds the viewer's own Delio: their own on a team, the place's otherwise, none until the viewer is known", () => {
    const team = [bot("ada-delio", { defaultBot: { person: "ada@example.com" } }), bot("writer")];
    expect(myDefaultBot(team, undefined)).toBeUndefined();
    expect(myDefaultBot(team, "ada@example.com")?.id).toBe("ada-delio");
    expect(myDefaultBot(team, "bea@example.com")).toBeUndefined();
    const place = [bot("writer"), bot("delio", { defaultBot: {} })];
    expect(myDefaultBot(place, null)?.id).toBe("delio");
    expect(myDefaultBot(place, "owner@example.com")?.id).toBe("delio");
  });
});

describe("Delio's identity is its mark, never its name", () => {
  it("keeps finding a renamed Delio for the Settings switch and the sidebar, and keeps it out of the list while its welcome is open", () => {
    const bots = [bot("writer"), { ...bot("delio", { defaultBot: {} }), name: "Jarvis" }];
    expect(myDefaultBot(bots, null)?.id).toBe("delio");
    expect(partitionSidebarBots(bots, { viewerEmail: null }).unsectionedBots.map((entry) => entry.id)).toEqual(["writer", "delio"]);
    expect(partitionSidebarBots(bots, { viewerEmail: null, welcoming: "delio" }).unsectionedBots.map((entry) => entry.id)).toEqual(["writer"]);
  });
});

describe("what Delio offers to set up", () => {
  const fresh = { aiReady: false, ownBots: 0, onCloud: false, team: false, remote: false, promotions: true };

  it("in Advanced mode, as on a new install before: an AI, bots, apps, the phone and the Cloud", () => {
    expect(setupSteps(fresh)).toEqual(["ai", "bots", "apps", "phone", "cloud"]);
    expect(setupSteps({ ...fresh, aiReady: true, onCloud: true })).toEqual(["bots", "apps", "phone"]);
    expect(setupSteps({ ...fresh, ownBots: 3 })).toEqual(["ai"]);
    expect(setupSteps({ ...fresh, team: true })).toEqual([]);
  });

  it("in Simple mode, chips for only what its look around found missing, in order: AI, apps, skills, phone, Cloud", () => {
    expect(introChips(fresh)).toEqual(["ai", "apps", "phone", "cloud"]);
    expect(introChips({ ...fresh, aiReady: true, importFound: true })).toEqual(["apps", "import", "phone", "cloud"]);
    expect(introChips({ ...fresh, aiReady: true, appsConnected: true, phonePaired: true })).toEqual(["cloud"]);
    expect(introChips({ ...fresh, aiReady: true, remote: true })).toEqual(["apps", "phone"]);
    expect(introChips({ ...fresh, aiReady: true, onCloud: true, importFound: false })).toEqual(["apps", "phone"]);
    expect(INTRO_CHIPS).toBe(3);
  });

  it("offers to turn notifications on only where they are known to be off, after the phone and before the Cloud", () => {
    expect(introChips({ ...fresh, aiReady: true, notificationsOff: true })).toEqual(["apps", "phone", "notify", "cloud"]);
    expect(introChips({ ...fresh, aiReady: true, appsConnected: true, phonePaired: true, notificationsOff: true })).toEqual(["notify", "cloud"]);
    expect(introChips({ ...fresh, aiReady: true, notificationsOff: false })).not.toContain("notify");
    expect(introChips({ ...fresh, aiReady: true })).not.toContain("notify");
    expect(introChips({ ...fresh, aiReady: true, ownBots: 2, notificationsOff: true })).toEqual([]);
    expect(introChips({ ...fresh, team: true, notificationsOff: true })).toEqual([]);
  });

  it("offers the Cloud only while Promotional messages are on; nothing else changes", () => {
    expect(setupSteps({ ...fresh, promotions: false })).toEqual(["ai", "bots", "apps", "phone"]);
    expect(introChips({ ...fresh, promotions: false })).toEqual(["ai", "apps", "phone"]);
    expect(introChips({ ...fresh, aiReady: true, appsConnected: true, phonePaired: true, notificationsOff: true, promotions: false })).toEqual(["notify"]);
  });

  it("never offers a bot (the sidebar's + adds one), nor nags a person who is set up or a Team Cloud member", () => {
    expect(introChips(fresh)).not.toContain("bots");
    expect(introChips({ ...fresh, aiReady: true, ownBots: 3, importFound: true })).toEqual([]);
    expect(introChips({ ...fresh, ownBots: 3 })).toEqual(["ai"]);
    expect(introChips({ ...fresh, team: true })).toEqual([]);
  });
});

describe("the first run's Chief step", () => {
  const delio = { id: "delio", defaultBot: {}, chiefOfStaff: true };

  it("shows for a Delio not yet introduced, where it is the Chief or there is none", () => {
    expect(meetsDelio([delio], delio)).toBe(true);
    expect(meetsDelio([{ ...delio, chiefOfStaff: false }], { ...delio, chiefOfStaff: false })).toBe(true);
  });

  it("is skipped where another bot is the Chief, once Delio has met the person, and with no Delio", () => {
    const other = { ...delio, chiefOfStaff: false };
    expect(meetsDelio([other, { id: "research", chiefOfStaff: true }], other)).toBe(false);
    expect(meetsDelio([{ ...delio, welcomed: true }], { ...delio, welcomed: true })).toBe(false);
    expect(meetsDelio([{ id: "research" }], undefined)).toBe(false);
  });

  it("keeps a Chief in another department out of it", () => {
    const other = { ...delio, chiefOfStaff: false };
    expect(meetsDelio([other, { id: "sales", chiefOfStaff: true, section: "Sales" }], other)).toBe(true);
  });
});

describe("who becomes the Chief of Staff on the first run", () => {
  type Candidate = { id: string; defaultBot?: { person?: string }; chiefOfStaff?: boolean; section?: string; hidden?: boolean };
  const delio: Candidate = { id: "delio", defaultBot: {}, chiefOfStaff: true };
  const research: Candidate = { id: "research" };

  it("finds the Chief in Delio's own department, never a department's or a hidden one", () => {
    expect(chiefFor([delio, research], delio)?.id).toBe("delio");
    expect(chiefFor([{ ...delio, chiefOfStaff: false }, { ...research, chiefOfStaff: true }], delio)?.id).toBe("research");
    expect(chiefFor([{ ...delio, chiefOfStaff: false }, { id: "sales", section: "Sales", chiefOfStaff: true }], delio)).toBeUndefined();
    expect(chiefFor([{ ...delio, chiefOfStaff: false }, { id: "old", chiefOfStaff: true, hidden: true }], delio)).toBeUndefined();
  });

  it("the first run makes Delio the Chief only where there is none, and never takes the role from a Chief someone has", () => {
    expect(createChiefPatch({ defaultBot: {} }, undefined)).toEqual({ welcomed: true, chiefOfStaff: true });
    expect(createChiefPatch({ defaultBot: {} }, delio)).toEqual({ welcomed: true });
    expect(createChiefPatch({ defaultBot: {}, sidebarHidden: true }, delio), "back in the sidebar").toEqual({ welcomed: true, sidebarHidden: false });
  });
});
