<?php
/**
 * انواع محتوای اختصاصی: دوره، رویداد و فرصت.
 *
 * @package Novin
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * ثبت انواع محتوا و دسته‌بندی حوزه.
 */
function novin_register_post_types() {
	$common = array(
		'public'       => true,
		'has_archive'  => true,
		'show_in_rest' => true,
		'menu_position'=> 20,
		'supports'     => array( 'title', 'editor', 'excerpt', 'thumbnail', 'revisions' ),
	);

	register_post_type(
		'course',
		array_merge(
			$common,
			array(
				'labels'      => array(
					'name'          => __( 'دوره‌ها', 'novin' ),
					'singular_name' => __( 'دوره', 'novin' ),
					'add_new_item'  => __( 'افزودن دوره', 'novin' ),
					'edit_item'     => __( 'ویرایش دوره', 'novin' ),
				),
				'menu_icon'   => 'dashicons-welcome-learn-more',
				'rewrite'     => array( 'slug' => 'courses' ),
				'has_archive' => 'courses',
			)
		)
	);

	register_post_type(
		'event',
		array_merge(
			$common,
			array(
				'labels'      => array(
					'name'          => __( 'رویدادها', 'novin' ),
					'singular_name' => __( 'رویداد', 'novin' ),
					'add_new_item'  => __( 'افزودن رویداد', 'novin' ),
					'edit_item'     => __( 'ویرایش رویداد', 'novin' ),
				),
				'menu_icon'   => 'dashicons-calendar-alt',
				'rewrite'     => array( 'slug' => 'events' ),
				'has_archive' => 'events',
			)
		)
	);

	register_post_type(
		'job',
		array_merge(
			$common,
			array(
				'labels'      => array(
					'name'          => __( 'فرصت‌ها', 'novin' ),
					'singular_name' => __( 'فرصت', 'novin' ),
					'add_new_item'  => __( 'افزودن فرصت', 'novin' ),
					'edit_item'     => __( 'ویرایش فرصت', 'novin' ),
				),
				'menu_icon'   => 'dashicons-businessperson',
				'rewrite'     => array( 'slug' => 'opportunities' ),
				'has_archive' => 'opportunities',
			)
		)
	);

	register_taxonomy(
		'field',
		array( 'post', 'course', 'event', 'job' ),
		array(
			'labels'            => array(
				'name'          => __( 'حوزه‌ها', 'novin' ),
				'singular_name' => __( 'حوزه', 'novin' ),
			),
			'public'            => true,
			'hierarchical'      => true,
			'show_in_rest'      => true,
			'show_admin_column' => true,
			'rewrite'           => array( 'slug' => 'field' ),
		)
	);
}
add_action( 'init', 'novin_register_post_types' );

/**
 * نمایش همهٔ دوره‌ها/رویدادها در آرشیو، بدون صفحه‌بندی پیش‌فرض کوچک.
 *
 * @param WP_Query $query پرس‌وجو.
 */
function novin_archive_query( $query ) {
	if ( is_admin() || ! $query->is_main_query() ) {
		return;
	}
	if ( $query->is_post_type_archive( array( 'course', 'event', 'job' ) ) ) {
		$query->set( 'posts_per_page', 12 );
	}
}
add_action( 'pre_get_posts', 'novin_archive_query' );
