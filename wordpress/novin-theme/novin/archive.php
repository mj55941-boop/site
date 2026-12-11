<?php
/**
 * آرشیو دوره‌ها، رویدادها، فرصت‌ها و دسته‌ها.
 *
 * @package Novin
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();

$novin_title = get_the_archive_title();
$novin_text  = get_the_archive_description();
$novin_cta   = __( 'بیشتر', 'novin' );

if ( is_post_type_archive() ) {
	$novin_type = get_query_var( 'post_type' );
	$novin_type = is_array( $novin_type ) ? reset( $novin_type ) : $novin_type;
	$novin_obj  = get_post_type_object( $novin_type );

	if ( $novin_obj ) {
		$novin_title = $novin_obj->labels->name;
	}

	$novin_map = array(
		'course' => array( __( 'حضوری، آنلاین و ترکیبی؛ با ظرفیت محدود.', 'novin' ), __( 'جزئیات دوره', 'novin' ) ),
		'event'  => array( __( 'نشست‌ها، اردوها و برنامه‌های فرهنگی کانون نوین.', 'novin' ), __( 'جزئیات رویداد', 'novin' ) ),
		'job'    => array( __( 'موقعیت‌های شغلی، کارآموزی، داوطلبی و مهارت‌آموزی.', 'novin' ), __( 'جزئیات فرصت', 'novin' ) ),
	);

	if ( isset( $novin_map[ $novin_type ] ) ) {
		$novin_text = $novin_map[ $novin_type ][0];
		$novin_cta  = $novin_map[ $novin_type ][1];
	}
}
?>

<div class="page-head">
	<div class="container">
		<h1><?php echo esc_html( wp_strip_all_tags( $novin_title ) ); ?></h1>
		<?php if ( $novin_text ) : ?>
			<p><?php echo esc_html( wp_strip_all_tags( $novin_text ) ); ?></p>
		<?php endif; ?>
	</div>
</div>

<div class="section">
	<div class="container">
		<?php if ( have_posts() ) : ?>
			<div class="card-grid">
				<?php
				while ( have_posts() ) :
					the_post();
					novin_card( get_the_ID(), $novin_cta );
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
			<p class="empty-state"><?php esc_html_e( 'هنوز موردی در این بخش ثبت نشده است.', 'novin' ); ?></p>
		<?php endif; ?>
	</div>
</div>

<?php
get_footer();
