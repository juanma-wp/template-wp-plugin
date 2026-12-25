<?php
/**
 * Sample REST controller.
 *
 * @package PluginNamespace
 */

namespace PluginNamespace\REST;

use PluginNamespace\Admin\Settings_Page;
use PluginNamespace\Support\Message;
use WP_Error;
use WP_REST_Request;
use WP_REST_Response;
use WP_REST_Server;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * REST routes that require a capability and, for writes, a nonce.
 */
class Message_Controller {

	/**
	 * REST namespace.
	 *
	 * @var string
	 */
	const REST_NAMESPACE = 'plugin-slug/v1';

	/**
	 * Hooks route registration.
	 *
	 * @return void
	 */
	public function register() {
		add_action( 'rest_api_init', array( $this, 'register_routes' ) );
	}

	/**
	 * Registers REST routes.
	 *
	 * @return void
	 */
	public function register_routes() {
		register_rest_route(
			self::REST_NAMESPACE,
			'/message',
			array(
				array(
					'methods'             => WP_REST_Server::READABLE,
					'callback'            => array( $this, 'get_message' ),
					'permission_callback' => array( $this, 'can_manage' ),
				),
				array(
					'methods'             => WP_REST_Server::CREATABLE,
					'callback'            => array( $this, 'update_message' ),
					'permission_callback' => array( $this, 'can_manage_write' ),
					'args'                => array(
						'message' => array(
							'type'              => 'string',
							'required'          => true,
							'sanitize_callback' => array( Message::class, 'sanitize' ),
						),
						'nonce'   => array(
							'type'     => 'string',
							'required' => false,
						),
					),
				),
			)
		);
	}

	/**
	 * Read permission: capability check.
	 *
	 * @return bool
	 */
	public function can_manage() {
		return current_user_can( 'manage_options' );
	}

	/**
	 * Write permission: capability check plus nonce verification.
	 *
	 * Cookie-authenticated REST requests already send X-WP-Nonce. This extra
	 * plugin nonce shows the pattern for custom forms and scripts.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return bool|WP_Error
	 */
	public function can_manage_write( WP_REST_Request $request ) {
		if ( ! current_user_can( 'manage_options' ) ) {
			return false;
		}

		$nonce = $request->get_header( 'X-Pluginprefix-Nonce' );
		if ( ! is_string( $nonce ) || '' === $nonce ) {
			$nonce = $request->get_param( 'nonce' );
		}

		if ( ! is_string( $nonce ) || ! wp_verify_nonce( $nonce, 'pluginprefix_rest' ) ) {
			return new WP_Error(
				'pluginprefix_invalid_nonce',
				__( 'The security token is missing or invalid.', 'plugin-slug' ),
				array( 'status' => 403 )
			);
		}

		return true;
	}

	/**
	 * Returns the stored message.
	 *
	 * @return WP_REST_Response
	 */
	public function get_message() {
		$message = Message::with_default( (string) get_option( Settings_Page::OPTION, '' ) );

		return new WP_REST_Response(
			array(
				'message' => $message,
			),
			200
		);
	}

	/**
	 * Updates the stored message.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 */
	public function update_message( WP_REST_Request $request ) {
		$message = Message::sanitize( $request->get_param( 'message' ) );
		update_option( Settings_Page::OPTION, $message, false );

		return new WP_REST_Response(
			array(
				'message' => Message::with_default( $message ),
			),
			200
		);
	}
}
