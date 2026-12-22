import { createMcpHandler } from "mcp-handler";
import { MCP_INSTRUCTIONS, MCP_SERVER_INFO, registerTimelineTools } from "@/lib/mcp";

/**
 * Public, unauthenticated MCP server (Streamable HTTP, stateless) at
 * https://timeline.snipki.de/mcp. Human docs live at /mcp-docs.
 */
const handler = createMcpHandler(registerTimelineTools, {
  serverInfo: MCP_SERVER_INFO,
  instructions: MCP_INSTRUCTIONS,
});

/** A real tool call is a few hundred bytes. */
const MAX_BODY_BYTES = 16 * 1024;

function reject(status: number, code: number, message: string) {
  return Response.json({ jsonrpc: "2.0", error: { code, message }, id: null }, { status });
}

/**
 * Anyone can call this endpoint, so bound what one request can cost: a small
 * body, and one message per request. A JSON-RPC batch would let a few KB ask
 * for megabytes of results, and current MCP revisions no longer use batching.
 */
async function post(request: Request) {
  const tooLarge = () => reject(413, -32600, "Request body too large.");
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) return tooLarge();

  // Count while reading: a chunked request carries no content-length.
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = request.body?.getReader();
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return tooLarge();
    }
    chunks.push(value);
  }
  const body = await new Blob(chunks as BlobPart[]).text();
  if (body.trimStart().startsWith("[")) {
    return reject(400, -32600, "Batch requests are not supported.");
  }

  return handler(
    new Request(request.url, {
      method: "POST",
      headers: request.headers,
      body,
      signal: request.signal,
    }),
  );
}

export { handler as GET, post as POST, handler as DELETE };
