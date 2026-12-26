## What and why

<!-- What changed, and why it needs to change. Write for a reader who did not write the code. -->

## Suggested reading order

<!-- List the files a reviewer should open, in order, and why each one matters. -->

1.
2.
3.

## Diagram

<!-- If a request, hook, or data flow changed, add a short Mermaid diagram. Otherwise write "No flow change." -->

## Risks and what to review carefully

<!-- Call out security, compatibility, data, and rollout risks. Point to the sensitive files. -->

## How to test manually

<!-- Exact clicks or WP-CLI commands a human can run. Include WordPress and PHP versions if relevant. -->

## How tested

<!-- Commands you ran, and the WordPress / PHP versions. -->

## Changelog

<!-- Link the readme.txt Changelog edit, or say that this pull request has the `no-changelog` label and why. -->

## User-facing documentation

<!-- If this pull request changes a user-facing feature, list the docs/features file, README feature line, readme.txt Description/FAQ/changelog/screenshots, docs/changelog.md, and any .wordpress-org screenshot updates. If the change is internal, say so and add the `skip-docs-impact` label when the docs-impact check would otherwise fail. -->

## Checklist

- [ ] Output is escaped, and request input is sanitized and validated
- [ ] Admin actions and REST writes check a nonce and the right capability
- [ ] New PHP, hooks, and script handles use the plugin prefix
- [ ] User-facing copy uses the plugin text domain
- [ ] Behavior changes include tests
- [ ] `composer check` and `npm run lint && npm run build` pass
- [ ] `readme.txt` Changelog is updated, or this pull request has the `no-changelog` label
- [ ] User-facing changes update `docs/features`, `README.md`, the `readme.txt` listing, `docs/changelog.md`, and screenshots when the UI changed, unless this pull request has the `skip-docs-impact` label
- [ ] `docs/ARCHITECTURE.md` is updated, or an ADR was added, when structure or sensitive areas changed, unless this pull request has the `skip-architecture-docs` label
