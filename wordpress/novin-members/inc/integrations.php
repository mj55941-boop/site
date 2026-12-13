<?php
/**
 * پیوند افزونه با قالب و راه‌اندازی.
 *
 * @package NovinMembers
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * برگه‌های افزونه.
 *
 * @return array
 */
function novin_members_pages() {
	return array(
		'register'     => array(
			'title'     => __( 'عضویت', 'novin-members' ),
			'slug'      => 'membership',
			'shortcode' => '[novin_register]',
		),
		'login'        => array(
			'title'     => __( 'ورود', 'novin-members' ),
			'slug'      => 'login',
			'shortcode' => '[novin_login]',
		),
		'account'      => array(
			'title'     => __( 'حساب کاربری', 'novin-members' ),
			'slug'      => 'account',
			'shortcode' => '[novin_account]',
		),
		'lostpassword' => array(
			'title'     => __( 'بازیابی گذرواژه', 'novin-members' ),
			'slug'      => 'lost-password',
			'shortcode' => '[novin_lost_password]',
		),
		'resetpass'    => array(
			'title'     => __( 'تعیین گذرواژهٔ تازه', 'novin-members' ),
			'slug'      => 'reset-password',
			'shortcode' => '[novin_reset_password]',
		),
	);
}

/**
 * ساخت برگه‌های ناموجود افزونه.
 */
function novin_members_setup_pages() {
	$pages  = novin_members_pages();
	$stored = (array) get_option( 'novin_members_pages', array() );

	foreach ( $pages as $key => $page ) {
		if ( ! empty( $stored[ $key ] ) && get_post( (int) $stored[ $key ] ) ) {
			continue;
		}

		$existing = get_page_by_path( $page['slug'] );

		if ( $existing ) {
			$stored[ $key ] = (int) $existing->ID;
			continue;
		}

		$page_id = wp_insert_post(
			array(
				'post_type'    => 'page',
				'post_status'  => 'publish',
				'post_title'   => $page['title'],
				'post_name'    => $page['slug'],
				'post_content' => $page['shortcode'],
			)
		);

		if ( $page_id && ! is_wp_error( $page_id ) ) {
			$stored[ $key ] = (int) $page_id;
		}
	}

	update_option( 'novin_members_pages', $stored );
}

/**
 * فعال‌سازی: نقش عضو و برگه‌های عضویت/ورود/حساب/بازیابی گذرواژه.
 */
function novin_members_activate() {
	novin_members_add_role();
	novin_members_setup_pages();

	flush_rewrite_rules();
}

/**
 * ساخت برگه‌های تازه پس از به‌روزرسانی افزونه.
 */
function novin_members_maybe_setup_pages() {
	$stored = (array) get_option( 'novin_members_pages', array() );

	if ( isset( $stored['lostpassword'], $stored['resetpass'] ) ) {
		return;
	}

	novin_members_setup_pages();
}
add_action( 'admin_init', 'novin_members_maybe_setup_pages' );

/**
 * پیوند حساب در سربرگ قالب.
 */
function novin_members_header_link() {
	if ( is_user_logged_in() ) {
		printf(
			'<a class="btn btn--outline" href="%1$s">%2$s</a>',
			esc_url( novin_members_account_url() ),
			esc_html__( 'حساب کاربری', 'novin-members' )
		);
		return;
	}

	printf(
		'<a class="btn btn--outline" href="%1$s">%2$s</a>',
		esc_url( novin_members_login_url() ),
		esc_html__( 'ورود / عضویت', 'novin-members' )
	);
}

/**
 * افزودن پیوند حساب به منوی اصلی.
 *
 * @param string   $items آیتم‌های منو.
 * @param stdClass $args  تنظیمات منو.
 * @return string
 */
function novin_members_nav_item( $items, $args ) {
	if ( empty( $args->theme_location ) || 'primary' !== $args->theme_location ) {
		return $items;
	}

	$url   = is_user_logged_in() ? novin_members_account_url() : novin_members_login_url();
	$label = is_user_logged_in() ? __( 'حساب کاربری', 'novin-members' ) : __( 'ورود / عضویت', 'novin-members' );

	return $items . '<li class="menu-item"><a href="' . esc_url( $url ) . '">' . esc_html( $label ) . '</a></li>';
}
add_filter( 'wp_nav_menu_items', 'novin_members_nav_item', 10, 2 );

/**
 * افزودن پنل ثبت‌نام به پایان توضیحات دوره (برای قالب‌هایی که پنل را صدا نمی‌زنند).
 *
 * @param string $content محتوای نوشته.
 * @return string
 */
function novin_members_append_course_panel( $content ) {
	if ( ! is_singular( 'course' ) || ! in_the_loop() || ! is_main_query() ) {
		return $content;
	}

	// قالب کانون نوین پنل را خودش زیر توضیحات دوره نمایش می‌دهد.
	if ( 'novin' === get_template() ) {
		return $content;
	}

	return $content . novin_members_course_panel_html( get_the_ID() );
}
add_filter( 'the_content', 'novin_members_append_course_panel', 20 );
