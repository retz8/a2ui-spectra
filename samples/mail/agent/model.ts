/**
 * One model turn: Gemini asked with the conversation so far, each function call it makes answered
 * by the mail tool server over MCP, until it answers in text.
 */
import {type Content, type FunctionDeclaration, GoogleGenAI} from '@google/genai';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {StreamableHTTPClientTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-3.8-flash';

/** How many function calls one turn may make before the model must answer. */
const MAX_CALLS = 4;

const gemini = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});

function mailServerUrl(): URL {
  const url = process.env.MAIL_SERVER_URL?.trim();
  if (!url) throw new Error('MAIL_SERVER_URL is not set, so the inbox cannot be read.');
  return new URL(url);
}

/** A tool's answer to one of the model's calls: the tool's name and the text it answered with. */
export interface ToolResult {
  name: string;
  text: string;
}

/**
 * Asks the model, adding its replies and the tool results to `history`; returns its text and the
 * tools' answers.
 */
export async function askModel(
  systemInstruction: string,
  history: Content[],
): Promise<{text: string; toolResults: ToolResult[]}> {
  const mail = new Client({name: 'mail-sample-agent', version: '0.0.0'});
  const transport = new StreamableHTTPClientTransport(mailServerUrl());
  await mail.connect(transport);
  try {
    const {tools} = await mail.listTools();
    const functionDeclarations: FunctionDeclaration[] = tools.map(tool => ({
      name: tool.name,
      description: tool.description,
      parametersJsonSchema: tool.inputSchema,
    }));
    const toolResults: ToolResult[] = [];
    for (let calls = 0; ; calls++) {
      const response = await gemini.models.generateContent({
        model: MODEL,
        contents: history,
        config: {systemInstruction, tools: [{functionDeclarations}]},
      });
      const content = response.candidates?.[0]?.content;
      if (content) history.push(content);
      const call = response.functionCalls?.[0];
      if (!call || calls === MAX_CALLS) return {text: response.text ?? '', toolResults};
      const result = await mail.callTool({name: call.name ?? '', arguments: call.args ?? {}});
      const answer = result.content as Array<{type: string; text?: string}>;
      toolResults.push({name: call.name ?? '', text: answer.map(item => item.text ?? '').join('')});
      history.push({
        role: 'user',
        parts: [
          {functionResponse: {id: call.id, name: call.name, response: {result: result.content}}},
        ],
      });
    }
  } finally {
    await transport.terminateSession();
    await mail.close();
  }
}
