<?php
/**
 * Template Name: تجربهٔ سینمایی
 * Description: تجربهٔ تمام‌صفحهٔ ورود به تخت جمشید تا کانون نوین.
 *
 * @package Novin
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$novin_intro = get_template_directory_uri() . '/assets/intro/index.html';
$novin_src   = add_query_arg( 'redirect', rawurlencode( home_url( '/' ) ), $novin_intro );
?>
<!doctype html>
<html <?php language_attributes(); ?> dir="rtl">
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>" />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<title><?php echo esc_html( get_the_title() ); ?> — <?php bloginfo( 'name' ); ?></title>
	<style>
		html, body { margin: 0; height: 100%; background: #252525; }
		iframe { display: block; width: 100%; height: 100%; border: 0; }
	</style>
</head>
<body>
	<iframe
		src="<?php echo esc_url( $novin_src ); ?>"
		title="<?php echo esc_attr( get_the_title() ); ?>"
		allow="autoplay; fullscreen"
	></iframe>
</body>
</html>
