import { toolsOffFromEnv, type ToolGroup } from "../../shared/tool-groups.ts";

// The ODB_* switches the harness gives the agents proxy, read into the profile agents-catalog.ts lists tools for.

/** Which tools a conversation is shown, the same on every one of its turns. Presentation only: the server still
 * authenticates and scopes every call. */
export interface CatalogProfile {
  skillAuthoring: boolean;
  /** Skill Burgers are on here: run_workflow and workflow_edit are mounted. Absent means on. */
  skillBurger?: boolean;
  sharedComputers: boolean;
  voiceNotes: boolean;
  /** A voice can speak here (the bot's, the app's, or this computer's own default): generate_speech is mounted. Absent means off. */
  speech?: boolean;
  /** A treg key or a Cloud plan's research credential is held and this bot's research switch is on: x_search is mounted.
   * Absent means off. */
  xResearch?: boolean;
  /** As xResearch, and research works for that credential (the person's treg key, or a plan whose relay has research
   * on): research_search, research_endpoint and research_call are mounted too. Absent means off. */
  research?: boolean;
  cloudHome: boolean;
  memoryEnabled?: boolean;
  /** The section's Chief of Staff; the server refuses Chief-only tools to every other bot. */
  chief: boolean;
  /** The server lets a Chief change its teammates' skills (skill_manage action teammates). Absent means it does. */
  teammateSkills?: boolean;
  /** Only for Watcher's own tool. Never written into a schema: a list that names its bot can't share a prompt cache with other bots. */
  botId: string;
  /** A Team Cloud: message_person is mounted. */
  team?: boolean;
  /** A Team Cloud with its board on: board_add, board_list and board_update are mounted. Absent means off. */
  board?: boolean;
  /** The person's Delio with a Chief's powers: its notification tools are mounted. */
  delio?: boolean;
  /** A direct chat whose bot may pick where it works (Works on is not Off and no team computer is its own): select_computer
   * is mounted, and the harness refuses a pick on any turn but a person's own message. */
  computerSelection?: boolean;
  /** This server can give a bot a Local VM: a supported container runtime is installed on the host.
   * Absent means it can. */
  localVm?: boolean;
  /** A room's thread: the wait tools are not mounted, since a room holds no wait. */
  room?: boolean;
  /** A room thread a meeting was held in: meeting_work is mounted. */
  roomMeeting?: boolean;
  imageGeneration?: boolean;
  /** A video provider's key is saved: generate_video is mounted. Absent means off. */
  videoGeneration?: boolean;
  /** Hindsight is on with a working key for this conversation, and the bot's memory is on: hindsight_recall, hindsight_reflect and
   * hindsight_retain are mounted. Absent means off. */
  hindsight?: boolean;
  /** The owner has a phone bots may ring, Live calls are set up, not a Team Cloud and not a room: call_phone is mounted. */
  callPhone?: boolean;
  /** A cloud computer can be had here (Boat): the meeting tools and reset_cloud_computer are mounted. */
  meetings?: boolean;
  /** The connected media providers' whole API (media_* tools): a Delio account is connected. */
  mediaHub?: boolean;
  /** A music key is held: the music tools are mounted. */
  musicGeneration?: boolean;
  /** create_bot without the Chief's other tools: every bot on an app one person owns. */
  createBots?: boolean;
  /** The plan's included app hosting reaches this server: publish_app is mounted. */
  appHosting?: boolean;
  /** The bot is in coder mode: project_note is mounted. */
  coder?: boolean;
  /** The tool groups this bot's person turned off: none of their tools is mounted. */
  toolsOff?: readonly ToolGroup[];
}

/** Everything is off unless the harness says "1". */
export function catalogProfileFromEnv(env: NodeJS.ProcessEnv): CatalogProfile {
  return {
    skillAuthoring: env.ODB_SKILL_AUTHORING_ENABLED === "1",
    skillBurger: env.ODB_SKILL_BURGER !== "0",
    sharedComputers: env.ODB_SHARED_COMPUTERS_ENABLED === "1",
    voiceNotes: env.ODB_VOICE_NOTES === "1",
    speech: env.ODB_SPEECH === "1",
    xResearch: env.ODB_X_RESEARCH === "1",
    research: env.ODB_RESEARCH === "1",
    cloudHome: env.ODB_CLOUD_HOME === "1",
    memoryEnabled: env.ODB_MEMORY_ENABLED !== "0",
    chief: env.ODB_CHIEF_OF_STAFF === "1",
    teammateSkills: env.ODB_TEAMMATE_SKILLS !== "0",
    botId: env.ODB_BOT_ID ?? "",
    team: env.ODB_TEAM_PEOPLE === "1",
    board: env.ODB_TEAM_BOARD === "1",
    delio: env.ODB_DELIO === "1",
    computerSelection: env.ODB_COMPUTER_SELECTION === "1",
    localVm: env.ODB_LOCAL_VM !== "0",
    room: env.ODB_ROOM === "1",
    roomMeeting: env.ODB_ROOM_MEETING === "1",
    imageGeneration: env.ODB_IMAGE_GENERATION === "1",
    videoGeneration: env.ODB_VIDEO_GENERATION === "1",
    hindsight: env.ODB_HINDSIGHT === "1",
    callPhone: env.ODB_CALL_PHONE === "1",
    meetings: env.ODB_MEETINGS === "1",
    mediaHub: env.ODB_MEDIA_HUB === "1",
    musicGeneration: env.ODB_MUSIC_GENERATION === "1",
    createBots: env.ODB_CREATE_BOTS === "1",
    coder: env.ODB_CODER === "1",
    appHosting: env.ODB_APP_HOSTING === "1",
    toolsOff: toolsOffFromEnv(env.ODB_TOOLS_OFF),
  };
}
