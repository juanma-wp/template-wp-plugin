# ADR 0002: Documentation system for user-facing features

- Status: accepted
- Date: 2026-12-26

## Context

This template is used mostly by AI coding agents. User-facing work often landed in plugin code while the README, docs, and WordPress.org listing stayed stale. The repository needed one source of truth and CI gates so a new feature is reflected in the README, a docs site, and the production listing.

## Decision

- Store each user-facing feature in `docs/features/<feature>.md` with `title`, `summary`, optional screenshot fields, and optional FAQ entries. Plugin-wide questions live in `docs/faq.md`.
- Build the docs site with Astro Starlight in `docs-site/`. Starlight is the default because it is a maintained documentation theme, generates a static site, and deploys cleanly to GitHub Pages.
- Generate Starlight feature, FAQ, and changelog pages from the source files instead of editing those pages by hand.
- Fail CI when `README.md` or `readme.txt` Description, FAQ, screenshots, or changelog versions drift from the feature docs.
- Fail the `docs-impact` check when a pull request changes user-facing code without updating feature docs and a changelog. The `skip-docs-impact` label is the documented opt-out, matching `skip-architecture-docs`.
- Deploy the docs site to GitHub Pages on push to `main` with pinned actions and least-privilege permissions. Skip cleanly when Pages is not enabled.
- On a version tag, validate `readme.txt` Stable tag, Tested up to, and changelog entry, then deploy the plugin and `.wordpress-org` assets with the existing 10up action when SVN secrets exist. A separate listing workflow can publish readme and asset updates between releases, still gated on those secrets.
- `bin/init` rewrites docs-site placeholders and writes a plugin README that keeps the generated feature list.

## Consequences

- Agents have one place to describe a feature, and CI checks the public surfaces that users read.
- The docs site stays optional infrastructure: pull requests still build it, and Pages deploy stays off until a maintainer enables Pages.
- Listing updates between releases cannot run without SVN secrets, matching the existing release gate.
- Placeholder images in `.wordpress-org/` must be replaced before a public WordPress.org listing.

## Alternatives considered

- Hand-maintained README, docs site, and `readme.txt` with no sync check: agents skip one of the three under time pressure.
- VitePress or a plain Markdown folder: workable, but Starlight already provides docs navigation, search, and GitHub Pages output with less custom theme code.
- Publishing docs from `docs/` with no static site generator: GitHub Pages would not get a usable feature site with sidebar navigation.
- Auto-enabling GitHub Pages from the workflow: rejected because it needs extra permissions and would surprise repositories that do not want a public docs site.
