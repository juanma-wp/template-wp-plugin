# AGENTS.md

Instructions for AI coding agents and humans working on this plugin.

## Project

This repository is a WordPress plugin. The slug, namespace, prefix, text domain, author, and GitHub owner/repo are the values chosen when the project was initialized.

Sample code currently demonstrates:

- PSR-4 classes under `src/`
- A Settings API admin page
- A REST route with capability and nonce checks
- A block built with `@wordpress/scripts`

WordPress agent skills: https://github.com/WordPress/agent-skills

Useful skills: `wp-plugin-development`, `wp-rest-api`, `wp-block-development`, `wp-phpstan`, `wp-env`, `wp-plugin-directory-guidelines`.

## Commands

```sh
composer install
npm install
composer lint
composer phpstan
composer test-unit
composer check
npm run lint
npm run build
npm run env:start
composer test-integration
npm run test:e2e
```

`composer check` runs PHPCS, PHPStan level 6, and unit tests.

## Conventions

- Follow WordPress Coding Standards, including escaping, sanitizing, and prepared SQL.
- Prefix globals with the plugin prefix. Namespaced classes live under `src/`.
- Use the plugin text domain for user-facing strings.
- Keep `Requires PHP` / `Requires at least` aligned across the plugin header, `readme.txt`, Composer, PHPCS, and `.wp-env.json`.
- Do not commit secrets, `vendor/`, or `node_modules/`. Compiled block assets in `build/` are produced by `npm run build`.

## Definition of done

- Behavior change has a unit or integration test.
- `composer check` passes.
- `npm run lint && npm run build` passes when JS/CSS changed.
- REST routes have a `permission_callback`.
- Admin and REST writes check capability and nonce.
- Output is escaped at the point of output.
- `readme.txt` changelog is updated for user-facing changes.

## Sensitive areas

- REST `permission_callback` methods
- Settings sanitizing and rendering
- Any `$wpdb` query
- Capability checks
- Nonce verification
- File uploads, remote requests, and redirects

## Forbidden actions

- Do not disable PHPCS, PHPStan, Plugin Check, Semgrep, or Gitleaks to make CI pass.
- Do not commit credentials, tokens, or `.env` files.
- Do not use `eval`, `unserialize` on request data, or `sslverify => false`.
- Do not push to `main` directly; open a pull request.
- Do not tag a release until versions match and CI is green.
