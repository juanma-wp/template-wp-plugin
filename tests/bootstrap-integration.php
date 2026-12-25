<?php
/**
 * PHPUnit bootstrap for WordPress integration tests.
 *
 * @package PluginNamespace
 */

$pluginprefix_root = dirname( __DIR__ );

require_once $pluginprefix_root . '/vendor/autoload.php';

if ( ! defined( 'WP_TESTS_PHPUNIT_POLYFILLS_PATH' ) ) {
	define( 'WP_TESTS_PHPUNIT_POLYFILLS_PATH', $pluginprefix_root . '/vendor/yoast/phpunit-polyfills' );
}

$_tests_dir = getenv( 'WP_TESTS_DIR' );
if ( ! $_tests_dir ) {
	if ( is_dir( '/wordpress-phpunit' ) ) {
		$_tests_dir = '/wordpress-phpunit';
	} elseif ( is_readable( $pluginprefix_root . '/vendor/wp-phpunit/wp-phpunit/includes/functions.php' ) ) {
		$_tests_dir = $pluginprefix_root . '/vendor/wp-phpunit/wp-phpunit';
	} else {
		$_tests_dir = rtrim( sys_get_temp_dir(), '/\\' ) . '/wordpress-tests-lib';
	}
}

if ( ! file_exists( $_tests_dir . '/includes/functions.php' ) ) {
	fwrite( STDERR, "Could not find the WordPress test library at {$_tests_dir}. Start wp-env or set WP_TESTS_DIR.\n" );
	exit( 1 );
}

require_once $_tests_dir . '/includes/functions.php';

/**
 * Loads the plugin for integration tests.
 *
 * @return void
 */
function pluginprefix_tests_load_plugin() {
	require dirname( __DIR__ ) . '/plugin-slug.php';
}
tests_add_filter( 'muplugins_loaded', 'pluginprefix_tests_load_plugin' );

require $_tests_dir . '/includes/bootstrap.php';
