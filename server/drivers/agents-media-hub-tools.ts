import type { ToolCallContext, ToolCallResult } from "./agents-call.ts";
import type { Json } from "./agents-client.ts";

export const MEDIA_HUB_TOOL_NAMES: ReadonlySet<string> = new Set(["media_models", "media_model", "media_run", "media_status", "media_cancel"]);

const PATHS: Record<string, string> = {
  media_models: "/api/internal/media/models", media_model: "/api/internal/media/model", media_run: "/api/internal/media/run",
  media_status: "/api/internal/media/status", media_cancel: "/api/internal/media/cancel",
};

export async function callMediaHubTool(name: string, args: Json, context: ToolCallContext): Promise<ToolCallResult> {
  const { ok, body } = await context.client.apiResponse(PATHS[name]!, {
    method: "POST",
    body: JSON.stringify({ fromBotId: context.botId, fromThreadId: context.threadId, ...args }),
  });
  return ok ? { text: String(body.text ?? "") } : { text: String(body.error ?? "The media request failed. Try again shortly."), isError: true };
}

const PROVIDER = { type: "string", enum: ["higgsfield", "fal"], description: "higgsfield or fal (fal.ai)." };
const ENDPOINT = { type: "string", minLength: 3, maxLength: 200, description: "The model's endpoint, as media_models lists it." };

export const MEDIA_HUB_TOOL_DEFINITIONS = [
  {
    name: "media_models",
    description: "List the image, video, audio and other models included with Delio (Higgsfield and fal.ai), with their kind. Use it to pick a model the simple tools do not cover.",
    inputSchema: {
      type: "object", additionalProperties: false,
      properties: {
        provider: PROVIDER,
        kind: { type: "string", maxLength: 20, description: "image, edit, video, music, voice, sound, 3d or other." },
        query: { type: "string", maxLength: 100, description: "Words to search, such as kling or lip sync." },
      },
    },
  },
  {
    name: "media_model",
    description: "Read one model's input fields and an example price before calling media_run with it.",
    inputSchema: {
      type: "object", additionalProperties: false,
      properties: { provider: PROVIDER, endpoint: ENDPOINT, input: { type: "object", description: "An input to price; optional." } },
      required: ["provider", "endpoint"],
    },
  },
  {
    name: "media_run",
    description:
      "Run any included model with any input its schema takes, paid from Delio credits. Every output is attached to your reply or saved in your folder. When the answer asks for confirmation, tell the person the price and run again with confirmed only after they agree.",
    inputSchema: {
      type: "object", additionalProperties: false,
      properties: {
        provider: PROVIDER, endpoint: ENDPOINT,
        input: { type: "object", description: "The model's input fields, exactly as its schema names them." },
        files: { type: "object", additionalProperties: { type: "string" }, description: "Input field → path of a file in your folder, sent to the provider and replaced by its URL." },
        confirmed: { type: "boolean", description: "true only after the person agreed to the price." },
      },
      required: ["provider", "endpoint", "input"],
    },
  },
  {
    name: "media_status",
    description: "Check a long generation media_run left running, and attach its outputs once it is done.",
    inputSchema: {
      type: "object", additionalProperties: false,
      properties: { provider: PROVIDER, request_id: { type: "string", minLength: 6, maxLength: 80 }, endpoint: { type: "string", maxLength: 200 } },
      required: ["provider", "request_id"],
    },
  },
  {
    name: "media_cancel",
    description: "Cancel a generation that has not started yet; its credits come back.",
    inputSchema: {
      type: "object", additionalProperties: false,
      properties: { provider: PROVIDER, request_id: { type: "string", minLength: 6, maxLength: 80 } },
      required: ["provider", "request_id"],
    },
  },
];
