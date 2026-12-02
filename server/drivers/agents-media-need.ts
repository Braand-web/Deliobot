export const MEDIA_NEED_SCHEMA = {
  type: "object",
  description: "For Auto. quality: draft (a cheap try), standard or premium. needs: any of text, photo, cinematic, talking, sound, character.",
  properties: {
    quality: { type: "string", enum: ["draft", "standard", "premium"] },
    needs: { type: "array", items: { type: "string" } },
  },
} as const;
