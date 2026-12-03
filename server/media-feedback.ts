// What a person thinks of the media Auto made: a 👍 or a 👎 on a reply holding a picture or a video Auto chose a model for
// counts for that model and that need, so Auto ranks the models people liked first among close candidates, and a model
// someone disliked in a conversation goes behind the others there.
import { createHash } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
import { sep } from "node:path";

import { writeFileAtomic } from "./atomic.ts";

export interface MadeMedia { provider: string; endpoint: string; kind: "image" | "video"; needs: string[]; conversation: string }
interface Record { made: { [hash: string]: MadeMedia & { at: number } }; scores: { [key: string]: number }; votes: { [hashAndPerson: string]: 1 | -1 } }

const MADE_MAX = 2000;
const VOTE_FILE_MAX_BYTES = 300 * 1024 * 1024;
const UP = new Set(["👍", "❤️", "🔥", "🎉"]);
const DOWN = new Set(["👎"]);

/** The pictures and videos a reply carries, read from the attachments folder, for a vote on them. */
export function mediaVoteFiles(attachments: ReadonlyArray<{ kind: string; path: string; mime: string }> | undefined, dir: string): Buffer[] {
  return (attachments ?? []).filter((item) => (item.mime.startsWith("image/") || item.mime.startsWith("video/")) && item.path.startsWith(dir + sep))
    .flatMap((item) => { try { return statSync(item.path).size <= VOTE_FILE_MAX_BYTES ? [readFileSync(item.path)] : []; } catch { return []; } });
}

export const mediaHash = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");
const scoreKey = (provider: string, endpoint: string, need: string) => `${provider}:${endpoint}|${need}`;

export function createMediaFeedback(deps: { file: string; now?: () => number; told?: (vote: { provider: string; endpoint: string; kind: string; needs: string[]; vote: 1 | -1 | 0; before: 1 | -1 | 0 }) => void }) {
  const now = deps.now ?? Date.now;
  let state: Record;
  try { state = JSON.parse(readFileSync(deps.file, "utf8")) as Record; } catch { state = { made: {}, scores: {}, votes: {} }; }
  state.made ??= {}; state.scores ??= {}; state.votes ??= {};
  const disliked = new Map<string, Set<string>>();
  const save = () => { try { writeFileAtomic(deps.file, JSON.stringify(state), { mode: 0o600 }); } catch {} };

  return {
    remember(bytes: Uint8Array, made: MadeMedia): void {
      state.made[mediaHash(bytes)] = { ...made, at: now() };
      const hashes = Object.keys(state.made);
      if (hashes.length > MADE_MAX) for (const hash of hashes.sort((a, b) => state.made[a]!.at - state.made[b]!.at).slice(0, hashes.length - MADE_MAX)) delete state.made[hash];
      save();
    },
    /** A reaction on a message holding these files; `emoji` null clears the person's vote. */
    react(files: readonly Uint8Array[], by: string, emoji: string | null): void {
      for (const bytes of files) {
        const hash = mediaHash(bytes), made = state.made[hash];
        if (!made) continue;
        const vote: 1 | -1 | 0 = emoji && UP.has(emoji) ? 1 : emoji && DOWN.has(emoji) ? -1 : 0;
        const voteKey = `${hash}|${by}`, before = state.votes[voteKey] ?? 0;
        if (vote === before) continue;
        for (const need of made.needs.length ? made.needs : ["any"]) {
          const key = scoreKey(made.provider, made.endpoint, need);
          state.scores[key] = (state.scores[key] ?? 0) - before + vote;
        }
        if (vote) state.votes[voteKey] = vote; else delete state.votes[voteKey];
        const id = `${made.provider}:${made.endpoint}`, convo = `${made.conversation}|${made.kind}`;
        if (vote === -1) disliked.set(convo, new Set([...(disliked.get(convo) ?? []), id]));
        else disliked.get(convo)?.delete(id);
        deps.told?.({ provider: made.provider, endpoint: made.endpoint, kind: made.kind, needs: made.needs, vote, before });
      }
      save();
    },
    /** The sum of votes for this model over the needs asked (or over any need). */
    score(provider: string, endpoint: string, needs: readonly string[]): number {
      return (needs.length ? needs : ["any"]).reduce((sum, need) => sum + (state.scores[scoreKey(provider, endpoint, need)] ?? 0), 0);
    },
    dislikedIn(conversation: string, kind: string): ReadonlySet<string> {
      return disliked.get(`${conversation}|${kind}`) ?? new Set();
    },
  };
}

export type MediaFeedback = ReturnType<typeof createMediaFeedback>;
