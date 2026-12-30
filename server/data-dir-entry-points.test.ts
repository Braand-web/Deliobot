import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it, onTestFinished } from "vitest";

import { parseArgs } from "./cli.ts";
import { parseConfigArgs } from "./config-cli.ts";
import type { DataHomes } from "./data-dir.ts";
import { parseSentinelArgs } from "./sentinel/cli.ts";
import { serverCommand } from "./server-launcher.ts";
import { removeTempDir } from "./testing/cleanup.ts";
import { workerPort } from "./testing/worker-port.ts";
import { handoffDir } from "./turn-continuation.ts";

const REAL = join("/fake-account", "person");
const ELSEWHERE = join("/fake-temp", "odb-test-home-1");
const PROFILE = join(REAL, ".opendeliobot-profiles", "work");
const homes = (under: string): DataHomes => ({ under: () => under, realHome: () => REAL });
type Env = Record<string, string | undefined>;

const dataDirOf = (result: { dataDir: string } | { error: string }): string => {
  if ("error" in result) throw new Error(result.error);
  return result.dataDir;
};

const ENTRY_POINTS: Array<[string, (env: Env, home: string) => string, ((env: Env, home: string, given: string) => string) | null]> = [
  ["opendeliobot", (env, home) => dataDirOf(parseArgs(["status"], env, homes(home))), (env, home, given) => dataDirOf(parseArgs(["status", "--data-dir", given], env, homes(home)))],
  ["opendeliobot config", (env, home) => dataDirOf(parseConfigArgs(["backups"], env, homes(home))), (env, home, given) => dataDirOf(parseConfigArgs(["backups", "--data-dir", given], env, homes(home)))],
  ["opendeliobot sentinel", (env, home) => dataDirOf(parseSentinelArgs(["--out", ELSEWHERE], env, homes(home))),
    (env, home, given) => dataDirOf(parseSentinelArgs(["--out", ELSEWHERE, "--data-dir", given], env, homes(home)))],
  ["the container launcher", (env, home) => dirOfCache(serverCommand("/app", env, { exists: () => true, box: { bytes: 4 * 1024 ** 3, cgroupLimit: null }, homes: homes(home) }).env), null],
  ["turn handoffs", (env, home) => resolve(handoffDir(env, homes(home)), ".."), null],
];
const dirOfCache = (env: Env) => resolve(env.ODB_SERVER_COMPILE_CACHE!, "..", "..");

describe.each(ENTRY_POINTS)("%s's data folder", (_name, resolvedAs, flagged) => {
  const resolved = (env: Env, home: string) => resolve(resolvedAs(env, home));
  it("is .opendeliobot under the home in a normal run, and ODB_DATA_DIR (a desktop profile's folder) as given", () => {
    expect(resolved({}, REAL)).toBe(resolve(REAL, ".opendeliobot"));
    expect(resolved({ NODE_ENV: "production" }, REAL)).toBe(resolve(REAL, ".opendeliobot"));
    expect(resolved({ ODB_DATA_DIR: PROFILE }, REAL)).toBe(resolve(PROFILE));
  });

  it.each([{ VITEST: "true" }, { NODE_ENV: "test" }, { ODB_BENCH: "1" }])("refuses the real home's folder in a test or benchmark run: %o", (env) => {
    expect(() => resolved(env, REAL)).toThrow(/ODB_DATA_DIR is not set.*refusing to use the real data folder/);
    expect(resolved({ ...env, ODB_DATA_DIR: PROFILE }, REAL)).toBe(resolve(PROFILE));
    expect(resolved(env, ELSEWHERE)).toBe(resolve(ELSEWHERE, ".opendeliobot"));
  });

  it.skipIf(!flagged)("takes --data-dir in a test run without looking at the home", () => {
    const given = join(ELSEWHERE, "data");
    expect(flagged!({ NODE_ENV: "test" }, REAL, given)).toBe(resolve(given));
  });
});

it("opendeliobot start reads the settings in the folder --data-dir names", () => {
  const home = mkdtempSync(join(tmpdir(), "odb-data-dir-"));
  onTestFinished(() => removeTempDir(home));
  writeFileSync(join(home, "config.json"), "{broken");
  const started = spawnSync(process.execPath, [
    "--experimental-strip-types", "--no-warnings", fileURLToPath(new URL("./opendeliobot.ts", import.meta.url)), "start", "--data-dir", home, "--port", String(workerPort(21_000, 9_000)),
  ], { encoding: "utf8", timeout: 60_000, env: { ...process.env, HOME: home, USERPROFILE: home, ODB_DATA_DIR: "" } });
  expect(started).toMatchObject({ status: 1, stdout: "", stderr: expect.stringContaining("Existing config.json could not be read") });
});
