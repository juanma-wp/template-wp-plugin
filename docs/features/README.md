# Feature documentation

Each user-facing feature has one Markdown file in this directory. That file is the source of truth for:

- The docs site page under Features
- The feature list in `README.md`
- The WordPress.org `readme.txt` Description, FAQ, and screenshot captions

Do not add `README.md` itself as a feature. Name files with a slug, for example `settings-page.md`.

## Frontmatter

```md
---
title: Settings page
summary: Save a sample message from Settings → Sample Plugin.
order: 10
listing: true
screenshot: screenshot-1.png
screenshot_caption: Settings page with the sample message field.
---
```

| Field | Required | Meaning |
| --- | --- | --- |
| `title` | yes | Feature name shown in the docs site, README, and listing |
| `summary` | yes | One-sentence description copied into README and `readme.txt` |
| `order` | no | Sort order. Lower numbers appear first. Default `100` |
| `listing` | no | Set `false` to keep a docs page without listing the feature |
| `screenshot` | no | File name under `.wordpress-org/`, for example `screenshot-1.png` |
| `screenshot_caption` | no | Caption in `readme.txt`. Defaults to `title` |

## Body

Write the docs-site page in the body. Add optional feature FAQ entries under `## FAQ` with `###` questions:

```md
## FAQ

### Where do I change the sample message?

Open **Settings → Sample Plugin** and save the field.
```

Plugin-wide questions live in `docs/faq.md` with `##` questions.

## Agent workflow

1. Add or edit the feature file.
2. Run `node bin/sync-listing.js` to refresh the README feature list.
3. Copy any new Description, FAQ, or screenshot caption text into `readme.txt`.
4. Update `docs/changelog.md` and the `readme.txt` Changelog.
5. Run `node bin/check-docs-sync.js`.
