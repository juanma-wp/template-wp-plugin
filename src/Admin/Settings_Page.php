<?php
/**
 * Sample settings page.
 *
 * @package PluginNamespace
 */

namespace PluginNamespace\Admin;

use PluginNamespace\Support\Message;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers a Settings API screen that demonstrates capability, nonce, sanitize, and escape.
 */
class Settings_Page {

	/**
	 * Option name.
	 *
	 * @var string
	 */
	const OPTION = 'pluginprefix_message';

	/**
	 * Settings group.
	 *
	 * @var string
	 */
	const GROUP = 'pluginprefix_settings';

	/**
	 * Hooks the settings page.
	 *
	 * @return void
	 */
	public function register() {
		add_action( 'admin_menu', array( $this, 'add_page' ) );
		add_action( 'admin_init', array( $this, 'register_setting' ) );
	}

	/**
	 * Adds the options page.
	 *
	 * @return void
	 */
	public function add_page() {
		add_options_page(
			__( 'Sample Plugin', 'plugin-textdomain' ),
			__( 'Sample Plugin', 'plugin-textdomain' ),
			'manage_options',
			'plugin-slug',
			array( $this, 'render' )
		);
	}

	/**
	 * Registers the sample option.
	 *
	 * @return void
	 */
	public function register_setting() {
		register_setting(
			self::GROUP,
			self::OPTION,
			array(
				'type'              => 'string',
				'sanitize_callback' => array( Message::class, 'sanitize' ),
				'default'           => '',
				'show_in_rest'      => false,
			)
		);
	}

	/**
	 * Renders the settings page.
	 *
	 * @return void
	 */
	public function render() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'You do not have permission to manage this plugin.', 'plugin-textdomain' ) );
		}

		$message = Message::sanitize( get_option( self::OPTION, '' ) );
		?>
		<div class="wrap">
			<h1><?php echo esc_html__( 'Sample Plugin', 'plugin-textdomain' ); ?></h1>
			<form action="options.php" method="post">
				<?php settings_fields( self::GROUP ); ?>
				<table class="form-table" role="presentation">
					<tr>
						<th scope="row">
							<label for="pluginprefix-message"><?php echo esc_html__( 'Sample message', 'plugin-textdomain' ); ?></label>
						</th>
						<td>
							<input
								type="text"
								class="regular-text"
								id="pluginprefix-message"
								name="<?php echo esc_attr( self::OPTION ); ?>"
								value="<?php echo esc_attr( $message ); ?>"
								maxlength="200"
							/>
							<p class="description">
								<?php echo esc_html__( 'Stored with sanitize_text_field() and printed with esc_attr().', 'plugin-textdomain' ); ?>
							</p>
						</td>
					</tr>
				</table>
				<?php submit_button(); ?>
			</form>
		</div>
		<?php
	}
}
