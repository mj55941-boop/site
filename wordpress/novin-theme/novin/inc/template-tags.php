<?php
/**
 * قطعه‌های نمایشی مشترک.
 *
 * @package Novin
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * سربرگ بخش‌ها.
 *
 * @param string $eyebrow  برچسب بالای عنوان.
 * @param string $title    عنوان.
 * @param string $text     توضیح.
 * @param string $link     نشانی دکمه (اختیاری).
 * @param string $link_txt متن دکمه (اختیاری).
 */
function novin_section_head( $eyebrow, $title, $text = '', $link = '', $link_txt = '' ) {
	echo '<div class="section-head"><div>';
	if ( $eyebrow ) {
		echo '<span class="eyebrow">' . esc_html( $eyebrow ) . '</span>';
	}
	echo '<h2>' . esc_html( $title ) . '</h2>';
	if ( $text ) {
		echo '<p>' . esc_html( $text ) . '</p>';
	}
	echo '</div>';
	if ( $link && $link_txt ) {
		echo '<a class="btn btn--outline" href="' . esc_url( $link ) . '">' . esc_html( $link_txt ) . '</a>';
	}
	echo '</div>';
}

/**
 * مقدار یک فیلد اطلاعاتی.
 *
 * @param int    $post_id شناسه.
 * @param string $key     کلید.
 * @return string
 */
function novin_meta( $post_id, $key ) {
	return (string) get_post_meta( $post_id, $key, true );
}

/**
 * خط اطلاعات کوچک کارت بر اساس نوع محتوا.
 *
 * @param int $post_id شناسه.
 * @return array
 */
function novin_card_meta( $post_id ) {
	$type = get_post_type( $post_id );
	$bits = array();

	if ( 'course' === $type ) {
		$bits[] = novin_meta( $post_id, 'novin_mode' );
		$bits[] = novin_meta( $post_id, 'novin_start' );
		$bits[] = novin_meta( $post_id, 'novin_capacity' );
	} elseif ( 'event' === $type ) {
		$bits[] = novin_meta( $post_id, 'novin_date' );
		$bits[] = novin_meta( $post_id, 'novin_location' );
	} elseif ( 'job' === $type ) {
		$bits[] = novin_meta( $post_id, 'novin_job_type' );
		$bits[] = novin_meta( $post_id, 'novin_location' );
		$bits[] = novin_meta( $post_id, 'novin_deadline' ) ? sprintf( __( 'مهلت: %s', 'novin' ), novin_meta( $post_id, 'novin_deadline' ) ) : '';
	} else {
		$bits[] = get_the_date( '', $post_id );
	}

	return array_values( array_filter( $bits ) );
}

/**
 * کارت محتوا.
 *
 * @param int    $post_id شناسه.
 * @param string $cta     متن پیوند پایانی.
 */
function novin_card( $post_id, $cta = 'بیشتر' ) {
	$permalink = get_permalink( $post_id );
	$title     = get_the_title( $post_id );
	$excerpt   = get_the_excerpt( $post_id );
	$meta      = novin_card_meta( $post_id );
	$demo      = 'job' === get_post_type( $post_id ) && novin_meta( $post_id, 'novin_demo' );
	$price     = 'course' === get_post_type( $post_id ) ? novin_meta( $post_id, 'novin_price' ) : '';
	?>
	<article class="card">
		<a class="card__media" href="<?php echo esc_url( $permalink ); ?>" aria-hidden="true" tabindex="-1">
			<?php if ( has_post_thumbnail( $post_id ) ) : ?>
				<?php echo get_the_post_thumbnail( $post_id, 'novin-card', array( 'loading' => 'lazy' ) ); ?>
			<?php else : ?>
				<span class="card__media--empty">◈</span>
			<?php endif; ?>
			<?php if ( $demo ) : ?>
				<span class="card__badge"><?php esc_html_e( 'محتوای نمونه', 'novin' ); ?></span>
			<?php endif; ?>
		</a>
		<div class="card__body">
			<?php if ( $meta ) : ?>
				<div class="card__meta">
					<?php foreach ( $meta as $bit ) : ?>
						<span><?php echo esc_html( $bit ); ?></span>
					<?php endforeach; ?>
				</div>
			<?php endif; ?>
			<h3 class="card__title"><a href="<?php echo esc_url( $permalink ); ?>"><?php echo esc_html( $title ); ?></a></h3>
			<?php if ( $excerpt ) : ?>
				<p class="card__text"><?php echo esc_html( $excerpt ); ?></p>
			<?php endif; ?>
			<div class="card__foot">
				<span class="card__price"><?php echo esc_html( $price ); ?></span>
				<a class="card__more" href="<?php echo esc_url( $permalink ); ?>"><?php echo esc_html( $cta ); ?></a>
			</div>
		</div>
	</article>
	<?php
}

/**
 * شبکهٔ کارت‌ها برای یک پرس‌وجو.
 *
 * @param WP_Query $query  پرس‌وجو.
 * @param string   $empty  پیام خالی بودن.
 * @param string   $cta    متن پیوند.
 */
function novin_card_grid( $query, $empty, $cta = 'بیشتر' ) {
	if ( ! $query->have_posts() ) {
		echo '<p class="empty-state">' . esc_html( $empty ) . '</p>';
		return;
	}

	echo '<div class="card-grid">';
	while ( $query->have_posts() ) {
		$query->the_post();
		novin_card( get_the_ID(), $cta );
	}
	echo '</div>';
	wp_reset_postdata();
}

/**
 * خط اطلاعات صفحهٔ جزئیات.
 *
 * @param int $post_id شناسه.
 */
function novin_fact_list( $post_id ) {
	$type = get_post_type( $post_id );
	$rows = array();

	if ( 'course' === $type ) {
		$rows = array(
			__( 'شیوهٔ برگزاری', 'novin' ) => novin_meta( $post_id, 'novin_mode' ),
			__( 'تاریخ شروع', 'novin' )    => novin_meta( $post_id, 'novin_start' ),
			__( 'ظرفیت', 'novin' )         => novin_meta( $post_id, 'novin_capacity' ),
			__( 'شهریه', 'novin' )         => novin_meta( $post_id, 'novin_price' ),
		);
	} elseif ( 'event' === $type ) {
		$rows = array(
			__( 'تاریخ برگزاری', 'novin' ) => novin_meta( $post_id, 'novin_date' ),
			__( 'مکان', 'novin' )          => novin_meta( $post_id, 'novin_location' ),
			__( 'ظرفیت', 'novin' )         => novin_meta( $post_id, 'novin_capacity' ),
		);
	} elseif ( 'job' === $type ) {
		$rows = array(
			__( 'نوع فرصت', 'novin' ) => novin_meta( $post_id, 'novin_job_type' ),
			__( 'محل', 'novin' )      => novin_meta( $post_id, 'novin_location' ),
			__( 'مهلت ارسال', 'novin' ) => novin_meta( $post_id, 'novin_deadline' ),
		);
	}

	$rows = array_filter( $rows );
	if ( ! $rows ) {
		return;
	}

	echo '<div class="fact-list">';
	foreach ( $rows as $label => $value ) {
		echo '<div class="fact"><strong>' . esc_html( $label ) . '</strong>' . esc_html( $value ) . '</div>';
	}
	echo '</div>';
}
