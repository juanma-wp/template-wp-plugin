=== Sample Plugin ===
Contributors: github-owner
Tags: sample, template
Requires at least: 6.5
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 0.1.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Sample WordPress plugin that demonstrates the template quality baseline.

== Description ==

Sample Plugin is a minimal working plugin that shows the quality and security baseline expected by this template:

* Settings page using the Settings API, `manage_options`, sanitizing, and escaping.
* REST route with a capability check. Cookie-authenticated writes use the WordPress REST nonce.
* Block source lives in `blocks/`. Build with `npm run build`. Repository: https://github.com/github-owner/plugin-slug
* Sample block built with `@wordpress/scripts`.

== Installation ==

1. Upload the plugin folder to `/wp-content/plugins/`.
2. Activate Sample Plugin.
3. Open Settings → Sample Plugin to set the sample message.

== Frequently Asked Questions ==

= Does this plugin call remote services? =

No.

== Changelog ==

= 0.1.0 =
* Initial sample plugin for the template.

== Upgrade Notice ==

= 0.1.0 =
Initial sample release.
