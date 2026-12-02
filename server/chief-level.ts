import type { DefaultBotFields } from "../shared/default-bot.ts";

export type TeamRoleOf = (email: string) => "owner" | "admin" | "member" | null;

// Security invariant: a Team Cloud member's Delio never holds more than its member. Until the server says how to read
// members' roles, and whenever it cannot find one, a member's Delio holds no Chief powers.
let roleOf: TeamRoleOf = () => null;

export function readTeamRolesWith(resolver: TeamRoleOf): void {
  roleOf = resolver;
}

/** A Chief of Staff's powers: creating, configuring and deleting bots, rooms and routines through its tools, retrying a
 * teammate's thread, and its approval level passing down to the work it hands out. The Chief holds them, and so does the
 * person's Delio (on a Team Cloud only when its member is an Owner or Admin). Being the Chief (the brief, incidents,
 * who answers a room) stays with `chiefOfStaff`. */
export function chiefLevel(bot: ({ chiefOfStaff?: boolean } & DefaultBotFields) | null | undefined): boolean {
  if (!bot) return false;
  if (bot.chiefOfStaff === true) return true;
  if (!bot.defaultBot) return false;
  const person = bot.defaultBot.person?.trim().toLowerCase();
  if (!person) return true;
  const role = roleOf(person);
  return role === "owner" || role === "admin";
}

type RoleBot = ({ chiefOfStaff?: boolean; hidden?: boolean } & DefaultBotFields) | null | undefined;

let everyBotCreates = false;

/** On an app one person owns, every bot of theirs may add a teammate bot; on a Team Cloud or a hosted workspace only a
 * Chief may, since a member's bot must never add bots the team pays for. */
export function letEveryBotCreateBots(on: boolean): void {
  everyBotCreates = on;
}

export function mayCreateBots(bot: RoleBot): boolean {
  return chiefLevel(bot) || (everyBotCreates && Boolean(bot) && !bot!.hidden);
}

/** The person's Delio holding a Chief's powers: the only bot shown its notification tools. */
export function holdsDelioTools<T extends NonNullable<RoleBot>>(bot: T | null | undefined): bot is T {
  return Boolean(bot?.defaultBot) && chiefLevel(bot);
}

/** The role switches a bot's agents tools are listed under: the Chief-only tools, create_bot, and Delio's notification pair. */
export function roleToolEnv(bot: RoleBot): { ODB_CHIEF_OF_STAFF: "1" | "0"; ODB_CREATE_BOTS: "1" | "0"; ODB_DELIO: "1" | "0" } {
  return { ODB_CHIEF_OF_STAFF: chiefLevel(bot) ? "1" : "0", ODB_CREATE_BOTS: mayCreateBots(bot) ? "1" : "0", ODB_DELIO: holdsDelioTools(bot) ? "1" : "0" };
}
