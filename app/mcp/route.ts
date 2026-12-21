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

export { handler as GET, handler as POST, handler as DELETE };
