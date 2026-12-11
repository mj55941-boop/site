<?php
/**
 * فیلدهای اطلاعاتی دوره، رویداد و فرصت.
 *
 * @package Novin
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * تعریف فیلدها برای هر نوع محتوا.
 *
 * @return array
 */
function novin_meta_config() {
	return array(
		'course' => array(
			'title'  => __( 'اطلاعات دوره', 'novin' ),
			'fields' => array(
				'novin_mode'     => array( 'label' => __( 'شیوهٔ برگزاری', 'novin' ), 'type' => 'select', 'options' => array( 'حضوری', 'آنلاین', 'ترکیبی' ) ),
				'novin_start'    => array( 'label' => __( 'تاریخ شروع', 'novin' ), 'type' => 'text', 'placeholder' => 'مثلاً ۱۵ بهمن' ),
				'novin_price'    => array( 'label' => __( 'شهریه', 'novin' ), 'type' => 'text', 'placeholder' => 'مثلاً ۱٬۲۰۰٬۰۰۰ تومان' ),
				'novin_capacity' => array( 'label' => __( 'ظرفیت', 'novin' ), 'type' => 'text', 'placeholder' => 'مثلاً ۲۰ نفر' ),
			),
		),
		'event'  => array(
			'title'  => __( 'اطلاعات رویداد', 'novin' ),
			'fields' => array(
				'novin_date'     => array( 'label' => __( 'تاریخ برگزاری', 'novin' ), 'type' => 'text', 'placeholder' => 'مثلاً ۲۲ بهمن، ساعت ۱۸' ),
				'novin_location' => array( 'label' => __( 'مکان', 'novin' ), 'type' => 'text' ),
				'novin_capacity' => array( 'label' => __( 'ظرفیت', 'novin' ), 'type' => 'text' ),
			),
		),
		'job'    => array(
			'title'  => __( 'اطلاعات فرصت', 'novin' ),
			'fields' => array(
				'novin_job_type' => array( 'label' => __( 'نوع فرصت', 'novin' ), 'type' => 'select', 'options' => array( 'موقعیت شغلی', 'کارآموزی', 'داوطلبی', 'مهارت‌آموزی' ) ),
				'novin_location' => array( 'label' => __( 'محل', 'novin' ), 'type' => 'text' ),
				'novin_deadline' => array( 'label' => __( 'مهلت ارسال', 'novin' ), 'type' => 'text' ),
				'novin_demo'     => array( 'label' => __( 'نمونه است (برچسب «محتوای نمونه»)', 'novin' ), 'type' => 'checkbox' ),
			),
		),
	);
}

/**
 * افزودن جعبهٔ اطلاعات به صفحهٔ ویرایش.
 */
function novin_add_meta_boxes() {
	foreach ( novin_meta_config() as $type => $box ) {
		add_meta_box( 'novin_' . $type . '_meta', $box['title'], 'novin_render_meta_box', $type, 'normal', 'high' );
	}
}
add_action( 'add_meta_boxes', 'novin_add_meta_boxes' );

/**
 * نمایش جعبهٔ اطلاعات.
 *
 * @param WP_Post $post نوشتهٔ جاری.
 */
function novin_render_meta_box( $post ) {
	$config = novin_meta_config();
	if ( ! isset( $config[ $post->post_type ] ) ) {
		return;
	}

	wp_nonce_field( 'novin_save_meta', 'novin_meta_nonce' );

	echo '<div style="display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">';
	foreach ( $config[ $post->post_type ]['fields'] as $key => $field ) {
		$value = get_post_meta( $post->ID, $key, true );
		echo '<p style="margin:0"><label for="' . esc_attr( $key ) . '" style="display:block;font-weight:600;margin-bottom:4px">' . esc_html( $field['label'] ) . '</label>';

		if ( 'select' === $field['type'] ) {
			echo '<select id="' . esc_attr( $key ) . '" name="' . esc_attr( $key ) . '" style="width:100%">';
			echo '<option value="">' . esc_html__( '— انتخاب کنید —', 'novin' ) . '</option>';
			foreach ( $field['options'] as $option ) {
				printf(
					'<option value="%1$s" %2$s>%1$s</option>',
					esc_attr( $option ),
					selected( $value, $option, false )
				);
			}
			echo '</select>';
		} elseif ( 'checkbox' === $field['type'] ) {
			printf(
				'<input type="checkbox" id="%1$s" name="%1$s" value="1" %2$s />',
				esc_attr( $key ),
				checked( $value, '1', false )
			);
		} else {
			printf(
				'<input type="text" id="%1$s" name="%1$s" value="%2$s" placeholder="%3$s" style="width:100%%" />',
				esc_attr( $key ),
				esc_attr( $value ),
				esc_attr( isset( $field['placeholder'] ) ? $field['placeholder'] : '' )
			);
		}
		echo '</p>';
	}
	echo '</div>';
}

/**
 * ذخیرهٔ اطلاعات.
 *
 * @param int $post_id شناسهٔ نوشته.
 */
function novin_save_meta( $post_id ) {
	if ( ! isset( $_POST['novin_meta_nonce'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['novin_meta_nonce'] ) ), 'novin_save_meta' ) ) {
		return;
	}
	if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
		return;
	}
	if ( ! current_user_can( 'edit_post', $post_id ) ) {
		return;
	}

	$config = novin_meta_config();
	$type   = get_post_type( $post_id );
	if ( ! isset( $config[ $type ] ) ) {
		return;
	}

	foreach ( $config[ $type ]['fields'] as $key => $field ) {
		if ( 'checkbox' === $field['type'] ) {
			$value = isset( $_POST[ $key ] ) ? '1' : '';
		} else {
			$value = isset( $_POST[ $key ] ) ? sanitize_text_field( wp_unslash( $_POST[ $key ] ) ) : '';
		}

		if ( '' === $value ) {
			delete_post_meta( $post_id, $key );
		} else {
			update_post_meta( $post_id, $key, $value );
		}
	}
}
add_action( 'save_post', 'novin_save_meta' );
