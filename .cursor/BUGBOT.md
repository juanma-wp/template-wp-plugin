# Review rules

This is a WordPress plugin. Flag the items below as blocking unless the pull request explains the exception.

## Escaping, sanitizing, nonces

- Flag PHP that prints a variable, option, request value, or translated string without `esc_html()`, `esc_attr()`, `esc_url()`, or `wp_kses()`.
- Flag a new setting that is not sanitized before storage.
- Flag an admin action, form, AJAX handler, or REST write that does not check a nonce and the right capability.
- Flag a REST route without a `permission_callback`.

## Names and translations

- Flag a new PHP function, class, constant, hook, script handle, or option that does not use the plugin prefix or namespace.
- Flag a translation function that omits the plugin text domain.

## Tests and changelog

- Flag a bug fix that does not add or update a test.
- Flag a change under plugin PHP, `blocks/`, `build/`, or `languages/` that does not edit the `== Changelog ==` section of `readme.txt`, unless the pull request has the `no-changelog` label.
- Flag a user-facing change under `src/`, `blocks/`, REST routes, settings, or hooks that does not update `docs/features` and a changelog, unless the pull request has the `skip-docs-impact` label.
- Flag a UI change that does not update `.wordpress-org` screenshots or `readme.txt` screenshot captions.
- Flag documentation pages added under `docs-site/`. Content belongs in `docs/`.

## Do not flag

- Formatting that PHPCS already covers.
- `vendor/`, `node_modules/`, and generated `build/` files, except when compiled assets change without a matching source change.
