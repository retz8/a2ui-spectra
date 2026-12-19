# The mail sample

A small A2UI agent to run [Spectra for A2UI](../../README.md) on: a mail app's catalog in Material 3, its preview page, a TypeScript agent on Gemini, and an MCP server holding a made-up inbox. Ask it for your unread mail and it answers with an inbox digest, a list of threads, each row with the sender's avatar, the subject, a line of snippet, the time and the thread's labels.

It is an npm project of its own, outside the repository's Yarn workspace, and it takes Spectra from npm as an adopter does: `a2ui-spectra`, `a2ui-spectra-instrumentation` and `a2ui-spectra-preview-react`, at 0.1.0.

## Run it with Spectra

With Node 22.18 or later, from `samples/mail/`:

1. Install: `npm install`.
2. Copy `.env.example` to `.env` and set `GEMINI_API_KEY` to a key from Google AI Studio. The agent calls `gemini-3.8-flash`, which the Gemini API's free tier offers; `GEMINI_MODEL` in `.env` changes it.
3. Start the sample under Spectra:

   ```sh
   npx a2ui-spectra run -- npm start
   ```

   `npm start` starts the three parts together: the mail tool server on port 10041, the agent on port 10040, switched on for the A2UI step through `a2ui-spectra-instrumentation`, and the preview page on port 10042. Spectra reads `a2ui-spectra.json` for the agent's URL, the catalog, the preview page and the mail server, and opens the viewer.

4. In the viewer, send "What's unread in my inbox?". The turn shows the model's two calls, the `search_threads` call between them, the parse of the model's reply and the A2UI messages; the Preview pane draws the inbox from the sample's own page.

A save under `agent/` restarts the agent; the catalog's files reload in the preview page as they are saved.

## What is in it

| Path                             | What it is                                                                                                                                                                                       |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `agent/main.ts`                  | The A2A server: its card, advertising A2UI v1.0 with the mail catalog, on A2A 1.0 and A2A 0.3                                                                                                    |
| `agent/turn.ts`                  | One turn: the renderer's capabilities read, the prompt written with `@a2ui/agent`, the reply parsed in Direct JSON, the threads the tool returned sent as the surface's data model at `/threads` |
| `agent/model.ts`                 | The model loop: Gemini through `@google/genai`, each function call answered by the mail tool server over MCP                                                                                     |
| `agent/prompt.ts`                | The agent's own text in the system prompt: how the inbox surface is composed and which fields its rows bind to                                                                                   |
| `mail-server/`                   | The mail tool server, MCP over streamable HTTP, with one tool, `search_threads`, over the made-up inbox in `inbox.json`                                                                          |
| `catalog/catalog.json`           | The catalog definition, A2UI v1.0: ten components and the basic catalog's functions                                                                                                              |
| `catalog/src/`                   | The catalog in React, on `@a2ui/react`: the components, the Provider that scopes the catalog's sheets, the Material 3 tokens, the glyphs and Roboto                                              |
| `catalog/scripts/`               | The generators of the tokens, `npm run tokens`, and of the glyphs, `npm run icons`                                                                                                               |
| `preview/main.tsx`, `index.html` | The preview page: the catalog drawn through `a2ui-spectra-preview-react`, inside the catalog's Provider                                                                                          |
| `a2ui-spectra.json`              | Spectra's config file                                                                                                                                                                            |

## The catalog

The mail sample catalog draws a mail app in Material 3 with ten components that show and none that is pressed or typed into: `SurfaceContainer`, `Card`, `Stack`, `Divider`, `Text`, `Icon`, `Tag`, `Avatar`, `List` and `ListItem`. Its colour tokens are Material 3's TonalSpot scheme from the baseline seed `#6750A4`, written by `catalog/scripts/generate-tokens.mjs` with `@material/material-color-utilities`. Type, shape and elevation are Material 3's published values.

- **Roboto** is bundled in `catalog/src/fonts/` under the SIL Open Font License 1.1, [`catalog/src/fonts/OFL.txt`](catalog/src/fonts/OFL.txt).
- **The glyphs** are Material Symbols Outlined under the Apache License 2.0, [`catalog/src/icons.LICENSE.txt`](catalog/src/icons.LICENSE.txt), from google/material-design-icons at the commit `catalog/scripts/generate-icons.mjs` names.

## Checking it

`npm run typecheck` checks the agent, the mail server, the catalog and the preview page with TypeScript.
