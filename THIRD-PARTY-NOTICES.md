# Third-party notices

Promptvault itself is licensed under the [PolyForm Noncommercial License 1.0.0](LICENSE.md). This file lists
third-party material that ships with it. npm dependencies (React, Fuse.js and others) keep their own licenses,
which are included in their packages.

## Example prompts from awesome-chatgpt-prompts

- **Source:** [f/awesome-chatgpt-prompts](https://github.com/f/awesome-chatgpt-prompts) (`prompts.csv`), by
  Fatih Kadir Akın and contributors.
- **License:** the prompt content and data in that repository (`prompts.csv`, `PROMPTS.md` and user-submitted
  prompt text) is dedicated to the public domain under
  [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) — see the repository's
  [`LICENSE`](https://github.com/f/awesome-chatgpt-prompts/blob/main/LICENSE) and
  [`LICENSE-CC0`](https://github.com/f/awesome-chatgpt-prompts/blob/main/LICENSE-CC0) files. (The repository's
  website source code is MIT-licensed; none of that code is used here.)
- **What we use:** 42 prompts curated for the "Browse examples" set in `src/lib/seedLibrary.js` (`IMPORTED`). They were
  lightly edited: placeholders converted to `{{variable}}` syntax, wording tidied, and a title, category, tags and a
  target model of "Any" added. Each one is marked in its notes with
  "Source: awesome-chatgpt-prompts (CC0 1.0)" and the original prompt name.

Attribution is not required under CC0, but we are grateful to the project and its contributors and credit them here.
The edited prompts remain free for anyone to use.

The other example prompts (`ORIGINAL` in `src/lib/seedLibrary.js`, and the five original v1.0 examples in
`src/lib/seed.js`) were written for Promptvault.

## Fonts

The app ships these fonts in `src/fonts/` (WOFF2, Latin subset, taken from the
[@fontsource](https://fontsource.org/) npm packages, version 5.3.1). Both families are licensed under the
[SIL Open Font License 1.1](https://openfontlicense.org/).

| File | Family | Licence | SHA-256 |
| --- | --- | --- | --- |
| `sorts-mill-goudy-latin-400-normal.woff2` | Sorts Mill Goudy, Regular (Barry Schwartz) | OFL-1.1 | `7a1ef9b6f47c9f8d0afbce1dbe6e4afe2b632e8db12d262b51d46a4b37dca079` |
| `sorts-mill-goudy-latin-400-italic.woff2` | Sorts Mill Goudy, Italic (Barry Schwartz) | OFL-1.1 | `83cf9e4071aebf2e8b05679c1a6574ba806de4efdc80626f18b9dd95176e4f44` |
| `hind-latin-400-normal.woff2` | Hind, Regular (Indian Type Foundry) | OFL-1.1 | `aca5dec430a7470ff1d8a16f9e7bb3ca30f2ff58f3bd60432cf1dddfa30c9d71` |
| `hind-latin-500-normal.woff2` | Hind, Medium (Indian Type Foundry) | OFL-1.1 | `16ab274f0ede84be01a0361263faeb3ff18d2d95d155d6b9d654ef37f87db1f5` |
| `hind-latin-600-normal.woff2` | Hind, SemiBold (Indian Type Foundry) | OFL-1.1 | `078751117ee4d17e09b4d4ac5d9f7358bc4487cb94561df738c6ee000eeffb4d` |

The fonts are bundled with the app and load from the same origin; no font is fetched from the internet.
