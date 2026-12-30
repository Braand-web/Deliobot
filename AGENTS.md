# OpenDeliobot agent notes

Before claiming a server or conversation change works, follow
[`docs/verification/README.md`](docs/verification/README.md). Always launch an
isolated fixture; never verify mutations against the user's live app or data.

UI changes follow [`DESIGN.md`](DESIGN.md).

Phones are a second client: the phone apps live in SupaDelio/delio-mobile and reach this server only through the
routes `companion/src/routes.ts` allows. A new `/api` route goes there or in `companion/desktop-only-routes.ts` with a
reason (`scripts/testing/phone-route-coverage.test.ts` fails otherwise), and a PR touching `src/`, `server/routes/`,
`companion/` or `packages/phone-protocol/` fills in the template's Phones section (CONTRIBUTING.md, Phones). Phone code
itself never goes in this repository.

## Comments

Write a comment only for what the code cannot say:

- a license or attribution notice;
- a fact forced by something outside this code (a vendor, CLI, OS, browser,
  Electron or protocol behaviour), with its version when it has one;
- the doc comment of a public contract: the wire types in `shared/`, the
  driver interface, the preload bridge, `config.json` fields people edit;
- a link to an upstream issue;
- a security invariant or a known open risk.

Do not narrate what the next line does, restate a name, record history ("used
to", "no longer", PR or issue numbers, plan or slice names: git has it), point
at other files, draw banners or leave commented-out code. When our own code
needs a paragraph to explain a surprise, change the code instead: a better
name, a type, an extracted function, one shared helper. A rule ("never X",
"must match Y") belongs in a type, a test or a lint rule. Never suppress a lint
rule that guards correctness; fix the code.

More specific `AGENTS.md` files override this note within their directories.

## Releases

Every validated release must also be published through the download buttons on
`https://deliobot.fun`. Follow
[the download publication rule](.cursor/rules/publish-latest-downloads.mdc).
Do not finish a release by providing only a local installer.
After validating a delivery, commit and push all intended project changes to
`origin/main`. Follow [the main delivery rule](.cursor/rules/push-main.mdc).
Confirm the remote commit separately from deployment before reporting completion.
