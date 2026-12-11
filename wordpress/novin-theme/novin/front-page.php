<?php
/**
 * صفحهٔ نخست.
 *
 * @package Novin
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();

$tagline = novin_option( 'novin_tagline' );
$tagline = $tagline ? $tagline : 'از دل تاریخ، به سوی آینده';

$counts = array(
	'course' => wp_count_posts( 'course' )->publish,
	'event'  => wp_count_posts( 'event' )->publish,
	'job'    => wp_count_posts( 'job' )->publish,
);
?>

<section class="hero">
	<div class="container hero__inner">
		<p class="hero__eyebrow">✦ <?php echo esc_html( $tagline ); ?></p>
		<h1 class="hero__title"><?php esc_html_e( 'ایده‌ها را به تجربه تبدیل کن', 'novin' ); ?></h1>
		<p class="hero__lead">
			<?php esc_html_e( 'در کانون نوین، فرصت یادگیری، کشف استعدادها، تجربه فعالیت‌های فرهنگی و ساختن مسیرهای تازه را کنار هم قرار می‌دهیم.', 'novin' ); ?>
		</p>
		<div class="hero__actions">
			<a class="btn btn--gold btn--lg" href="<?php echo esc_url( home_url( '/events/' ) ); ?>"><?php esc_html_e( 'رویدادهای پیش رو', 'novin' ); ?></a>
			<a class="btn btn--lg" href="<?php echo esc_url( home_url( '/intro/' ) ); ?>" style="border:1px solid rgba(246,240,228,.35);color:#F6F0E4"><?php esc_html_e( 'ورود سینمایی', 'novin' ); ?></a>
		</div>
		<div class="hero__stats">
			<div class="hero__stat"><strong><?php echo esc_html( number_format_i18n( $counts['course'] ) ); ?></strong><span><?php esc_html_e( 'دوره و کارگاه', 'novin' ); ?></span></div>
			<div class="hero__stat"><strong><?php echo esc_html( number_format_i18n( $counts['event'] ) ); ?></strong><span><?php esc_html_e( 'رویداد', 'novin' ); ?></span></div>
			<div class="hero__stat"><strong><?php echo esc_html( number_format_i18n( $counts['job'] ) ); ?></strong><span><?php esc_html_e( 'فرصت فعال', 'novin' ); ?></span></div>
		</div>
	</div>
</section>

<section class="section">
	<div class="container">
		<?php
		novin_section_head(
			__( 'رویدادها', 'novin' ),
			__( 'رویدادهای پیش رو', 'novin' ),
			__( 'نشست‌ها، اردوها و برنامه‌های فرهنگی کانون نوین.', 'novin' ),
			home_url( '/events/' ),
			__( 'همهٔ رویدادها', 'novin' )
		);
		novin_card_grid(
			new WP_Query(
				array(
					'post_type'      => 'event',
					'posts_per_page' => 3,
					'no_found_rows'  => true,
				)
			),
			__( 'در حال حاضر رویداد فعالی ثبت نشده است.', 'novin' ),
			__( 'جزئیات رویداد', 'novin' )
		);
		?>
	</div>
</section>

<section class="section section--tint">
	<div class="container">
		<?php
		novin_section_head(
			__( 'آموزش', 'novin' ),
			__( 'دوره‌های تازه', 'novin' ),
			__( 'حضوری، آنلاین و ترکیبی؛ با ظرفیت محدود و ثبت‌نام آنلاین.', 'novin' ),
			home_url( '/courses/' ),
			__( 'همهٔ دوره‌ها', 'novin' )
		);
		novin_card_grid(
			new WP_Query(
				array(
					'post_type'      => 'course',
					'posts_per_page' => 3,
					'no_found_rows'  => true,
				)
			),
			__( 'به‌زودی دوره‌های تازه اعلام می‌شود.', 'novin' ),
			__( 'جزئیات دوره', 'novin' )
		);
		?>
	</div>
</section>

<section class="section">
	<div class="container">
		<?php
		novin_section_head(
			__( 'کار و مهارت', 'novin' ),
			__( 'فرصت‌های تازه', 'novin' ),
			__( 'موقعیت‌های شغلی، کارآموزی، داوطلبی و مهارت‌آموزی.', 'novin' ),
			home_url( '/opportunities/' ),
			__( 'همهٔ فرصت‌ها', 'novin' )
		);
		novin_card_grid(
			new WP_Query(
				array(
					'post_type'      => 'job',
					'posts_per_page' => 3,
					'no_found_rows'  => true,
				)
			),
			__( 'در حال حاضر فرصت فعالی ثبت نشده است.', 'novin' ),
			__( 'جزئیات فرصت', 'novin' )
		);
		?>
	</div>
</section>

<section class="section section--tint">
	<div class="container">
		<?php
		novin_section_head(
			__( 'مجلهٔ نوین', 'novin' ),
			__( 'خواندنی‌های تازه', 'novin' ),
			__( 'یادداشت‌هایی درباره هنر و ادبیات، سواد رسانه‌ای و فرهنگ دیجیتال.', 'novin' ),
			home_url( '/magazine/' ),
			__( 'همهٔ مقاله‌ها', 'novin' )
		);
		novin_card_grid(
			new WP_Query(
				array(
					'post_type'      => 'post',
					'posts_per_page' => 3,
					'no_found_rows'  => true,
				)
			),
			__( 'هنوز نوشته‌ای منتشر نشده است.', 'novin' ),
			__( 'خواندن مقاله', 'novin' )
		);
		?>
	</div>
</section>

<section class="section section--dark">
	<div class="container">
		<div style="max-width:36rem">
			<span class="eyebrow"><?php esc_html_e( 'مشارکت', 'novin' ); ?></span>
			<h2 style="margin-top:.5rem;color:var(--sand-50);font-size:clamp(1.5rem,3vw,2.2rem)"><?php esc_html_e( 'تو هم بخشی از نوین باش', 'novin' ); ?></h2>
			<p style="margin-top:.9rem;font-size:1.02rem;line-height:1.95;color:rgba(246,240,228,.75)">
				<?php esc_html_e( 'کانون نوین با ایده‌ها و اثرهای اعضا ساخته می‌شود؛ پیشنهاد یک رویداد، ارسال نوشته یا اعلام آمادگی برای همکاری.', 'novin' ); ?>
			</p>
		</div>

		<div class="participation-grid">
			<a class="participation-card" href="<?php echo esc_url( home_url( '/submit-idea/' ) ); ?>">
				<span class="glyph" aria-hidden="true">◈</span>
				<h3><?php esc_html_e( 'ارسال ایده', 'novin' ); ?></h3>
				<p><?php esc_html_e( 'ایدهٔ رویداد، کارگاه یا پروژهٔ فرهنگی خود را ثبت کنید.', 'novin' ); ?></p>
				<span class="arrow"><?php esc_html_e( 'شروع کنید ←', 'novin' ); ?></span>
			</a>
			<a class="participation-card" href="<?php echo esc_url( home_url( '/submit-work/' ) ); ?>">
				<span class="glyph" aria-hidden="true">✎</span>
				<h3><?php esc_html_e( 'ارسال اثر', 'novin' ); ?></h3>
				<p><?php esc_html_e( 'نوشته، شعر یا اثر هنری خود را برای بررسی بفرستید.', 'novin' ); ?></p>
				<span class="arrow"><?php esc_html_e( 'شروع کنید ←', 'novin' ); ?></span>
			</a>
			<a class="participation-card" href="<?php echo esc_url( home_url( '/participation/' ) ); ?>">
				<span class="glyph" aria-hidden="true">✦</span>
				<h3><?php esc_html_e( 'همکاری با ما', 'novin' ); ?></h3>
				<p><?php esc_html_e( 'برای نوشتن، عکاسی، طراحی یا آموزش اعلام آمادگی کنید.', 'novin' ); ?></p>
				<span class="arrow"><?php esc_html_e( 'شروع کنید ←', 'novin' ); ?></span>
			</a>
		</div>
	</div>
</section>

<section class="section">
	<div class="container">
		<div class="cta-panel">
			<span class="eyebrow"><?php esc_html_e( 'آغاز مسیر', 'novin' ); ?></span>
			<h2><?php esc_html_e( 'از دل تاریخ، به سوی آینده', 'novin' ); ?></h2>
			<p><?php esc_html_e( 'دوره‌ها و رویدادها را ببینید، ایده بفرستید و بخشی از کانون نوین باشید.', 'novin' ); ?></p>
			<div class="hero__actions">
				<a class="btn btn--navy btn--lg" href="<?php echo esc_url( home_url( '/courses/' ) ); ?>"><?php esc_html_e( 'شروع یادگیری', 'novin' ); ?></a>
				<a class="btn btn--outline btn--lg" href="<?php echo esc_url( home_url( '/about/' ) ); ?>"><?php esc_html_e( 'دربارهٔ نوین', 'novin' ); ?></a>
			</div>
		</div>
	</div>
</section>

<?php
get_footer();
