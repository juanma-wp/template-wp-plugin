<?php
/**
 * Uninstall handler.
 *
 * @package PluginNamespace
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

delete_option( 'pluginprefix_message' );

if ( is_multisite() ) {
	delete_site_option( 'pluginprefix_message' );
}
