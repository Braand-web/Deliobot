/** Desktop-only first snapshot negotiation. A 204 confirms identical visible data with a new stream cursor. */
export const WARM_HEADER = "x-odb-warm";
export const WARM_CURSOR = "x-odb-cursor";
export const WARM_DIGEST = "x-odb-digest";
export const WARM_MAX_BYTES = 1_048_576;
export const WARM_PREFIX = /^\{"cursor":"([\w:.-]{1,180})",/;
export const WARM_ID = /^[a-f0-9]{64}$/;
