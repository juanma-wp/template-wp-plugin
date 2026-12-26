---
title: REST message route
summary: Read and update the sample message through a capability-checked REST route.
order: 20
listing: true
---

# REST message route

The plugin registers `GET` and `POST` routes at `/wp-json/plugin-slug/v1/message`.

Both routes require `manage_options`. Cookie-authenticated writes also use the WordPress REST nonce. Application Passwords and other REST authentication methods work without a second plugin-specific nonce.

`POST` accepts a `message` string, sanitizes it, and returns the stored value as JSON.

See [Configuration](../configuration.md).

## FAQ

### Who can call the sample REST route?

Only users who can `manage_options`. Unauthenticated requests and users without that capability are rejected.
