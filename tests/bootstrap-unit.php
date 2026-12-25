<?php
/**
 * PHPUnit bootstrap for unit tests that do not need WordPress.
 *
 * @package PluginNamespace
 */

$pluginprefix_root = dirname( __DIR__ );

require_once $pluginprefix_root . '/vendor/autoload.php';

if ( ! defined( 'ABSPATH' ) ) {
	define( 'ABSPATH', $pluginprefix_root . '/' );
}

if ( ! defined( 'PLUGINPREFIX_VERSION' ) ) {
	define( 'PLUGINPREFIX_VERSION', '0.1.0' );
}
if ( ! defined( 'PLUGINPREFIX_FILE' ) ) {
	define( 'PLUGINPREFIX_FILE', $pluginprefix_root . '/plugin-slug.php' );
}
if ( ! defined( 'PLUGINPREFIX_DIR' ) ) {
	define( 'PLUGINPREFIX_DIR', $pluginprefix_root . '/' );
}
if ( ! defined( 'PLUGINPREFIX_URL' ) ) {
	define( 'PLUGINPREFIX_URL', 'https://example.test/wp-content/plugins/plugin-slug/' );
}

require_once $pluginprefix_root . '/src/Autoloader.php';
PluginNamespace\Autoloader::register();

if ( ! function_exists( 'sanitize_text_field' ) ) {
	/**
	 * Minimal sanitizer used by unit tests.
	 *
	 * @param string $str Raw string.
	 * @return string
	 */
	function sanitize_text_field( $str ) {
		$str = wp_strip_all_tags( (string) $str );
		return trim( preg_replace( '/[\r\n\t ]+/', ' ', $str ) );
	}
}

if ( ! function_exists( 'wp_strip_all_tags' ) ) {
	/**
	 * Minimal tag stripper used by unit tests.
	 *
	 * @param string $text Raw text.
	 * @return string
	 */
	function wp_strip_all_tags( $text ) {
		return trim( strip_tags( (string) $text ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions.strip_tags_strip_tags
	}
}

if ( ! function_exists( '__' ) ) {
	/**
	 * Minimal translation stub.
	 *
	 * @param string $text Text.
	 * @return string
	 */
	function __( $text ) { // phpcs:ignore Universal.NamingConventions.NoReservedKeywordParameterNames.textFound
		return $text;
	}
}
