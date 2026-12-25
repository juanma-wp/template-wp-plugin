<?php
/**
 * Sample block registration.
 *
 * @package PluginNamespace
 */

namespace PluginNamespace\Blocks;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers the sample notice block built with @wordpress/scripts.
 */
class Sample_Notice {

	/**
	 * Hooks block registration.
	 *
	 * @return void
	 */
	public function register() {
		add_action( 'init', array( $this, 'register_block' ) );
	}

	/**
	 * Registers the block from the compiled metadata.
	 *
	 * @return void
	 */
	public function register_block() {
		$block_dir = PLUGINPREFIX_DIR . 'build/sample-notice';

		if ( ! is_readable( $block_dir . '/block.json' ) ) {
			return;
		}

		register_block_type( $block_dir );
	}
}
