<?php
/**
 * بازیابی گذرواژه: فرستادن پیوند و تعیین گذرواژهٔ تازه.
 *
 * @package NovinMembers
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * پردازش فرم «گذرواژه را فراموش کرده‌ام».
 */
function novin_members_handle_lost_password() {
	$back  = novin_members_lost_password_url();
	novin_members_check_nonce( 'novin_members_lost_password', $back );

	$email = isset( $_POST['novin_email'] ) ? sanitize_email( wp_unslash( $_POST['novin_email'] ) ) : '';

	// جلوگیری از ارسال پیاپی برای یک نشانی.
	$throttle = 'novin_lost_' . md5( strtolower( $email ) );

	if ( $email && get_transient( $throttle ) ) {
		novin_members_redirect( $back, array( 'novin_notice' => 'throttled' ) );
	}

	$user = $email ? get_user_by( 'email', $email ) : false;

	// پاسخ یکسان است تا نشانی‌های ثبت‌شده لو نروند.
	if ( $user ) {
		set_transient( $throttle, 1, 60 );

		$key = get_password_reset_key( $user );

		if ( ! is_wp_error( $key ) ) {
			$link = add_query_arg(
				array(
					'login' => rawurlencode( $user->user_login ),
					'key'   => rawurlencode( $key ),
				),
				novin_members_reset_password_url()
			);

			novin_members_mail(
				$user->user_email,
				__( 'بازیابی گذرواژه', 'novin-members' ),
				sprintf(
					/* translators: 1: نام عضو، 2: نشانی بازیابی */
					__( "%1\$s گرامی،\n\nبرای تعیین گذرواژهٔ تازه این پیوند را باز کنید:\n%2\$s\n\nاگر این درخواست از سوی شما نبوده است، این رایانامه را نادیده بگیرید.", 'novin-members' ),
					$user->display_name,
					$link
				)
			);
		}
	}

	novin_members_redirect( $back, array( 'novin_notice' => 'sent' ) );
}
add_action( 'admin_post_nopriv_novin_lost_password', 'novin_members_handle_lost_password' );
add_action( 'admin_post_novin_lost_password', 'novin_members_handle_lost_password' );

/**
 * کاربر معتبر برای پیوند بازیابی؛ نشانی برگه هم بررسی می‌شود.
 *
 * @return WP_User|null
 */
function novin_members_reset_user() {
	$login = isset( $_GET['login'] ) ? sanitize_user( wp_unslash( $_GET['login'] ) ) : '';
	$key   = isset( $_GET['key'] ) ? (string) wp_unslash( $_GET['key'] ) : '';

	if ( ! $login || ! $key ) {
		return null;
	}

	$user = check_password_reset_key( $key, $login );

	return is_wp_error( $user ) ? null : $user;
}

/**
 * پردازش فرم تعیین گذرواژهٔ تازه.
 */
function novin_members_handle_reset_password() {
	$login = isset( $_POST['novin_login'] ) ? sanitize_user( wp_unslash( $_POST['novin_login'] ) ) : '';
	$key   = isset( $_POST['novin_key'] ) ? (string) wp_unslash( $_POST['novin_key'] ) : '';
	$back  = add_query_arg(
		array(
			'login' => rawurlencode( $login ),
			'key'   => rawurlencode( $key ),
		),
		novin_members_reset_password_url()
	);

	novin_members_check_nonce( 'novin_members_reset_password', $back );

	$user = check_password_reset_key( $key, $login );

	if ( is_wp_error( $user ) ) {
		novin_members_redirect( novin_members_lost_password_url(), array( 'novin_notice' => 'bad_key' ) );
	}

	$pass  = isset( $_POST['novin_pass'] ) ? (string) wp_unslash( $_POST['novin_pass'] ) : '';
	$pass2 = isset( $_POST['novin_pass2'] ) ? (string) wp_unslash( $_POST['novin_pass2'] ) : '';

	if ( mb_strlen( $pass ) < 8 ) {
		novin_members_redirect(
			$back,
			array(
				'novin_notice' => 'error',
				'novin_error'  => __( 'گذرواژه باید دست‌کم ۸ نویسه باشد.', 'novin-members' ),
			)
		);
	}

	if ( $pass !== $pass2 ) {
		novin_members_redirect(
			$back,
			array(
				'novin_notice' => 'error',
				'novin_error'  => __( 'گذرواژه و تکرار آن یکسان نیستند.', 'novin-members' ),
			)
		);
	}

	reset_password( $user, $pass );

	novin_members_redirect( novin_members_login_url(), array( 'novin_notice' => 'reset_ok' ) );
}
add_action( 'admin_post_nopriv_novin_reset_password', 'novin_members_handle_reset_password' );
add_action( 'admin_post_novin_reset_password', 'novin_members_handle_reset_password' );
