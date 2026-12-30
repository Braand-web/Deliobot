import { describe, expect, it } from "vitest";

import { cliCommand, cliPrefix, commandFor, pairCommand } from "./cli-invocation.ts";

describe("cliPrefix", () => {
  it("prints commands the way the CLI was started", () => {
    expect(cliPrefix({}, "/home/me/.npm/_npx/1a2b/node_modules/opendeliobot/dist-server/opendeliobot.js")).toBe("npx opendeliobot");
    expect(cliPrefix({ npm_command: "exec" }, "/repo/node_modules/vitest/vitest.mjs"), "another tool run by npx").toBe("opendeliobot");
    expect(cliPrefix({ npm_lifecycle_event: "odb" }, "/repo/server/opendeliobot.ts")).toBe("pnpm odb");
    expect(cliPrefix({ ODB_CLI_PREFIX: "docker compose exec odb opendeliobot" }, "/app/dist-server/opendeliobot.js")).toBe("docker compose exec odb opendeliobot");
    expect(cliPrefix({}, "/usr/lib/node_modules/opendeliobot/dist-server/opendeliobot.js")).toBe("opendeliobot");
    expect(cliCommand("pair", {}, "C:\\Users\\me\\AppData\\Local\\npm-cache\\_npx\\9\\node_modules\\opendeliobot\\x.js")).toBe("npx opendeliobot pair");
    expect(pairCommand({}, "/usr/lib/node_modules/opendeliobot/dist-server/opendeliobot.js")).toBe("opendeliobot pair");
    expect(pairCommand({ ODB_CLI_PREFIX: "docker compose exec odb opendeliobot" })).toBe("cd /opt/opendeliobot && sudo docker compose exec odb opendeliobot pair");
  });
});

describe("commandFor", () => {
  it.each([
    ["win32", "C:\\Users\\RUNNER~1\\delio", "C:\\Users\\RUNNER~1\\delio"],
    ["win32", "C:\\Users\\Sam Lee\\delio", '"C:\\Users\\Sam Lee\\delio"'],
    ["linux", "/srv/delio-2/data", "/srv/delio-2/data"],
    ["darwin", "/Users/sam/Sam's $HOME", "'/Users/sam/Sam'\\''s $HOME'"],
    ["linux", "/srv/a\\b", "'/srv/a\\b'"],
  ] as const)("writes a folder on %s as its shells read it: %s", (platform, dataDir, word) => {
    for (const name of ["setup", "service install --lan"]) expect(commandFor({ port: 8800, dataDir }, platform)(name)).toBe(`opendeliobot ${name} --port 8800 --data-dir ${word}`);
  });
});
