> A draft, kept here for review and removed once the post is posted. The post goes to `a2ui-project/a2ui`'s Discussions, in Show and tell. There the issue and pull request numbers are written bare, as `#4453`; here they carry the repository's name so that they link.

# The Show and tell post

## Title

```
Spectra: devtools for A2UI agents. See every turn, check and preview it, record and replay it
```

## Body

Everything below this line is the post's body.

---

I built **Spectra**, devtools for A2UI agents: one local process beside your agent that puts **the whole turn on one screen**.

https://github.com/user-attachments/assets/231d8d1d-b26e-42f9-9f56-8f9a0aabfbe1

> **A wrong surface can come from any link in the turn:** the prompt, the model, a tool, the agent SDK or the renderer. Spectra shows all of them for the same turn, and records it, so it runs again for free.

### Try it

```sh
npx a2ui-spectra run --agent-url http://localhost:10002 -- <the command that starts your agent>
```

Or `uvx a2ui-spectra`, from PyPI. **Nothing is added to your agent's code.**

### What you get

|                          |                                                                                                                                                        |
| :----------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **See every turn**       | The **exact model request**, the raw reply, every tool call and the A2UI messages, step by step, with tokens and cost.                                 |
| **Check it**             | Each response against its schema and **your catalog**: unknown components, child ids that point nowhere, loops, bindings the data model never fills.   |
| **Preview it**           | The surface drawn live, with **your own components and renderer**. Press a button and see the exact action your agent would receive.                   |
| **Record and replay it** | Save a turn as a JSON file and **replay it for free**, every model and tool call answered from the record. `a2ui-spectra test` replays them all in CI. |

It restarts your agent on save, and runs the last turn again with one press.

### What it works with

**Today,** in `0.1.0`: A2UI **v1.0, v0.9.1 and v0.9** · **A2A** 1.0 and 0.3 · any language, any framework · macOS, Linux and Windows. With upstream's Python or TypeScript agent SDK, it also shows which text became which component. The full list is in [What Spectra supports](https://github.com/retz8/a2ui-spectra#what-spectra-supports).

**Next:** more transports, AG-UI first · the Dart agent SDK · previews on Flutter and SwiftUI.

### Seen on upstream's samples

On the sample agents as they stood then, Spectra's screen showed:

- **Three model calls where two were needed** in the Python restaurant finder, the third a retry on `Surface default already exists`. Fixed upstream in a2ui-project/a2ui#4453.
- **An `updateDataModel` with no `value`** from the Node restaurant finder, flagged by the schema check. I reported it in a2ui-project/a2ui#3929, with a fix in a2ui-project/a2ui#3930.
- **A `required` check raising `EXPRESSION_ERROR`** on a field whose data had not arrived yet, reported by the preview. I reported it in a2ui-project/a2ui#4240, with a fix in a2ui-project/a2ui#4241.

[Repository](https://github.com/retz8/a2ui-spectra) · [README](https://github.com/retz8/a2ui-spectra#readme) · the pull request that adds Spectra to the Community Projects page: _its number, once it is opened_
