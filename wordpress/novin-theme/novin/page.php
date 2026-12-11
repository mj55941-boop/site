<?php
/**
 * برگهٔ ثابت.
 *
 * @package Novin
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();

while ( have_posts() ) :
	the_post();
	?>

	<div class="page-head">
		<div class="container">
			<h1><?php the_title(); ?></h1>
		</div>
	</div>

	<div class="single-wrap">
		<div class="container">
			<?php if ( has_post_thumbnail() ) : ?>
				<div class="single__thumb"><?php the_post_thumbnail( 'large' ); ?></div>
			<?php endif; ?>

			<div class="prose-fa">
				<?php the_content(); ?>
			</div>
		</div>
	</div>

	<?php
endwhile;

get_footer();
