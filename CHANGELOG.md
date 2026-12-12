# Changelog

All notable changes to Promptvault are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.5.0] - 2026-12-11

### Changed
- **A new look: the apothecary cabinet.** Every prompt is now a labelled bottle: a paper label with a ruled border, its category word and a label number (No. 014), on the shelves of an ebony cabinet. Light theme is aged paper and amber glass; dark theme is the shop at night, with lamp-lit labels. Headings and labels are set in Sorts Mill Goudy, the interface in Hind, both bundled with the app (nothing is loaded from the internet). New icons throughout, and the app icon is recoloured to match.
- **Blanks you can see.** `{{variables}}` now show as fill-in blanks everywhere: on the list, on the prompt page and in the fill-in dialog, with the blank's name written under the line.
- **Fill in beside the prompt.** The fill-in dialog puts the blanks next to a live copy of the prompt, so you watch each value land in place. Click a blank in the prompt to jump to its field. The completed prompt is no longer hidden below the fold.
- **Copying pours.** Copying a prompt pours it: the bottle tips and the label fills with amber for a moment, so you can see which prompt went to the clipboard. With reduced motion turned on, the copy just happens and the message confirms it.
- **Clearer prompt page.** One main action (fill in and copy, or copy), then Run with AI and Edit; Duplicate, Copy as Markdown and Delete moved into a More menu.
- **Tidier cabinet.** The tag filter folds away until you need it, with plain choices (Has all / Has any). On phones the shelves open as a drawer from the side and close with Esc, the close button or a tap outside.
- **Friendlier empty states** for a new library, an empty shelf, no favorites, nothing used yet and searches with no match (with a one-tap way to clear the search and filters).

### Added
- **Remembered blanks:** the last value you used for each blank name is filled in next time (for example your product name or preferred tone). It stays in this browser only; use Start blank in the dialog or Settings > Forget remembered values to clear it. Reset all data clears it too.
- **Undo delete:** deleting a prompt happens at once and shows an Undo button for a few seconds, instead of asking first.
- **Draft recovery:** if you leave the editor without saving, your changes are kept and come back the next time you open that prompt (or a new prompt), with a one-click Discard.

### Fixed
- The list showed variable names without their underscores (`{{job_title}}` appeared as `{{jobtitle}}`), and a long snippet could cut a variable in half.

## [1.4.1] - 2026-12-02

### Security
- Upgraded development build/test tooling to close all open Dependabot alerts (nothing here ships in the app): vite ^5.4.10 -> ^7.3.8 (esbuild 0.28), vitest ^2.1.4 -> ^5.1.2 (also updates @vitest/mocker and drops tinypool), vite-plugin-pwa ^0.20.5 -> ^1.3.0, @vitejs/plugin-react ^4.3.3 -> ^5.2.0. Runtime dependencies (react, react-dom, fuse.js) unchanged.
- Fixed: vitest GHSA-5xrq-8626-4rwp and tinypool GHSA-5gmw-xhrv-c9v3 / GHSA-85c8-ppgw-ccpr (critical); vite GHSA-587h-7wmj-h5pm (high), GHSA-rq7h-c2jc-7f22, GHSA-r825-w8mm-5pxw, GHSA-698v-4r3x-3vcv, GHSA-v6wh-96g9-6wx3, GHSA-fx2h-pf6j-xcff, GHSA-4w7w-66w2-5vf9, GHSA-9jrq-w75r-8gcw; vitest / @vitest/mocker GHSA-82fw-gwwq-j7x9 and GHSA-qxg6-89mg-rqv8; esbuild GHSA-67mh-4wv8-2f99; minimatch GHSA-g3hv-75wg-m249.
- Added an npm `overrides` entry pinning the transitive `glob` (via vite-plugin-pwa -> workbox-build) to ^14.0.7, which pulls minimatch 11.0.10 (patched for GHSA-g3hv-75wg-m249) and also fixes glob GHSA-3g3m-2fjr-6pw4. A blanket minimatch override was not used because glob 11 cannot match files with minimatch 11 (the service worker precache came out empty). `npm audit` now reports 0 vulnerabilities.

## [1.4.0] - 2026-11-27

### Added
- "Install app" button in the header. It appears only when the browser can install the app and it isn't installed yet (Chrome, Edge, Android), shows "Share > Add to Home Screen" steps on iPhone/iPad, and disappears once installed.

## [1.3.1] - 2026-11-27

### Changed
- Footer studio credit now uses the Silverlight DevTech company mark (the "47 Ag" periodic-table tile), replacing the interim crescent mark.

## [1.3.0] - 2026-11-27

### Added

- **More AI providers** for "Run with AI", all bring-your-own-key and browser-direct: OpenAI, Google Gemini, OpenRouter (one key for Llama, Mistral, DeepSeek, Qwen and more) and Ollama for local models (no key; requires `OLLAMA_ORIGINS=https://lance6x5.github.io`), alongside Anthropic.
- Provider abstraction in `src/lib/providers/` (one module per provider: request builder, SSE/NDJSON stream parser, model listing, error mapping).
- Per-provider key slots: memory-only by default, opt-in "Remember on this device" per provider, masked display, "Forget key" per provider and "Forget all keys".
- Model picker per provider: suggested models checked against each provider's docs, a "Refresh models" button that loads the models your key can use, and a custom model id. The last provider and model are remembered (keys are not, unless you opt in).
- Clear per-provider errors for invalid key, rate limit, quota/billing, model not found, overloaded/5xx, network/CORS failure (with an `OLLAMA_ORIGINS` hint for Ollama) and user abort.
- **57 new example prompts**: 42 curated from the public-domain [awesome-chatgpt-prompts](https://github.com/f/awesome-chatgpt-prompts) collection (CC0 1.0, credited in each prompt's notes and in `THIRD-PARTY-NOTICES.md`) and 15 original prompts that show off `{{variables}}` (meeting summary, tone rewrite, PR review, study plan, PRD outline, SQL explainer, bug triage and more), across Writing, Coding, Career, Learning, Productivity, Data & Analysis, Creative and Communication.
- "Browse examples" view (`#/examples`) listing every prompt tagged `#example`, with an "Add any missing examples" action.
- Versioned example set (seed version 2): existing users see a dismissible, non-blocking banner ("N new example prompts are available — Add them / No thanks"); adding skips anything with the same title and text, and never changes or deletes existing prompts.
- `THIRD-PARTY-NOTICES.md`.

### Changed

- Content Security Policy `connect-src` now allows exactly `'self'`, `https://api.anthropic.com`, `https://api.openai.com`, `https://generativelanguage.googleapis.com`, `https://openrouter.ai`, `http://localhost:11434`, `http://127.0.0.1:11434` and `https://abacus.jasoncameron.dev`.
- Settings page: provider picker with "Get a key" links for each provider and an Ollama setup note. The notice now reads "Your keys are stored only in your browser and sent only to the AI provider you choose."
- Anthropic: added Claude Fable 5.2 to the suggested models; behaviour and the `anthropic-dangerous-direct-browser-access` header are unchanged. A key remembered by earlier versions keeps working.
- Fresh installs and "Reset all data" → "Add example prompts" now get the full example set (about 60 prompts).
- README Security section rewritten for multiple providers; README features list updated.

## [1.2.0] - 2026-11-27

### Added

- `LICENSE.md`: Promptvault is now source-available under the PolyForm Noncommercial License 1.0.0.
- Studio credit in the footer: Silverlight DevTech mark, copyright, a link to the license, and a "More apps" link to the apps homepage (https://lance6x5.github.io/).
- `author` / `copyright` meta tags, plus README License and Trademarks sections and a contribution licensing note.

### Changed

- Licensed under PolyForm Noncommercial 1.0.0 (`license` / `author` fields in `package.json`). Previous versions shipped without a license file (all rights reserved); this is the first license.

## [1.1.0] - 2026-11-27

### Added

- Anonymous visit counter in the footer (e.g. "12,345 visits") via the open-source [Abacus](https://github.com/JasonLovesDoggo/abacus) service: one count per browser session, read-only with Do Not Track / Global Privacy Control and on localhost, no cookies, no referrer and no app data sent; fails silently. Visits badge and "Privacy & analytics" section in the README.

### Changed

- Production Content Security Policy `connect-src` now also allows `https://abacus.jasoncameron.dev`.
- About page privacy text and README updated to mention the anonymous visit count.

## [1.0.0] - 2026-11-27

### Added

- Prompt library with title, body, tags, category, target model, notes, favorite flag, timestamps and usage count, stored in IndexedDB and seeded with 5 example prompts.
- `{{variable}}` templates with a fill-in form, live preview and copy of the completed prompt.
- Categories, Favorites and Recently used views; tag management (create, rename, merge, delete) and AND/OR tag filters.
- Instant fuzzy full-text search (Fuse.js) and keyboard shortcuts (`/`, `n`, `↑`/`↓`, `Enter`).
- Markdown editor with preview toggle, version history (last 10 edits, restorable) and duplicate.
- JSON export (all or filtered selection, schema version 1), import with duplicate detection (skip / overwrite / keep both), copy as Markdown.
- Optional "Run with AI" using your own Anthropic API key: in-memory key by default with opt-in "Remember on this device", masked display, Forget key, model picker (Opus 5.5 / Sonnet 5.5 / Haiku 5.5 / custom id), max tokens, streamed responses, clear errors for invalid key, rate limit, overload, quota exceeded and network failure.
- In-app feedback menu ("Report a bug" / "Request a feature") that opens pre-filled GitHub issue forms; bug report and feature request issue templates.
- Installable PWA with offline app shell, light/dark themes, Promptvault branding and logo, "Reset all data" with confirmation.
- Production Content Security Policy limiting network access to the app and `api.anthropic.com`.
- GitHub Actions workflow that tests, builds and deploys to GitHub Pages.

[Unreleased]: https://github.com/lance6x5/prompt-library/compare/v1.4.1...HEAD
[1.4.1]: https://github.com/lance6x5/prompt-library/compare/v1.4.0...v1.4.1
[1.4.0]: https://github.com/lance6x5/prompt-library/compare/v1.3.1...v1.4.0
[1.3.1]: https://github.com/lance6x5/prompt-library/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/lance6x5/prompt-library/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/lance6x5/prompt-library/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/lance6x5/prompt-library/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/lance6x5/prompt-library/releases/tag/v1.0.0
