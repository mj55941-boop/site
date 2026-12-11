<?php
/**
 * پاورقی سایت.
 *
 * @package Novin
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?>
</main>

<footer class="site-footer">
	<div class="container">
		<div class="footer-grid">
			<div>
				<a class="brand" href="<?php echo esc_url( home_url( '/' ) ); ?>">
					<span class="brand__mark" aria-hidden="true">✦</span>
					<span><?php echo esc_html( get_bloginfo( 'name' ) ); ?></span>
				</a>
				<p style="margin-top:1rem;font-size:.9rem;line-height:1.9;max-width:28rem">
					<?php
					$tagline = novin_option( 'novin_tagline' );
					echo esc_html( $tagline ? $tagline : get_bloginfo( 'description' ) );
					?>
				</p>
			</div>

			<div>
				<h4><?php esc_html_e( 'دسترسی سریع', 'novin' ); ?></h4>
				<?php
				if ( has_nav_menu( 'footer' ) ) {
					wp_nav_menu(
						array(
							'theme_location' => 'footer',
							'container'      => false,
							'depth'          => 1,
						)
					);
				} else {
					echo '<ul>';
					printf( '<li><a href="%s">%s</a></li>', esc_url( home_url( '/courses/' ) ), esc_html__( 'دوره‌ها', 'novin' ) );
					printf( '<li><a href="%s">%s</a></li>', esc_url( home_url( '/events/' ) ), esc_html__( 'رویدادها', 'novin' ) );
					printf( '<li><a href="%s">%s</a></li>', esc_url( home_url( '/opportunities/' ) ), esc_html__( 'فرصت‌ها', 'novin' ) );
					printf( '<li><a href="%s">%s</a></li>', esc_url( home_url( '/magazine/' ) ), esc_html__( 'مجله', 'novin' ) );
					echo '</ul>';
				}
				?>
			</div>

			<div>
				<h4><?php esc_html_e( 'تماس با ما', 'novin' ); ?></h4>
				<ul>
					<?php if ( novin_option( 'novin_phone' ) ) : ?>
						<li><a href="tel:<?php echo esc_attr( novin_option( 'novin_phone' ) ); ?>"><?php echo esc_html( novin_option( 'novin_phone' ) ); ?></a></li>
					<?php endif; ?>
					<?php if ( novin_option( 'novin_email' ) ) : ?>
						<li><a href="mailto:<?php echo esc_attr( novin_option( 'novin_email' ) ); ?>"><?php echo esc_html( novin_option( 'novin_email' ) ); ?></a></li>
					<?php endif; ?>
					<?php if ( novin_option( 'novin_address' ) ) : ?>
						<li><?php echo esc_html( novin_option( 'novin_address' ) ); ?></li>
					<?php endif; ?>
					<?php if ( novin_option( 'novin_instagram' ) ) : ?>
						<li><a href="<?php echo esc_url( novin_option( 'novin_instagram' ) ); ?>" rel="noopener"><?php esc_html_e( 'اینستاگرام', 'novin' ); ?></a></li>
					<?php endif; ?>
				</ul>
				<p style="margin-top:1rem;font-size:.78rem;color:rgba(246,240,228,.45)">
					<?php esc_html_e( 'اطلاعات تماس را در سفارشی‌ساز ← اطلاعات کانون نوین تکمیل کنید.', 'novin' ); ?>
				</p>
			</div>
		</div>

		<p class="footer-note">
			<?php
			printf(
				/* translators: %s: current year. */
				esc_html__( '© %s کانون نوین — همهٔ حقوق محفوظ است.', 'novin' ),
				esc_html( wp_date( 'Y' ) )
			);
			?>
		</p>
	</div>
</footer>

<?php wp_footer(); ?>
</body>
</html>
