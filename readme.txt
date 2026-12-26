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

Sample Plugin is a minimal working plugin that shows the quality and security baseline expected by this template.

* Settings page: Save a sample message from Settings → Sample Plugin.
* REST message route: Read and update the sample message through a capability-checked REST route.
* Sample notice block: Insert a sample notice block built with @wordpress/scripts.

The settings form uses the Settings API, `manage_options`, sanitizing, and escaping. Cookie-authenticated REST writes use the WordPress REST nonce. Block source lives in `blocks/`. Build with `npm run build`. Repository: https://github.com/github-owner/plugin-slug

== Installation ==

1. Upload the plugin folder to `/wp-content/plugins/`.
2. Activate Sample Plugin.
3. Open Settings → Sample Plugin to set the sample message.

== Frequently Asked Questions ==

= Does this plugin call remote services? =

No.

= Where do I change the sample message? =

Open **Settings → Sample Plugin**, edit the sample message, and save the form.

= Who can call the sample REST route? =

Only users who can `manage_options`. Unauthenticated requests and users without that capability are rejected.

= How do I add the sample notice block? =

In the block editor, insert **Sample Notice**, then enter the notice text.

== Screenshots ==

1. Settings page with the sample message field.
2. Sample notice block in the editor.

== Changelog ==

= 0.1.0 =
* Initial sample plugin for the template.
* Settings page, capability-checked REST route, and sample notice block.

== Upgrade Notice ==

= 0.1.0 =
Initial sample release.
