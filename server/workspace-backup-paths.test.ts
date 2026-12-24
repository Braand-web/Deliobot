import { describe, expect, it } from "vitest";
import { movedHome, restoreWorkspacePaths } from "./workspace-backup-paths.ts";

// Rebased paths are joined with the platform's separator, so on Windows they come back with backslashes.
const slashes = (value: unknown) => JSON.parse(JSON.stringify(value).replaceAll("\\\\", "/"));

describe("restoreWorkspacePaths", () => {
  it("moves working folders in the old Mac home folder to the new one", () => {
    const paths = restoreWorkspacePaths("/Users/old/.opendeliobot", "/Users/new/.opendeliobot");
    const bot = { id: "bot", cwd: "/Users/old/delio/site", tasks: [
      { threadId: "t", cwd: "/Users/old/delio/site", resumeCursors: { claude: "kept" } },
      { threadId: "w", cwd: "/Users/old/.opendeliobot/task-workspaces/bot/w" },
    ] };
    paths.definitions(bot, "bot");
    expect(slashes(bot)).toEqual({ id: "bot", cwd: "/Users/new/delio/site", tasks: [
      { threadId: "t", cwd: "/Users/new/delio/site", resumeCursors: { claude: "kept" } },
      { threadId: "w", cwd: "/Users/new/.opendeliobot/task-workspaces/bot/w" },
    ] });
    expect(paths.text("Work in /Users/old/delio/site and /Users/old/.opendeliobot/files. Not /Users/older/x."))
      .toBe("Work in /Users/new/delio/site and /Users/new/.opendeliobot/files. Not /Users/older/x.");
    const message = { text: "hi", attachments: [{ path: "/Users/old/Desktop/a.png" }] };
    paths.message(message);
    expect(slashes(message.attachments[0]!.path)).toBe("/Users/new/Desktop/a.png");
    expect(paths.leftBehind()).toBeNull();
  });

  it("moves a Windows home folder the same way", () => {
    const paths = restoreWorkspacePaths("C:\\Users\\Old\\.opendeliobot", "D:\\Users\\New\\.opendeliobot");
    const room = { id: "room", cwd: "c:\\users\\old\\Projects\\site" };
    paths.definitions(room);
    expect(room.cwd.replaceAll("\\", "/")).toBe("D:/Users/New/Projects/site");
  });

  it("moves paths between Linux home folders whose names differ only by case", () => {
    const paths = restoreWorkspacePaths("/home/Ada/.opendeliobot", "/home/ada/.opendeliobot");
    const bot = { cwd: "/home/Ada/projects/site", tasks: [{ cwd: "/home/Ada/.opendeliobot/workspaces/task" }] };
    const message = { text: "A file", attachments: [{ path: "/home/Ada/Documents/notes.txt" }] };
    paths.definitions(bot, "bot");
    paths.message(message);
    expect(slashes(bot)).toEqual({ cwd: "/home/ada/projects/site", tasks: [{ cwd: "/home/ada/.opendeliobot/workspaces/task" }] });
    expect(slashes(message.attachments[0]!.path)).toBe("/home/ada/Documents/notes.txt");
    expect(paths.text("Work in /home/Ada/projects/site. Keep /home/ADAM/projects."))
      .toBe("Work in /home/ada/projects/site. Keep /home/ADAM/projects.");
  });

  it("matches a Windows home folder whatever the case of Users", () => {
    expect(movedHome("C:\\users\\Old\\.opendeliobot", "D:\\Users\\New\\.opendeliobot")).toEqual(["C:\\users\\Old", "D:\\Users\\New"]);
  });

  it("moves a working folder whose name Windows reserves, like con, between Macs", () => {
    const bot = { cwd: "/Users/old/con/site" };
    const paths = restoreWorkspacePaths("/Users/old/.opendeliobot", "/Users/new/.opendeliobot");
    paths.definitions(bot, "bot");
    expect(slashes(bot.cwd)).toBe("/Users/new/con/site");
    expect(paths.text("See /Users/old/con/site")).toBe("See /Users/new/con/site");
    const escape = { cwd: "/Users/old/../root/site" };
    paths.definitions(escape, "bot");
    expect(escape.cwd).toBe("/Users/old/../root/site");
  });

  it("leaves paths outside the home folder as they are", () => {
    const room = { cwd: "/Volumes/work/site" };
    restoreWorkspacePaths("/Users/old/.opendeliobot", "/Users/new/.opendeliobot").definitions(room);
    expect(room.cwd).toBe("/Volumes/work/site");
  });

  it("moves nothing for the same home, a Cloud home, another kind of computer or a data folder set elsewhere", () => {
    expect(movedHome("/Users/ada/.opendeliobot", "/Users/ada/.opendeliobot")).toBeNull();
    expect(movedHome("/Users/ada/.opendeliobot", "/Users/Ada/.opendeliobot")).toBeNull();
    expect(movedHome("/Users/ada/.opendeliobot", "/var/lib/opendeliobot/ada/.opendeliobot")).toBeNull();
    expect(movedHome("/Users/ada/.opendeliobot", "/home/ada/.opendeliobot")).toBeNull();
    expect(movedHome("C:\\Users\\Ada\\.opendeliobot", "/Users/ada/.opendeliobot")).toBeNull();
    expect(movedHome("/Users/ada/data", "/Users/bo/data")).toBeNull();
    expect(movedHome("/home/ada/.opendeliobot", "/home/bo/.opendeliobot")).toEqual(["/home/ada", "/home/bo"]);
    const bot = { cwd: "/Users/ada/site" };
    restoreWorkspacePaths("/Users/ada/.opendeliobot", "/var/lib/opendeliobot/ada/.opendeliobot").definitions(bot);
    expect(bot.cwd).toBe("/Users/ada/site");
  });
});
