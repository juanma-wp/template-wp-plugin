# Getting started

Install Sample Plugin and save the sample message.

## Requirements

- WordPress 6.5 or later
- PHP 7.4 or later

## Install

1. Upload the plugin folder to `/wp-content/plugins/`, or install the plugin from WordPress.org when it is published.
2. Activate **Sample Plugin**.
3. Open **Settings → Sample Plugin**.
4. Enter a sample message and save the form.

See [Configuration](configuration.md) for the option name, capability, REST route, and block registration.

## Local development

```sh
composer install
npm install
npm run build
npm run env:start
```

wp-env serves the site at `http://localhost:8888`. Default credentials are `admin` / `password`.

To preview the documentation site:

```sh
npm run docs:dev
```

The site is built from the Markdown files in [`docs/`](index.md).
