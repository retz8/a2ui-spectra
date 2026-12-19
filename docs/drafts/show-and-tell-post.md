> A draft, kept here for review and removed once the post is posted. The post goes to `a2ui-project/a2ui`'s Discussions, in Show and tell. There the issue and pull request numbers are written bare, as `#4453`; here they carry the repository's name so that they link.

# The Show and tell post

## Title

```
Spectra: devtools for A2UI agents. See every turn, check and preview it, record and replay it
```

## Body

Everything below this line is the post's body.

---

I built Spectra, a debugging and observation tool for the developer of an A2UI agent. It runs as one local process beside your agent: start the agent under it, send a message, and the whole turn arrives on one screen.

https://github.com/user-attachments/assets/231d8d1d-b26e-42f9-9f56-8f9a0aabfbe1

In the video, a small mail agent on Gemini draws its inbox with no senders. Spectra names the problem, it is followed to the line of the prompt behind it, and the fix is run again and replayed.

```sh
npx a2ui-spectra run --agent-url http://localhost:10002 -- <the command that starts your agent>
```

Or `uvx a2ui-spectra` from PyPI. Nothing is added to the agent's code.

- **See every turn.** The exact model request, the raw response, tokens and cost, every tool call and the A2UI messages, step by step. With the wrapper for upstream's agent SDKs: which text became which component, parse errors and their retries.
- **Check it.** Each response is checked against its protocol version's schema and your catalog: unknown components, child ids that point nowhere, loops, bindings the data model never fills.
- **Preview it.** The surface drawn live, on the basic catalog with no setup, or with your own components and renderer. Pressing a control shows the exact action event your agent would receive, and can send it as the next turn.
- **Record and replay it.** Save any turn as a fixture, a JSON file in your repo, and replay it for free, every model and tool call answered from the record; `a2ui-spectra test` replays them all in CI. The agent restarts on save, and the last turn runs again with one press.

**Today,** in `0.1.0`: A2UI v1.0, v0.9.1 and v0.9, over A2A 1.0 and 0.3, in any language and on any framework; the view inside the agent SDK for upstream's Python and TypeScript SDKs; your own catalog's preview on React, Lit and Angular; macOS, Linux and Windows. The rest is in [What Spectra supports](https://github.com/retz8/a2ui-spectra#what-spectra-supports).

**Next:** more transports, AG-UI first; the view inside the Dart agent SDK; previews on Flutter and SwiftUI.

On upstream's sample agents, as they stood then, Spectra's screen showed:

- the Python restaurant finder making three model calls where two were needed, the third a retry on `Surface default already exists`; fixed upstream in a2ui-project/a2ui#4453.
- the Node restaurant finder sending an `updateDataModel` with no `value`, flagged by the schema check; I reported it in a2ui-project/a2ui#3929, with a fix in a2ui-project/a2ui#3930.
- a `required` check on a field whose data had not arrived yet, reported by the preview as an `EXPRESSION_ERROR`; I reported it in a2ui-project/a2ui#4240, with a fix in a2ui-project/a2ui#4241.

[Repository](https://github.com/retz8/a2ui-spectra) · [README](https://github.com/retz8/a2ui-spectra#readme) · the pull request that adds Spectra to the Community Projects page: _its number, once it is opened_
