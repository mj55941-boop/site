<?php
/**
 * صفحهٔ پیدا نشد.
 *
 * @package Novin
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();
?>

<div class="section">
	<div class="container" style="max-width:640px;text-align:center">
		<span class="eyebrow">۴۰۴</span>
		<h1 style="margin-top:.5rem;font-size:clamp(1.8rem,4vw,2.6rem)"><?php esc_html_e( 'این صفحه پیدا نشد', 'novin' ); ?></h1>
		<p style="margin-top:.9rem;color:rgba(27,29,33,.65)">
			<?php esc_html_e( 'نشانی تغییر کرده یا صفحه حذف شده است. از این‌جا ادامه دهید:', 'novin' ); ?>
		</p>
		<div class="hero__actions" style="justify-content:center;margin-top:1.5rem">
			<a class="btn btn--navy" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'صفحهٔ نخست', 'novin' ); ?></a>
			<a class="btn btn--outline" href="<?php echo esc_url( home_url( '/courses/' ) ); ?>"><?php esc_html_e( 'دوره‌ها', 'novin' ); ?></a>
			<a class="btn btn--outline" href="<?php echo esc_url( home_url( '/events/' ) ); ?>"><?php esc_html_e( 'رویدادها', 'novin' ); ?></a>
		</div>
	</div>
</div>

<?php
get_footer();
