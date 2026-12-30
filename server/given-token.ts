// A token or key a person gives a command, in a file or a variable. Security: no refusal repeats what was given: the
// token itself may stand where the file's name belongs, and fetch quotes the whole of a header it can't send.
import { readFileSync } from "node:fs";

export type GivenToken = { token: string } | { problem: string };

/** Why a file could not be read, without its name. */
export function whyUnread(error: unknown): string {
  const code = (error as NodeJS.ErrnoException | undefined)?.code;
  return code === "ENOENT" ? "not found" : code === "EACCES" || code === "EPERM" ? "no permission" : code ?? "error";
}

/** `--token-file`: one Delio token and nothing else. */
export function tokenInFile(file: string): GivenToken {
  let text: string;
  try { text = readFileSync(file, "utf8").trim(); } catch (error) { return { problem: `the file given with --token-file could not be read (${whyUnread(error)})` }; }
  if (/^odb_[\w-]+$/.test(text)) return { token: text };
  return { problem: `the file given with --token-file ${!text ? "is empty" : /[\r\n]/.test(text) ? "has more than one line; keep only the token in it" : "does not hold a Delio token (odb_…)"}` };
}

/** A request can carry it. Wider than a Delio token: OPENDELIOBOT_TOKEN can also be a reverse proxy's own. */
export const fitsHeader = (token: string): boolean => /^[\w.~+/=-]+$/.test(token);

/** OPENDELIOBOT_TOKEN, when it is set. */
export function tokenInEnv(env: NodeJS.ProcessEnv): GivenToken | undefined {
  const token = env.OPENDELIOBOT_TOKEN?.trim();
  if (!token) return undefined;
  return fitsHeader(token) ? { token } : { problem: "OPENDELIOBOT_TOKEN has a space, a line break or another character that no token has" };
}
