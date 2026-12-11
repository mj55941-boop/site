<?php
/**
 * فهرست نوشته‌ها (مجله).
 *
 * @package Novin
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();
?>

<div class="page-head">
	<div class="container">
		<span class="eyebrow"><?php esc_html_e( 'مجلهٔ نوین', 'novin' ); ?></span>
		<h1><?php esc_html_e( 'خواندنی‌های تازه', 'novin' ); ?></h1>
		<p><?php esc_html_e( 'یادداشت‌هایی درباره هنر و ادبیات، سواد رسانه‌ای و فرهنگ دیجیتال.', 'novin' ); ?></p>
	</div>
</div>

<div class="section">
	<div class="container">
		<?php if ( have_posts() ) : ?>
			<div class="card-grid">
				<?php
				while ( have_posts() ) :
					the_post();
					novin_card( get_the_ID(), __( 'خواندن مقاله', 'novin' ) );
				endwhile;
				?>
			</div>

			<?php
			the_posts_pagination(
				array(
					'mid_size'  => 1,
					'prev_text' => __( 'قبلی', 'novin' ),
					'next_text' => __( 'بعدی', 'novin' ),
					'class'     => 'pagination',
				)
			);
			?>
		<?php else : ?>
			<p class="empty-state"><?php esc_html_e( 'هنوز نوشته‌ای منتشر نشده است.', 'novin' ); ?></p>
		<?php endif; ?>
	</div>
</div>

<?php
get_footer();
