---
name: opero-docs
description: Add or update a page of the Opero product docs (content/docs/{en,pl}/opero/**, extensions/**, getting-started) so it is exactly true to the UI, useful to people and answerable by Kajtek, Opero's in-app assistant. Use when the user asks to write, fix, extend or check a docs page, document a feature or a UI change, add administrator ("Set it up") docs, add screenshots to docs, or when an Opero UI change needs a docs update.
argument-hint: <page path or feature>
---

# Add or update an Opero docs page

Input: `$ARGUMENTS`, a page path (`opero/07-automatyzacja/konfiguracja-reguly`) or a feature to document.

The docs at `kodasoft.pl/docs/{en,pl}` have two readers:

- **People**: members working in the company workspace (`/dashboard/<company>/...`) and organization
  administrators setting Opero up in **Manage** (`/manage/<orgId>/...`). Backoffice (`/backoffice`, the
  installation operator) is out of scope.
- **Kajtek**, the AI helper in Manage. It answers administrators' "how do I set up…" questions. It
  sees every page's **title and description** in `/docs/{locale}/assistant-index.json`, picks pages from
  those, and reads the chosen page as Markdown from `/docs/{locale}/md/<path>`
  (`lib/docs/assistant-index.ts`). In that Markdown an image is only its **alt text**. The MCP guides
  in opero-back (`apps/mcp-server/resources/guides/*.md`) are Kajtek's primary source; the docs must
  not contradict them, and where they disagree the code decides (report the guide).

So a page is good when an administrator can follow it click by click, and when Kajtek, from the title
and description alone, knows the page answers the question and can quote exact labels, menu paths and
URLs from it.

**Never invent a fact.** Every label, button, menu path, URL, permission, limit and behaviour on a page
comes from the code or the running app. If neither settles something, leave it out and tell the user.

## The rule: write against the UI

Every page describes what a person **sees and does in the Opero UI**. The opero-front and opero-back
repositories are sources of truth for checking it (exact labels, conditions, limits, permissions), but
the page is never a description of the code: no component names, API endpoints, database fields or
internal keys as the way to do something. Write what the screen shows and how to get there.

Every page therefore has, and a review fails without them:

- **References to the UI**: the screen's name and menu path with exact bold labels
  (**Manage** → **Configuration** → **Rules**), the buttons, tabs, fields and messages a reader meets,
  quoted as the UI shows them in the page's language.
- **Links**: the URL pattern of each screen in code (`/manage/<orgId>/rules`,
  `/dashboard/<company>/pages/<slug>`), links to the related docs pages (end-user ↔ administrator page,
  concepts, next steps), and a **Related** list.
- **Screenshots**: cropped EN and PL screenshots of the screens the page walks through (section 4).
  Only pure concept pages (a glossary, an introduction) may go without; say why in your report.

Permission keys (`org.rules.update`) and module names may appear in a "Before you start" table, since
administrators grant them in **Roles**; label them as what the Roles screen shows.

## 1. Find the truth

Sources, in this order:

1. **opero-front** (`../opero-front`): routes in `apps/web/src/app`, Manage navigation in
   `packages/workspace/src/lib/workspace/manage-navigation.ts`, components in `packages/*`, and the
   labels in `messages/en.json`, `messages/pl.json` and `messages/backoffice/{en,pl}.json`. Quote labels
   exactly as these files have them (EN uses US spelling).
2. **opero-back** (`../opero-back`): labels that come from the backend (module names, rule triggers and
   steps, built-in list actions, entity actions, menu built-in items, permission names) in
   `i18n/{en,pl}/*.json` and `libs/*`; behaviour, limits and permission checks in `libs/*`.
3. **The running local app** (front `http://localhost:3002`), for flows the code does not make obvious.
   Use the helpers in `scripts/` (section 5). Local only: never write to opero.kodasoft.pl or any other
   real installation. In the local instance you may create test data; name it realistically (`Umowy`, not
   `DOCS-TEST Umowy`): names show on public pages and in screenshots.

If the main checkouts are behind a branch that changes the UI, read the branch (a worktree) and write
what the branch shows. Say so to the user.

Useful references in the vault (`/mnt/c/Users/Konrad/kodasoft-vault/website/`, path on this machine):
`opero-docs-ui-map-manage-*.md` and `opero-docs-ui-map-company-*.md` (screen maps),
`opero-docs-findings-*.md` (verified facts per page, field type, rule trigger and step catalogs),
`opero-docs-ui-audit-*.md` (facts every page must respect, known product issues). They are dated
snapshots: check anything you rely on in the code.

## 2. Decide where the page goes

- Read `content/docs/en/opero/index.mdx` and the section's `meta.json`. Prefer updating an existing
  page; one fact lives on one page and others link to it.
- End-user topic (working in the workspace) and administrator topic (setting it up in Manage) are
  separate pages that link to each other. An end-user page never says "ask your administrator" without
  linking the administrator page.
- Slugs (folder and file names) never change: they are URLs. New slugs follow the existing style:
  Polish, lowercase, hyphens, no diacritics (`konfiguracja-reguly`). Both locales use the same slug.
- A new page needs an entry in the section's `meta.json` `pages` array in **both** locales, a line in
  `opero/index.mdx` (EN and PL), and links from the pages that mention its topic.

## 3. Write the page (EN and PL together)

Model pages: `content/docs/en/extensions/install.mdx`, `content/docs/en/opero/03-poruszanie-sie-po-systemie/menu-wlasne.mdx`
and their PL twins.

**Frontmatter**

- `title`: specific, in the words an administrator would search for. Administrator pages start with
  "Set up …" / "Konfiguracja …". Not "Introduction" alone.
- `description`: one sentence in the page's language saying what the page answers, naming the
  screen and the main tasks. Kajtek chooses pages by it.
- `sidebarTitle` (optional): a short sidebar label when `title` would wrap past two lines in the
  sidebar (about 35+ characters), e.g. `Monitorowanie` for "Monitorowanie: dzienniki, …". Set it in
  both locales. Only the sidebar uses it; the H1, metadata, search and Kajtek keep `title`.

**Sidebar structure** (`meta.json`)

- Never list `index` in `pages`: a folder's `index.mdx` becomes the folder header's link. Listing it
  adds a duplicate child with the folder's own name.
- A module folder with an overview page sets `"pagesIndex": "<slug>"` (the overview opens from the
  folder header) and leaves that slug out of `pages`.
- A module folder with a single page is listed in its parent as `"...<folder>"`, so the page shows
  as a plain link instead of a folder that opens to one item.

**Body skeleton**

1. Lead: 1–3 sentences, what it is and what the page covers. No `# ` H1 (the title is the H1).
2. Administrator pages: `## Before you start` table (permission keys such as `org.rules.update`,
   modules that must be available; licence-gated items show a padlock in Manage when the plan lacks them).
3. `## Where to find it`: the menu path with bold exact labels
   (**Manage** → **Configuration** → **Rules**), the URL pattern in code (`/manage/<orgId>/rules`,
   `/dashboard/<company>/work/tasks`), and who sees it.
4. Task sections, one per task, with `<Steps>`/`<Step>` for three or more steps, quoting every button,
   tab and field in bold with its exact label. Tables for settings (label | what it does | default),
   statuses and options.
5. Notes and limits: facts only (numbers from the code).
6. `## Related`: a bullet list of links, each link text = the target page's title.

**Rules**

- EN pages quote EN labels, PL pages quote PL labels, both exactly as in the message files.
- No hedging ("usually", "may", "depends on your administrator", "zwykle") where the UI settles it.
- Facts that matter must be in text, not only in a screenshot (Kajtek only gets the alt text).
- Internal links are absolute: `/docs/en/opero/<folder>/<slug>` and `/docs/pl/...`, to pages that exist.
- **Braces**: MDX evaluates `{…}` as code and the page crashes. UI messages with placeholders are
  written `"Uploaded by \{name\}"`, or put in backticks.
- Components available without import: `<Steps>`, `<Step>`, `<Callout type="info|warn">`, `<Tabs>`,
  `<Tab>`, `<Accordions>`, `<Accordion>`, tables.
- Style: plain short sentences, second person, present tense. EN and PL identical in structure and facts.

**PL twin**

- Same headings, images, links and facts as EN, in natural Polish, using the terms the PL UI uses
  ("Proces", "Etap", "Tablica", "Podgląd", "Pliki").
- Every PL heading ends with the EN heading's anchor so links match across languages:
  `## Gdzie to znaleźć [#where-to-find-it]`. The anchor is the EN heading lowercased, punctuation
  removed and **each** space turned into a hyphen (github-slugger): "The ⋯ menu" → `#the--menu`.

## 4. Screenshots

Every page that walks through a screen gets cropped screenshots of it: where the reader has to find
something (a menu, a button), a dialog to fill, a panel with tabs, an editor, a status. Usually 1–4 per
page; only pure concept pages go without.

- One file per locale: `public/docs/_assets/opero/<section-folder>/<name>.<en|pl>.webp`. The EN page uses
  `.en.webp`, the PL page `.pl.webp`, same name.
- Crop to the part that matters (a dialog, a toolbar, a panel, an open menu), about 600–1400 CSS px wide,
  never a full empty screen or a thin strip. Highlight the one control the step is about.
- Realistic data, no personal data: never shoot the open user menu (it shows the account e-mail),
  tokens or secrets.
- Look at every image you make (read the file). Retake it if it is cut off, still loading, shows an
  error toast, the Next.js dev badge ("N", bottom left), or the wrong language.
- `![Alt text that says what the image shows](/docs/_assets/opero/07-automatyzacja/rule-run.en.webp)`
  right after the step it illustrates; alt text in the page's language.
- Every image must be compressed with `tools/get-low` (the shot helper does it).
- Shoot **one at a time**. Parallel headless runs overload the local dev server and crash it.

## 5. Helpers (`.claude/skills/opero-docs/scripts/`)

Set the local context once per shell (values from the local instance; credentials of a LOCAL test
account such as the seed admin in `../opero-back/prisma/seed-fixtures.ts`):

```bash
export OPERO_ORG=<local organization id> OPERO_COMPANY=<local company slug>
```

```bash
export OPERO_DOCS_EMAIL=<local test account> OPERO_DOCS_PASSWORD=<its password>
```

- `node .claude/skills/opero-docs/scripts/login.mjs '/manage/$ORG/rules' [out.png] [--aria]`: signs in
  (session kept in the git-ignored `.state/`), opens a path (`$ORG`, `$C` are replaced) and prints the
  page text or its ARIA tree. Use it to read labels and states live.
- `node .claude/skills/opero-docs/scripts/shot.mjs spec.json`: cropped screenshots in EN and PL. The spec
  format is in the script header: `out`, `url`, `steps` (click, fill, type, press, hover, scrollTo, goto,
  waitFor, waitGone, sleep; `optional`, `nth`), `clip` selectors, `xFrom`, `pad`, `maxHeight`, `maxWidth`,
  `viewport`, `highlight`, `locales`. The Next.js dev badge is hidden. The app scrolls inside its own panes, so
  use a tall `viewport` rather than scrolling to fit a long section. Keep spec files out
  of the repo.
- `node .claude/skills/opero-docs/scripts/check.mjs [files…]`: checks frontmatter (missing, wrong
  language), body H1, PL anchors against EN headings, EN/PL heading and image counts, unescaped braces,
  leftover placeholders, images that are missing or lack alt text, hedges, missing Related or Where to
  find it. Errors must be fixed; read the warnings.
- `node .claude/skills/opero-docs/scripts/sync-titles.mjs`: after retitling a page, updates link texts
  that still use its old title (Related lists, `opero/index.mdx`, prose links).

## 6. Validate and finish

From the koda-website root:

```bash
node .claude/skills/opero-docs/scripts/check.mjs
```

```bash
pnpm docs:check-links
```

```bash
pnpm docs:accept-snapshot
```

The docs are a validated snapshot (`scripts/docs/content-policy.json`, `mode: snapshot`): every content
change needs `docs:accept-snapshot`, and the manifest is committed with the content.

Then open each changed page on the local website dev server (`http://localhost:3011/docs/en/opero/...`,
both locales) and check it returns 200 and renders; check `/docs/en/md/<path>` reads well as plain
Markdown. A page that compiles in the build can still crash at render (braces), so do not skip this.

Commit the pages, images and `content/docs-build-manifest.json` together, only when the user asks.
Record larger docs work in the vault (`website/`), per `AGENTS.md`.

Tell the user: pages changed, images added, facts you left out because nothing settled them, and any
product bug or MCP guide discrepancy you noticed (report it; do not document a bug as intended behaviour).
