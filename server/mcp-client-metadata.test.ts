import type { IncomingMessage } from "node:http";
import { describe, expect, it } from "vitest";

import {
  httpsOrigin,
  MCP_OAUTH_CALLBACK_PATH,
  MCP_OAUTH_CLIENT_METADATA_PATH,
  mcpCallbackOrigin,
  mcpClientMetadataDocument,
  mcpClientMetadataUrl,
  mcpOAuthPublicAnswer,
} from "./mcp-client-metadata.ts";

describe("httpsOrigin", () => {
  it("accepts canonical https origins and explicit :443 ports", () => {
    expect(httpsOrigin("https://odb.example")).toBe("https://odb.example");
    expect(httpsOrigin("https://odb.example/")).toBe("https://odb.example");
    expect(httpsOrigin("https://odb.example:443")).toBe("https://odb.example");
    expect(httpsOrigin("https://odb.example:443/")).toBe("https://odb.example");
    expect(httpsOrigin("HTTPS://ODB.EXAMPLE:443/")).toBe("https://odb.example");
    expect(httpsOrigin("https://[::1]:443")).toBe("https://[::1]");
    expect(httpsOrigin("https://odb.example:8443/")).toBe("https://odb.example:8443");
  });

  it("rejects non-https schemes, credentials, paths, queries, fragments, and malformed origins", () => {
    for (const invalid of [
      null,
      undefined,
      "",
      "not a url",
      "http://odb.example",
      "http://odb.example:443",
      "https://user:pw@odb.example:443",
      "https://user@odb.example:443",
      "https://@odb.example:443",
      "https://odb.example:443/path",
      "https://odb.example:443/foo/../",
      "https://odb.example:443?a=1",
      "https://odb.example:443#hash",
      "https://odb.example:",
      "https://odb.example:0443",
    ]) {
      expect(httpsOrigin(invalid), String(invalid)).toBeNull();
    }
  });
});

describe("mcpClientMetadataUrl, mcpClientMetadataDocument and mcpCallbackOrigin", () => {
  it("normalizes explicit :443 consistently across url, document, and callback origin", () => {
    expect(mcpClientMetadataUrl("https://odb.example:443")).toBe(`https://odb.example${MCP_OAUTH_CLIENT_METADATA_PATH}`);
    expect(mcpClientMetadataDocument("https://odb.example:443").client_id).toBe(`https://odb.example${MCP_OAUTH_CLIENT_METADATA_PATH}`);
    expect(mcpCallbackOrigin("https://odb.example:443", ["https://odb.example"])).toBe("https://odb.example");
  });
});

describe("mcpOAuthPublicAnswer", () => {
  it("dispatches metadata and callback routes and returns null for unrelated paths", async () => {
    const req = { method: "GET", headers: { host: "odb.example:443", "x-forwarded-proto": "https" } } as unknown as IncomingMessage;
    const meta = await mcpOAuthPublicAnswer(req, MCP_OAUTH_CLIENT_METADATA_PATH, "GET", "", async () => ({ status: 500, text: "unused" }));
    expect(meta).toEqual({ status: 200, text: JSON.stringify(mcpClientMetadataDocument("https://odb.example")), type: "application/json; charset=utf-8" });

    const cb = await mcpOAuthPublicAnswer(req, MCP_OAUTH_CALLBACK_PATH, "GET", "?code=1", async (host, search) => ({ status: 200, text: `${host}:${search}` }));
    expect(cb).toEqual({ status: 200, text: "odb.example:443:?code=1", type: "text/plain; charset=utf-8" });

    const badMethod = await mcpOAuthPublicAnswer(req, MCP_OAUTH_CALLBACK_PATH, "POST", "", async () => ({ status: 500, text: "unused" }));
    expect(badMethod?.status).toBe(400);

    expect(await mcpOAuthPublicAnswer(req, "/api/health", "GET", "", async () => ({ status: 200, text: "ok" }))).toBeNull();
  });
});
