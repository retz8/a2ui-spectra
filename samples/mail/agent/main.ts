/**
 * The mail sample's agent: an A2A server, on A2A 1.0 and, through the A2A SDK's compatibility
 * layer, A2A 0.3, answering in A2UI v1.0 with the mail sample's catalog.
 */
import {A2A_PROTOCOL_VERSION, AGENT_CARD_PATH, type AgentCard} from '@a2a-js/sdk';
import {duplicateInterfacesForLegacy} from '@a2a-js/sdk/compat/v0_3';
import {DefaultRequestHandler, InMemoryTaskStore} from '@a2a-js/sdk/server';
import {agentCardHandler, jsonRpcHandler, UserBuilder} from '@a2a-js/sdk/server/express';
import express, {type NextFunction, type Request, type Response} from 'express';

import {MailExecutor} from './turn.ts';

/** The port the sample's a2ui-spectra.json names for the agent. */
const PORT = 10040;
const JSON_RPC_PATH = '/a2a/jsonrpc';
const A2UI_EXTENSION = 'https://a2ui.org/a2a-extension/a2ui/v1.0';
const CATALOG_ID =
  'https://github.com/retz8/a2ui-spectra/blob/main/samples/mail/catalog/catalog.json';
const TURN_METHODS = new Set([
  'message/send',
  'message/stream',
  'SendMessage',
  'SendStreamingMessage',
]);

const card: AgentCard = {
  name: 'Mail sample agent',
  description: 'Shows your inbox as a list of threads.',
  supportedInterfaces: duplicateInterfacesForLegacy(
    [
      {
        url: `http://127.0.0.1:${PORT}${JSON_RPC_PATH}`,
        protocolBinding: 'JSONRPC',
        tenant: '',
        protocolVersion: A2A_PROTOCOL_VERSION,
      },
    ],
    ['JSONRPC'],
  ),
  provider: undefined,
  version: '0.0.0',
  capabilities: {
    streaming: true,
    pushNotifications: false,
    extensions: [
      {
        uri: A2UI_EXTENSION,
        description: 'Answers in A2UI v1.0 with the mail sample catalog.',
        required: false,
        params: {supportedCatalogIds: [CATALOG_ID]},
      },
    ],
    extendedAgentCard: false,
  },
  securitySchemes: {},
  securityRequirements: [],
  defaultInputModes: ['text'],
  defaultOutputModes: ['text'],
  skills: [
    {
      id: 'inbox',
      name: 'Inbox',
      description: "Lists the inbox's threads.",
      tags: ['mail'],
      examples: ['What is unread in my inbox?'],
      inputModes: [],
      outputModes: [],
      securityRequirements: [],
    },
  ],
  documentationUrl: '',
  signatures: [],
};

/** Names the A2UI extension the reply uses in its extensions header, as A2UI's A2A binding asks. */
function a2uiExtensionHeader(request: Request, response: Response, next: NextFunction): void {
  if (TURN_METHODS.has(request.body?.method)) {
    const a2a03 = !request.header('A2A-Version') || request.header('A2A-Version') === '0.3';
    response.setHeader(a2a03 ? 'X-A2A-Extensions' : 'A2A-Extensions', A2UI_EXTENSION);
  }
  next();
}

const requestHandler = new DefaultRequestHandler(card, new InMemoryTaskStore(), new MailExecutor());
const app = express();
app.use(
  `/${AGENT_CARD_PATH}`,
  agentCardHandler({agentCardProvider: requestHandler, legacyCompat: {enabled: true}}),
);
app.use(JSON_RPC_PATH, express.json(), a2uiExtensionHeader);
app.use(
  JSON_RPC_PATH,
  jsonRpcHandler({
    requestHandler,
    userBuilder: UserBuilder.noAuthentication,
    legacyCompat: {enabled: true},
  }),
);
app.listen(PORT, '127.0.0.1', () => {
  console.log(`The mail sample agent is at http://127.0.0.1:${PORT}`);
});
