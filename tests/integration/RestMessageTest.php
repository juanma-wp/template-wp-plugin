<?php
/**
 * Integration tests for the sample REST route.
 *
 * @package PluginNamespace
 */

namespace PluginNamespace\Tests\Integration;

use PluginNamespace\REST\Message_Controller;
use WP_REST_Request;
use WP_UnitTestCase;

/**
 * @covers \PluginNamespace\REST\Message_Controller
 */
class RestMessageTest extends WP_UnitTestCase {

	/**
	 * Administrator user ID.
	 *
	 * @var int
	 */
	private $admin_id;

	/**
	 * Subscriber user ID.
	 *
	 * @var int
	 */
	private $subscriber_id;

	/**
	 * Sets up users.
	 *
	 * @return void
	 */
	public function set_up() {
		parent::set_up();

		$this->admin_id      = self::factory()->user->create( array( 'role' => 'administrator' ) );
		$this->subscriber_id = self::factory()->user->create( array( 'role' => 'subscriber' ) );
	}

	/**
	 * Unauthenticated requests cannot read the message.
	 *
	 * @return void
	 */
	public function test_get_requires_capability() {
		wp_set_current_user( 0 );

		$request  = new WP_REST_Request( 'GET', '/' . Message_Controller::REST_NAMESPACE . '/message' );
		$response = rest_get_server()->dispatch( $request );

		$this->assertSame( 401, $response->get_status() );
	}

	/**
	 * Subscribers cannot read the message.
	 *
	 * @return void
	 */
	public function test_get_rejects_subscriber() {
		wp_set_current_user( $this->subscriber_id );

		$request  = new WP_REST_Request( 'GET', '/' . Message_Controller::REST_NAMESPACE . '/message' );
		$response = rest_get_server()->dispatch( $request );

		$this->assertSame( 403, $response->get_status() );
	}

	/**
	 * Administrators can read the default message.
	 *
	 * @return void
	 */
	public function test_get_allows_admin() {
		wp_set_current_user( $this->admin_id );

		$request  = new WP_REST_Request( 'GET', '/' . Message_Controller::REST_NAMESPACE . '/message' );
		$response = rest_get_server()->dispatch( $request );

		$this->assertSame( 200, $response->get_status() );
		$this->assertArrayHasKey( 'message', $response->get_data() );
	}

	/**
	 * Writes require a valid plugin nonce.
	 *
	 * @return void
	 */
	public function test_post_requires_nonce() {
		wp_set_current_user( $this->admin_id );

		$request = new WP_REST_Request( 'POST', '/' . Message_Controller::REST_NAMESPACE . '/message' );
		$request->set_param( 'message', 'Updated notice' );
		$response = rest_get_server()->dispatch( $request );

		$this->assertSame( 403, $response->get_status() );
	}

	/**
	 * Administrators can update the message with a valid nonce.
	 *
	 * @return void
	 */
	public function test_post_updates_sanitized_message() {
		wp_set_current_user( $this->admin_id );

		$request = new WP_REST_Request( 'POST', '/' . Message_Controller::REST_NAMESPACE . '/message' );
		$request->set_header( 'X-WP-Nonce', wp_create_nonce( 'wp_rest' ) );
		$request->set_param( 'nonce', wp_create_nonce( 'pluginprefix_rest' ) );
		$request->set_param( 'message', '<script>alert(1)</script>Safe text' );

		$response = rest_get_server()->dispatch( $request );
		$data     = $response->get_data();

		$this->assertSame( 200, $response->get_status() );
		$this->assertSame( 'Safe text', $data['message'] );
		$this->assertSame( 'Safe text', get_option( 'pluginprefix_message' ) );
	}
}
