> A draft, kept here for review and removed once the pull request is opened. The pull request goes to `a2ui-project/a2ui`.

# The listing pull request

## Title

```
docs(ecosystem): add a Developer tools section with Spectra
```

## The change to the page

Added to `docs/site/src/content/docs/ecosystem/renderers.mdx`, between "Catalogs and component libraries" and "Related generative UI projects". As it renders:

---

## Developer tools

The following tools help developers inspect, debug, and test A2UI agents:

| Project                                                                                                                                                                                                                                                                              | Works with                                                                               | Versions         | Status | Description                                                                                                                                                                                                                                            |
| :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------- | :--------------- | :----- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **[retz8/a2ui-spectra](https://github.com/retz8/a2ui-spectra)**<br />(`a2ui-spectra`) · [npm](https://www.npmjs.com/package/a2ui-spectra) · [PyPI](https://pypi.org/project/a2ui-spectra/) · [Demo](https://github.com/user-attachments/assets/231d8d1d-b26e-42f9-9f56-8f9a0aabfbe1) | A2A agents in any language or framework; previews with React, Lit, and Angular renderers | `v0.9.x`, `v1.0` | Active | Spectra, a local debugging and observation tool for agent developers: shows each turn's model calls, tool calls, and A2UI messages, checks them against the schema and catalog, previews the surface, and records turns to replay without model calls. |

---

## Body

Everything below this line is the pull request's body.

---

# Description

Adds a **Developer tools** section to the Community Projects page (`docs/site/src/content/docs/ecosystem/renderers.mdx`), between "Catalogs and component libraries" and "Related generative UI projects", with one row: **[Spectra](https://github.com/retz8/a2ui-spectra)**.

> **Why a new section:** none of the page's four sections holds a tool, while the page's description ("…and tools built around the A2UI protocol") and its steps to submit ("a renderer, library, or tool") name tools. Its columns follow the other tables', with "Works with" in place of "Platform".

## What Spectra is

**Spectra** is a debugging and observation tool for the developer of an A2UI agent. It runs as one local process beside the agent and puts **each turn on one screen**:

- **See every turn:** the exact model request and response, the tool calls and the A2UI messages, step by step.
- **Check it:** each response against its protocol version's schema and the catalog.
- **Preview it:** the surface drawn live, with the basic catalog or the developer's own renderer.
- **Record and replay it:** a saved turn runs again with every model and tool call answered from the record.

<p align="center">
  <img alt="One turn of a mail agent in Spectra's viewer: its steps, the model calls, the tool call and the A2UI messages, on the left; the preview and the component tree on the right; the two problems Spectra's binding check names on the createSurface message below" src="https://raw.githubusercontent.com/retz8/a2ui-spectra/main/docs/images/mail-turn-light.png" width="840">
</p>

## Listing criteria

| #   | Criterion               | Spectra                                                                                                                                                                                                                                                                                                                                        |
| :-- | :---------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Open source**         | **Apache-2.0** ([LICENSE](https://github.com/retz8/a2ui-spectra/blob/main/LICENSE))                                                                                                                                                                                                                                                            |
| 2   | **Protocol versions**   | **v1.0, v0.9.1 and v0.9**, stated in the README's [What Spectra supports](https://github.com/retz8/a2ui-spectra#what-spectra-supports)                                                                                                                                                                                                         |
| 3   | **Core components**     | Not a client renderer. Its built-in preview draws the basic catalog with the official `@a2ui/react` renderer                                                                                                                                                                                                                                   |
| 4   | **Install and example** | `npx a2ui-spectra` or `uvx a2ui-spectra`, or an install script, in the README's [Install](https://github.com/retz8/a2ui-spectra#install). A runnable sample agent in [`samples/mail/`](https://github.com/retz8/a2ui-spectra/tree/main/samples/mail), started in five commands in [First run](https://github.com/retz8/a2ui-spectra#first-run) |
| 5   | **Maintenance**         | **Active**; `0.1.0` was released on 2026-12-18                                                                                                                                                                                                                                                                                                 |

## Verification

- **Upstream releases:** `0.1.0` was tested on the published `a2ui-agent-sdk` 0.14.1, `a2ui-core` 0.9.0, `a2ui-adk` 0.5.0, `@a2ui/agent` 0.4.0, `@a2ui/web_core` 0.18.0, `@a2ui/react` 0.17.1, `@a2ui/lit` 0.17.1 and `@a2ui/angular` 0.18.0.
- **Platforms:** the release's install check ran on macOS arm64 and x64, Linux x64 and arm64 and Windows x64, through `npx`, `uvx` and the install scripts.
- **Demo:** a [video](https://github.com/user-attachments/assets/231d8d1d-b26e-42f9-9f56-8f9a0aabfbe1) of 1 min 40 s, recorded on the published `0.1.0`, on the sample agent in `samples/mail/`.
- **This PR:** one file changed, one section with one row added; `prettier@3.8.4 --config .prettierrc --check` passes on it, and the docs site builds with it, its link check passing.

Show and tell post: _added once it is posted._

## Pre-launch Checklist

One time:

- [x] I signed the [CLA].
- [x] I read the [Contributors Guide].
- [x] I read the [Style Guide].
- [x] I have built and run at least one [sample].

For this PR:

- [x] My PR title follows `<type>(<scope>): <subject>` (use `!` and add the `breaking-change` label or a `BREAKING CHANGE:` footer if breaking), and does not edit package `CHANGELOG.md` files (generated at release time).
- [x] I updated/added relevant documentation.
- [ ] My code changes (if any) have tests. _(N/A: no code changes)_
- [ ] If my branch is on a fork, I have verified that [scripts/e2e_test.sh](https://github.com/a2ui-project/a2ui/blob/main/scripts/e2e_test.sh) passes. _(N/A: docs-only change)_

If you need help, consider asking for advice on the [discussion board].

<!-- Links -->

[CLA]: https://cla.developers.google.com/
[Contributors Guide]: https://github.com/a2ui-project/a2ui/blob/main/CONTRIBUTING.md
[discussion board]: https://github.com/a2ui-project/a2ui/discussions
[Style Guide]: https://github.com/a2ui-project/a2ui/blob/main/CONTRIBUTING.md#coding-style
[sample]: https://github.com/a2ui-project/a2ui/blob/main/samples/simple_chat/README.md
