<?php
/**
 * Message sanitizing helpers.
 *
 * @package PluginNamespace
 */

namespace PluginNamespace\Support;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Pure helpers that unit tests can exercise without a full WordPress bootstrap.
 */
class Message {

	/**
	 * Maximum stored message length.
	 *
	 * @var int
	 */
	const MAX_LENGTH = 200;

	/**
	 * Sanitizes a message for storage.
	 *
	 * @param mixed $value Raw value.
	 * @return string
	 */
	public static function sanitize( $value ) {
		if ( ! is_string( $value ) && ! is_numeric( $value ) ) {
			return '';
		}

		$text = sanitize_text_field( (string) $value );

		if ( function_exists( 'mb_substr' ) ) {
			return mb_substr( $text, 0, self::MAX_LENGTH );
		}

		return substr( $text, 0, self::MAX_LENGTH );
	}

	/**
	 * Returns a safe default when the stored message is empty.
	 *
	 * @param string $value Stored value.
	 * @return string
	 */
	public static function with_default( $value ) {
		$value = self::sanitize( $value );

		if ( '' === $value ) {
			return __( 'Hello from Sample Plugin.', 'plugin-textdomain' );
		}

		return $value;
	}
}
