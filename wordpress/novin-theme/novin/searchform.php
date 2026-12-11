<?php
/**
 * فرم جست‌وجو.
 *
 * @package Novin
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?>
<form role="search" method="get" class="form-field" action="<?php echo esc_url( home_url( '/' ) ); ?>">
	<label class="screen-reader-text" for="novin-search"><?php esc_html_e( 'جست‌وجو', 'novin' ); ?></label>
	<input id="novin-search" type="search" name="s" value="<?php echo esc_attr( get_search_query() ); ?>" placeholder="<?php esc_attr_e( 'جست‌وجو در سایت…', 'novin' ); ?>" />
	<button class="btn btn--navy" type="submit"><?php esc_html_e( 'جست‌وجو', 'novin' ); ?></button>
</form>
