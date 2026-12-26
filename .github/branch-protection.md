# Branch protection for `main`

Run `bin/protect-branch owner/repo` after the first green CI run on `main`.

The script uses `gh` and sets:

- Required status checks that must be up to date
- Pull requests required
- One approving review
- No force pushes
- No deletion of `main`
- Rules enforced for administrators

Required check names:

- `PHPCS`
- `PHPStan`
- `PHPUnit min`
- `PHPUnit latest`
- `JS lint and build`
- `Playwright`
- `Plugin Check`
- `Semgrep`
- `Gitleaks`
- `Changelog`
- `Architecture docs`
- `docs-impact`
- `Docs site build`

Use `bin/protect-branch owner/repo --ruleset` to create a repository ruleset instead of classic branch protection.
