<?php
/**
 * Plugin Name:       Sample Plugin
 * Plugin URI:        https://github.com/github-owner/plugin-slug
 * Description:       Sample WordPress plugin that demonstrates the template quality baseline.
 * Version:           0.1.0
 * Requires at least: 6.5
 * Requires PHP:      7.4
 * Author:            Plugin Author
 * Author URI:        https://github.com/github-owner
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       plugin-textdomain
 * Domain Path:       /languages
 *
 * @package PluginNamespace
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'PLUGINPREFIX_VERSION', '0.1.0' );
define( 'PLUGINPREFIX_FILE', __FILE__ );
define( 'PLUGINPREFIX_DIR', plugin_dir_path( __FILE__ ) );
define( 'PLUGINPREFIX_URL', plugin_dir_url( __FILE__ ) );
define( 'PLUGINPREFIX_MIN_PHP', '7.4' );
define( 'PLUGINPREFIX_MIN_WP', '6.5' );

require_once PLUGINPREFIX_DIR . 'src/Autoloader.php';

PluginNamespace\Autoloader::register();

register_activation_hook( __FILE__, array( 'PluginNamespace\\Plugin', 'activate' ) );
register_deactivation_hook( __FILE__, array( 'PluginNamespace\\Plugin', 'deactivate' ) );

/**
 * Returns the main plugin instance.
 *
 * @return PluginNamespace\Plugin
 */
function pluginprefix() {
	return PluginNamespace\Plugin::instance();
}

pluginprefix()->boot();
