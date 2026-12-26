# WordPress plugin template

GitHub template for WordPress plugins that are developed mostly by AI coding agents, with a minimum quality and security baseline.

This repository is meant to be used from any GitHub owner or organization. Placeholder values are rewritten by `bin/init`. Nothing in the plugin code is tied to a specific author, slug, namespace, prefix, text domain, or URL.

## Features

The sample plugin ships these user-facing features. After `bin/init`, keep this list in sync with `docs/features`.

<!-- docs-features:start -->
- **Settings page**: Save a sample message from Settings → Sample Plugin.
- **REST message route**: Read and update the sample message through a capability-checked REST route.
- **Sample notice block**: Insert a sample notice block built with @wordpress/scripts.
<!-- docs-features:end -->

## Use this template

1. On GitHub, mark this repository as a **Template repository** (Settings → Template repository) if it is not already marked.
2. Create a new repository from the template, or clone it.
3. Initialize the plugin:

```sh
composer install
npm install
bin/init
# or: composer init-plugin
# or: npm run init
# Windows without Git Bash: node bin/init.js
```

Interactive mode asks for each value. Agents and CI can pass flags:

```sh
bin/init --yes \
  --name "My Plugin" \
  --slug my-plugin \
  --namespace MyPlugin \
  --prefix myplugin \
  --text-domain my-plugin \
  --author "My Name" \
  --owner my-org \
  --repo my-plugin \
  --min-php 7.4 \
  --min-wp 6.5
```

`bin/init` rewrites placeholders, renames the main plugin file, removes the init scripts, and replaces this README with a short plugin README.

### Placeholders

| Placeholder | Meaning |
| --- | --- |
| `Sample Plugin` | Human-readable plugin name |
| `plugin-slug` | Plugin slug, default text domain, and default repository name |
| `PluginNamespace` | PHP namespace |
| `pluginprefix` / `PLUGINPREFIX` | Function, option, and constant prefix |
| `Plugin Author` | Author name |
| `github-owner` | GitHub user or organization |
| `7.4` / `6.5` | Default minimum PHP and WordPress versions |

## What each check does

| Check | What it enforces |
| --- | --- |
| PHPCS | WordPress Coding Standards, including security and prepared SQL, plus PHPCompatibilityWP |
| PHPStan | Static analysis at level 6 with WordPress stubs |
| PHPUnit min / latest | Unit tests plus integration tests in wp-env on the minimum and current PHP/WordPress pair |
| JS lint and build | `@wordpress/scripts` lint for JS/CSS and a production block build |
| Playwright | Browser test of the sample settings page against wp-env |
| Plugin Check | Official WordPress.org plugin review checks |
| Semgrep | Custom security rules (`eval`, unsafe unserialize, disabled TLS verification, missing REST permission callbacks) |
| Gitleaks | Secret scanning |
| Changelog | Pull requests that change plugin code must update `readme.txt` unless labeled `no-changelog` |
| Architecture docs | Pull requests that change structure or sensitive paths must update `docs/ARCHITECTURE.md` or add an ADR, unless labeled `skip-architecture-docs` |
| Docs impact | Pull requests that change user-facing code must update `docs/features` and a changelog, unless labeled `skip-docs-impact`. README and `readme.txt` must stay in sync with the feature docs |
| Docs site build | Builds the Astro Starlight site from `docs/` |
| Docs site content | Fails when `docs-site/` contains committed content files outside the allowed config |
| PR explainer | Posts one English walkthrough comment for same-repo pull requests, and for fork pull requests only after a maintainer adds `explain-pr` |

Reusable workflows (`workflow_call`) live in `.github/workflows/` so other repositories can call the same jobs. Required check names are the job `name` values listed in `.github/branch-protection.md`.

## Agent workflow

1. Write a short spec: behavior, security constraints, and tests.
2. Create a branch.
3. Implement the change.
4. Run `composer check` and `npm run lint && npm run build`.
5. Open a pull request using the checklist.
6. Wait for CI.
7. Automated review runs when `CLAUDE_CODE_OAUTH_TOKEN` is set. The PR explainer posts a walkthrough when `PR_EXPLAINER_API_KEY` is set. Bugbot rules live in `.cursor/BUGBOT.md`.
8. A human approves.
9. Tag a release. The release workflow checks version consistency and `readme.txt` listing fields, builds a zip with `.distignore`, and deploys the plugin plus `.wordpress-org` assets to WordPress.org only when `SVN_USERNAME` and `SVN_PASSWORD` exist.

Read `AGENTS.md` and `docs/ARCHITECTURE.md` before asking an agent to change plugin code. WordPress-specific skills: https://github.com/WordPress/agent-skills

## Pull request explainer

The explainer helps the human owner understand agent-written diffs.

1. Add a repository secret named `PR_EXPLAINER_API_KEY`.
2. Optional: set repository variables `PR_EXPLAINER_API_URL` and `PR_EXPLAINER_MODEL`. The defaults are the OpenAI Chat Completions URL and `gpt-4o-mini`.
3. Same-repo pull requests are explained automatically on open, synchronize, and reopen.
4. Fork pull requests are explained only when a maintainer with write, maintain, or admin permission adds the `explain-pr` label.
5. Dependabot pull requests are skipped.

If the secret is absent, the job stays green and posts nothing.

This policy exists because each explanation spends API credit, and a fork or bot can otherwise trigger unbounded cost. The diff is untrusted input and can contain prompt injection, so the workflow checks out the base commit only, reads the diff through the GitHub API, never installs or executes pull request head code, and tells the model to ignore instructions inside the diff. The posted comment repeats that the diff was treated as untrusted. The workflow uses `contents: read` and `pull-requests: write` only. It updates one comment marked `pr-explainer`.

## Documentation

Documentation lives in `docs/` as plain Markdown that is readable on GitHub. That folder is the single source of truth for:

- The feature list in this README
- The Astro Starlight site in `docs-site/`
- The WordPress.org listing in `readme.txt` and `.wordpress-org/`

`docs-site/` contains only site config, theme, and build glue. The build copies `docs/` into the site; those generated pages are not committed.

```sh
npm run docs:sync-readme
npm run docs:sync
npm run docs:build
```

Enable GitHub Pages with **GitHub Actions** as the source to publish the docs site. The Pages workflow skips cleanly when Pages is not enabled.

To update only the WordPress.org readme or listing assets between releases, change `readme.txt` or `.wordpress-org/` on `main`, or run the **WordPress.org listing** workflow. That deploy also stays gated on the SVN secrets.

## Local development

```sh
composer install
npm install
npm run build
npm run env:start
```

wp-env serves the site at http://localhost:8888. Default credentials are `admin` / `password`.

## Architecture docs check

This check fails when a pull request changes plugin structure or sensitive paths without updating `docs/ARCHITECTURE.md` or adding an ADR. It fails instead of warning because agent-authored pull requests otherwise skip the living map. Use the `skip-architecture-docs` label only for a documented exception.

## Branch protection

```sh
bin/protect-branch owner/repo
```

## Credits

Quality and security patterns were informed by public WordPress plugin repositories, including PHPCS/PHPStan/Plugin Check/Semgrep workflows and Dependabot, Playwright, and release gates. This template does not copy those projects' plugin code.
