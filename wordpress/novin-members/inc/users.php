<?php
/**
 * اعضا: نقش، نشانی برگه‌ها، عضویت، ورود و مشخصات.
 *
 * @package NovinMembers
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * تبدیل ارقام لاتین به فارسی.
 *
 * @param int|string $value عدد یا متن.
 * @return string
 */
function novin_members_fa_digits( $value ) {
	return strtr(
		(string) $value,
		array( '0' => '۰', '1' => '۱', '2' => '۲', '3' => '۳', '4' => '۴', '5' => '۵', '6' => '۶', '7' => '۷', '8' => '۸', '9' => '۹' )
	);
}

/**
 * نخستین عدد یک متن («۲۰ نفر» ← ۲۰).
 *
 * @param string $value متن.
 * @return int
 */
function novin_members_int( $value ) {
	$value = strtr(
		(string) $value,
		array(
			'۰' => '0', '۱' => '1', '۲' => '2', '۳' => '3', '۴' => '4',
			'۵' => '5', '۶' => '6', '۷' => '7', '۸' => '8', '۹' => '9',
			'٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4',
			'٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9',
		)
	);
	$value = str_replace( array( '٬', ',' ), '', $value );

	if ( preg_match( '/\d+/', $value, $match ) ) {
		return (int) $match[0];
	}

	return 0;
}

/**
 * نقش «عضو کانون».
 */
function novin_members_add_role() {
	if ( ! get_role( 'novin_member' ) ) {
		add_role( 'novin_member', __( 'عضو کانون', 'novin-members' ), array( 'read' => true ) );
	}
}

/**
 * نشانی یکی از برگه‌های افزونه.
 *
 * @param string $key      کلید برگه (register|login|account|lostpassword|resetpass).
 * @param string $fallback نشانی جای‌گزین.
 * @return string
 */
function novin_members_page_url( $key, $fallback = '' ) {
	$pages = (array) get_option( 'novin_members_pages', array() );

	if ( ! empty( $pages[ $key ] ) ) {
		$url = get_permalink( (int) $pages[ $key ] );
		if ( $url ) {
			return $url;
		}
	}

	return $fallback ? $fallback : home_url( '/' );
}

/**
 * نشانی‌های آماده.
 */
function novin_members_account_url() {
	return novin_members_page_url( 'account' );
}

function novin_members_login_url() {
	return novin_members_page_url( 'login' );
}

function novin_members_register_url() {
	return novin_members_page_url( 'register' );
}

function novin_members_lost_password_url() {
	return novin_members_page_url( 'lostpassword' );
}

function novin_members_reset_password_url() {
	return novin_members_page_url( 'resetpass' );
}

/**
 * شمارهٔ تماس عضو.
 *
 * @param int $user_id شناسهٔ کاربر.
 * @return string
 */
function novin_members_phone( $user_id ) {
	return (string) get_user_meta( (int) $user_id, 'novin_phone', true );
}

/**
 * هدایت امن و پایان درخواست.
 *
 * @param string $url  نشانی.
 * @param array  $args پارامترهای افزودنی.
 */
function novin_members_redirect( $url, $args = array() ) {
	$url = $args ? add_query_arg( $args, $url ) : $url;
	wp_safe_redirect( $url );
	exit;
}

/**
 * بررسی nonce فرم‌ها.
 *
 * @param string $action نام اکشن.
 * @param string $back   نشانی بازگشت.
 */
function novin_members_check_nonce( $action, $back ) {
	if ( ! isset( $_POST['novin_nonce'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['novin_nonce'] ) ), $action ) ) {
		novin_members_redirect(
			$back,
			array(
				'novin_notice' => 'error',
				'novin_error'  => __( 'نشست شما منقضی شده است؛ صفحه را تازه کنید و دوباره تلاش کنید.', 'novin-members' ),
			)
		);
	}
}

/**
 * عضویت: ساخت حساب عضو.
 */
function novin_members_handle_register() {
	$back = novin_members_register_url();
	novin_members_check_nonce( 'novin_members_register', $back );

	// تلهٔ ربات‌ها: این فیلد برای کاربر پنهان است.
	if ( ! empty( $_POST['novin_hp'] ) ) {
		novin_members_redirect( $back );
	}

	$name  = isset( $_POST['novin_name'] ) ? sanitize_text_field( wp_unslash( $_POST['novin_name'] ) ) : '';
	$email = isset( $_POST['novin_email'] ) ? sanitize_email( wp_unslash( $_POST['novin_email'] ) ) : '';
	$phone = isset( $_POST['novin_phone'] ) ? sanitize_text_field( wp_unslash( $_POST['novin_phone'] ) ) : '';
	$pass  = isset( $_POST['novin_pass'] ) ? (string) wp_unslash( $_POST['novin_pass'] ) : '';
	$pass2 = isset( $_POST['novin_pass2'] ) ? (string) wp_unslash( $_POST['novin_pass2'] ) : '';

	$fail = function ( $message ) use ( $back, $name, $email ) {
		novin_members_redirect(
			$back,
			array(
				'novin_notice' => 'error',
				'novin_error'  => $message,
				'novin_name'   => $name,
				'novin_email'  => $email,
			)
		);
	};

	if ( mb_strlen( $name ) < 3 ) {
		$fail( __( 'نام و نام خانوادگی را کامل بنویسید.', 'novin-members' ) );
	}
	if ( ! is_email( $email ) ) {
		$fail( __( 'نشانی رایانامه معتبر نیست.', 'novin-members' ) );
	}
	if ( email_exists( $email ) ) {
		$fail( __( 'این رایانامه پیش‌تر ثبت شده است؛ به‌جای عضویت وارد شوید.', 'novin-members' ) );
	}
	if ( mb_strlen( $pass ) < 8 ) {
		$fail( __( 'گذرواژه باید دست‌کم ۸ نویسه باشد.', 'novin-members' ) );
	}
	if ( $pass !== $pass2 ) {
		$fail( __( 'گذرواژه و تکرار آن یکسان نیستند.', 'novin-members' ) );
	}
	if ( '' !== $phone && ! preg_match( '/^[0-9۰-۹٠-٩+\-()\s]{6,25}$/u', $phone ) ) {
		$fail( __( 'شمارهٔ تماس معتبر نیست.', 'novin-members' ) );
	}

	$parts = explode( '@', $email );
	$login = sanitize_user( $parts[0] );
	if ( ! $login ) {
		$login = 'member';
	}
	$base = $login;
	$i    = 2;
	while ( username_exists( $login ) ) {
		$login = $base . '-' . $i;
		$i++;
	}

	$user_id = wp_insert_user(
		array(
			'user_login'   => $login,
			'user_email'   => $email,
			'user_pass'    => $pass,
			'display_name' => $name,
			'first_name'   => $name,
			'role'         => 'novin_member',
		)
	);

	if ( is_wp_error( $user_id ) ) {
		$fail( $user_id->get_error_message() );
	}

	if ( '' !== $phone ) {
		update_user_meta( $user_id, 'novin_phone', $phone );
	}

	wp_set_current_user( $user_id );
	wp_set_auth_cookie( $user_id, true );

	novin_members_redirect( novin_members_account_url(), array( 'novin_notice' => 'welcome' ) );
}
add_action( 'admin_post_nopriv_novin_register', 'novin_members_handle_register' );
add_action( 'admin_post_novin_register', 'novin_members_handle_register' );

/**
 * ورود عضو.
 */
function novin_members_handle_login() {
	$back = novin_members_login_url();
	novin_members_check_nonce( 'novin_members_login', $back );

	$email  = isset( $_POST['novin_email'] ) ? sanitize_email( wp_unslash( $_POST['novin_email'] ) ) : '';
	$pass   = isset( $_POST['novin_pass'] ) ? (string) wp_unslash( $_POST['novin_pass'] ) : '';
	$target = isset( $_POST['redirect_to'] ) ? wp_validate_redirect( esc_url_raw( wp_unslash( $_POST['redirect_to'] ) ), '' ) : '';

	if ( ! $target ) {
		$target = novin_members_account_url();
	}

	if ( ! $email || '' === $pass ) {
		novin_members_redirect( $back, array( 'novin_notice' => 'login_failed' ) );
	}

	$user = wp_signon(
		array(
			'user_login'    => $email,
			'user_password' => $pass,
			'remember'      => true,
		),
		is_ssl()
	);

	if ( is_wp_error( $user ) ) {
		novin_members_redirect(
			$back,
			array(
				'novin_notice'  => 'login_failed',
				'redirect_to'   => $target,
			)
		);
	}

	novin_members_redirect( $target );
}
add_action( 'admin_post_nopriv_novin_login', 'novin_members_handle_login' );
add_action( 'admin_post_novin_login', 'novin_members_handle_login' );

/**
 * ویرایش مشخصات عضو.
 */
function novin_members_handle_profile() {
	if ( ! is_user_logged_in() ) {
		novin_members_redirect( novin_members_login_url() );
	}

	$back = novin_members_account_url();
	novin_members_check_nonce( 'novin_members_profile', $back );

	$user_id = get_current_user_id();
	$name    = isset( $_POST['novin_name'] ) ? sanitize_text_field( wp_unslash( $_POST['novin_name'] ) ) : '';
	$phone   = isset( $_POST['novin_phone'] ) ? sanitize_text_field( wp_unslash( $_POST['novin_phone'] ) ) : '';

	if ( mb_strlen( $name ) < 3 ) {
		novin_members_redirect(
			$back,
			array(
				'novin_notice' => 'error',
				'novin_error'  => __( 'نام و نام خانوادگی را کامل بنویسید.', 'novin-members' ),
			)
		);
	}

	wp_update_user(
		array(
			'ID'           => $user_id,
			'display_name' => $name,
			'first_name'   => $name,
		)
	);

	if ( '' === $phone ) {
		delete_user_meta( $user_id, 'novin_phone' );
	} else {
		update_user_meta( $user_id, 'novin_phone', $phone );
	}

	novin_members_redirect( $back, array( 'novin_notice' => 'saved' ) );
}
add_action( 'admin_post_novin_profile', 'novin_members_handle_profile' );
