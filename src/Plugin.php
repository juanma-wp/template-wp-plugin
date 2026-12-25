<?php
/**
 * Main plugin bootstrap.
 *
 * @package PluginNamespace
 */

namespace PluginNamespace;

use PluginNamespace\Admin\Settings_Page;
use PluginNamespace\Blocks\Sample_Notice;
use PluginNamespace\REST\Message_Controller;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Wires hooks for the sample plugin.
 */
class Plugin {

	/**
	 * Singleton instance.
	 *
	 * @var Plugin|null
	 */
	private static $instance = null;

	/**
	 * Settings page.
	 *
	 * @var Settings_Page
	 */
	private $settings_page;

	/**
	 * Sample block.
	 *
	 * @var Sample_Notice
	 */
	private $sample_notice;

	/**
	 * REST controller.
	 *
	 * @var Message_Controller
	 */
	private $message_controller;

	/**
	 * Returns the singleton instance.
	 *
	 * @return Plugin
	 */
	public static function instance() {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}

		return self::$instance;
	}

	/**
	 * Constructor.
	 */
	private function __construct() {
		$this->settings_page      = new Settings_Page();
		$this->sample_notice      = new Sample_Notice();
		$this->message_controller = new Message_Controller();
	}

	/**
	 * Registers runtime hooks.
	 *
	 * @return void
	 */
	public function boot() {
		add_action( 'init', array( $this, 'load_textdomain' ) );
		$this->settings_page->register();
		$this->sample_notice->register();
		$this->message_controller->register();
	}

	/**
	 * Loads translations from the plugin languages directory.
	 *
	 * @return void
	 */
	public function load_textdomain() {
		load_plugin_textdomain( 'plugin-textdomain', false, dirname( plugin_basename( PLUGINPREFIX_FILE ) ) . '/languages' );
	}

	/**
	 * Activation callback.
	 *
	 * @return void
	 */
	public static function activate() {
		if ( false === get_option( 'pluginprefix_message', false ) ) {
			add_option( 'pluginprefix_message', '', '', false );
		}
	}

	/**
	 * Deactivation callback.
	 *
	 * @return void
	 */
	public static function deactivate() {
		// Runtime hooks disappear with the plugin; stored options stay until uninstall.
	}
}
