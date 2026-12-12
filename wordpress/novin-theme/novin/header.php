<?php
/**
 * سربرگ سایت.
 *
 * @package Novin
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?>
<!doctype html>
<html <?php language_attributes(); ?> dir="rtl">
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>" />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<link rel="profile" href="https://gmpg.org/xfn/11" />
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="screen-reader-text" href="#main"><?php esc_html_e( 'رفتن به محتوا', 'novin' ); ?></a>

<header class="site-header">
	<div class="container site-header__inner">
		<a class="brand" href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home">
			<span class="brand__mark" aria-hidden="true">✦</span>
			<span>
				<?php echo esc_html( get_bloginfo( 'name' ) ); ?>
				<span class="brand__suffix"><?php esc_html_e( 'بازآفرینی فرهنگ', 'novin' ); ?></span>
			</span>
		</a>

		<nav class="main-nav" id="novin-nav" aria-label="<?php esc_attr_e( 'منوی اصلی', 'novin' ); ?>">
			<?php
			if ( has_nav_menu( 'primary' ) ) {
				wp_nav_menu(
					array(
						'theme_location' => 'primary',
						'container'      => false,
						'depth'          => 1,
					)
				);
			} else {
				$links = array(
					home_url( '/events/' )        => __( 'رویدادها', 'novin' ),
					home_url( '/courses/' )       => __( 'دوره‌ها', 'novin' ),
					home_url( '/opportunities/' ) => __( 'فرصت‌ها', 'novin' ),
					home_url( '/magazine/' )      => __( 'مجله', 'novin' ),
					home_url( '/about/' )         => __( 'دربارهٔ ما', 'novin' ),
					home_url( '/contact/' )       => __( 'تماس', 'novin' ),
				);
				echo '<ul>';
				foreach ( $links as $url => $label ) {
					echo '<li><a href="' . esc_url( $url ) . '">' . esc_html( $label ) . '</a></li>';
				}
				echo '</ul>';
			}
			?>
		</nav>

		<div class="header-actions">
			<?php if ( function_exists( 'novin_members_header_link' ) ) : ?>
				<?php novin_members_header_link(); ?>
			<?php endif; ?>
			<a class="btn btn--gold" href="<?php echo esc_url( home_url( '/intro/' ) ); ?>">
				<?php esc_html_e( 'تجربهٔ سینمایی', 'novin' ); ?>
			</a>
			<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="novin-nav">
				<span class="screen-reader-text"><?php esc_html_e( 'منو', 'novin' ); ?></span>
				<span aria-hidden="true">☰</span>
			</button>
		</div>
	</div>
</header>

<main id="main">
