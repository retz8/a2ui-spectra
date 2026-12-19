<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/spectra-mark-dark.svg">
    <img alt="Spectra's mark" src="docs/images/spectra-mark.svg" width="72">
  </picture>
</p>

<h1 align="center">Spectra for A2UI</h1>

<p align="center">
  A debugging and observation tool for the developer of an <a href="https://github.com/a2ui-project/a2ui">A2UI</a> agent:<br>
  attach to the running agent, see every turn, check and preview it, record and replay it.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/a2ui-spectra"><img alt="npm" src="https://img.shields.io/npm/v/a2ui-spectra.svg"></a>
  <a href="https://pypi.org/project/a2ui-spectra/"><img alt="PyPI" src="https://img.shields.io/pypi/v/a2ui-spectra.svg"></a>
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/github/license/retz8/a2ui-spectra.svg"></a>
</p>

<p align="center">
  <a href="#install">Install</a> · <a href="#first-run">First run</a> · <a href="#preview-your-own-catalog">Preview</a> · <a href="#opentelemetry-instrumentation">OpenTelemetry</a> · <a href="#with-a-coding-agent">Coding agents</a> · <a href="#how-it-works">How it works</a> · <a href="#what-spectra-supports">Supports</a> · <a href="#how-each-part-works">Design docs</a> · <a href="#contributing">Contributing</a>
</p>

![The mail sample agent under Spectra: a message sent from the viewer, the turn's steps arriving one by one, the model calls, the tool call and the A2UI messages, the turn ending with 2 problems, and the preview drawing the inbox with no senders](docs/images/mail-turn.gif)

<sub>The mail sample agent in this repository, on Gemini: one turn arriving step by step, and the inbox it drew, with no senders, which Spectra names as two problems. <a href="https://cdn.jsdelivr.net/gh/retz8/a2ui-spectra@main/docs/images/spectra-demo.mp4">The full video</a>, 1 min 40 s, follows them to the line of the prompt behind them, and to the fix.</sub>

## Why

A wrong surface can come from any link in a generative UI turn:

1. **The prompt**, built from your catalog.
2. **The model**, calling tools and writing the UI.
3. **The agent SDK**, compiling that text into A2UI messages, and asking the model again when a block, a part of the reply that holds UI, fails.
4. **The renderer**, drawing whatever arrives.

The evidence is scattered across logs, the network and the browser, and every rerun costs a model call. Spectra puts the whole chain on one screen and records it, so it runs again for free.

## What you get

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/mail-turn-dark.png">
  <img alt="The mail sample's turn, once it has ended: Spectra opens it on its first problem, on the createSurface message, where the data model has no value at from in 4 of 4 items; its steps list the two model calls, the search_threads tool call, the parse and the A2UI messages, and the preview draws the inbox from the sample's own page" src="docs/images/mail-turn-light.png">
</picture>

<sub>The mail sample's turn from the video, once it has ended. Spectra opens it on its first problem: each row's avatar and headline are bound to <code>from</code>, which the data model never fills, since the tool's result names the field <code>sender</code>. Show line takes a problem to the line of the message it is on.</sub>

- **See inside the turn.** The exact model request, tokens and cost, every tool call, the raw text, and the surface, step by step.
- **Catch mistakes.** Each response is checked against its schema and catalog: unknown components, child ids that point nowhere, loops, bindings the data model never fills.
- **Press the buttons.** The live preview shows the exact action event your agent would receive, and can send it as the next turn.
- **Replay for free.** Save any turn as a fixture, a JSON file in your repo, and replay it like Ruby's VCR, every model and tool call answered from the record. After a prompt edit, the model is called only from where the request changed. In CI, `a2ui-spectra test` replays them all.
- **Stay in the loop.** Restart on save, the agent's logs, the last turn re-run with one press, and the preview reloading when your catalog changes.

**Start with nothing added to your agent.** Each addition shows more:

| Add                                                                                        | And get                                                                                                                                                            |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Nothing**                                                                                | **Everything above**, on the basic catalog, without your tool calls                                                                                                |
| A [config file](tools/spectra/README.md#the-config-file)                                   | **Checks against your own catalog**, and **your tool calls recorded**                                                                                              |
| The [wrapper](#opentelemetry-instrumentation) for upstream's agent SDKs, and OpenTelemetry | **A view inside the agent SDK**, where the model's text becomes your UI: which text became which component, parse errors and their retries; your framework's spans |
| A [preview page](#preview-your-own-catalog) in your catalog's app                          | **A live preview drawn with your own components** and your own renderer                                                                                            |

## Install

**Works with** an agent speaking **A2UI v1.0**, or v0.9 and v0.9.1, over **A2A 1.0 with JSON-RPC**, or A2A 0.3 with JSON-RPC, in any language and on any framework. The SDKs, renderers and machines are in [What Spectra supports](#what-spectra-supports).

### With npm or PyPI

**npm**, with Node 22 or later:

```sh
npx a2ui-spectra
```

**PyPI**, with [uv](https://docs.astral.sh/uv/):

```sh
uvx a2ui-spectra
```

### With the install script

**macOS and Linux**, from the GitHub release into `~/.local/bin`, or `$XDG_BIN_HOME` when it is set, its checksum verified:

```sh
curl -fsSL https://raw.githubusercontent.com/retz8/a2ui-spectra/main/scripts/public/install.sh | sh
```

**Windows**, from the GitHub release into `%LOCALAPPDATA%\Programs\a2ui-spectra\bin` and onto your `PATH`, its checksum verified:

```powershell
irm https://raw.githubusercontent.com/retz8/a2ui-spectra/main/scripts/public/install.ps1 | iex
```

> [!NOTE]
> The binary makes no request of its own: no update check and no usage counts. The machines it runs on are in [What Spectra supports](#what-spectra-supports).

<details>
<summary><b>Downloading the binary by hand</b></summary>

<br>

Download your platform's archive and `checksums.txt` from the release page into one folder, and verify the archive: its checksum, then its build provenance attestation with GitHub's `gh`.

```sh
shasum -a 256 --ignore-missing -c checksums.txt     # sha256sum on Linux
gh attestation verify a2ui-spectra-v0.1.0-darwin-arm64.tar.gz --repo retz8/a2ui-spectra
```

```powershell
(Get-FileHash .\a2ui-spectra-v0.1.0-windows-x64.zip).Hash -eq (Select-String windows-x64 .\checksums.txt).Line.Split(' ')[0]
gh attestation verify .\a2ui-spectra-v0.1.0-windows-x64.zip --repo retz8/a2ui-spectra
```

The binaries are not signed with a paid developer identity, and a browser's download carries the download mark. On macOS, clear it on the archive and unpack it with `tar`; if Safari or the Finder unpacked it already, run the first line on `a2ui-spectra` instead.

```sh
xattr -d com.apple.quarantine a2ui-spectra-v0.1.0-darwin-arm64.tar.gz
tar -xzf a2ui-spectra-v0.1.0-darwin-arm64.tar.gz
```

On Windows, unblock the archive, extract it and unblock the binary.

```powershell
Unblock-File .\a2ui-spectra-v0.1.0-windows-x64.zip
Expand-Archive .\a2ui-spectra-v0.1.0-windows-x64.zip
Unblock-File .\a2ui-spectra-v0.1.0-windows-x64\a2ui-spectra.exe
```

On macOS and Windows, prefer `npx`, `uvx` or the install scripts: the binary they install carries no download mark. The full account, with Apple's and Microsoft's pages, is in [Distribution](docs/design/distribution.md#a-binary-downloaded-by-hand).

</details>

## First run

### Try it on the sample agent

The [mail sample](samples/mail/README.md) is the agent in the video: a small TypeScript agent on Gemini, with a mail app's catalog of its own and an MCP server holding a made-up inbox. With Node 22.18 or later and a Gemini API key from Google AI Studio, whose free tier offers the model it calls:

```sh
git clone https://github.com/retz8/a2ui-spectra.git
cd a2ui-spectra/samples/mail
npm install
cp .env.example .env   # then set GEMINI_API_KEY in .env
npx a2ui-spectra run -- npm start
```

In the viewer that opens, send "What's unread in my inbox?". The [sample's README](samples/mail/README.md) has its parts and the ports they use.

### On your own agent

#### 1. Start your agent under Spectra

From your agent's folder, give the URL your agent serves A2A on, then the command that starts it:

```sh
# Python
a2ui-spectra run --agent-url http://localhost:10002 -- uv run .

# TypeScript
a2ui-spectra run --agent-url http://localhost:10002 -- node agent.js
```

- **Through npm or PyPI?** Put `npx` or `uvx` in front: `npx a2ui-spectra run …`.
- **Agent behind auth?** Add its header: `-H "Authorization: Bearer $AGENT_TOKEN"`, or `agent.headers` in the config file.
- **Starting the agent yourself?** Run `a2ui-spectra attach http://localhost:10002` instead, then set the variables it prints in the agent's shell and restart the agent.

> [!IMPORTANT]
> **Model calls through a gateway?** Set the gateway's address variable, such as `OPENAI_BASE_URL`, in the shell you start Spectra from too, not only in the agent's `.env`. Otherwise Spectra's model proxy forwards to the provider's own API.
>
> ```sh
> OPENAI_BASE_URL=https://llm-gateway.example.com/v1 \
>   a2ui-spectra run --agent-url http://localhost:10002 -- uv run .
> ```

#### 2. Send a message

The viewer opens in your browser. Send a message from its message box, and the turn arrives step by step. A save in the folder restarts the agent; Ctrl-C stops both.

Every command, option and config setting, sending from your own app, and what to do when nothing shows up are in [`tools/spectra/`](tools/spectra/README.md).

## Preview your own catalog

**Works with** a catalog app on upstream's **React**, **Lit** or **Angular** renderer: `@a2ui/react`, `@a2ui/lit` or `@a2ui/angular`.

Out of the box, the preview draws the basic catalogs. Add a small page to your catalog's dev server, and Spectra draws your agent's surfaces with your own components and renderer, and shows the exact action a press sends your agent.

### 1. Install the adapter for your renderer

In your catalog's app:

```sh
npm install --save-dev a2ui-spectra-preview-react   # or -lit, or -angular
```

### 2. Add a preview page

A page holding the adapter with your catalogs, a few lines given in the [React](typescript/preview/react/README.md#set-it-up), [Lit](typescript/preview/lit/README.md#set-it-up) or [Angular](typescript/preview/angular/README.md#set-it-up) adapter's README.

### 3. Name the page and your catalog in the config file

In `a2ui-spectra.json`, in the folder you start Spectra from:

```json
{
  "catalogs": ["./catalog.json"],
  "preview": ["http://localhost:9831/"]
}
```

The address is the page's, wherever your catalog's app serves it; `http://localhost:9831/` is the sample catalog app's.

> [!TIP]
> The [sample catalog apps](samples/preview/react/README.md) are full examples, one per renderer.

## OpenTelemetry instrumentation

**Works with** an agent on upstream's agent SDK: **`a2ui-agent-sdk`** in Python or **`@a2ui/agent`** in TypeScript.

Out of the box, Spectra sees what goes in and out of your agent. Add the wrapper, the `a2ui-spectra-instrumentation` package, to see inside the agent SDK, where the model's text becomes your UI:

- **Which part of the reply became which component**, character by character.
- **Why a block failed to parse**, and the retry it cost.
- **The prompt the SDK wrote** from your catalog.

### 1. Install it beside your agent

```sh
# Python, on a2ui-agent-sdk
uv add --dev a2ui-spectra-instrumentation

# TypeScript, on @a2ui/agent
npm install --save-dev a2ui-spectra-instrumentation
```

### 2. Launch the agent under it

```sh
# Python
a2ui-spectra run --agent-url http://localhost:10002 -- uv run opentelemetry-instrument python agent.py

# TypeScript
a2ui-spectra run --agent-url http://localhost:10002 -- node --import a2ui-spectra-instrumentation/register agent.js
```

> [!TIP]
> **Rather keep your launch command?** Switch it on with one line of code instead: see the [Python](python/a2ui_spectra_instrumentation/README.md) and [TypeScript](typescript/instrumentation/README.md) wrappers' READMEs.

> [!NOTE]
> **On another SDK, or writing A2UI yourself?** The wrapper is for upstream's agent SDKs; everything else in Spectra works without it. An agent can report the A2UI step itself, as the turn record's [producers of the A2UI step](specification/turn_record/v0_1/docs/turn_record.md#producers-of-the-a2ui-step) describes.

> [!NOTE]
> **Your framework's own spans**, ADK's among them, join the same turn: which step made each call, and the tools that never cross the network. See [the recipe for a Python agent](docs/design/opentelemetry.md#the-recipe-for-a-python-agent).

## With a coding agent

Let your coding agent debug the A2UI agent with you. The skill in [`skills/a2ui-spectra/`](skills/a2ui-spectra/SKILL.md) teaches it Spectra's loop:

1. Start the agent under Spectra.
2. Send a message or an action.
3. Read the turn's calls, parse errors and checks.
4. Change the code and send again.
5. Save the turn as a fixture that `a2ui-spectra test` replays.

The preview stays yours to look at.

### Install the skill

The skill is in the [Agent Skills](https://agentskills.io/specification) format. Copy its folder into the skills folder your coding agent reads, in your project or for every project on the machine, as your agent's documentation gives it. It lives in this repository, not in Spectra's packages.

## How it works

Spectra is one local process at the edges every agent stack already has: the wire, the model and tool calls, and OpenTelemetry. So it works with any A2UI agent, in any language and on any framework.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/design/diagrams/spectra-dark.png">
  <img alt="Spectra at the edges of an agent. The viewer's message box sends a turn over A2A to Spectra's wire proxy, which opens the turn and passes it on to your agent. The agent's model calls go through the model proxy to Gemini, OpenAI or Anthropic, and its tool calls through the tool proxy to MCP servers and HTTP tools; each proxy records the call and passes it on as sent. The agent's OpenTelemetry spans go to the receiver over OTLP, and Spectra streams each turn live to the viewer." src="docs/design/diagrams/spectra.png">
</picture>

### Your keys and your data

Spectra runs on your machine and nothing is deployed. The API keys and other credentials your agent sends in headers and URL parameters are removed from everything it records, before it shows or saves anything. One sent inside a request's body, in a URL's path, or under a header name that does not say what it is, is recorded as sent; the rules are in [Model and tool calls](docs/design/model-and-tool-calls.md).

Every turn is saved in `.a2ui-spectra/turns/`, which Spectra keeps out of git with a `.gitignore` of its own. A fixture is a turn you save into `a2ui-spectra-fixtures/`, a folder meant to be committed. It holds the prompts, tool results and user messages as sent, so review it before you commit it; [Replay and fixtures](docs/design/replay-and-fixtures.md) has the rest.

## What Spectra supports

| Your agent's                                                     | Supported                                                                                                                                                                                        |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **A2UI**                                                         | **v1.0**, v0.9 and v0.9.1, upstream's current and previous versions in [`versions.json`](https://github.com/a2ui-project/a2ui/blob/main/specification/versions.json); not v0.8                   |
| **Transport**                                                    | **A2A 1.0** and A2A 0.3, over JSON-RPC: a send, or a stream over server-sent events                                                                                                              |
| **Language, framework**                                          | Any                                                                                                                                                                                              |
| **Model API**                                                    | Read in full: **Gemini**, **OpenAI**'s Chat Completions and Responses, and **Anthropic**'s Messages. Any other call is recorded raw                                                              |
| **Agent SDK**, for the [wrapper](#opentelemetry-instrumentation) | **`a2ui-agent-sdk`** 0.11.0 or later, in Python; **`@a2ui/agent`** 0.1.0 or later, in TypeScript                                                                                                 |
| **OpenTelemetry**, for the wrapper                               | Python 1.x from 1.39.0; JavaScript's `@opentelemetry/api` 1.3 to 1.9 with the SDK's 2.x line, not 3.x yet                                                                                        |
| **Renderer**, for [your own preview](#preview-your-own-catalog)  | **`@a2ui/react`** 0.17 from 0.17.1, on React 18 or 19; **`@a2ui/lit`** 0.17 from 0.17.1, on Lit 3 from 3.3.3; **`@a2ui/angular`** 0.18, on Angular 22 from 22.2.3; each on `@a2ui/web_core` 0.18 |
| **Machine**                                                      | macOS arm64 and x64, Linux x64 and arm64 on glibc, and Windows x64; not Windows arm64, or Linux on musl, such as Alpine                                                                          |

`0.1.0` was tested on the published releases `a2ui-agent-sdk` 0.14.1, with `a2ui-core` 0.9.0 and `a2ui-adk` 0.5.0; `@a2ui/agent` 0.4.0; `@a2ui/web_core` 0.18.0, `@a2ui/react` 0.17.1, `@a2ui/lit` 0.17.1 and `@a2ui/angular` 0.18.0. Each package's full range is in the [Python](python/a2ui_spectra_instrumentation/README.md#what-it-supports) and [TypeScript](typescript/instrumentation/README.md#what-it-supports) wrappers' READMEs and the [React](typescript/preview/react/README.md#what-it-supports), [Lit](typescript/preview/lit/README.md#what-it-supports) and [Angular](typescript/preview/angular/README.md#what-it-supports) adapters'.

> [!NOTE]
> Spectra reads a v1.0 component's envelope keys in both forms, the bare `catalogId` and the renamed `@catalogId` among them, as upstream does during its rename. Which release reads and emits which form is in [The checks](docs/design/checks.md#a-v10-components-envelope-keys).

## How each part works

The design docs explain each part of Spectra: what it does, the rules it follows and why, and where its code is. Start with [A turn, end to end](docs/design/turn-end-to-end.md).

| Doc                                                         | What it explains                                                                                   |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| [A turn, end to end](docs/design/turn-end-to-end.md)        | One turn from the message box to the viewer, passing each part once                                |
| [The wire](docs/design/wire.md)                             | The wire proxy and the message box: where A2UI sits in an A2A message, how a turn opens and closes |
| [Model and tool calls](docs/design/model-and-tool-calls.md) | Redirection, the model proxy and the tool proxy, tokens, the estimated cost                        |
| [OpenTelemetry](docs/design/opentelemetry.md)               | The receiver: each framework's spans, and how a span joins its turn                                |
| [The A2UI step](docs/design/a2ui-step.md)                   | The wrappers: the prompt and the parse inside the agent SDK, raw text to components, retries       |
| [The checks](docs/design/checks.md)                         | The four checks and the catalogs they check against                                                |
| [The preview](docs/design/preview.md)                       | The preview protocol, its core and adapters, the built-in page, a press                            |
| [Replay and fixtures](docs/design/replay-and-fixtures.md)   | The record, the three replay modes, the verdict, `replay` and `test`, the store and fixtures       |
| [The agent's process](docs/design/agent-process.md)         | Under `run`: start, restart on save, the agent's output, the stop                                  |
| [The viewer](docs/design/viewer.md)                         | The page: what each area shows and where it comes from                                             |
| [The API](docs/design/api.md)                               | The routes and the live stream, for a script or a coding agent                                     |
| [Distribution](docs/design/distribution.md)                 | The binary, its packages, the install scripts, and what a release verifies                         |

The turn record, the file format every fixture is, is specified in [`specification/turn_record/v0_1/`](specification/turn_record/v0_1/README.md).

## Working on Spectra

### In this repo

| Package                                                                                                                                                        | What it is                                                           |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| [`tools/spectra/`](tools/spectra/README.md)                                                                                                                    | The `a2ui-spectra` command                                           |
| [`tools/spectra_viewer/`](tools/spectra_viewer/README.md)                                                                                                      | The viewer                                                           |
| [`tools/spectra_basic_preview/`](tools/spectra_basic_preview/README.md)                                                                                        | The built-in preview page for the basic catalogs                     |
| [`tools/spectra_preview_test_pages/`](tools/spectra_preview_test_pages/README.md)                                                                              | The preview adapters' test pages                                     |
| [`typescript/preview/`](typescript/preview/core/README.md)                                                                                                     | The preview protocol's core, and the React, Lit and Angular adapters |
| [`typescript/instrumentation/`](typescript/instrumentation/README.md), [`python/a2ui_spectra_instrumentation/`](python/a2ui_spectra_instrumentation/README.md) | The wrapper, for TypeScript and for Python                           |
| [`specification/turn_record/v0_1/`](specification/turn_record/v0_1/README.md)                                                                                  | The turn record: the file format every fixture is                    |
| [`conformance/`](conformance/README.md)                                                                                                                        | The turn record's shared test data                                   |
| [`skills/a2ui-spectra/`](skills/a2ui-spectra/SKILL.md)                                                                                                         | The skill for a coding agent using Spectra                           |
| [`samples/preview/`](samples/preview/react/README.md)                                                                                                          | Sample catalog apps, one per preview adapter                         |
| [`samples/mail/`](samples/mail/README.md)                                                                                                                      | The mail sample: an agent, its catalog and preview page              |

### Development

The repository is Yarn workspaces built with Wireit, and a uv workspace for the Python wrapper. With Node 22 at 22.22.3 or later, Yarn 4 through Corepack, and uv, from the repository root:

```sh
yarn install
uv sync --all-packages
yarn build:all
yarn test:all
yarn lint:all
yarn format:check:all
node scripts/check_links.mjs
```

Each package's README closes with its own commands. The licence is Apache 2.0, as upstream's.

## Contributing

Issues are welcome, in [the issue tracker](https://github.com/retz8/a2ui-spectra/issues).

Outside code is not merged for now.
