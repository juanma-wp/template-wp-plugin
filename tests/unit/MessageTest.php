<?php
/**
 * Unit tests for message sanitizing.
 *
 * @package PluginNamespace
 */

namespace PluginNamespace\Tests\Unit;

use PHPUnit\Framework\TestCase;
use PluginNamespace\Support\Message;

/**
 * @covers \PluginNamespace\Support\Message
 */
class MessageTest extends TestCase {

	/**
	 * It strips tags and trims whitespace.
	 *
	 * @return void
	 */
	public function test_sanitize_strips_tags_and_whitespace() {
		$this->assertSame( 'Hello world', Message::sanitize( "  <b>Hello</b>   world  " ) );
	}

	/**
	 * It rejects non-scalar input.
	 *
	 * @return void
	 */
	public function test_sanitize_rejects_arrays() {
		$this->assertSame( '', Message::sanitize( array( 'nope' ) ) );
	}

	/**
	 * It enforces the maximum length.
	 *
	 * @return void
	 */
	public function test_sanitize_enforces_max_length() {
		$long = str_repeat( 'a', 250 );
		$this->assertSame( 200, strlen( Message::sanitize( $long ) ) );
	}

	/**
	 * Empty values fall back to the default copy.
	 *
	 * @return void
	 */
	public function test_with_default_uses_fallback() {
		$this->assertSame( 'Hello from Sample Plugin.', Message::with_default( '' ) );
	}
}
