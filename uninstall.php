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
	$pluginprefix_site_ids = get_sites(
		array(
			'fields' => 'ids',
			'number' => 0,
		)
	);

	foreach ( $pluginprefix_site_ids as $pluginprefix_site_id ) {
		switch_to_blog( (int) $pluginprefix_site_id );
		delete_option( 'pluginprefix_message' );
		restore_current_blog();
	}
}
