# WordPress plugin template

GitHub template for WordPress plugins that are developed mostly by AI coding agents, with a minimum quality and security baseline.

This repository is meant to be used from any GitHub owner or organization. Placeholder values are rewritten by `bin/init`. Nothing in the plugin code is tied to a specific author, slug, namespace, prefix, text domain, or URL.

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
| `plugin-slug` | Plugin slug and default repository name |
| `plugin-textdomain` | Text domain |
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

Reusable workflows (`workflow_call`) live in `.github/workflows/` so other repositories can call the same jobs. Required check names are the job `name` values listed in `.github/branch-protection.md`.

## Agent workflow

1. Write a short spec: behavior, security constraints, and tests.
2. Create a branch.
3. Implement the change.
4. Run `composer check` and `npm run lint && npm run build`.
5. Open a pull request using the checklist.
6. Wait for CI.
7. Automated review runs when `CLAUDE_CODE_OAUTH_TOKEN` is set. Bugbot rules live in `.cursor/BUGBOT.md`.
8. A human approves.
9. Tag a release. The release workflow checks version consistency, builds a zip with `.distignore`, and deploys to WordPress.org only when `SVN_USERNAME` and `SVN_PASSWORD` exist.

Read `AGENTS.md` before asking an agent to change plugin code. WordPress-specific skills: https://github.com/WordPress/agent-skills

## Local development

```sh
composer install
npm install
npm run build
npm run env:start
```

wp-env serves the site at http://localhost:8888. Default credentials are `admin` / `password`.

## Branch protection

```sh
bin/protect-branch owner/repo
```

## Credits

Quality and security patterns were informed by public WordPress plugin repositories, including PHPCS/PHPStan/Plugin Check/Semgrep workflows and Dependabot, Playwright, and release gates. This template does not copy those projects' plugin code.
