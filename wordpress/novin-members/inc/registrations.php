<?php
/**
 * ثبت‌نام در دوره‌ها: نوع محتوا، ظرفیت، ثبت درخواست و مدیریت در پیشخوان.
 *
 * @package NovinMembers
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * وضعیت‌های یک درخواست ثبت‌نام.
 *
 * @return array
 */
function novin_members_statuses() {
	return array(
		'pending'  => __( 'در انتظار بررسی', 'novin-members' ),
		'approved' => __( 'تأییدشده', 'novin-members' ),
		'rejected' => __( 'ردشده', 'novin-members' ),
	);
}

/**
 * وضعیت جاری یک درخواست.
 *
 * @param int $registration_id شناسه.
 * @return string
 */
function novin_members_status( $registration_id ) {
	$status = (string) get_post_meta( (int) $registration_id, 'novin_status', true );
	$all    = novin_members_statuses();

	return isset( $all[ $status ] ) ? $status : 'pending';
}

/**
 * برچسب وضعیت.
 *
 * @param int $registration_id شناسه.
 * @return string
 */
function novin_members_status_label( $registration_id ) {
	$statuses = novin_members_statuses();
	$status   = novin_members_status( $registration_id );

	return $statuses[ $status ];
}

/**
 * نوع محتوای «ثبت‌نام»؛ فقط در پیشخوان دیده می‌شود.
 */
function novin_members_register_registration_type() {
	register_post_type(
		'novin_registration',
		array(
			'labels'              => array(
				'name'          => __( 'ثبت‌نام دوره‌ها', 'novin-members' ),
				'singular_name' => __( 'ثبت‌نام', 'novin-members' ),
				'menu_name'     => __( 'ثبت‌نام‌ها', 'novin-members' ),
				'all_items'     => __( 'همهٔ ثبت‌نام‌ها', 'novin-members' ),
				'edit_item'     => __( 'بررسی درخواست ثبت‌نام', 'novin-members' ),
				'search_items'  => __( 'جست‌وجوی ثبت‌نام', 'novin-members' ),
			),
			'public'              => false,
			'publicly_queryable'  => false,
			'exclude_from_search' => true,
			'show_ui'             => true,
			'show_in_menu'        => true,
			'show_in_rest'        => false,
			'menu_position'       => 21,
			'menu_icon'           => 'dashicons-clipboard',
			'supports'            => array( 'title' ),
			'rewrite'             => false,
			'query_var'           => false,
			'capabilities'        => array( 'create_posts' => 'do_not_allow' ),
			'map_meta_cap'        => true,
		)
	);
}
add_action( 'init', 'novin_members_register_registration_type' );

/**
 * ظرفیت دوره (۰ یعنی نامحدود).
 *
 * @param int $course_id شناسهٔ دوره.
 * @return int
 */
function novin_members_capacity( $course_id ) {
	return novin_members_int( get_post_meta( (int) $course_id, 'novin_capacity', true ) );
}

/**
 * شمار درخواست‌های در انتظار و تأییدشدهٔ یک دوره.
 *
 * @param int $course_id شناسهٔ دوره.
 * @return int
 */
function novin_members_registered_count( $course_id ) {
	$query = new WP_Query(
		array(
			'post_type'      => 'novin_registration',
			'post_status'    => 'publish',
			'posts_per_page' => -1,
			'fields'         => 'ids',
			'no_found_rows'  => true,
			'meta_query'     => array(
				array(
					'key'   => 'novin_course_id',
					'value' => (int) $course_id,
				),
				array(
					'key'     => 'novin_status',
					'value'   => array( 'pending', 'approved' ),
					'compare' => 'IN',
				),
			),
		)
	);

	return count( $query->posts );
}

/**
 * جای‌های خالی دوره؛ ‎-1‎ یعنی نامحدود.
 *
 * @param int $course_id شناسهٔ دوره.
 * @return int
 */
function novin_members_seats_left( $course_id ) {
	$capacity = novin_members_capacity( $course_id );

	if ( $capacity <= 0 ) {
		return -1;
	}

	return max( 0, $capacity - novin_members_registered_count( $course_id ) );
}

/**
 * درخواست فعال عضو برای یک دوره (در انتظار یا تأییدشده).
 *
 * @param int $user_id   شناسهٔ کاربر.
 * @param int $course_id شناسهٔ دوره.
 * @return int شناسهٔ درخواست یا ۰.
 */
function novin_members_user_registration( $user_id, $course_id ) {
	$query = new WP_Query(
		array(
			'post_type'      => 'novin_registration',
			'post_status'    => 'publish',
			'posts_per_page' => 1,
			'fields'         => 'ids',
			'no_found_rows'  => true,
			'meta_query'     => array(
				array(
					'key'   => 'novin_user_id',
					'value' => (int) $user_id,
				),
				array(
					'key'   => 'novin_course_id',
					'value' => (int) $course_id,
				),
				array(
					'key'     => 'novin_status',
					'value'   => array( 'pending', 'approved' ),
					'compare' => 'IN',
				),
			),
		)
	);

	return $query->posts ? (int) $query->posts[0] : 0;
}

/**
 * همهٔ درخواست‌های یک عضو.
 *
 * @param int $user_id شناسهٔ کاربر.
 * @return WP_Post[]
 */
function novin_members_user_registrations( $user_id ) {
	return get_posts(
		array(
			'post_type'      => 'novin_registration',
			'post_status'    => 'publish',
			'posts_per_page' => 50,
			'orderby'        => 'date',
			'order'          => 'DESC',
			'meta_key'       => 'novin_user_id',
			'meta_value'     => (int) $user_id,
		)
	);
}

/**
 * ثبت درخواست ثبت‌نام.
 *
 * @param int    $user_id   شناسهٔ کاربر.
 * @param int    $course_id شناسهٔ دوره.
 * @param string $notes     یادداشت عضو.
 * @return int|WP_Error
 */
function novin_members_create_registration( $user_id, $course_id, $notes = '' ) {
	$user   = get_userdata( (int) $user_id );
	$course = get_post( (int) $course_id );

	if ( ! $user ) {
		return new WP_Error( 'novin_no_user', __( 'کاربر پیدا نشد.', 'novin-members' ) );
	}
	if ( ! $course || 'course' !== $course->post_type || 'publish' !== $course->post_status ) {
		return new WP_Error( 'novin_no_course', __( 'این دوره در دسترس نیست.', 'novin-members' ) );
	}
	if ( novin_members_user_registration( $user_id, $course_id ) ) {
		return new WP_Error( 'novin_duplicate', __( 'شما پیش‌تر برای این دوره درخواست ثبت کرده‌اید.', 'novin-members' ) );
	}
	if ( 0 === novin_members_seats_left( $course_id ) ) {
		return new WP_Error( 'novin_full', __( 'ظرفیت این دوره تکمیل شده است.', 'novin-members' ) );
	}

	$registration_id = wp_insert_post(
		array(
			'post_type'    => 'novin_registration',
			'post_status'  => 'publish',
			'post_title'   => sprintf( '%s — %s', $course->post_title, $user->display_name ),
			'post_content' => '',
		),
		true
	);

	if ( is_wp_error( $registration_id ) ) {
		return $registration_id;
	}

	update_post_meta( $registration_id, 'novin_user_id', (int) $user_id );
	update_post_meta( $registration_id, 'novin_course_id', (int) $course_id );
	update_post_meta( $registration_id, 'novin_status', 'pending' );
	update_post_meta( $registration_id, 'novin_notes', sanitize_textarea_field( $notes ) );

	novin_members_notify_new_registration( $registration_id );

	return (int) $registration_id;
}

/**
 * نشانی بازگشت پس از یک درخواست ثبت‌نام.
 *
 * @param int $course_id شناسهٔ دوره.
 * @return string
 */
function novin_members_course_back_url( $course_id ) {
	$permalink = $course_id ? get_permalink( (int) $course_id ) : '';

	return $permalink ? $permalink : home_url( '/' );
}

/**
 * پردازش فرم ثبت‌نام دوره.
 */
function novin_members_handle_course_register() {
	$course_id = isset( $_POST['course_id'] ) ? absint( $_POST['course_id'] ) : 0;
	$back      = novin_members_course_back_url( $course_id );

	if ( ! is_user_logged_in() ) {
		novin_members_redirect( add_query_arg( 'redirect_to', $back, novin_members_login_url() ) );
	}

	novin_members_check_nonce( 'novin_course_register_' . $course_id, $back );

	$notes  = isset( $_POST['novin_notes'] ) ? sanitize_textarea_field( wp_unslash( $_POST['novin_notes'] ) ) : '';
	$result = novin_members_create_registration( get_current_user_id(), $course_id, $notes );

	if ( is_wp_error( $result ) ) {
		$codes = array( 'novin_full', 'novin_duplicate' );
		$code  = in_array( $result->get_error_code(), $codes, true ) ? str_replace( 'novin_', '', $result->get_error_code() ) : 'error';

		novin_members_redirect( $back, array( 'novin_reg' => $code ) );
	}

	novin_members_redirect( $back, array( 'novin_reg' => 'ok' ) );
}
add_action( 'admin_post_novin_course_register', 'novin_members_handle_course_register' );
add_action( 'admin_post_nopriv_novin_course_register', 'novin_members_handle_course_register' );

/**
 * لغو درخواست در انتظار توسط خود عضو.
 */
function novin_members_handle_course_cancel() {
	if ( ! is_user_logged_in() ) {
		novin_members_redirect( novin_members_login_url() );
	}

	$registration_id = isset( $_POST['registration_id'] ) ? absint( $_POST['registration_id'] ) : 0;
	$registration    = get_post( $registration_id );
	$back            = novin_members_account_url();

	if ( ! $registration || 'novin_registration' !== $registration->post_type ) {
		novin_members_redirect( $back );
	}

	novin_members_check_nonce( 'novin_course_cancel_' . $registration_id, $back );

	$owner = (int) get_post_meta( $registration_id, 'novin_user_id', true );

	if ( $owner !== get_current_user_id() || 'pending' !== novin_members_status( $registration_id ) ) {
		novin_members_redirect( $back );
	}

	wp_delete_post( $registration_id, true );

	novin_members_redirect( $back, array( 'novin_reg' => 'cancelled' ) );
}
add_action( 'admin_post_novin_course_cancel', 'novin_members_handle_course_cancel' );

/**
 * ستون‌های فهرست درخواست‌ها در پیشخوان.
 *
 * @param array $columns ستون‌ها.
 * @return array
 */
function novin_members_registration_columns( $columns ) {
	$new = array();

	foreach ( $columns as $key => $label ) {
		$new[ $key ] = $label;
		if ( 'title' === $key ) {
			$new['novin_member'] = __( 'عضو', 'novin-members' );
			$new['novin_course'] = __( 'دوره', 'novin-members' );
			$new['novin_status'] = __( 'وضعیت', 'novin-members' );
		}
	}

	return $new;
}
add_filter( 'manage_novin_registration_posts_columns', 'novin_members_registration_columns' );

/**
 * محتوای ستون‌ها.
 *
 * @param string $column  نام ستون.
 * @param int    $post_id شناسه.
 */
function novin_members_registration_column( $column, $post_id ) {
	if ( 'novin_member' === $column ) {
		$user = get_userdata( (int) get_post_meta( $post_id, 'novin_user_id', true ) );

		if ( ! $user ) {
			echo '—';
			return;
		}

		printf(
			'<strong><a href="%1$s">%2$s</a></strong><br><span>%3$s</span>',
			esc_url( get_edit_user_link( $user->ID ) ),
			esc_html( $user->display_name ),
			esc_html( $user->user_email )
		);
		return;
	}

	if ( 'novin_course' === $column ) {
		$course_id = (int) get_post_meta( $post_id, 'novin_course_id', true );
		$course    = $course_id ? get_post( $course_id ) : null;

		if ( ! $course ) {
			echo '—';
			return;
		}

		printf(
			'<a href="%1$s">%2$s</a>',
			esc_url( get_edit_post_link( $course_id ) ),
			esc_html( $course->post_title )
		);
		return;
	}

	if ( 'novin_status' === $column ) {
		$status = novin_members_status( $post_id );
		printf(
			'<span class="novin-status novin-status--%1$s">%2$s</span>',
			esc_attr( $status ),
			esc_html( novin_members_status_label( $post_id ) )
		);
	}
}
add_action( 'manage_novin_registration_posts_custom_column', 'novin_members_registration_column', 10, 2 );

/**
 * جعبهٔ بررسی درخواست.
 */
function novin_members_add_registration_meta_box() {
	add_meta_box( 'novin_registration_box', __( 'اطلاعات درخواست', 'novin-members' ), 'novin_members_registration_meta_box', 'novin_registration', 'normal', 'high' );
}
add_action( 'add_meta_boxes', 'novin_members_add_registration_meta_box' );

/**
 * نمایش جعبهٔ بررسی.
 *
 * @param WP_Post $post درخواست.
 */
function novin_members_registration_meta_box( $post ) {
	$user_id   = (int) get_post_meta( $post->ID, 'novin_user_id', true );
	$course_id = (int) get_post_meta( $post->ID, 'novin_course_id', true );
	$user      = $user_id ? get_userdata( $user_id ) : null;
	$course    = $course_id ? get_post( $course_id ) : null;
	$notes     = (string) get_post_meta( $post->ID, 'novin_notes', true );
	$status    = novin_members_status( $post->ID );

	wp_nonce_field( 'novin_save_registration', 'novin_registration_nonce' );

	echo '<table class="form-table" role="presentation"><tbody>';

	echo '<tr><th scope="row">' . esc_html__( 'عضو', 'novin-members' ) . '</th><td>';
	if ( $user ) {
		printf(
			'<a href="%1$s">%2$s</a><br><span>%3$s</span>',
			esc_url( get_edit_user_link( $user->ID ) ),
			esc_html( $user->display_name ),
			esc_html( $user->user_email )
		);
		$phone = novin_members_phone( $user->ID );
		if ( $phone ) {
			echo '<br><span dir="ltr">' . esc_html( $phone ) . '</span>';
		}
	} else {
		echo '—';
	}
	echo '</td></tr>';

	echo '<tr><th scope="row">' . esc_html__( 'دوره', 'novin-members' ) . '</th><td>';
	if ( $course ) {
		printf(
			'<a href="%1$s">%2$s</a>',
			esc_url( get_edit_post_link( $course->ID ) ),
			esc_html( $course->post_title )
		);
	} else {
		echo '—';
	}
	echo '</td></tr>';

	echo '<tr><th scope="row"><label for="novin_status">' . esc_html__( 'وضعیت', 'novin-members' ) . '</label></th><td><select id="novin_status" name="novin_status">';
	foreach ( novin_members_statuses() as $key => $label ) {
		printf(
			'<option value="%1$s" %2$s>%3$s</option>',
			esc_attr( $key ),
			selected( $status, $key, false ),
			esc_html( $label )
		);
	}
	echo '</select>';
	echo '<p class="description">' . esc_html__( 'با تغییر وضعیت به «تأییدشده» یا «ردشده»، نتیجه به رایانامهٔ عضو فرستاده می‌شود.', 'novin-members' ) . '</p>';
	echo '</td></tr>';

	echo '<tr><th scope="row">' . esc_html__( 'یادداشت عضو', 'novin-members' ) . '</th><td>';
	echo $notes ? '<p>' . esc_html( $notes ) . '</p>' : '—';
	echo '</td></tr>';

	echo '</tbody></table>';
}

/**
 * ذخیرهٔ وضعیت درخواست.
 *
 * @param int $post_id شناسه.
 */
function novin_members_save_registration( $post_id ) {
	if ( ! isset( $_POST['novin_registration_nonce'] ) || ! wp_verify_nonce( sanitize_key( wp_unslash( $_POST['novin_registration_nonce'] ) ), 'novin_save_registration' ) ) {
		return;
	}
	if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
		return;
	}
	if ( ! current_user_can( 'edit_post', $post_id ) ) {
		return;
	}

	$status   = isset( $_POST['novin_status'] ) ? sanitize_key( wp_unslash( $_POST['novin_status'] ) ) : '';
	$statuses = novin_members_statuses();
	$previous = novin_members_status( $post_id );

	if ( isset( $statuses[ $status ] ) ) {
		update_post_meta( $post_id, 'novin_status', $status );

		if ( $status !== $previous ) {
			novin_members_notify_status_change( $post_id, $status );
		}
	}
}
add_action( 'save_post_novin_registration', 'novin_members_save_registration' );
