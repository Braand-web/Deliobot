import { afterEach, describe, expect, it } from "vitest";

import { letEveryBotCreateBots, mayCreateBots, roleToolEnv } from "./chief-level.ts";
import { availableTools } from "./drivers/agents-catalog.ts";
import { catalogProfileFromEnv } from "./drivers/agents-catalog-profile.ts";

const helper = { name: "Momo" };
const chief = { name: "Chief", chiefOfStaff: true };

afterEach(() => letEveryBotCreateBots(false));

describe("which bots may add a teammate bot", () => {
  it("is every visible bot on an app one person owns, and only a Chief on a Team Cloud or a hosted workspace", () => {
    expect([mayCreateBots(helper), mayCreateBots(chief)]).toEqual([false, true]);
    letEveryBotCreateBots(true);
    expect([mayCreateBots(helper), mayCreateBots(chief), mayCreateBots({ ...helper, hidden: true }), mayCreateBots(null)]).toEqual([true, true, false, false]);
  });

  it("shows an ordinary bot create_bot alone, never the Chief's other team tools", () => {
    letEveryBotCreateBots(true);
    const names = availableTools(catalogProfileFromEnv({ ...roleToolEnv(helper), ODB_BOT_ID: "momo" })).map((tool) => tool.name);
    expect(names).toContain("create_bot");
    for (const chiefOnly of ["propose_team_setup", "propose_bot_deletion", "manage_room", "retry_thread"]) expect(names).not.toContain(chiefOnly);
    letEveryBotCreateBots(false);
    expect(availableTools(catalogProfileFromEnv({ ...roleToolEnv(helper), ODB_BOT_ID: "momo" })).map((tool) => tool.name)).not.toContain("create_bot");
  });
});
