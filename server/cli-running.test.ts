import { stripVTControlCharacters } from "node:util";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { qrToString } from "./cli-pairing.ts";
import { endsWithConnection, inMargin, nextText, phoneLaterText, phoneText, runningText, sayStarted, shortPath, starting, stopFirstText, stoppedText } from "./cli-running.ts";
import { person } from "./testing/headless-workspace.ts";

const NOW = new Date(2026, 11, 25, 16, 43).getTime();
const CODE = "FQ2S-9YP8-E72W";
const LINK = `http://127.0.0.1:8799/pair#code=${CODE}`;
const LOG = "/srv/delio data/logs/server-1798197217840-77247.log";
const signIn = { link: LINK, code: CODE, expiresAt: NOW + 10 * 60_000 };
const started = { version: "0.1.217", address: "http://127.0.0.1:8799", opened: true, signIn, log: LOG };
const command = (rest: string) => `opendeliobot ${rest}`;

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  vi.spyOn(Date.prototype, "toLocaleTimeString").mockReturnValue("16:53");
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const seen = (columns: number, of = started) => {
  const { screen, terminal, io } = person(columns, 60);
  io.out(runningText(of, terminal));
  io.out(nextText(command, {}, terminal));
  return screen.text();
};

describe("what a guided start shows", () => {
  it("where it opens, the code a browser may ask for, and what there is to do from here", () => {
    expect(seen(90)).toMatchInlineSnapshot(`
      "
       ▐••▌ Delio is running  0.1.217

            Open   http://127.0.0.1:8799/pair#code=FQ2S-9YP8-E72W
            Code   FQ2S-9YP8-E72W   if your browser asks; works once, until 16:53
            Log    /srv/delio data/logs/server-1798197217840-77247.log

            opendeliobot chat    talk to your bots in a terminal
            opendeliobot pair    a code for another browser
            opendeliobot setup   change your AI or add a phone; stop Delio first

            Keep this window open. Ctrl+C stops Delio; your work stays saved."
    `);
  });

  it("the same in a narrow window", () => {
    expect(seen(52)).toMatchInlineSnapshot(`
      "
       ▐••▌ Delio is running  0.1.217

            Open   http://127.0.0.1:8799/pair#code=FQ2S-9Y
      P8-E72W
            Code   FQ2S-9YP8-E72W
                   if your browser asks; works once, until
                   16:53
            Log    /srv/delio data/logs/server-179819721784
      0-77247.log

            opendeliobot chat    talk to your bots in a
                                terminal
            opendeliobot pair    a code for another browser
            opendeliobot setup   change your AI or add a
                                phone; stop Delio first

            Keep this window open. Ctrl+C stops Delio;
            your work stays saved."
    `);
  });

  it("one link where no browser could be opened, since the code is in it", () => {
    expect(seen(110, { ...started, opened: false })).toContain(`Open   ${LINK}   on this computer; works once, until 16:53`);
    expect(seen(90, { ...started, opened: false })).not.toContain("Code ");
  });

  it("never breaks what is there to be copied, whatever the window", () => {
    for (let columns = 40; columns <= 120; columns++) {
      const { terminal } = person(columns, 60);
      const rows = stripVTControlCharacters(`${runningText(started, terminal)}\n${nextText(command, {}, terminal)}`).split("\n");
      for (const value of [LINK, CODE, LOG]) expect(rows.some((row) => row.includes(value)), `${value} at ${columns}`).toBe(true);
      const prose = rows.filter((row) => ![LINK, CODE, LOG, "opendeliobot"].some((value) => row.includes(value)));
      expect(Math.max(...prose.map((row) => row.length)), `prose at ${columns}`).toBeLessThanOrEqual(columns);
    }
  });

  it("a command with a long folder in one piece, with its words below", () => {
    const setup = `opendeliobot setup --port 18451 --data-dir "/srv/client work/delio-data"`;
    for (let columns = 40; columns <= 140; columns++) {
      const { terminal } = person(columns, 60);
      const long = (rest: string) => (rest === "setup" ? setup : command(rest));
      const rows = stripVTControlCharacters(nextText(long, {}, terminal) + stopFirstText(setup, started.address, terminal)).split("\n");
      expect(rows.filter((row) => row.includes(setup)), `at ${columns}`).toHaveLength(2);
      for (const words of ["talk to your bots", "a code for", "change your AI", "run it again"]) expect(rows.some((row) => row.includes(words)), `${words} at ${columns}`).toBe(true);
    }
  });

  it("nothing but words for a terminal that draws nothing", () => {
    const plain = [runningText(started, undefined), nextText(command, {}, undefined), stoppedText("npx opendeliobot", undefined)].join("\n");
    expect(plain).not.toContain("\u001b");
    expect(plain).not.toContain("▐");
    expect(plain).toContain("Delio is running  0.1.217");
    expect(plain).toContain(`Code   ${CODE}   if your browser asks; works once, until 16:53`);
    expect(plain).toContain("Delio stopped. npx opendeliobot starts it again.");
  });

  it("starts nothing and asks for no window to stay open when it ran already", () => {
    const { screen, terminal, io } = person(80, 30);
    io.out(runningText({ already: true, address: started.address, opened: true }, terminal));
    io.out(nextText(command, { already: true }, terminal));
    expect(screen.text()).toContain("Delio is already running");
    expect(screen.text()).not.toContain("Keep this window open");
  });

  it("that it ends with the connection, and what keeps it running then", () => {
    const { screen, terminal, io } = person(96, 30);
    io.out(nextText(command, { service: "service install --tunnel" }, terminal));
    expect(screen.text()).toMatchInlineSnapshot(`
      "
            opendeliobot chat                       talk to your bots in a terminal
            opendeliobot pair                       a code for another browser
            opendeliobot setup                      change your AI or add a phone; stop Delio first
            opendeliobot service install --tunnel   keep it running when you disconnect

            Delio stops when you disconnect. Ctrl+C stops it too; your work stays saved."
    `);
  });

  it.each([
    [{}, false], [{ SSH_CONNECTION: "10.0.0.2 52100 10.0.0.9 22" }, true], [{ SSH_TTY: "/dev/pts/1" }, true],
    [{ SSH_CONNECTION: "10.0.0.2 52100 10.0.0.9 22", TMUX: "/tmp/tmux-1000/default,1,0" }, false], [{ SSH_TTY: "/dev/pts/1", STY: "1.pts-0.box" }, false],
  ])("knows a window that a dropped connection closes: %j", (env, ends) => {
    expect(endsWithConnection(env)).toBe(ends);
  });

  it("what to do when setup needs it stopped", () => {
    const { screen, terminal, io } = person(80, 20);
    io.out(stopFirstText("opendeliobot setup", started.address, terminal));
    expect(screen.text()).toMatchInlineSnapshot(`
      "
       ▐••▌ Delio is running, and setup needs it stopped.

            opendeliobot setup       run it again once Delio is stopped
            http://127.0.0.1:8799   or change your AI while it runs, in Settings"
    `);
    expect(stopFirstText("opendeliobot setup", started.address, undefined)).not.toContain("\u001b");
  });

  it("the address without a code, and why, when the server gives none", async () => {
    const said: string[] = [];
    await sayStarted({ version: "0.1.217", address: started.address }, { mint: async () => { throw new Error("this shared server gives no codes"); }, open: async () => true }, undefined, (line) => said.push(line));
    expect(said.join("\n")).toContain(`Open   ${started.address}`);
    expect(said.join("\n")).not.toContain("Code ");
    expect(said.at(-1)).toContain("this shared server gives no codes");
  });
});

describe("a phone's way in", () => {
  const way = { origin: "https://delio.example.com", code: CODE, expiresAt: signIn.expiresAt };
  const invite = `opendeliobot://pair?address=${encodeURIComponent(way.origin)}&token=odb_pair_${"a".repeat(43)}`;
  const rowsOf = (url: string) => qrToString(url).split("\n").filter(Boolean);
  const shown = (columns: number, of: Parameters<typeof phoneText>[0]) => {
    const { screen, terminal, io } = person(columns, 60);
    io.out(phoneText(of, terminal));
    return screen;
  };

  it("a picture to scan, and the same by hand", () => {
    const text = shown(80, way).text();
    expect(text.split("\n").filter((row) => !/[\u2580\u2584\u2588]/.test(row)).join("\n")).toMatchInlineSnapshot(`
      "
            Your phone
            Scan this with its camera, or in the Delio app. Then choose Connect
            there.


            Open   https://delio.example.com/pair   if it can't scan
            Code   FQ2S-9YP8-E72W   works once, until 16:53; keep it private

            It can then chat and approve, not change settings or add devices."
    `);
    expect(text).toContain(rowsOf(`${way.origin}/pair#code=${CODE}`).map((row) => `      ${row}`).join("\n"));
  });

  it("a link that only the app reads, for Android", () => {
    const text = shown(80, { ...way, invite }).text();
    expect(text).toContain("Scan this in the Delio app, not with the camera.");
    expect(text).toContain(rowsOf(invite).map((row) => `      ${row}`).join("\n"));
  });

  it("keeps the picture whole in a window with no room for the margin", () => {
    const rows = rowsOf(invite);
    const screen = shown(rows[0]!.length + 1, { ...way, invite });
    expect(screen.text()).toContain(rows.join("\n"));
    expect(screen.wrapped).toBe(0);
  });

  it("no code before the address answers, only the command for one", () => {
    const { screen, terminal, io } = person(80, 10);
    io.out(phoneLaterText("opendeliobot pair --phone", terminal));
    expect(screen.text().trim()).toBe("Your phone can't reach Delio yet, so there is no code for it.\n      opendeliobot pair --phone   makes one, once the address answers");
  });
});

describe("text written for any output", () => {
  const text = "Reach    https://delio.example.com doesn't reach this server.\n           Point your proxy at http://127.0.0.1:8799, then run: opendeliobot account status";

  it("stays as it is where nothing is drawn", () => expect(inMargin(text, undefined)).toBe(text));

  it("goes in the margin, broken between words but never inside a command", () => {
    for (let columns = 50; columns <= 120; columns++) {
      const { terminal } = person(columns, 40);
      const rows = stripVTControlCharacters(inMargin(text, terminal)).split("\n");
      expect(Math.max(...rows.map((row) => row.length)), `at ${columns}`).toBeLessThanOrEqual(columns);
      expect(rows.every((row) => row.startsWith("      ")), `at ${columns}`).toBe(true);
      expect(rows.some((row) => row.includes("opendeliobot account status")), `at ${columns}`).toBe(true);
      expect(rows.join(" ").replace(/\s+/g, " ").trim(), `at ${columns}`).toBe(text.replace(/\s+/g, " "));
    }
  });
});

describe("while it starts", () => {
  it("a face blinks, and is gone once it runs", () => {
    const { screen, terminal } = person(60, 10);
    const settle = starting(terminal, () => { throw new Error("a terminal gets the face"); });
    const faces = Array.from({ length: 12 }, () => { vi.advanceTimersByTime(420); return screen.text().trim(); });
    expect(new Set(faces)).toEqual(new Set(["▐••▌ Starting Delio…", "▐--▌ Starting Delio…"]));
    settle();
    expect(screen.text().trim()).toBe("");
    vi.advanceTimersByTime(2_000);
    expect(screen.text().trim()).toBe("");
  });

  it("a line of its own without a terminal", () => {
    const said: string[] = [];
    starting(undefined, (line) => said.push(line))();
    expect(said).toEqual(["Starting Delio…"]);
  });
});

it("writes the home folder as a shell reads it", () => {
  expect(shortPath("/Users/sam/.opendeliobot/logs/a.log", "/Users/sam", "darwin")).toBe("~/.opendeliobot/logs/a.log");
  expect(shortPath("/Users/samuel/a.log", "/Users/sam", "darwin")).toBe("/Users/samuel/a.log");
  expect(shortPath("C:\\Users\\sam\\a.log", "C:\\Users\\sam", "win32")).toBe("C:\\Users\\sam\\a.log");
});
