<?php
/**
 * صفحهٔ جزئیات نوشته، دوره، رویداد و فرصت.
 *
 * @package Novin
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();

while ( have_posts() ) :
	the_post();

	$novin_type = get_post_type();
	$novin_meta = novin_card_meta( get_the_ID() );
	?>

	<div class="page-head">
		<div class="container">
			<div class="single__meta">
				<?php foreach ( $novin_meta as $novin_bit ) : ?>
					<span><?php echo esc_html( $novin_bit ); ?></span>
				<?php endforeach; ?>
			</div>
			<h1 class="single__title"><?php the_title(); ?></h1>
		</div>
	</div>

	<div class="single-wrap">
		<div class="container">
			<?php if ( has_post_thumbnail() ) : ?>
				<div class="single__thumb"><?php the_post_thumbnail( 'large' ); ?></div>
			<?php endif; ?>

			<?php novin_fact_list( get_the_ID() ); ?>

			<div class="prose-fa">
				<?php the_content(); ?>
			</div>

			<?php if ( 'course' === $novin_type && function_exists( 'novin_members_course_panel' ) ) : ?>
				<?php novin_members_course_panel( get_the_ID() ); ?>
			<?php endif; ?>

			<?php if ( in_array( $novin_type, array( 'course', 'event', 'job' ), true ) && ! ( 'course' === $novin_type && function_exists( 'novin_members_course_panel' ) ) ) : ?>
				<div class="cta-panel" style="margin-top:2.5rem">
					<h2 style="font-size:1.25rem"><?php esc_html_e( 'علاقه‌مند هستید؟', 'novin' ); ?></h2>
					<p><?php esc_html_e( 'برای هماهنگی ثبت‌نام یا دریافت اطلاعات بیشتر با ما در تماس باشید.', 'novin' ); ?></p>
					<div class="hero__actions">
						<a class="btn btn--navy" href="<?php echo esc_url( home_url( '/contact/' ) ); ?>"><?php esc_html_e( 'تماس با کانون', 'novin' ); ?></a>
					</div>
				</div>
			<?php endif; ?>

			<p style="margin-top:2.5rem">
				<a class="btn btn--ghost" href="<?php echo esc_url( get_post_type_archive_link( $novin_type ) ? get_post_type_archive_link( $novin_type ) : home_url( '/' ) ); ?>">
					<?php esc_html_e( '→ بازگشت به فهرست', 'novin' ); ?>
				</a>
			</p>
		</div>
	</div>

	<?php
endwhile;

get_footer();
