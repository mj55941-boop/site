<?php
/**
 * رایانامه‌های اطلاع‌رسانی: ثبت درخواست ثبت‌نام و تغییر وضعیت آن.
 *
 * @package NovinMembers
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * نشانی رایانامهٔ مدیر برای اطلاع‌رسانی درخواست‌های تازه.
 *
 * @return string
 */
function novin_members_admin_email() {
	$email = (string) apply_filters( 'novin_members_admin_email', get_option( 'admin_email' ) );

	return is_email( $email ) ? $email : '';
}

/**
 * ارسال یک رایانامهٔ متنی فارسی.
 *
 * @param string $to      نشانی گیرنده.
 * @param string $subject موضوع.
 * @param string $body    متن.
 * @return bool
 */
function novin_members_mail( $to, $subject, $body ) {
	$to = sanitize_email( $to );

	if ( ! $to || ! is_email( $to ) ) {
		return false;
	}

	$site    = wp_specialchars_decode( get_bloginfo( 'name' ), ENT_QUOTES );
	$subject = sprintf(
		/* translators: 1: نام سایت، 2: موضوع */
		__( '[%1$s] %2$s', 'novin-members' ),
		$site,
		$subject
	);

	$body = $body . "\n\n—\n" . $site . "\n" . home_url( '/' );

	return wp_mail( $to, $subject, $body, array( 'Content-Type: text/plain; charset=UTF-8' ) );
}

/**
 * متن مشترک جزئیات یک درخواست.
 *
 * @param int $registration_id شناسهٔ درخواست.
 * @return array|false نام عضو، رایانامه، عنوان دوره، وضعیت.
 */
function novin_members_registration_context( $registration_id ) {
	$user_id   = (int) get_post_meta( (int) $registration_id, 'novin_user_id', true );
	$course_id = (int) get_post_meta( (int) $registration_id, 'novin_course_id', true );
	$user      = $user_id ? get_userdata( $user_id ) : null;
	$course    = $course_id ? get_post( $course_id ) : null;

	if ( ! $user || ! $course ) {
		return false;
	}

	return array(
		'user'      => $user,
		'course'    => $course,
		'status'    => novin_members_status_label( $registration_id ),
		'course_url' => get_permalink( $course_id ),
	);
}

/**
 * اطلاع‌رسانی ثبت درخواست تازه: به عضو و به مدیر.
 *
 * @param int $registration_id شناسهٔ درخواست.
 */
function novin_members_notify_new_registration( $registration_id ) {
	$context = novin_members_registration_context( $registration_id );

	if ( ! $context ) {
		return;
	}

	$member = $context['user'];
	$course = $context['course'];

	novin_members_mail(
		$member->user_email,
		__( 'درخواست ثبت‌نام شما ثبت شد', 'novin-members' ),
		sprintf(
			/* translators: 1: نام عضو، 2: عنوان دوره */
			__( "%1\$s گرامی،\n\nدرخواست ثبت‌نام شما در دورهٔ «%2\$s» ثبت شد و در انتظار بررسی است.\nنتیجه را در حساب کاربری خود می‌بینید: %3\$s", 'novin-members' ),
			$member->display_name,
			$course->post_title,
			novin_members_account_url()
		)
	);

	$admin_email = novin_members_admin_email();

	if ( $admin_email ) {
		novin_members_mail(
			$admin_email,
			__( 'درخواست ثبت‌نام تازه', 'novin-members' ),
			sprintf(
				/* translators: 1: نام عضو، 2: رایانامه، 3: عنوان دوره */
				__( "%1\$s (%2\$s) برای دورهٔ «%3\$s» درخواست ثبت‌نام داد.\nبررسی درخواست: %4\$s", 'novin-members' ),
				$member->display_name,
				$member->user_email,
				$course->post_title,
				admin_url( 'post.php?post=' . (int) $registration_id . '&action=edit' )
			)
		);
	}
}

/**
 * اطلاع‌رسانی تغییر وضعیت درخواست به عضو.
 *
 * @param int    $registration_id شناسهٔ درخواست.
 * @param string $status          وضعیت تازه.
 */
function novin_members_notify_status_change( $registration_id, $status ) {
	if ( ! in_array( $status, array( 'approved', 'rejected' ), true ) ) {
		return;
	}

	$context = novin_members_registration_context( $registration_id );

	if ( ! $context ) {
		return;
	}

	if ( 'approved' === $status ) {
		$subject = __( 'ثبت‌نام شما تأیید شد', 'novin-members' );
		$message = __( "ثبت‌نام شما در دورهٔ «%2\$s» تأیید شد.\nجزئیات و پیگیری‌های بعدی را در حساب کاربری خود می‌بینید: %3\$s", 'novin-members' );
	} else {
		$subject = __( 'نتیجهٔ بررسی ثبت‌نام شما', 'novin-members' );
		$message = __( "متأسفانه درخواست ثبت‌نام شما در دورهٔ «%2\$s» پذیرفته نشد.\nبرای پرسش یا انتخاب دورهٔ دیگر با کانون در تماس باشید: %3\$s", 'novin-members' );
	}

	novin_members_mail(
		$context['user']->user_email,
		$subject,
		sprintf( $message, $context['user']->display_name, $context['course']->post_title, novin_members_account_url() )
	);
}
