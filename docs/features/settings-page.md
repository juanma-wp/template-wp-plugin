---
title: Settings page
summary: Save a sample message from Settings → Sample Plugin.
order: 10
listing: true
screenshot: screenshot-1.png
screenshot_caption: Settings page with the sample message field.
---

# Settings page

Administrators with the `manage_options` capability can open **Settings → Sample Plugin** and store a short sample message.

The form uses the Settings API. WordPress checks the settings nonce, `Message::sanitize()` stores a plain-text value in the `pluginprefix_message` option, and the page prints the saved value with `esc_attr()`.

See [Configuration](../configuration.md) and [Getting started](../getting-started.md).

## FAQ

### Where do I change the sample message?

Open **Settings → Sample Plugin**, edit the sample message, and save the form.
