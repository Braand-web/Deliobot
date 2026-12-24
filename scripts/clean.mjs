import { rm } from "node:fs/promises";

const generatedPaths = [
  "dist",
  "dist-companion",
  "dist-electron",
  "dist-native",
  "dist-server",
  "release",
  "electron/resources/speech-helper",
  "electron/resources/Deliobot Speech.app",
  "electron/resources/Deliobot Pointer.app",
];

await Promise.all(
  generatedPaths.map((path) => rm(path, { recursive: true, force: true })),
);
