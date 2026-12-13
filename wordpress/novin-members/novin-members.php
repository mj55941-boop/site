<?php
/**
 * Plugin Name: کانون نوین — حساب اعضا و ثبت‌نام دوره
 * Plugin URI: https://example.com/
 * Description: عضویت اعضا، ورود، پیشخوان حساب کاربری و ثبت‌نام آنلاین در دوره‌ها؛ درخواست‌ها در پیشخوان وردپرس بررسی می‌شوند.
 * Version: 1.1.0
 * Author: کانون نوین
 * Text Domain: novin-members
 * Requires at least: 6.0
 * Requires PHP: 7.4
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'NOVIN_MEMBERS_VERSION', '1.1.0' );
define( 'NOVIN_MEMBERS_DIR', plugin_dir_path( __FILE__ ) );
define( 'NOVIN_MEMBERS_URL', plugin_dir_url( __FILE__ ) );

require NOVIN_MEMBERS_DIR . 'inc/users.php';
require NOVIN_MEMBERS_DIR . 'inc/emails.php';
require NOVIN_MEMBERS_DIR . 'inc/password.php';
require NOVIN_MEMBERS_DIR . 'inc/registrations.php';
require NOVIN_MEMBERS_DIR . 'inc/shortcodes.php';
require NOVIN_MEMBERS_DIR . 'inc/integrations.php';

register_activation_hook( __FILE__, 'novin_members_activate' );

/**
 * استایل افزونه.
 */
function novin_members_assets() {
	wp_enqueue_style(
		'novin-members',
		NOVIN_MEMBERS_URL . 'assets/members.css',
		array(),
		NOVIN_MEMBERS_VERSION
	);
}
add_action( 'wp_enqueue_scripts', 'novin_members_assets' );

/**
 * استایل نشان وضعیت در فهرست پیشخوان.
 *
 * @param string $hook صفحهٔ جاری پیشخوان.
 */
function novin_members_admin_assets( $hook ) {
	if ( 'edit.php' !== $hook && 'post.php' !== $hook ) {
		return;
	}

	$screen = get_current_screen();

	if ( $screen && 'novin_registration' === $screen->post_type ) {
		wp_enqueue_style( 'novin-members', NOVIN_MEMBERS_URL . 'assets/members.css', array(), NOVIN_MEMBERS_VERSION );
	}
}
add_action( 'admin_enqueue_scripts', 'novin_members_admin_assets' );
