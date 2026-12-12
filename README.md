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

<p align="center"><b>Status:</b> not released yet. Spectra runs from source; see <a href="tools/spectra/README.md"><code>tools/spectra/</code></a>.</p>

<p align="center">
  <a href="#install">Install</a> · <a href="#first-run">First run</a> · <a href="#preview-your-own-catalog">Preview</a> · <a href="#opentelemetry-instrumentation">OpenTelemetry</a> · <a href="#with-a-coding-agent">Coding agents</a> · <a href="#how-it-works">How it works</a> · <a href="#how-each-part-works">Design docs</a>
</p>

![A message sent to upstream's Python restaurant finder from Spectra's viewer: the model call, the tool call and the A2UI messages arrive as steps while the surface draws itself in the preview](docs/images/turn.gif)

<sub>The Python restaurant finder from upstream, the A2UI repository, on Gemini, at four times speed.</sub>

## Why

A wrong surface can come from any link in a generative UI turn:

1. **The prompt**, built from your catalog.
2. **The model**, calling tools and writing the UI.
3. **The agent SDK**, compiling that text into A2UI messages, and asking the model again when a block, a part of the reply that holds UI, fails.
4. **The renderer**, drawing whatever arrives.

The evidence is scattered across logs, the network and the browser, and every rerun costs a model call. Spectra puts the whole chain on one screen and records it, so it runs again for free.

## What you get

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/viewer-dark.png">
  <img alt="The same turn, once it has ended: Spectra opens it on its one problem, a parse the agent SDK stopped because the block created the surface a second time, with the model reply it read, the call that retried it, and the raw text" src="docs/images/viewer-light.png">
</picture>

<sub>The same turn, once it has ended. Spectra opens it on its one problem: the agent SDK stopped the parse because the block created the surface a second time. The problem links to the model reply the parse read and the model call that retried it.</sub>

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

**Works with** an agent speaking **A2UI v1.0**, or v0.9 and v0.9.1, over **A2A 1.0 with JSON-RPC**, or A2A 0.3 with JSON-RPC, in any language and on any framework. Everything else Spectra supports is in [What Spectra supports](#what-spectra-supports).

**npm**, with Node 22 or later:

```sh
npx a2ui-spectra
```

**PyPI**, with [uv](https://docs.astral.sh/uv/):

```sh
uvx a2ui-spectra
```

**macOS and Linux**, from the GitHub release into `~/.local/bin`, or `$XDG_BIN_HOME` when it is set, its checksum verified:

```sh
curl -fsSL https://raw.githubusercontent.com/retz8/a2ui-spectra/main/scripts/public/install.sh | sh
```

**Windows**, from the GitHub release into `%LOCALAPPDATA%\Programs\a2ui-spectra\bin` and onto your `PATH`, its checksum verified:

```powershell
irm https://raw.githubusercontent.com/retz8/a2ui-spectra/main/scripts/public/install.ps1 | iex
```

Runs on macOS arm64 and x64, Linux x64 and arm64 on glibc, and Windows x64; not on Windows arm64, or Linux on musl, such as Alpine. The binary makes no request of its own: no update check and no usage counts.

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

A binary installed through `npx`, `uvx` or the install scripts carries no download mark; the install check establishes it on macOS and Windows. Not established: whether Smart App Control on Windows 11, which blocks unsigned code it cannot vouch for and allows no exception for one app, lets the binary run; whether SmartScreen checks it when started from a terminal; and whether Gatekeeper assesses it beyond the mark. The full account, with Apple's and Microsoft's pages, is in [Distribution](docs/design/distribution.md#a-binary-downloaded-by-hand).

</details>

## First run

From your agent's folder, start the agent under Spectra: the URL it serves A2A on, then the command that starts it.

**Python:**

```sh
a2ui-spectra run --agent-url http://localhost:10002 -- uv run .
```

**TypeScript:**

```sh
a2ui-spectra run --agent-url http://localhost:10002 -- node agent.js
```

Through npm or PyPI, put `npx` or `uvx` in front: `npx a2ui-spectra run …`.

The viewer opens in your browser. Send a message from its message box, and the turn arrives step by step. A save in the folder restarts the agent, and Ctrl-C stops both.

Spectra sees your agent's model calls through its model proxy. It sets the variables model clients read their base address from, such as `OPENAI_BASE_URL` and `GOOGLE_GEMINI_BASE_URL`, to the proxy, which records each call and forwards it with the key your agent sends. Its first lines say where each one forwards:

```text
a2ui-spectra: The model proxy for OPENAI_BASE_URL is at http://127.0.0.1:9822/OPENAI_BASE_URL, forwarding to https://api.openai.com/v1
```

The proxy forwards to the provider's own API unless the variable is set in the shell you start Spectra from. If your agent reaches the model through a gateway whose address it reads from its own `.env`, set that variable in Spectra's shell too, and the proxy forwards to the gateway.

**An agent you start yourself:** attach to it. Spectra cannot set the agent's variables, so it prints them instead; set them in the agent's shell and restart the agent.

```sh
a2ui-spectra attach http://localhost:10002
```

```text
a2ui-spectra: To see model and tool calls, set these in the agent's shell and restart it:
export GOOGLE_GEMINI_BASE_URL=http://127.0.0.1:9822/GOOGLE_GEMINI_BASE_URL  # forwards to https://generativelanguage.googleapis.com
…
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:9823  # for Spectra's OpenTelemetry receiver
…
```

Every command, option and config setting is in [`tools/spectra/`](tools/spectra/README.md).

## Preview your own catalog

Out of the box, the preview draws the basic catalogs. Add a small page to your catalog's dev server, and Spectra draws your agent's surfaces with your own components and renderer, and shows the exact action a press sends your agent.

1. Install the adapter for your renderer in your catalog's app:

   ```sh
   npm install --save-dev a2ui-spectra-preview-react   # or -lit, or -angular
   ```

2. Add a page holding the adapter with your catalogs, a few lines given in the [React](typescript/preview/react/README.md#set-it-up), [Lit](typescript/preview/lit/README.md#set-it-up) or [Angular](typescript/preview/angular/README.md#set-it-up) adapter's README.

3. Name the page, and your catalog, in `a2ui-spectra.json`, in the folder you start Spectra from:

   ```json
   {
     "catalogs": ["./catalog.json"],
     "preview": ["http://localhost:9831/"]
   }
   ```

   The address is the page's, wherever your catalog's app serves it; `http://localhost:9831/` is the sample catalog app's.

The [sample catalog apps](samples/preview/react/README.md) are full examples, one per renderer.

## OpenTelemetry instrumentation

Out of the box, Spectra sees what goes in and out of your agent. Add the wrapper, the `a2ui-spectra-instrumentation` package, to see inside the agent SDK, where the model's text becomes your UI:

- **Which part of the reply became which component**, character by character.
- **Why a block failed to parse**, and the retry it cost.
- **The prompt the SDK wrote** from your catalog.

Install it beside your agent, and launch the agent under it.

**Python**, on `a2ui-agent-sdk`:

```sh
uv add --dev a2ui-spectra-instrumentation
a2ui-spectra run --agent-url http://localhost:10002 -- uv run opentelemetry-instrument python agent.py
```

**TypeScript**, on `@a2ui/agent`:

```sh
npm install --save-dev a2ui-spectra-instrumentation
a2ui-spectra run --agent-url http://localhost:10002 -- node --import a2ui-spectra-instrumentation/register agent.js
```

Or switch it on with one line of code: see the [Python](python/a2ui_spectra_instrumentation/README.md) and [TypeScript](typescript/instrumentation/README.md) wrappers' READMEs.

Your framework's own spans, ADK's among them, join the same turn: which step made each call, and the tools that never cross the network. See [the recipe for a Python agent](docs/design/opentelemetry.md#the-recipe-for-a-python-agent).

## With a coding agent

Let your coding agent debug the A2UI agent with you. The skill in [`skills/a2ui-spectra/`](skills/a2ui-spectra/SKILL.md) teaches it Spectra's loop: start the agent under Spectra, send a message or an action, read the turn's calls, parse errors and checks, change the code and send again, then save the turn as a fixture that `a2ui-spectra test` replays. The preview stays yours to look at.

Copy the folder into your coding agent's skills folder: for [Claude Code](https://code.claude.com/docs/en/skills), `.claude/skills/` in your project, or `~/.claude/skills/` for every project on the machine. It is in the [Agent Skills](https://agentskills.io/specification) format, and lives in this repository, not in Spectra's packages.

## How it works

Spectra is one local process at the edges every agent stack already has: the wire, the model and tool calls, and OpenTelemetry. So it works with any A2UI agent, in any language and on any framework.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/design/diagrams/spectra-dark.png">
  <img alt="Spectra at the edges of an agent. The viewer's message box sends a turn over A2A to Spectra's wire proxy, which opens the turn and passes it on to your agent. The agent's model calls go through the model proxy to Gemini, OpenAI or Anthropic, and its tool calls through the tool proxy to MCP servers and HTTP tools; each proxy records the call and passes it on as sent. The agent's OpenTelemetry spans go to the receiver over OTLP, and Spectra streams each turn live to the viewer." src="docs/design/diagrams/spectra.png">
</picture>

**Your keys stay yours.** Spectra runs on your machine and nothing is deployed. The API keys and other credentials your agent sends in headers and URL parameters are removed from everything it records, before it shows or saves anything. One sent inside a request's body, in a URL's path, or under a header name that does not say what it is, is recorded as sent; the rules are in [Model and tool calls](docs/design/model-and-tool-calls.md).

## What Spectra supports

- **A2UI:** v0.9, v0.9.1 and v1.0, upstream's current and previous versions in [`versions.json`](https://github.com/a2ui-project/a2ui/blob/main/specification/versions.json). Not v0.8.
- **Transport:** A2A 0.3 and A2A 1.0, over JSON-RPC.
- **Model APIs read in full:** Gemini, OpenAI's Chat Completions and Responses, and Anthropic's Messages. Any other call is recorded raw.
- **Upstream packages:** the published releases `0.1.0` was tested on: `a2ui-agent-sdk` 0.14.1, with `a2ui-core` 0.9.0 and `a2ui-adk` 0.5.0; `@a2ui/agent` 0.4.0; `@a2ui/web_core` 0.18.0, `@a2ui/react` 0.17.1, `@a2ui/lit` 0.17.1 and `@a2ui/angular` 0.18.0, the npm releases cut from upstream's main at `242488183` (2026-12-12), Spectra's pin. Each package's range is in the [wrappers'](#opentelemetry-instrumentation) and the [preview adapters'](#preview-your-own-catalog) READMEs.
- **OpenTelemetry, for the wrappers:** OpenTelemetry Python 1.x from 1.39.0, and OpenTelemetry JavaScript's 2.x line, not its 3.x yet. Each range is tested at its floor and at its published latest; the ranges are in the [Python](python/a2ui_spectra_instrumentation/README.md#what-it-supports) and [TypeScript](typescript/instrumentation/README.md#what-it-supports) wrappers' READMEs.

<details>
<summary><b>v1.0's renamed envelope keys, and which release reads which</b></summary>

<br>

Upstream renamed a v1.0 component's `catalogId`, `accessibility`, `metadata` and `checks` to `@catalogId`, `@accessibility`, `@metadata` and `@checks`. Upstream reads both forms and emits the `@` form, except that its web renderers, from `@a2ui/web_core` 0.18.0, read a bare `accessibility` on pre-1.0 surfaces alone ([#4712](https://github.com/a2ui-project/a2ui/pull/4712)).

Spectra reads both. A bare key passes where upstream's transition accepts it, where the component's schema declares no property of that name, and the viewer marks it as the legacy form, saying beside a v1.0 component's bare `accessibility` that the web renderers do not apply it. A component carrying both forms of a key is rejected. When upstream drops the bare form ([#4082](https://github.com/a2ui-project/a2ui/issues/4082)), so does Spectra.

Every upstream release Spectra uses at `0.1.0` reads both forms and emits the `@` form, except `@a2ui/agent` below 0.2, which emits the bare keys.

</details>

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
