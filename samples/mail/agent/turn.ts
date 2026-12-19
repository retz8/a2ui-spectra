/**
 * One turn of the agent: the user's message read, the model asked with the mail catalog's prompt,
 * its reply parsed into A2UI by the agent SDK, the threads the tool returned added as the
 * surface's data model, and the answer published as the task's status.
 */
import {type Message, type Part, Role, type Task, TaskState} from '@a2a-js/sdk';
import {
  AgentEvent,
  type AgentExecutor,
  type ExecutionEventBus,
  type RequestContext,
} from '@a2a-js/sdk/server';
import {
  A2uiGenerator,
  CatalogConfig,
  DirectJsonFormatFactory,
  readRendererCapabilities,
  type AgentToRendererMessage,
  type ResponsePart,
} from '@a2ui/agent';
import type {Content} from '@google/genai';

import {askModel, type ToolResult} from './model.ts';
import {INSTRUCTIONS} from './prompt.ts';

const A2UI_MIME_TYPE = 'application/a2ui+json';

const generator = new A2uiGenerator([
  CatalogConfig.fromPath(new URL('../catalog/catalog.json', import.meta.url).pathname),
]);

function textPart(text: string): Part {
  return {content: {$case: 'text', value: text}, metadata: undefined, filename: '', mediaType: ''};
}

function a2uiPart(data: unknown): Part {
  return {
    content: {$case: 'data', value: data},
    metadata: {mimeType: A2UI_MIME_TYPE},
    filename: '',
    mediaType: '',
  };
}

/** The reply's parts: A2A 1.0 holds a block's messages in one part, A2A 0.3 one part a message. */
function toParts(parts: ResponsePart[], a2a03: boolean): Part[] {
  return parts.flatMap(part => {
    if (part.type === 'text') return part.text.trim() ? [textPart(part.text.trim())] : [];
    return a2a03 ? part.a2ui.map(a2uiPart) : [a2uiPart(part.a2ui)];
  });
}

export class MailExecutor implements AgentExecutor {
  /** Each conversation's contents so far, by context id. */
  private readonly histories = new Map<string, Content[]>();

  cancelTask = async (): Promise<void> => {};

  async execute(context: RequestContext, eventBus: ExecutionEventBus): Promise<void> {
    const task: Task = {
      id: context.taskId,
      contextId: context.contextId,
      status: {
        state: TaskState.TASK_STATE_WORKING,
        timestamp: new Date().toISOString(),
        message: undefined,
      },
      artifacts: [],
      history: [context.userMessage],
      metadata: {},
    };
    eventBus.publish(AgentEvent.task(context.task ?? task));
    try {
      const parts = await this.answer(context);
      this.finish(context, eventBus, TaskState.TASK_STATE_COMPLETED, parts);
    } catch (error) {
      console.error(error);
      const detail = error instanceof Error ? error.message : String(error);
      this.finish(context, eventBus, TaskState.TASK_STATE_FAILED, [
        textPart(`The agent could not answer: ${detail}`),
      ]);
    }
  }

  private async answer(context: RequestContext): Promise<Part[]> {
    const capabilities = readRendererCapabilities(context.userMessage.metadata, '1.0');
    if (!capabilities) {
      return [
        textPart('This agent answers in A2UI v1.0, and the message offered no v1.0 renderer.'),
      ];
    }
    const processor = generator.createProcessor(capabilities, new DirectJsonFormatFactory());
    const text = context.userMessage.parts
      .flatMap(part => (part.content?.$case === 'text' ? [part.content.value] : []))
      .join('\n');
    const history = this.histories.get(context.contextId) ?? [];
    this.histories.set(context.contextId, history);
    history.push({role: 'user', parts: [{text}]});

    const {text: reply, toolResults} = await askModel(
      `${INSTRUCTIONS}\n\n${processor.promptSnippet}`,
      history,
    );
    const parts = withThreads(processor.parseResponse(reply), toolResults);
    return toParts(parts, isA2a03(context.context.requestedVersion));
  }

  private finish(
    context: RequestContext,
    eventBus: ExecutionEventBus,
    state: TaskState,
    parts: Part[],
  ): void {
    const message: Message = {
      role: Role.ROLE_AGENT,
      messageId: crypto.randomUUID(),
      parts,
      taskId: context.taskId,
      contextId: context.contextId,
      extensions: [],
      metadata: {},
      referenceTaskIds: [],
    };
    eventBus.publish(
      AgentEvent.statusUpdate({
        taskId: context.taskId,
        contextId: context.contextId,
        status: {state, timestamp: new Date().toISOString(), message},
        metadata: {},
      }),
    );
  }
}

/**
 * The inbox surface's data model, written by the agent: the threads the last `search_threads`
 * call returned, at `/threads` of each surface the reply creates.
 */
function withThreads(parts: ResponsePart[], toolResults: ToolResult[]): ResponsePart[] {
  const result = toolResults.findLast(each => each.name === 'search_threads');
  if (result === undefined) return parts;
  const {threads} = JSON.parse(result.text) as {threads: unknown[]};
  return parts.map(part => {
    if (part.type !== 'a2ui') return part;
    const dataModels = part.a2ui.flatMap(message =>
      'createSurface' in message
        ? [
            {
              version: '1.0',
              updateDataModel: {
                surfaceId: message.createSurface.surfaceId,
                path: '/threads',
                value: threads,
              },
            } as AgentToRendererMessage,
          ]
        : [],
    );
    return {...part, a2ui: [...part.a2ui, ...dataModels]};
  });
}

/** Whether a request is A2A 0.3, as the A2A SDK reads it: no `A2A-Version`, or 0.3. */
function isA2a03(requestedVersion: string | undefined): boolean {
  return !requestedVersion || requestedVersion === '0.3';
}
