# Spectra

Spectra, introduced as "Spectra for A2UI": a debugging and observation tool for the developer of an A2UI agent. Settled 2026-10-17.

---

## What Spectra is

- A debugging and observation tool for the developer of an A2UI agent: attach to the running agent, see every turn, check and preview it, record and replay it.
- It runs as one local process. Nothing is deployed and there is no cloud for it; at most, a hosted static viewer that opens files locally.
- It is proposed to the A2UI community on its own, apart from A2UIVerse, and is aimed at moving into upstream's `tools/` as `@a2ui/spectra`. Until then it lives in `a2ui-spectra`.
- **Name in prose:** "Spectra", or "Spectra for A2UI" when introducing it.

## Existing tools

Spectra is a debugging and observation tool for the developer of an A2UI agent. It works with any A2UI agent, in any language and on any framework. It sees inside the turn, the exact model request, the raw response, tool calls, tokens, retries and the A2UI step, and replays a turn without paying for the model, behind one turn record format and one viewer across transports.

### Upstream

As read at the pin, under [Upstream landscape](#upstream-landscape).

Upstream's roadmap (`docs/site/src/content/docs/roadmap.mdx`) is five stages in a loop: build components, configure agents, evaluate, distribute, and monitor and evolve. "The A2UI CLI is at the center because we plan for it to cover every stage."

The tools and planned items nearest to Spectra:

- **The `a2ui` CLI** (`dart/a2ui_cli`, the Dart package `a2ui_cli`) has two commands, both on catalog files: `codegen`, which generates typesafe component builders from a catalog, and `lint`. It ships as pre-built binaries on GitHub releases, with a curl install script, and on pub.dev. Upstream's root `README.md` says it "covers the Build stage today", with support "planned for every stage so you or a coding agent can run the workflow from a terminal". The roadmap page's table plans it at every stage: "Scaffold, generate, preview, and publish components and catalogs"; "Generate skills and connect catalogs to agents"; "Validate output and run evaluation suites"; "Package agents for native apps, assistants, and MCP Apps hosts"; "Pull usage and feedback data back into your project".
- **The evaluate stage:** `eval/`, an evaluation framework on Inspect AI that scores model output against the project's own datasets. Planned: tooling to evaluate your own agents, combining "Deterministic rules that check payloads against your catalog", an LLM judge, and "Tool usage as a judge, which looks at the agent's tool calls and context".
- **The monitor stage,** planned: "Guidance on which logs to collect from gen-UI experiences, such as rendered surfaces, user actions, errors, and abandoned flows".
- **The Gallery App** is described in the framework adapter blueprint (`blueprints/modules/a2ui_framework_adapter.blueprint.md`) as "a comprehensive development, demonstration, and debugging tool that serves as the reference environment for an A2UI renderer", for inspecting the live data model and stepping through progressive rendering.
- **The "Protocol Debug Inspector" drawer** on the page of the MCP Apps in A2UI guide's sample (`docs/site/src/content/docs/guides/mcp-apps-in-a2ui.mdx`, the sample `samples/community/mcp/a2ui-kanban/`) shows "the live A2UI messages, `postMessage` frames, and MCP tool calls behind each action".
- **A2UI Composer** (`tools/composer/`, React on Next.js, on CopilotKit) builds a widget through a chat, with a live preview, for its JSON to be pasted into an agent's components. It renders the v0.9 basic catalog through the React renderer. Its theater steps through pre-built A2UI streaming scenarios.
- **Flutter's Catalog Gallery and Composer** live in the `flutter/genui` repo and are listed in the "Dev tools" table of upstream's `samples/README.md`.

### Outside upstream

Tools that attach to a live agent, as of 2026-10-17:

| Tool                                                                    | Attaches over                               | What it covers                                                                                                                                                         |
| ----------------------------------------------------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`agui-inspector`](https://github.com/dogganidhal/agui-inspector)       | AG-UI                                       | Sends runs to the agent and records every request and SSE frame with timing; validates against AG-UI's schemas; renders A2UI v0.8 and v0.9; saves and reopens sessions |
| [`a2a-a2ui-inspector`](https://github.com/suyangw-g/a2a-a2ui-inspector) | A2A                                         | Chats with an A2A agent and renders its A2UI v0.9 surfaces                                                                                                             |
| [`a2ui-inspector`](https://github.com/zhijiewong/a2ui-inspector)        | WebSocket, SSE, an HTTP proxy, JSONL replay | An A2UI v0.9 sidecar; sends actions back to the agent; a validation CLI                                                                                                |
| [`agent-surface`](https://github.com/kimjusnu/agent-surface)            | Adapters for AG-UI, A2UI and MCP Apps       | A host with trace replay and diff, and an evaluation gate that writes JUnit output for CI                                                                              |
| [`a2ui-debugger`](https://github.com/mgechev/a2ui-debugger)             | A bare SSE stream, or pasted JSON           | An A2UI v0.8 message log, state tree, preview and time travel                                                                                                          |

## Features

### v1

**Seeing the turn**

- The turn list, and a turn view with the input, the raw text, the A2UI tree, the data model and the preview.
- Everything else the agent returns: collected data, metadata, text. A2UI is one part of the response, not all of it.
- The exact model request: system prompt, tool definitions, model id and settings.
- Token usage, with cache reads and writes, the hit ratio, and the estimated cost with its price table's date.
- The prefix break: where a model call's request stops sharing its prefix with the earlier call of the same model in the conversation, and what differs there.
- Tool calls.
- The A2UI step: which raw text became which component, retries and the parse or validation errors that caused them, and the inference format.
- A timeline of the turn: time to the first token, time to the first component, and the duration of each tool call.

**Checking it**

- The response is A2UI and matches the schema of its protocol version.
- The response matches the catalog.
- Every child id points to an existing component, there is exactly one root, and nothing loops back on itself.
- Every path the UI binds to is filled by the data model.

**Using the drawn surface**

- A preview you can press. Pressing a control shows the exact action event the agent would receive, with its data model snapshot, and can send it to the agent as the next turn.
- Preview variants for narrow and wide widths.

**Not paying for every run**

- One-click save as fixture.
- Three replay modes, each labelled with its cost:
  - **everything recorded** (model and tools): free;
  - **tools recorded, model live:** model tokens only;
  - **live:** every model and tool call, nothing served from the record.

  A cache keyed by the exact request means an unchanged request never reaches the model twice. This is the record-and-replay pattern of Ruby's VCR and Netflix's Polly.js, applied to model calls.

  The first two modes differ in what a miss does. In both, a request identical to a recorded one is served from the record. With everything recorded, a request that matches nothing is an error and no call leaves the machine; with the model live, a model request that matches nothing goes to the provider, so a replay after a prompt edit pays only from the point where the request changed. A tool request that matches nothing has no live fallback in either mode.

- A test command that runs every fixture with model and tools recorded, for CI.

**The dev loop**

- Under `a2ui-spectra run`: restarting the agent and reading its logs.
- Restarting the agent on save, unless the agent's own dev server already reloads.
- Re-running the last turn with one press.
- The preview reloading when the catalog changes, when its preview page is served by the catalog's dev server.

### After v1

- Preview variants for light and dark, and other themes.
- **Fixture editing:** change a recorded tool result (an empty list, a very long list, a very long name, a missing field) and replay.
- **Tokens split by where they went:** system prompt, the catalog schema in the prompt, tool results and conversation history.
- **Fixture to test:** pin assertions (the response is valid, contains a component, offers an action) and export the fixture as a test.
- **Prompt diff:** edit the prompt, replay fixtures with the model live, and see old and new responses side by side, with differences in the tree and in the checks.
- **Prompt drafts in the browser:** edit the system prompt of a recorded turn as a draft and replay it against the recorded tool results through the model proxy, without touching the agent. A winning draft is then copied into the code. Replaying with tools recorded only works while the model keeps asking for the same tool calls; a draft that makes it ask for a different call needs the real agent running.
- Clicking a component or a prompt section opens the source file in the editor.

## Framing

A file format, taps at the edges every stack shares, and one viewer. HAR, the HTTP Archive format, works this way: browsers and proxies write it, any HAR viewer reads it, and none of them depends on the language the website was written in.

```
  host: Spectra's message box, or the adopter's own host app
    │ A2UI over the agent's transport
    ▼
 ┌─────────────────────────── a2ui-spectra, local ───────────────────────────┐
 │ transport adapter (A2A in v1): wire proxy, and host for the message box   │
 │ model proxy · tool proxy · OTLP/HTTP receiver                             │
 │ turn records on disk = fixtures                                           │
 │ viewer ── preview protocol ───────────────────────────────────────────────┼──▶ preview adapter in the catalog's own app
 └───────────────────────────────────────────────────────────────────────────┘
    ▲ wire          ▲ model API calls      ▲ tool calls (MCP, HTTP)   ▲ OpenTelemetry spans
    └───────────────┴──────────────────────┴──────────────────────────┘
                            the agent (any language, any framework)
```

- **Default host:** Spectra's own message box sends the first message.
- **Transport-neutral core.** The turn record, the checks, the viewer, the preview, the model and tool proxies and the OpenTelemetry receiver carry nothing transport-specific. Each transport is an adapter that does both the proxying and the hosting. A2A is the adapter in v1.
- This follows A2UI's own split. The protocol "defines the JSON message structure and the semantic contract between the Agent and the Renderer, but it does not mandate a specific transport layer" (`specification/v1_0/docs/a2ui_protocol.md`, "Transport decoupling"). A transport must deliver messages in order, delimit each message, carry metadata (the data model sent with actions, and the exchange of capabilities), and may give a return channel for actions. Each binding maps that contract onto one transport, and so does each adapter.

## Capture

Capture works at three depths. Each depth adds to the view, and each works without the ones below it.

1. **The wire, with no code change.** The transport adapter sits between the host and the agent. It sees the A2UI messages, the data model, actions and timing.
2. **Model and tool calls, at the network edge and through OpenTelemetry.** The model proxy and the tool proxy see the exact requests and responses. The OpenTelemetry receiver takes whatever the agent's framework emits, which adds what happens inside the agent's process.
3. **The A2UI step, through the wrapper.** See [The wrapper](#the-wrapper).

### Redirection

- `a2ui-spectra run` launches the agent with environment variables set:
  - the model providers' base-URL variables, each pointing at its own prefix on the model proxy: `GOOGLE_GEMINI_BASE_URL` (Google's Python and JavaScript SDKs, and ADK through them), `OPENAI_BASE_URL`, `ANTHROPIC_BASE_URL`, and LiteLLM's `GEMINI_API_BASE` and `ANTHROPIC_API_BASE`. Each prefix forwards to what the variable's client would have resolved from the values in Spectra's own environment, else to the provider's own API. Vertex AI is not redirected.
  - `OTEL_EXPORTER_OTLP_ENDPOINT`, pointing at the OpenTelemetry receiver, `OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf`, and the GenAI conventions' content capture switches, each unless Spectra's own environment sets it: `OTEL_INSTRUMENTATION_GENAI_CAPTURE_CONTENT=SPAN_ONLY`, the name the pinned conventions give it, and `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=true`, the older name the instrumentations in use read.
- `a2ui-spectra attach` prints the same variables and values at start, to set in the agent's shell before restarting it, and the viewer's first screen shows them with one copy button; on Windows, as a PowerShell block and a cmd block, each with its own copy button.
- The wire proxy adds a W3C `traceparent` carrying the turn's trace id to each A2A turn request, the message box's included; a host's own is kept, and the turn adopts its trace id, unless another turn has it. A model call, a tool call or a received span carrying a turn's trace id belongs to that turn; without trace context, or with a trace id that names no turn, one that starts while exactly one turn is open, on the wire or waiting for its calls to end, belongs to that turn. A call that cannot be placed is not recorded, and the terminal says why.
- An agent that hardcodes its model endpoint needs a line of config.
- MCP defines no standard variable for a server's URL. For each tool server, the adopter names in Spectra's config the variable their agent reads the URL from, and the server's URL. `a2ui-spectra run` points the variable at the tool proxy, on a port of its own for each server, which forwards to the original URL. A URL hardcoded in code needs a small change to read from a variable.
- Tools that are plain functions in the agent's process are not seen at the network edge. They run live during replay, and are seen through OpenTelemetry where the framework emits spans for them. A tool server that redirection does not reach behaves the same way.
- **HTTPS interception** comes after v1, as the fallback for what redirection cannot reach: Spectra as a forward proxy for the agent's outgoing HTTPS, with a locally trusted certificate, as mitmproxy does.

### OpenTelemetry

- The receiver accepts OTLP over HTTP, on its own port on loopback, 9823 by default. It takes traces and logs, a log record kept as an event of its span, and drops metrics. The protocol variable `a2ui-spectra run` sets moves Python's auto-configuration (`opentelemetry-instrument`, which otherwise defaults to gRPC) onto HTTP as well. An endpoint or protocol variable Spectra's own environment sets to another value, the generic one or a signal's own, is replaced in the agent's environment, and the terminal says which; exports are not passed on. An OTLP/gRPC receiver comes after v1.
- The recipe for a Python agent: the OpenTelemetry distro and the OTLP HTTP exporter, and the instrumentations `opentelemetry-bootstrap` picks for the agent's environment, with the agent launched under `opentelemetry-instrument`; the bootstrap set's HTTP server instrumentation carries the wire proxy's trace context into the agent's spans.
- Producers emit different dialects of OpenTelemetry's GenAI conventions. ADK, tested at 2.3.0, records content under its own `gcp.vertex.agent.*` names by default; OpenInference uses its own `llm.*` and `input.value` names by default; OpenLLMetry mostly follows the current conventions. The receiver translates each dialect into the turn record.
- ADK exports to an endpoint set in the environment only inside its own CLI server (`adk web`, `adk api_server`). An agent that serves A2A itself switches an exporter on: one call to ADK's `maybe_set_otel_providers()`, or launching under `opentelemetry-instrument`.

### The wrapper

Upstream's agent SDKs do the A2UI step with two pieces:

```
catalog ──▶ prompt generator ──▶ prompt ──▶ model ──▶ raw text ──▶ parser ──▶ A2UI messages
            (writes the UI part                        (Direct JSON,        (validates; on failure
             of the prompt)                             Express, …)          the SDK may retry)
```

- The wrapper is OpenTelemetry instrumentation for upstream's Python and TypeScript agent SDKs, named `a2ui-spectra-instrumentation` in both languages: a dev-dependency package that patches the prompt generators and the parsers at runtime and emits the A2UI step's spans to the same receiver. OpenInference and OpenLLMetry instrument model libraries the same way.
- It supports each agent SDK as [Supported versions](#supported-versions) has it, from a floor: `a2ui-agent-sdk` 0.11.0 in Python and `@a2ui/agent` 0.1.0 in TypeScript. It covers every inference format they implement: Direct JSON, Express, Elemental and Atom in Python; Direct JSON and Express in TypeScript. An SDK below the floor or without the pinned API is left unpatched, with one log line.
- A prompt generation is a prompt generator's `generate()`. A skill written by upstream's `SkillGenerator` is not reported.
- It covers upstream's public parsing entry points as well as the inference-format classes, and A2UI sent as a tool call through `a2ui-adk`'s `SendA2uiToClientToolset`.
- In Python it is switched on by launching the agent under `opentelemetry-instrument` with the package installed, or with one line, `a2ui_spectra_instrumentation.instrument()`. In TypeScript it is switched on by launching the agent through Node's `--import a2ui-spectra-instrumentation/register`, with one line, `instrument()`, or as `A2uiInstrumentation` among the agent's own OpenTelemetry instrumentations. In a process that has no tracer provider when the wrapper writes its first span, it starts one with the OTLP/HTTP exporter, reading the `OTEL_EXPORTER_OTLP_*` variables `a2ui-spectra run` sets; a process with its own tracer provider keeps it.
- It reports the raw text each parse was given, the messages it produced, the inference format, the catalogs and each parse or validation error, and the UI section each prompt generation wrote. Spectra shows from them what the model proxy cannot see:
  - which characters of raw text became which component, worked out by Spectra from the raw text;
  - that a model call was a retry, and which parse or validation error caused it, inferred by Spectra from the turn's model calls and parses;
  - the inference format and catalog version the turn used;
  - which part of the prompt is the generated UI section and which is the developer's own text;
  - which model call produced which messages, when a turn has several model calls and tool calls.
- Three ways to get the A2UI step:
  1. Upstream adds a native hook to its SDKs that emits the same spans.
  2. The wrapper.
  3. Agents not on upstream's SDKs emit the same spans themselves, following the turn record spec.

## Turn record

- The turn record is the contract: a versioned schema that belongs to no language. A fixture is a turn record.
- A version of the record is a draft until a release ships it, and closed from then on. Every release reads and replays the records of every closed version, and reads the spans of a producer following any closed version. A release refuses a record of any version it does not know, one that differs in its third part alone included; a record of a newer version is refused with a line naming the version met, the versions the release reads and Spectra as the side to upgrade.
- Every span of the A2UI step states the turn record version it follows. A span of a version the release does not know is kept as a framework span, and the terminal and the viewer say it was reported under a newer turn record.
- Model-call fields use the names of OpenTelemetry's GenAI semantic conventions wherever one exists, pinned to a release. Since semantic-conventions v1.42.0 those conventions live in `open-telemetry/semantic-conventions-genai`, all at Development level; their first release, `v0.1.0`, came on 2026-11-21.
- The A2UI parts (messages, surfaces, actions, checks, the wrapper's spans) are Spectra's own. The hook proposal carries them upstream as the shared convention.
- Every event carries a timestamp.
- Nothing in the record is transport-specific. Its shape is checked against AG-UI's (activity snapshots, streamed tool-call arguments) as well as A2A's.
- A credential a header or a URL carries under a name the removal rules know is never in the record: it is written as `REMOVED`. A credential in a body, in a URL's path, or under a name outside the rules is recorded as sent.
- The exact requests and responses that replay depends on come from Spectra's proxies. OpenTelemetry adds the view from inside the agent's process.
- It ships with shared test data, the way upstream's `conformance/` suite checks that its SDKs in different languages behave the same. Every capture path in every language proves it writes the same record.

## Replay and storage

- **Model calls:** the model proxy records and replays them, keyed by the exact request content: the method, the URL as the proxy would forward it with credential parameters removed, and the body, compared by value when it is JSON. Headers and credentials are not part of the key.
- **Tool calls:** the tool proxy does the same for MCP servers and HTTP tools. An MCP request keys by its method and params, its `id` and `params._meta` left out, on the same server when the config names more than one.
- **The order:** requests with the same key are served in recorded order, each once, from one pool holding every recorded turn's calls; one more is a miss. MCP's housekeeping requests, `initialize` and the list requests among them, are served the latest recorded exchange of their method and params, else of their method, as often as asked, and what the protocol fixes the answer of, a `ping`, a notification and a session's end, is answered whatever the record holds.
- **Replaying a fixture:** start the agent pointed at Spectra in replay mode, then send the recorded request over the wire, the conversation's earlier turns first.
- **The verdict:** a replayed turn passes when no call missed, its outcome is the recorded one, and its A2UI messages equal the recorded ones by value, in order. The checks run on it as on any turn and report beside the verdict without gating it. A record passes when every turn passes.
- **Storage:** plain files.
  - Turns captured during development go to a local store that git ignores, by default.
  - Save as fixture writes the turn record, whole, as `<name>.json` in the fixtures folder: the config file's `fixtures` setting, `a2ui-spectra-fixtures/` beside the config file by default, a visible folder outside the store. Every `.json` under it, recursively, lists and replays as a fixture. What content is safe to commit is the adopter's call.
  - Credentials are removed by those rules, at the proxies and at the receiver, before anything reaches disk, always.

## Preview

- The viewer talks to the preview over the preview protocol: A2UI messages go in; render errors and actions come out. A screenshot message is reserved for the first adapter that cannot be embedded in an iframe.
- A catalog has a definition (`catalog.json`, the component names and props as JSON Schema, which the checks use) and an implementation per renderer. A catalog renders only through a renderer it is implemented for. The basic catalog is implemented in every upstream renderer.
- **The catalog supplies its own renderer.** The adopter adds the preview adapter as a dev dependency, adds a small page served by the catalog's dev server, and tells Spectra its URL. The adapter takes the renderer as a peer dependency, so the preview runs on the framework and the renderer version the real host uses.
- The preview adapter is a framework-free core holding the preview protocol, with thin adapters for React, Lit and Angular in v1. The Flutter and SwiftUI adapters follow in Dart and Swift, running in a simulator or on a device and connecting back over a socket.
- The basic catalog is built into Spectra, with its own renderer, so it previews with no setup.
- Without the adapter, a custom catalog has no preview and its controls cannot be pressed from the preview. Everything else works.
- The viewer and a preview page speak one preview protocol version. A page announcing another has no preview, everything else works, and the viewer names which side to upgrade: the page's preview packages, to the running Spectra's version, when the page is older, and Spectra when it is newer. In every version a page announces itself with a ready message carrying its protocol number.
- The same adapter becomes the renderer-side tap inside a real host app.

## Adopter path

**0. Install:** one binary, through `npx a2ui-spectra`, `uvx a2ui-spectra`, or the install script.

**1. Point Spectra at the agent.**

```
a2ui-spectra run --agent-url http://localhost:10002 -- python agent.py
a2ui-spectra run --agent-url http://localhost:10002 -- npm run dev
a2ui-spectra run --agent-url http://localhost:10002 -- dart run bin/agent.dart
```

`a2ui-spectra run` launches the command with the environment variables in [Redirection](#redirection) set. The agent's URL is `--agent-url`, or the config file's `agent.url`. Genkit's `genkit start -- <command>` and the MCP Inspector's `npx @modelcontextprotocol/inspector <command>` work the same way.

```
a2ui-spectra attach http://localhost:10002
```

`a2ui-spectra attach` is for an agent that is already running. It gives wire-level capture, unless the adopter sets the environment variables themselves.

What Spectra needs to know, and where it comes from:

| What                                             | Source                                                                                                                                                                                          |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| How to reach the agent, and over which transport | An A2A agent's card names its transport and, when it advertises the A2UI extension, the protocol versions and the catalogs it supports. A turn's protocol version comes from its A2UI messages. |
| The catalog schema, for the checks               | The catalog id. The basic catalog is built in; a custom catalog is a path to its `catalog.json`.                                                                                                |
| The catalog's look, for the preview              | The URL of the preview page the catalog's dev server serves with the preview adapter.                                                                                                           |
| Model providers                                  | Redirected through the base-URL variables. An agent that hardcodes its endpoint needs a line of config.                                                                                         |
| Tool servers                                     | The variable the agent reads each server's URL from, and the URL.                                                                                                                               |

Settings beyond the defaults go in an optional config file committed in the repo.

**2. Send a turn.** The viewer opens in the browser. Turns come from Spectra's own message box, the default, where Spectra acts as the host over the agent's transport. They can also come from the adopter's own host app, pointed at Spectra's wire proxy.

**3. Go deeper.** Each step is optional, and each adds to the view:

| What the adopter has done                                                                                                                      | What they get                                                                                                                                                                                                                                                                                 |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Install, `a2ui-spectra run --agent-url <url> -- <cmd>`, send a message from the box                                                            | The tree, the data model, the raw messages and actions; the schema and structural checks; the basic catalog's checks and preview; the timeline; the exact model request, the raw response and tokens; capture, fixtures, replay and the test command; agent restart, logs and restart on save |
| Config only: the custom catalog's `catalog.json`, the tool servers' URL variables, where fixtures are saved                                    | Catalog checks for their own components; tool calls recorded, and replay with tools recorded and the model live                                                                                                                                                                               |
| Small code or dependency changes: a hardcoded tool server URL made configurable, launching under `opentelemetry-instrument`, the wrapper added | Framework traces (tools in the agent's process, the framework's own retries); the A2UI step: raw text linked to the tree, the inference format, retries and parse errors                                                                                                                      |
| Catalog side: the preview adapter and its page                                                                                                 | The preview of their own catalog, and pressing its controls                                                                                                                                                                                                                                   |

**4. Fixtures:**

- **Save as fixture** writes the turn record.
- Replay runs from the viewer or with `a2ui-spectra replay <file>`, with everything recorded, under `--model-live` with tools recorded and the model live, or under `--live` with every call live.
- `a2ui-spectra test [<folder>]` runs every fixture under the folder, the fixtures folder by default, with model and tools recorded, and exits 0 when every one passes.

### Browser, terminal, editor

When launched with `a2ui-spectra run`, Spectra owns the agent's process: restart, logs, and reload on file change. With `a2ui-spectra attach`, Spectra watches the agent but does not own it.

| Where    | What happens there                                                                                                                                                                               |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Browser  | Sending messages; reading turns; saving and replaying fixtures; running the fixture set as tests; switching preview widths; restarting the agent and reading its logs (under `a2ui-spectra run`) |
| Terminal | Launching Spectra once; secrets such as API keys in the shell or the agent's `.env`; CI through the same test command                                                                            |
| Editor   | Changing the agent's code, prompt or catalog                                                                                                                                                     |

The round trip from the editor:

- Spectra watches the agent's files and restarts the agent on save, unless the agent's own dev server already reloads.
- The preview reloads when the catalog changes, when its preview page is served by the catalog's dev server.
- "Re-run the last turn" is one press.

## Engineering decisions

| Part                                                                                                  | Decision                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| CLI and local server (transport adapters, proxies, OpenTelemetry receiver, file store, viewer server) | TypeScript written against Node's standard APIs, except that on Windows the agent's process tree is handled through native Windows calls that only the compiled binary makes. It runs on Node in development and tests. Bun compiles it into one binary per platform with the web UI embedded, as Temporal's CLI embeds its web UI. The binary's automatic loading of `.env` and `bunfig.toml` is switched off. It imports upstream's web core for state and validation. |
| Checks                                                                                                | Schema checks run as standard JSON Schema, against each protocol version's schemas taken from upstream. The A2UI-specific checks reuse upstream's web core.                                                                                                                                                                                                                                                                                                              |
| Viewer                                                                                                | TypeScript, React, Vite; shadcn/ui components on Tailwind; upstream's web core for the tree and the data model                                                                                                                                                                                                                                                                                                                                                           |
| Preview adapters                                                                                      | A framework-free TypeScript core, with React, Lit and Angular adapters; Dart and Swift for the Flutter and SwiftUI adapters                                                                                                                                                                                                                                                                                                                                              |
| Wrappers                                                                                              | OpenTelemetry instrumentation; Python and TypeScript in v1, then Dart                                                                                                                                                                                                                                                                                                                                                                                                    |
| OpenTelemetry receiver                                                                                | OTLP over HTTP in v1                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Storage                                                                                               | Plain files                                                                                                                                                                                                                                                                                                                                                                                                                                                              |

The viewer's own stack is not visible to the adopter.

### Repo

- One repo holds every package: the CLI and local server, the viewer, the preview core and adapters, the Python and TypeScript wrappers, and the turn record spec with its shared test data.
- Shaped like an upstream tool from the first commit: Yarn workspaces built with `wireit`, with upstream's standard script targets (`build`, `lint`, `lint:fix`, `test`, `format`, `format:check`). The Python wrapper is a uv project, as upstream's Python packages are. The layout follows upstream's monorepo conventions.
- **Upstream reference,** at the pin, under [Upstream landscape](#upstream-landscape): Yarn 4.13.0 with the `node-modules` linker; CI on Node 22, the default of its `.github/actions/setup-node`; the one workspace under `tools/*`, the Composer, is named `widget-builder`, marked `private` and built with `wireit`.

### Distribution and names

- One binary per platform, for macOS arm64, macOS x64, Linux x64, Linux arm64 and Windows x64, the five upstream's `a2ui` CLI ships for, shipped through:
  - **npm:** one optional package per platform, with no install script, as Biome ships;
  - **PyPI:** one wheel per platform, as Ruff ships;
  - **GitHub releases,** with a shell install script for macOS and Linux and a PowerShell one for Windows, behaving as upstream's `a2ui` CLI's do.
- Homebrew and `dart pub global` come after v1.
- Every package and the command are named `a2ui-spectra`. The wrappers, the preview adapters and the npm packages that hold the binary use it as their prefix.
- At the move, it becomes `@a2ui/spectra`.
- **Versions:** the first release is `0.1.0`. The packages of a release carry one version and are released together from one tag. A package's version makes no compatibility claim: the binary judges a wrapper by the turn record version its spans follow, and a preview page by the preview protocol version it announces.
- **Upstream code in a release:** no Spectra artifact ships upstream code that upstream has not published. A release waits for upstream's npm release of the packages compiled into the binary.
- **A release is made** by one GitHub Actions workflow started by hand: the binaries built once and tested on every platform, a release's files installed on every platform from stand-in registries before anything is published, and the files published as tested, through trusted publishing on npm and PyPI, with checksums and a build provenance attestation on the GitHub release. The npm packages and the PyPI files carry their registries' own provenance, npm's provenance and PyPI's attestations. A published GitHub release is immutable. The binaries are not signed with a paid developer identity.
- **Licences:** every artifact carries a third-party notices file generated at build from what is bundled.
- **The binary makes no request of its own:** no update check and no usage counts.

## v1 coverage

**Coverage line:** the agents and hosts Spectra is tested against jointly exercise:

- the A2UI protocol versions v0.9, v0.9.1 and v1.0;
- A2A 0.3 and A2A 1.0;
- A2A SDKs: Python's and JavaScript's, and at least one in another language;
- the wire forms: a send and a stream; A2UI in a task's status message, in an artifact and in a plain message reply; one A2UI message per part and an array; the MIME type in the part's metadata and on the part;
- the turn outcomes: completed, waiting for input, failed and cancelled;
- the hosts: Spectra's message box, upstream's Angular sample client and upstream's React sample client.

Upstream's three core samples are the headline targets. Agents found in the ecosystem, and agents built for what no found agent exercises, fill the rest.

- `samples/agent/adk/restaurant_finder`: Python on ADK, upstream's Python SDK and A2A, defaulting to Gemini.
- `samples/agent/adk/custom-components-example`: Python on ADK, upstream's Python SDK and A2A, calling Gemini through LiteLLM, with an MCP server over HTTP+SSE.
- `samples/agent/node/restaurant_finder`: TypeScript on `@a2ui/agent`, `@a2ui/web_core`, `@a2a-js/sdk` and `@google/genai`.

The demo runs on a sample agent in this repository, with a catalog of its own: a wrong surface found and fixed.

A2UIVerse is Spectra's first adopter, and Spectra is tested against its agents too.

| Area                          | v1                                                                                                                                                                                                                           | After v1                                                                          |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| A2UI protocol versions        | v0.9, v0.9.1, v1.0, under [Supported versions](#supported-versions)                                                                                                                                                          | v0.8, `deprecated` upstream, is not covered                                       |
| Transport                     | A2A 0.3 and 1.0, over JSON-RPC                                                                                                                                                                                               | AG-UI first, then MCP as transport, REST, WebSockets; A2A over gRPC and HTTP+JSON |
| The A2UI step (wrapper)       | Python and TypeScript, covering upstream's public parsing entry points as well as the inference-format classes                                                                                                               | Dart, then retired when the upstream hook lands                                   |
| Model providers               | Four APIs read in full on the providers' own hosts: Gemini, OpenAI's Chat Completions and Responses, and Anthropic's Messages. Every other call, on another host or another path, is recorded and replayed as a raw request. | Other hosts of those APIs, such as Vertex AI, Azure OpenAI and Amazon Bedrock     |
| Reaching model and tool calls | Redirection through environment variables; it does not reach Vertex AI                                                                                                                                                       | HTTPS interception as the fallback                                                |
| Tools                         | MCP over streamable HTTP and over HTTP+SSE; HTTP tools. Tools that are plain functions in the agent's process run live during replay.                                                                                        | MCP over stdio                                                                    |
| Framework traces              | OTLP over HTTP; each producer's dialect translated into the turn record                                                                                                                                                      | OTLP over gRPC                                                                    |
| Preview                       | Web, through preview adapters for React, Lit and Angular; the basic catalog built in                                                                                                                                         | Flutter (possibly through Flutter's web build first), SwiftUI, Compose            |
| Install                       | npm, PyPI, GitHub releases with the install scripts; macOS arm64 and x64, Linux x64 and arm64, Windows x64                                                                                                                   | Homebrew, `dart pub global`                                                       |

What each kind of agent gets in v1:

| Agent                                                                                                                             | What it gets                                                                                                                                                        |
| --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A2A agents on upstream's Python or TypeScript SDK                                                                                 | Everything                                                                                                                                                          |
| A2A agents not on those SDKs: Dart agents on upstream's SDK, agents that build A2UI JSON by hand, any other language or framework | Everything except the A2UI step, which they can report themselves following the turn record spec. Model and tool data wherever redirection and OpenTelemetry reach. |
| AG-UI agents, A2UI over MCP, REST, WebSockets                                                                                     | Nothing until those transports' adapters are added                                                                                                                  |

### Supported versions

- **Protocol versions:** the versions upstream's `specification/versions.json` gives as `current` or `previous`, v1.0, v0.9.1 and v0.9 at the pin. A version that file moves to `deprecated` is the signal to deprecate it in Spectra; what Spectra then does is decided when it happens, under the turn record's rule that every release reads and replays the records of every closed version.
- **The v1.0 component envelope keys:** on a v1.0 component Spectra reads `@catalogId`, `@accessibility`, `@metadata` and `@checks`, `@catalogId` choosing the catalog the component is checked against. A bare `catalogId`, `accessibility`, `metadata` or `checks` is judged as upstream's core SDKs and renderers judge it during the transition: accepted where the component's schema declares no property of that name, and marked as the legacy form; a component carrying both the bare key and the `@` key is rejected. Upstream's web renderers, from `@a2ui/web_core` 0.18.0, read a bare `accessibility` on pre-1.0 surfaces alone (#4712), and the viewer says so beside a v1.0 component's bare `accessibility`. When upstream removes its fallback, Spectra removes its own. v0.9 and v0.9.1 keep the bare keys.
- **Upstream packages:** for each upstream package an adopter brings, the agent SDKs the wrappers patch and the renderers the preview adapters take as peers, a Spectra release supports, inside the ranges its packages state, the published releases it was tested on, and the pin's main for a package it does not use as published; a later Spectra release takes up newer ones. The root README names the releases each Spectra release was tested on. The pin moves on an upstream release alone:
  - npm or PyPI carries a new release of a package Spectra uses, past the pin, and every upstream package's published latest is at the state of the commit the release was cut from, or older: the pin moves to that commit. Otherwise that package's local patch gives way to the release, and the pin stays;
  - a merged pull request that no release carries does not move the pin, a change to the v1.0 wire format and the fix of a bug Spectra is held by included.

  A package whose published latest is behind the pin is used as published. It is built from a local patch to the pin's state only when Spectra needs something from that state, until npm or PyPI carries it. The floors: `a2ui-agent-sdk` 0.11.0 for the Python wrapper and `@a2ui/agent` 0.1.0 for the TypeScript wrapper; `@a2ui/web_core` 0.18.0, `@a2ui/react` 0.17.1, `@a2ui/lit` 0.17.1 and `@a2ui/angular` 0.18.0 for the preview adapters, each a caret range, the Angular adapter with Angular `^22.2.3`, which `@a2ui/angular` 0.18.0 requires. The published latest of each is in [Upstream landscape](#upstream-landscape), and the root README states which form of the envelope keys each release reads or emits.

- **OpenTelemetry:** a wrapper supports an OpenTelemetry release that lies in a range whose two ends its own suites have passed on, in CI: the floor, and the published latest as of the release. The Python wrapper takes OpenTelemetry from 1.39.0, below 2, `opentelemetry-instrumentation` from 0.60b0 and `wrapt` from 1.16.0, below 3. The TypeScript wrapper is on OpenTelemetry JavaScript's 2.x line: `@opentelemetry/api` from 1.3.0, below 1.10.0, with `@opentelemetry/instrumentation` and `@opentelemetry/exporter-trace-otlp-http` from 0.223.0 and `@opentelemetry/sdk-trace-node` from 2.12.0, each a caret range. An agent whose own OpenTelemetry setup is on JavaScript's 3.x is not supported yet. The tested latest of each is in the root README.

## Upstream landscape

**The pin:** `upstream/main` at `242488183` (2026-12-12), the commit upstream's npm releases of 2026-12-12 were cut from. PyPI's latest releases are older: those of 2026-12-11, cut from `a56ea1b4f`, of 2026-12-09, from `09ef3e628`, and of 2026-12-01; `a2ui-core` 0.9.0 and `a2ui-agent-sdk` 0.14.1 are behind the pin, and Spectra uses them as published. Everything else Spectra takes from upstream is taken at the pin, and everything below is as read there, unless noted. The published releases are as read on npm and on PyPI on 2026-12-12.

- **Protocol versions** (`specification/versions.json`): v1.0 is `current`, v0.9.1 and v0.9 are `previous`, v0.8 is `deprecated`. v1.0 is stable (`specification/v1_0/README.md`), with its own A2A extension spec (`specification/v1_0/extensions/a2a/`).
- **The v1.0 component envelope keys** are `@catalogId`, `@accessibility`, `@metadata` and `@checks`. The core SDKs and renderers read the bare keys as well during the transition (#4037), except that the web renderers, from web core 0.18.0, read a bare `accessibility` on pre-1.0 surfaces alone (#4712); the specification, the catalogs and the agent SDKs emit the `@` form alone (#4044); the bare form's removal is open (issue #4082). v0.9 and v0.9.1 keep the bare keys.
- **Agent SDKs:**
  - **Python:** five packages: `a2ui-core`, the core library; `a2ui-agent-sdk`, the agent SDK; `a2ui-a2a`, the A2A extension; `a2ui-adk`, the ADK extension, imported as `a2ui.a2a` and `a2ui.adk`; and `a2ui-agent-experimental`, a decision kernel under `a2ui.experimental.decision`. On PyPI: the releases of 2026-12-11, from `a56ea1b4f`, `a2ui-agent-sdk` 0.14.1, emitting the `@` form of the envelope keys, `a2ui-adk` 0.5.0 and `a2ui-agent-experimental` 0.2.0; `a2ui-core` 0.9.0, released on 2026-12-09 from `09ef3e628`; and `a2ui-a2a` 0.5.0, released on 2026-12-01, whose source is unchanged at the pin. `a2ui-a2a` and `a2ui-adk` work with `a2a-sdk` 1.x as well as 0.3. The pin carries two changes those two releases lack: `70c886db7` (#4662), the agent SDK's v0.9 builder generated again, and `ef4cb3f05` (#4633), the core's `DataModel.set` checking the whole path before it writes. The agent SDK's code covers v0.8 to v1.0. Elemental and Atom are experimental (`python/a2ui_agent/src/a2ui/inference_formats/experimental/`).
  - **TypeScript:** `@a2ui/agent`, on `@a2ui/web_core`. On npm: `@a2ui/agent` 0.4.0, released on 2026-12-12 from the pin, emitting the `@` form of the envelope keys, which 0.2.0 was the first to emit. It covers v0.9, v0.9.1 and v1.0, and implements Direct JSON and Express, both streaming; Elemental and Atom are not implemented (`typescript/agents/a2ui_agent/KNOWN_GAPS.md`).
  - Both agent SDKs carry a skill generator, `SkillGenerator`, beside the prompt generator, `PromptGenerator`: it builds an A2UI skill from the catalog.
  - **Dart** (`dart/a2ui_agent`), with a skill generator of its own. The legacy JVM SDK was removed (#4494).
  - **Inference formats** (Direct JSON, Express, Elemental, Atom) are syntaxes the model writes a UI in before the SDK compiles it into A2UI messages.
- **Renderers:** the official renderers (`docs/site/src/content/docs/roadmap.mdx`) are Lit, Angular and React on the shared web core (`@a2ui/web_core`); Flutter on a Dart core (`dart/a2ui_flutter`); SwiftUI on a Swift core (`swift/`); and Jetpack Compose, in AndroidX (`androidx.a2ui.compose`). On npm, the releases of 2026-12-12, from the pin: `@a2ui/web_core` 0.18.0, `@a2ui/react` 0.17.1, `@a2ui/lit` 0.17.1 and `@a2ui/angular` 0.18.0, which draws the basic catalog through web core's universal elements by default (#4695). Web core 0.18.0 reads both forms of the envelope keys, and the three renderers read them through it, a bare `accessibility` on pre-1.0 surfaces alone. The React, Lit and Angular renderers put no component id on the DOM. The Lynx renderer lives in `lynx-family/lynx-stack`, among the community renderers (`docs/site/src/content/docs/ecosystem/renderers.mdx`), as does `BinaryTape/a2ui-kmp`, a port of the Jetpack Compose renderer to Compose Multiplatform.
- **Transports:**
  - **A2A** has a binding, the A2A extension (`specification/v1_0/extensions/a2a/docs/a2ui_extension_specification.md`): A2UI messages travel in an A2A `DataPart` whose metadata gives the MIME type `application/a2ui+json` and whose `data` is an array of A2UI messages, and the renderer's capabilities and data model go in the A2A message's `metadata`. An A2UI session typically maps to A2A's `contextId` (`specification/v0_9_1/docs/a2ui_protocol.md`).
  - **AG-UI** and **MCP** are named as bindings in v1.0's protocol document, under headings of their own. `specification/v1_0/extensions/` holds A2A's and, since #4574, MCP's (`specification/v1_0/extensions/mcp/`), which maps A2UI over MCP: layout templates as `a2ui://` resources, per-call `updateDataModel` tool results, and actions, functions and errors forwarded. AG-UI's A2UI mapping is defined on AG-UI's side, in `@ag-ui/a2ui-middleware`: A2UI messages as `ACTIVITY_SNAPSHOT` events with `activityType: "a2ui-surface"`, the UI as the streamed arguments of a `render_a2ui` tool call, and user actions in `forwardedProps` (AG-UI repo, 2026-10-17).
  - **SSE with JSON-RPC, WebSockets and REST**, named under "Other transports".
- **Agent frameworks:** ADK, through `a2ui-adk`. Outside upstream, AG-UI's ecosystem ships A2UI support for LangGraph, CrewAI, Mastra, AWS Strands and Microsoft Agent Framework, mostly through CopilotKit and AG-UI's own A2UI toolkit rather than upstream's agent SDK. CopilotKit's A2UI renderer is built on upstream's web core. (AG-UI and CopilotKit repos, 2026-10-17.)
- **Sample agents:** `samples/agent/` holds the three core samples, and `decision_playground`, an ADK agent on `a2ui-agent-experimental` with a Lit client. `samples/community/` "contains code that is not maintained" (its README), with seven directories under `samples/community/agent/adk/` and five samples under `samples/community/mcp/`. Sample clients: Lit, Angular, React, Flutter.
- **Tools:** `tools/` holds `build_catalog`, `composer`, `internal` and, since #4602, `decision_adapters`, `a2ui-decision-adapters`, an internal Python package of HTTP decision-model adapters for the samples and evaluations on `a2ui-agent-experimental`; `tools/inspector` and `tools/editor` were deleted (#4125). The `a2ui` CLI is `dart/a2ui_cli`, the Dart package `a2ui_cli`, 0.6.0 at the pin and on pub.dev (2026-12-01). See [Existing tools](#existing-tools).
- **Documentation:** under `docs/site/src/content/docs/`.

## Roadmap

### v1, in `a2ui-spectra`

1. **Foundation:** the repo shaped like an upstream tool, Apache 2.0, CI; the turn record spec's first version, its OpenTelemetry attribute names and shared test data.
2. **First turn on screen:** `a2ui-spectra run` and `a2ui-spectra attach`; the A2A adapter, with the wire proxy and the message box as host; captured turns in the local store; the viewer's turn list, raw messages, tree and data model; schema checks for v0.9, v0.9.1 and v1.0. Built and run as the compiled binary from this phase on.
3. **The viewer's UI:** the viewer's frame, layout and visual design, drawn first as a design artifact that the build follows.
4. **Checks and preview:** catalog and structural checks; the preview protocol and its core; the built-in basic catalog preview; the React, Lit and Angular preview adapters; the preview you can press; preview widths.
5. **Inside the turn:** the model proxy (Gemini, OpenAI's Chat Completions and Responses and Anthropic's Messages read in full on the providers' own hosts, other calls recorded raw) and the tool proxy (MCP over both HTTP transports, and HTTP tools), reached by redirection, with credentials stripped; the OTLP/HTTP receiver translating each producer's dialect; the exact model request, tokens, prompt cache use, estimated cost, the prefix break and the timeline.
6. **The A2UI step:** the Python and TypeScript wrappers as OpenTelemetry instrumentation; retries and parse errors; raw text linked to the components it became.
7. **Fixtures and replay:** save as fixture; replay with everything recorded and with tools recorded and the model live, each labelled with its cost; `a2ui-spectra replay`; `a2ui-spectra test` for CI.
8. **The dev loop:** agent restart and logs, restart on save, re-run the last turn, the preview reloading from the catalog's dev server.
9. **Upstream v1.0 and supported versions:** the upgrade to upstream's v1.0 as its current version; which protocol versions and which upstream SDKs Spectra supports; the basic root README.
10. **Shipping:** Spectra made release-ready, nothing published: the binary for five platforms, packaged for npm, PyPI and GitHub releases, with the install scripts; the release workflow and its rehearsal; the install steps in the root README.
11. **The release:** `0.1.0` published on upstream's npm and PyPI releases, the pin at the commit they were cut from; turn record `v0.1` closed.
12. **The case:** the demo, a common mistake in a sample agent's prompt found and fixed, as a video; the demo in the root README; the contribution rule; the pull request that lists Spectra on upstream's Community Projects page, and the Show and tell post.

### After v1: widen coverage and propose the hook

- **Widen coverage,** whatever upstream's answer on the hook:
  - AG-UI first, then MCP as transport, REST and WebSockets;
  - MCP over stdio, HTTPS interception, an OTLP/gRPC receiver;
  - the Dart wrapper, the Flutter and SwiftUI preview adapters;
  - the features listed under [After v1](#after-v1);
  - Homebrew and `dart pub global`.
- **Propose the hook:** raised as an issue on upstream once the listing pull request is merged, and then, once the community accepts:
  - the design, likely as an upstream blueprint (upstream's language-agnostic design docs that each language's SDK implements), carrying the turn record spec as the shared convention;
  - one PR each to the Python, TypeScript and Dart SDKs, plus test data in upstream's `conformance/` suite.
- **Retire the wrappers:** Spectra detects the native hook and stops wrapping.

### Last: move into `tools/`

- Port into the upstream monorepo as `@a2ui/spectra`, under its workspace, build and lint rules, with Google's Contributor License Agreement covering every contributor.
- Settle with upstream how it ships.
- `a2ui-spectra` becomes an archive that points to the new home.

## Governance

- **Licence:** Apache 2.0, the same as upstream.
- **Home until the move:** `a2ui-spectra` on the personal GitHub account, outside the proposed `a2uiverse` GitHub organization.
- **Contributions:** upstream contributions require Google's Contributor License Agreement, and code from an outside contributor can move upstream only if that contributor has signed it. Until the move, no outside code is merged. Issues and discussion are welcome.
- **The listing:** a pull request that adds Spectra to upstream's Community Projects page, `docs/site/src/content/docs/ecosystem/renderers.mdx`, by the page's own steps to submit a project, with a post in upstream's GitHub Discussions, in Show and tell. The post asks for nothing.
- **What "the community accepts" means:** a maintainer's positive reply on the issue that raises the hook on upstream, agreeing the hook is worth a blueprint. It gates proposing the hook only.
- **Distribution after the move:** the one workspace under upstream's `tools/`, the Composer, is private and unpublished, and the `a2ui` CLI ships as pre-built binaries on GitHub releases and on pub.dev. How Spectra ships after the move is upstream's decision.

## Open

- **Where a debugging and observation tool sits in upstream's roadmap:** the roadmap's loop of five stages, build, configure, evaluate, distribute and monitor, has no stage for one, and upstream plans the `a2ui` CLI to cover every stage.
- **AG-UI's timing:** whether AG-UI ships alongside v1 if v1 lands early.
- **Light and dark preview variants:** they depend on whether upstream's web renderers support dark mode, which is not yet checked.
- **At the move:** where each piece lands inside upstream, and how Spectra ships after.
- **LGPL code in the binary:** the binary links LGPL code through Bun's runtime, JavaScriptCore and WebKit under LGPL-2 and `tinycc` under LGPL v2.1 (Bun's licensing page, 2026-11-15), for upstream's maintainers to weigh when deciding how Spectra ships after the move.
