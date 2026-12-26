# Configuration

Settings, capability, REST route, and block configuration for Sample Plugin.

## Settings

| Item | Value |
| --- | --- |
| Screen | Settings → Sample Plugin |
| Capability | `manage_options` |
| Option | `pluginprefix_message` |
| Sanitize | `sanitize_text_field()` through `Message::sanitize()` |

The settings screen is described in [Settings page](features/settings-page.md).

## REST API

| Item | Value |
| --- | --- |
| Namespace | `plugin-slug/v1` |
| Route | `/message` |
| Methods | `GET`, `POST` |
| Permission | `manage_options` |

Cookie-authenticated `POST` requests use the WordPress REST nonce. See [REST message route](features/rest-message.md).

## Block

| Item | Value |
| --- | --- |
| Name | `plugin-slug/sample-notice` |
| Source | `blocks/sample-notice/` |
| Compiled assets | `build/sample-notice/` |

Run `npm run build` after editing the block source. See [Sample notice block](features/sample-notice-block.md).
