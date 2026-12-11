<?php
/**
 * نتایج جست‌وجو.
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
		<h1>
			<?php
			printf(
				/* translators: %s: search query. */
				esc_html__( 'نتایج جست‌وجو برای «%s»', 'novin' ),
				esc_html( get_search_query() )
			);
			?>
		</h1>
	</div>
</div>

<div class="section">
	<div class="container">
		<?php if ( have_posts() ) : ?>
			<div class="card-grid">
				<?php
				while ( have_posts() ) :
					the_post();
					novin_card( get_the_ID(), __( 'مشاهده', 'novin' ) );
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
			<p class="empty-state"><?php esc_html_e( 'چیزی پیدا نشد. عبارت دیگری را امتحان کنید.', 'novin' ); ?></p>
			<div style="max-width:32rem;margin:1.5rem auto 0"><?php get_search_form(); ?></div>
		<?php endif; ?>
	</div>
</div>

<?php
get_footer();
