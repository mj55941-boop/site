<?php
/**
 * کانون نوین — راه‌اندازی قالب.
 *
 * @package Novin
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'NOVIN_VERSION', '1.0.0' );

/**
 * پشتیبانی‌های پایهٔ قالب.
 */
function novin_setup() {
	load_theme_textdomain( 'novin', get_template_directory() . '/languages' );

	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'automatic-feed-links' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'html5', array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script' ) );
	add_theme_support(
		'custom-logo',
		array(
			'height'      => 64,
			'width'       => 64,
			'flex-height' => true,
			'flex-width'  => true,
		)
	);

	register_nav_menus(
		array(
			'primary' => __( 'منوی اصلی', 'novin' ),
			'footer'  => __( 'منوی پاورقی', 'novin' ),
		)
	);

	add_image_size( 'novin-card', 720, 450, true );
}
add_action( 'after_setup_theme', 'novin_setup' );

/**
 * فونت‌ها، استایل و اسکریپت.
 */
function novin_assets() {
	wp_enqueue_style(
		'novin-fonts',
		'https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@400;700&family=Vazirmatn:wght@400;500;700;800&display=swap',
		array(),
		null
	);
	wp_enqueue_style( 'novin-style', get_stylesheet_uri(), array( 'novin-fonts' ), NOVIN_VERSION );
	wp_enqueue_script( 'novin-main', get_template_directory_uri() . '/assets/js/main.js', array(), NOVIN_VERSION, true );
}
add_action( 'wp_enqueue_scripts', 'novin_assets' );

/**
 * طول و پایان خلاصهٔ نوشته‌ها.
 */
function novin_excerpt_length() {
	return 28;
}
add_filter( 'excerpt_length', 'novin_excerpt_length' );

function novin_excerpt_more() {
	return '…';
}
add_filter( 'excerpt_more', 'novin_excerpt_more' );

/**
 * تنظیمات سایت (تماس و شعار) در سفارشی‌ساز.
 */
function novin_customize_register( $wp_customize ) {
	$wp_customize->add_section(
		'novin_site',
		array(
			'title'    => __( 'اطلاعات کانون نوین', 'novin' ),
			'priority' => 30,
		)
	);

	$fields = array(
		'novin_tagline'   => __( 'شعار سایت', 'novin' ),
		'novin_phone'     => __( 'تلفن', 'novin' ),
		'novin_email'     => __( 'رایانامه', 'novin' ),
		'novin_address'   => __( 'نشانی', 'novin' ),
		'novin_instagram' => __( 'نشانی اینستاگرام', 'novin' ),
	);

	foreach ( $fields as $key => $label ) {
		$wp_customize->add_setting(
			$key,
			array(
				'default'           => '',
				'sanitize_callback' => 'sanitize_text_field',
			)
		);
		$wp_customize->add_control(
			$key,
			array(
				'label'   => $label,
				'section' => 'novin_site',
				'type'    => 'text',
			)
		);
	}
}
add_action( 'customize_register', 'novin_customize_register' );

/**
 * مقدار یک تنظیم سفارشی‌ساز.
 *
 * @param string $key نام تنظیم.
 * @return string
 */
function novin_option( $key ) {
	return (string) get_theme_mod( $key, '' );
}

require get_template_directory() . '/inc/cpt.php';
require get_template_directory() . '/inc/meta.php';
require get_template_directory() . '/inc/template-tags.php';
