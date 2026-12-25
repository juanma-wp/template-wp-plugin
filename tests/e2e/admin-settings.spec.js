/**
 * External dependencies
 */
const { test, expect } = require( '@playwright/test' );

test.describe( 'Admin settings', () => {
	test( 'an administrator can save the sample message', async ( {
		page,
	} ) => {
		await page.goto( '/wp-login.php' );
		await page.fill( '#user_login', 'admin' );
		await page.fill( '#user_pass', 'password' );
		await page.click( '#wp-submit' );
		await expect( page.locator( '#wpadminbar' ) ).toBeVisible();

		await page.goto( '/wp-admin/options-general.php?page=plugin-slug' );
		await expect(
			page.getByRole( 'heading', { name: 'Sample Plugin' } )
		).toBeVisible();

		await page.fill( '#pluginprefix-message', 'Playwright notice' );
		await page.getByRole( 'button', { name: 'Save Changes' } ).click();

		await expect( page.locator( '#pluginprefix-message' ) ).toHaveValue(
			'Playwright notice'
		);
	} );

	test( 'a logged-out visitor cannot open the settings page', async ( {
		page,
	} ) => {
		await page.goto( '/wp-admin/options-general.php?page=plugin-slug' );
		await expect( page.locator( '#loginform' ) ).toBeVisible();
	} );
} );
