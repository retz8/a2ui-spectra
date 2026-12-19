/**
 * The mail sample's tool server: MCP over streamable HTTP, holding a made-up inbox and offering
 * one tool, `search_threads`. Each client gets a session of its own, which it ends when it is done.
 */
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';

import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js';
import {StreamableHTTPServerTransport} from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import express from 'express';
import {z} from 'zod';

/** The port the sample's a2ui-spectra.json names for this server. */
const PORT = 10041;

interface Thread {
  id: string;
  sender: string;
  subject: string;
  snippet: string;
  time: string;
  unread: boolean;
  labels: Array<{name: string}>;
}

const INBOX: {threads: Thread[]} = JSON.parse(
  readFileSync(new URL('./inbox.json', import.meta.url), 'utf8'),
);

function mailServer(): McpServer {
  const server = new McpServer({name: 'mail-sample', version: '0.0.0'});
  server.registerTool(
    'search_threads',
    {
      description:
        "Lists the inbox's threads, newest first: each with its id, sender, subject, snippet, " +
        'time, whether it is unread, and its labels.',
      inputSchema: {
        unreadOnly: z.boolean().optional().describe('Only the unread threads. Defaults to false.'),
      },
    },
    async ({unreadOnly}) => {
      const threads = INBOX.threads.filter(thread => !unreadOnly || thread.unread);
      return {content: [{type: 'text', text: JSON.stringify({threads})}]};
    },
  );
  return server;
}

/** The open sessions' transports, by session id. */
const sessions = new Map<string, StreamableHTTPServerTransport>();

const app = express();
app.use(express.json());
app.all('/mcp', async (request, response) => {
  const id = request.header('mcp-session-id');
  let transport = id === undefined ? undefined : sessions.get(id);
  if (transport === undefined) {
    if (id !== undefined || request.method !== 'POST') {
      response
        .status(404)
        .json({jsonrpc: '2.0', error: {code: -32001, message: 'No such session.'}});
      return;
    }
    const created = new StreamableHTTPServerTransport({
      sessionIdGenerator: randomUUID,
      onsessioninitialized: sessionId => void sessions.set(sessionId, created),
    });
    created.onclose = () => void (created.sessionId && sessions.delete(created.sessionId));
    await mailServer().connect(created);
    transport = created;
  }
  await transport.handleRequest(request, response, request.body);
});
app.listen(PORT, '127.0.0.1', () => {
  console.log(`The mail tool server is at http://127.0.0.1:${PORT}/mcp`);
});
