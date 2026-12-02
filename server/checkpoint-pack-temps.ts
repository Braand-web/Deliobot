import { readdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";

/** Longer than one git call. An interrupted `git gc` or repack leaves `tmp_pack_*` files that `git gc --prune` never
 * removes, and they are not loose objects, so a collection is never owed for them. The next snapshot deletes only the
 * ones no git is still writing. */
export const STALE_PACK_TEMP_MS = 10 * 60 * 1000;

/** Drops pack files an interrupted `git gc` or repack left behind. A file still being written is newer than
 * {@link STALE_PACK_TEMP_MS} and stays. Never throws into the turn. */
export function sweepStalePackTemps(shadow: string, now = Date.now()): void {
  const packDir = join(shadow, ".git", "objects", "pack");
  let names: string[];
  try { names = readdirSync(packDir); } catch { return; }
  for (const name of names) {
    if (!name.startsWith("tmp_pack_")) continue;
    const file = join(packDir, name);
    try {
      if (statSync(file).mtimeMs > now - STALE_PACK_TEMP_MS) continue;
      rmSync(file, { force: true });
    } catch { /* a git that still holds this file keeps it */ }
  }
}
