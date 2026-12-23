# Contributing

figurehead is an agent skill: the words in `SKILL.md` and `references/` are the product, and the scripts exist so a wrong picture cannot ship. Changes to the words need a reason from a real hero; changes to the scripts need a test. [AGENTS.md](../AGENTS.md) at the repo root holds the block an agent reads first. Report a vulnerability in private through the repository's Security tab (Report a vulnerability), never in a public issue.

## How it ships

figurehead is frozen: it gets fixes only for the heroes it already draws, and a new README uses a screenshot of its site, readmerlin's screenshot hero. Install it only to re-render or fix one of those heroes. A change here keeps every committed example rebuilding byte for byte.

figurehead is an agent skill, not a package. An agent finds a skill in its skills folder, so the skill folder is the whole product: this repository, copied.

```text
npx skills add oficiallyAkshay/figurehead -g
npx skills update figurehead
```

Installs are clones of this repository, so clonometer keeps the count. Nothing is published to npm; there is no `bin` and no Action.

## Run it

```
node scripts/figurehead.mjs render <name>.hero.json --out <name>.svg
node scripts/figurehead.mjs check <name>.hero.json <name>.svg --repo <repo root>
node scripts/figurehead.mjs goldens
npm test
npm run test:coverage
pipx run pre-commit run --all-files --show-diff-on-failure
```

Node 20 or newer. The scripts need nothing installed. `test/bundle.test.mjs` fetches esbuild with npx while it runs, so the test suite needs network access. `npm run test:coverage` needs Node 22 or newer; Node 20's `--test-coverage-lines`/`--test-coverage-branches`/`--test-coverage-functions` flags do not exist yet, even on its latest patch.

## What CI runs

| Job | What it proves |
| --- | --- |
| `checks` | the same hooks a contributor runs locally (actionlint, zizmor; the gitleaks hook is skipped, since the secrets scan covers it), a secrets scan over the whole history, a Spillproof leak screen of the new commits, every script parses |
| `pinact` | every `uses:` pin verified against the commit its version comment names |
| `test` on Node 20 and 22 | the suite, which rebuilds every example in `examples/` from its spec and fails on a byte of drift; the Node 22 leg also gates on coverage of `scripts/**` staying at 100% lines, 100% branches and 100% functions |
| `ci` | the one context the branch ruleset requires; green only when every job above is |

`clonometer` is started every hour, at minute 17, and keeps a lifetime clone count on the `badges` branch. Nothing here phones home from a user's machine. Its `TRAFFIC_TOKEN` secret is a fine-grained token scoped to this one repository, with Contents write and Administration read.

Dependabot pull requests and agent pull requests may auto-merge once the required `ci` check passes.

`dependabot-auto-merge` runs on every pull request and arms `gh pr merge --auto --rebase` for the ones Dependabot opened; it never runs for anyone else's pull request, and arming auto-merge does not itself pass anything, since `ci` above still has to go green, coverage gate included, before GitHub merges it. It exists because a scheduled workflow on a public repository (`clonometer` here) is disabled after 60 days without a commit, and a Dependabot bump landing on its own keeps that clock from running out unattended.

## A change must satisfy

| Change | Proof it needs |
| --- | --- |
| a renderer change | the goldens still rebuild byte for byte, or the golden is re-rendered in the same PR with the picture shown |
| a new style | a hand-drawn reference accepted by the owner first, then a golden the renderer reproduces from a spec |
| a new check | a passing fixture and a failing fixture, the failing one built inline, never a committed example |
| a new icon | an entry in `scripts/icons.mjs` and `references/icons.md` regenerated; the test compares them |
| a spec field | the contract updated first, then the renderer, then the check |
| a wording change in `SKILL.md` or `references/` | the sentence it replaces and the hero that showed it was wrong |

## How it fits together

Step A writes a concept statement from the repo. Step B picks a shape and a world, writes `<name>.hero.json` beside the SVG, renders, checks, and shows the picture before anything is committed. `references/contract.md` fixes the spec, the styles, the goldens, the CLI and the checks. `scripts/figurehead.mjs` renders, `scripts/check.mjs` checks, `scripts/widths.mjs` holds measured character advances so text fit is arithmetic rather than a guess.
