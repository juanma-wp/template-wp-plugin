# Architecture

Living map of Sample Plugin. Update this file when modules, entry points, hooks, REST routes, blocks, data flow, or sensitive areas change.

## Purpose

Sample Plugin stores one admin-managed message and exposes it through a settings page, a REST route, and a sample block. It is the reference shape for plugins generated from this template.

## Modules

| Path | Role |
| --- | --- |
| `plugin-slug.php` | Plugin header, constants, autoloader registration, activation hooks, `pluginprefix()` bootstrap |
| `src/Autoloader.php` | PSR-4 loader for the `PluginNamespace` namespace |
| `src/Plugin.php` | Wires settings, block, and REST modules; activation stores the option |
| `src/Admin/Settings_Page.php` | Settings → Sample Plugin screen |
| `src/REST/Message_Controller.php` | REST routes under `plugin-slug/v1` |
| `src/Blocks/Sample_Notice.php` | Registers the compiled block from `build/sample-notice` |
| `src/Support/Message.php` | Sanitize and default helpers for the stored message |
| `blocks/sample-notice/` | Block source built by `@wordpress/scripts` |
| `build/sample-notice/` | Compiled block assets loaded by WordPress |
| `uninstall.php` | Deletes `pluginprefix_message` on uninstall, including multisite blogs |
| `docs/features/` | Source of truth for user-facing features |
| `docs/faq.md` | Plugin-wide FAQ entries copied into `readme.txt` |
| `docs-site/` | Astro Starlight documentation site generated from the feature docs |
| `CHANGELOG.md` | User-facing changelog kept in sync with `readme.txt` |
| `.wordpress-org/` | WordPress.org banners, icons, and screenshots |

## Entry points

- Main file: `plugin-slug.php`
- Activation: `PluginNamespace\Plugin::activate`
- Deactivation: `PluginNamespace\Plugin::deactivate`
- Uninstall: `uninstall.php`
- Admin page: `options-general.php?page=plugin-slug`
- REST: `GET|POST /wp-json/plugin-slug/v1/message`
- Block: `plugin-slug/sample-notice`

## Hooks, routes, and blocks

| Kind | Name | Handler |
| --- | --- | --- |
| Action | `admin_menu` | `Settings_Page::add_page` |
| Action | `admin_init` | `Settings_Page::register_setting` |
| Action | `rest_api_init` | `Message_Controller::register_routes` |
| Action | `init` | `Sample_Notice::register_block` |
| REST | `GET /plugin-slug/v1/message` | `Message_Controller::get_message` |
| REST | `POST /plugin-slug/v1/message` | `Message_Controller::update_message` |
| Block | `plugin-slug/sample-notice` | `blocks/sample-notice` → `build/sample-notice` |

## Data flow

```mermaid
flowchart TD
  mainFile["plugin-slug.php"] --> pluginBoot["PluginNamespace\\Plugin::boot"]
  pluginBoot --> settings["Settings_Page"]
  pluginBoot --> rest["Message_Controller"]
  pluginBoot --> block["Sample_Notice"]
  settings --> option["option pluginprefix_message"]
  rest --> option
  block --> editor["Block editor / front end"]
  uninstall["uninstall.php"] --> option
```

1. WordPress loads `plugin-slug.php`.
2. The autoloader registers `PluginNamespace` classes from `src/`.
3. `Plugin::boot()` registers the settings page, REST routes, and block.
4. An administrator saves the message through Settings API or `POST /plugin-slug/v1/message`.
5. `Message::sanitize()` stores a plain-text value in `pluginprefix_message`.
6. The settings page escapes the value on output. The REST route returns the sanitized value as JSON.
7. Uninstall deletes the option on the current site and on every multisite blog.

## Request paths

```mermaid
sequenceDiagram
  participant Admin
  participant Settings as Settings_Page
  participant REST as Message_Controller
  participant Store as pluginprefix_message
  Admin->>Settings: Save settings form
  Settings->>Settings: manage_options + Settings API nonce
  Settings->>Store: Message::sanitize
  Admin->>REST: POST /plugin-slug/v1/message
  REST->>REST: permission_callback manage_options
  REST->>Store: Message::sanitize
  REST-->>Admin: JSON message
```

## Sensitive areas

Review these carefully:

- `Settings_Page::render()` capability check and escaped output
- Settings API sanitizing through `Message::sanitize()`
- `Message_Controller::can_manage()` REST permission callback
- REST argument sanitizing for `message`
- `uninstall.php` multisite cleanup
- Any future `$wpdb` query, upload, remote request, or redirect

## Documentation flow

```mermaid
flowchart TD
  features["docs/features/*.md"] --> docsSite["docs-site Starlight pages"]
  features --> readme["README.md feature list"]
  features --> listing["readme.txt Description, FAQ, Screenshots"]
  faq["docs/faq.md"] --> listing
  faq --> docsSite
  changelog["CHANGELOG.md"] --> docsSite
  changelog --> listing
  assets[".wordpress-org/"] --> wporg["WordPress.org listing"]
  listing --> wporg
  docsSite --> pages["GitHub Pages"]
```

1. Edit a feature file in `docs/features` when user-facing behavior changes.
2. `bin/generate-docs-site.js` writes the Starlight Features, FAQ, and Changelog pages.
3. `bin/check-docs-sync.js` fails when `README.md` or `readme.txt` drift from those feature files.
4. `bin/check-docs-impact.sh` fails a pull request that changes `src/`, `blocks/`, REST, settings, or hooks without updating feature docs and a changelog, unless the pull request has the `skip-docs-impact` label.
5. A tagged release validates `Stable tag`, `Tested up to`, and the changelog entry, then deploys the plugin and `.wordpress-org` assets when SVN secrets exist.
6. A separate listing workflow can publish `readme.txt` and `.wordpress-org` changes between releases. It stays gated on the same secrets.

## Generated assets

Edit `blocks/sample-notice/`. Run `npm run build` and commit `build/sample-notice/`. CI fails if the committed build does not match the source.

Edit `docs/features`. Run `npm run docs:build` to regenerate and build `docs-site/`. Do not edit generated Starlight pages under `docs-site/src/content/docs/features/`.
