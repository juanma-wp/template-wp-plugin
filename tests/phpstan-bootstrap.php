<?php
/**
 * PHPStan bootstrap.
 *
 * @package PluginNamespace
 */

$pluginprefix_root = dirname( __DIR__ );

require_once $pluginprefix_root . '/vendor/autoload.php';

if ( ! defined( 'ABSPATH' ) ) {
	define( 'ABSPATH', $pluginprefix_root . '/' );
}

define( 'PLUGINPREFIX_VERSION', '0.1.0' );
define( 'PLUGINPREFIX_FILE', $pluginprefix_root . '/plugin-slug.php' );
define( 'PLUGINPREFIX_DIR', $pluginprefix_root . '/' );
define( 'PLUGINPREFIX_URL', 'https://example.test/wp-content/plugins/plugin-slug/' );
define( 'PLUGINPREFIX_MIN_PHP', '7.4' );
define( 'PLUGINPREFIX_MIN_WP', '6.5' );

require_once $pluginprefix_root . '/src/Autoloader.php';
PluginNamespace\Autoloader::register();
