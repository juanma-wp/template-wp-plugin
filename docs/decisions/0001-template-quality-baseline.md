# ADR 0001: Template quality baseline

- Status: accepted
- Date: 2026-12-25

## Context

This repository is a GitHub template for WordPress plugins that are written mostly by AI coding agents. The owner still needs to understand, review, and ship that code. The template therefore has to stay generic, keep a working sample, and enforce a minimum quality and security baseline without tying the project to one author, slug, or organization.

## Decision

- Use clear placeholders plus `bin/init` so any GitHub owner can generate a plugin and remove the initializer.
- Keep a minimal working sample: PSR-4 classes, a Settings API page, a capability-checked REST route, and a `@wordpress/scripts` block.
- Enforce PHPCS with the WordPress ruleset, PHPStan level 6, unit and integration tests, Playwright, Plugin Check, Semgrep, and Gitleaks.
- Keep a living `docs/ARCHITECTURE.md` and ADRs so a human can follow structure and significant decisions.
- Explain same-repo pull requests automatically, and explain fork pull requests only when a maintainer adds `explain-pr`. Skip Dependabot pull requests and skip cleanly when `PR_EXPLAINER_API_KEY` is absent.
- Fail CI when structure or sensitive paths change without an architecture or ADR update, unless the pull request has the `skip-architecture-docs` label.

## Consequences

- Generated plugins start with real code that every check can run.
- Agents must update architecture docs when they change entry points or sensitive areas.
- Human reviewers get a reading order and a risk list instead of only a raw diff.
- The template CI stays green without LLM secrets; the explainer is optional.
- Fork and Dependabot pull requests cannot spend explainer API credit unless a maintainer opts in.
- Explainer prompts treat the diff as untrusted input because a pull request can contain prompt injection.

## Alternatives considered

- A docs-only convention with no CI gate: agents skip it under time pressure.
- Automatic explanation of every fork pull request: rejected because untrusted authors could abuse API cost and inject prompt instructions through the diff.
- `pull_request_target` that checks out the pull request head: rejected because it can run untrusted code with repository secrets. Fork explanation uses `pull_request_target` only after a maintainer label, checks out the base commit, and reads the diff through the GitHub API.
- Warning instead of failing the architecture docs check: warnings are easy to ignore on agent-authored pull requests.
