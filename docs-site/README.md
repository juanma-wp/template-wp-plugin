# Sample Plugin documentation site

Astro Starlight site generated from `docs/features`, `docs/faq.md`, and `CHANGELOG.md`.

```sh
npm --prefix docs-site install
npm run docs:dev
npm run docs:build
```

`bin/generate-docs-site.js` writes the Features, FAQ, and Changelog pages before `dev` and `build`. Edit the source files under `docs/`, not the generated pages.

GitHub Pages deploys this site from `.github/workflows/docs-pages.yml` after Pages is enabled for the repository.
