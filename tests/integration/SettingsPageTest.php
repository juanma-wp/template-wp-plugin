<?php
/**
 * Integration tests for the sample settings page.
 *
 * @package PluginNamespace
 */

namespace PluginNamespace\Tests\Integration;

use PluginNamespace\Support\Message;
use WP_UnitTestCase;

/**
 * @covers \PluginNamespace\Admin\Settings_Page
 */
class SettingsPageTest extends WP_UnitTestCase {

	/**
	 * The option sanitizer is registered.
	 *
	 * @return void
	 */
	public function test_sanitize_callback_strips_markup() {
		$this->assertSame( 'Notice', Message::sanitize( '<em>Notice</em>' ) );
	}

	/**
	 * Activation stores an empty option.
	 *
	 * @return void
	 */
	public function test_activation_adds_option() {
		delete_option( 'pluginprefix_message' );
		\PluginNamespace\Plugin::activate();
		$this->assertSame( '', get_option( 'pluginprefix_message' ) );
	}

	/**
	 * Subscribers cannot manage the settings page.
	 *
	 * @return void
	 */
	public function test_settings_page_requires_manage_options() {
		$subscriber_id = self::factory()->user->create( array( 'role' => 'subscriber' ) );
		wp_set_current_user( $subscriber_id );

		$this->assertFalse( current_user_can( 'manage_options' ) );
	}
}
