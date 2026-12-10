<?php
/**
 * Plugin Name: کانون نوین — تجربهٔ سینمایی
 * Description: تجربهٔ سینمایی ورود به تخت جمشید برای کانون نوین. با شورت‌کد [novin_intro] در هر برگه یا نوشته‌ای نمایش داده می‌شود.
 * Version: 1.0.0
 * Author: کانون نوین
 * Text Domain: novin-intro
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * نشانی صفحهٔ مستقل تجربه.
 */
function novin_intro_page_url() {
	return plugin_dir_url( __FILE__ ) . 'assets/index.html';
}

/**
 * [novin_intro redirect="https://example.com/" height="100vh"]
 */
add_shortcode(
	'novin_intro',
	function ( $atts ) {
		$atts = shortcode_atts(
			array(
				'redirect' => home_url( '/' ),
				'height'   => '100vh',
			),
			$atts,
			'novin_intro'
		);

		$src = add_query_arg( 'redirect', rawurlencode( $atts['redirect'] ), novin_intro_page_url() );

		return sprintf(
			'<div class="novin-intro-embed" style="position:relative;width:100%%;height:%1$s;min-height:100vh;overflow:hidden;background:#252525"><iframe src="%2$s" title="%3$s" style="position:absolute;inset:0;width:100%%;height:100%%;border:0" allow="autoplay; fullscreen" loading="lazy"></iframe></div>',
			esc_attr( $atts['height'] ),
			esc_url( $src ),
			esc_attr__( 'تجربهٔ سینمایی کانون نوین', 'novin-intro' )
		);
	}
);
