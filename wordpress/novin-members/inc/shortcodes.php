<?php
/**
 * شورت‌کدها و فرم‌های نمایشی.
 *
 * @package NovinMembers
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * پیام‌های بازگشتی.
 *
 * @return array
 */
function novin_members_notice_map() {
	return array(
		'welcome'      => array( 'success', __( 'حساب شما ساخته شد؛ خوش آمدید.', 'novin-members' ) ),
		'login_failed' => array( 'error', __( 'رایانامه یا گذرواژه درست نیست.', 'novin-members' ) ),
		'saved'        => array( 'success', __( 'مشخصات شما به‌روزرسانی شد.', 'novin-members' ) ),
		'sent'         => array( 'success', __( 'اگر این رایانامه در سایت ثبت شده باشد، پیوند تعیین گذرواژهٔ تازه برایتان فرستاده شد.', 'novin-members' ) ),
		'throttled'    => array( 'error', __( 'چندی پیش پیوند بازیابی فرستاده شده است؛ یک دقیقه بعد دوباره تلاش کنید.', 'novin-members' ) ),
		'reset_ok'     => array( 'success', __( 'گذرواژهٔ شما تغییر کرد؛ اکنون با گذرواژهٔ تازه وارد شوید.', 'novin-members' ) ),
		'bad_key'      => array( 'error', __( 'پیوند بازیابی گذرواژه معتبر نیست یا منقضی شده است؛ دوباره درخواست دهید.', 'novin-members' ) ),
	);
}

/**
 * پیام‌های ثبت‌نام دوره.
 *
 * @return array
 */
function novin_members_registration_notice_map() {
	return array(
		'ok'        => array( 'success', __( 'درخواست ثبت‌نام شما ثبت شد؛ نتیجهٔ بررسی را در همین صفحه می‌بینید.', 'novin-members' ) ),
		'full'      => array( 'error', __( 'ظرفیت این دوره تکمیل شده است.', 'novin-members' ) ),
		'duplicate' => array( 'error', __( 'شما پیش‌تر برای این دوره درخواست ثبت کرده‌اید.', 'novin-members' ) ),
		'cancelled' => array( 'success', __( 'درخواست شما لغو شد.', 'novin-members' ) ),
		'error'     => array( 'error', __( 'درخواست ثبت‌نام انجام نشد؛ دوباره تلاش کنید.', 'novin-members' ) ),
	);
}

/**
 * نمایش پیام بازگشت (یک‌بار در هر صفحه).
 */
function novin_members_notices() {
	static $printed = false;

	if ( $printed ) {
		return;
	}

	$notice = isset( $_GET['novin_notice'] ) ? sanitize_key( wp_unslash( $_GET['novin_notice'] ) ) : '';
	$reg    = isset( $_GET['novin_reg'] ) ? sanitize_key( wp_unslash( $_GET['novin_reg'] ) ) : '';
	$error  = isset( $_GET['novin_error'] ) ? sanitize_text_field( wp_unslash( $_GET['novin_error'] ) ) : '';

	$tone    = '';
	$message = '';

	if ( 'error' === $notice ) {
		$tone    = 'error';
		$message = $error ? $error : __( 'درخواست انجام نشد؛ دوباره تلاش کنید.', 'novin-members' );
	} elseif ( $notice ) {
		$map = novin_members_notice_map();
		if ( isset( $map[ $notice ] ) ) {
			list( $tone, $message ) = $map[ $notice ];
		}
	} elseif ( $reg ) {
		$map = novin_members_registration_notice_map();
		if ( isset( $map[ $reg ] ) ) {
			list( $tone, $message ) = $map[ $reg ];
		}
	}

	if ( ! $message ) {
		return;
	}

	$printed = true;

	printf(
		'<div class="novin-members-notice novin-members-notice--%1$s" role="status">%2$s</div>',
		esc_attr( $tone ),
		esc_html( $message )
	);
}

/**
 * قالب جعبهٔ فرم‌ها.
 *
 * @param string $html محتوا.
 * @return string
 */
function novin_members_box( $html ) {
	return '<div class="novin-members">' . $html . '</div>';
}

/**
 * فیلد ورودی فرم.
 *
 * @param array $field مشخصات فیلد.
 */
function novin_members_field( $field ) {
	$id    = isset( $field['id'] ) ? $field['id'] : 'novin-' . $field['name'];
	$type  = isset( $field['type'] ) ? $field['type'] : 'text';
	$class = 'form-field' . ( ! empty( $field['full'] ) ? ' form-field--full' : '' );

	echo '<div class="' . esc_attr( $class ) . '">';
	printf( '<label for="%1$s">%2$s</label>', esc_attr( $id ), esc_html( $field['label'] ) );

	if ( 'textarea' === $type ) {
		printf(
			'<textarea id="%1$s" name="%2$s" rows="3" placeholder="%3$s">%4$s</textarea>',
			esc_attr( $id ),
			esc_attr( $field['name'] ),
			esc_attr( isset( $field['placeholder'] ) ? $field['placeholder'] : '' ),
			esc_textarea( isset( $field['value'] ) ? $field['value'] : '' )
		);
	} else {
		printf(
			'<input id="%1$s" type="%2$s" name="%3$s" value="%4$s" placeholder="%5$s" %6$s %7$s />',
			esc_attr( $id ),
			esc_attr( $type ),
			esc_attr( $field['name'] ),
			esc_attr( isset( $field['value'] ) ? $field['value'] : '' ),
			esc_attr( isset( $field['placeholder'] ) ? $field['placeholder'] : '' ),
			! empty( $field['required'] ) ? 'required' : '',
			! empty( $field['autocomplete'] ) ? 'autocomplete="' . esc_attr( $field['autocomplete'] ) . '"' : ''
		);
	}

	if ( ! empty( $field['hint'] ) ) {
		echo '<span class="novin-members__hint">' . esc_html( $field['hint'] ) . '</span>';
	}

	echo '</div>';
}

/**
 * [novin_register]
 *
 * @return string
 */
function novin_members_register_shortcode() {
	if ( is_user_logged_in() ) {
		return novin_members_box(
			'<p>' . esc_html__( 'شما وارد حساب خود هستید.', 'novin-members' ) . '</p>' .
			'<p><a class="btn btn--navy" href="' . esc_url( novin_members_account_url() ) . '">' . esc_html__( 'رفتن به حساب کاربری', 'novin-members' ) . '</a></p>'
		);
	}

	$name  = isset( $_GET['novin_name'] ) ? sanitize_text_field( wp_unslash( $_GET['novin_name'] ) ) : '';
	$email = isset( $_GET['novin_email'] ) ? sanitize_text_field( wp_unslash( $_GET['novin_email'] ) ) : '';

	ob_start();
	novin_members_notices();
	?>
	<h2 class="novin-members__title"><?php esc_html_e( 'ساختن حساب کاربری', 'novin-members' ); ?></h2>
	<p><?php esc_html_e( 'با عضویت در کانون نوین در دوره‌ها ثبت‌نام می‌کنید و وضعیت درخواست‌هایتان را می‌بینید.', 'novin-members' ); ?></p>

	<form class="novin-members-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
		<input type="hidden" name="action" value="novin_register" />
		<?php wp_nonce_field( 'novin_members_register', 'novin_nonce' ); ?>
		<p class="novin-members-hp" aria-hidden="true"><label>وب‌گاه <input type="text" name="novin_hp" tabindex="-1" autocomplete="off" /></label></p>

		<?php
		novin_members_field(
			array(
				'name'         => 'novin_name',
				'label'        => __( 'نام و نام خانوادگی', 'novin-members' ),
				'value'        => $name,
				'required'     => true,
				'autocomplete' => 'name',
			)
		);
		novin_members_field(
			array(
				'name'         => 'novin_email',
				'label'        => __( 'رایانامه', 'novin-members' ),
				'type'         => 'email',
				'value'        => $email,
				'required'     => true,
				'autocomplete' => 'email',
			)
		);
		novin_members_field(
			array(
				'name'         => 'novin_phone',
				'label'        => __( 'شمارهٔ تماس (اختیاری)', 'novin-members' ),
				'type'         => 'tel',
				'autocomplete' => 'tel',
			)
		);
		novin_members_field(
			array(
				'name'         => 'novin_pass',
				'label'        => __( 'گذرواژه', 'novin-members' ),
				'type'         => 'password',
				'required'     => true,
				'autocomplete' => 'new-password',
				'hint'         => __( 'دست‌کم ۸ نویسه.', 'novin-members' ),
			)
		);
		novin_members_field(
			array(
				'name'         => 'novin_pass2',
				'label'        => __( 'تکرار گذرواژه', 'novin-members' ),
				'type'         => 'password',
				'required'     => true,
				'autocomplete' => 'new-password',
			)
		);
		?>

		<div class="form-field form-field--full">
			<button class="btn btn--navy btn--lg" type="submit"><?php esc_html_e( 'ساختن حساب', 'novin-members' ); ?></button>
		</div>
	</form>

	<p class="novin-members__alt">
		<?php esc_html_e( 'حساب دارید؟', 'novin-members' ); ?>
		<a href="<?php echo esc_url( novin_members_login_url() ); ?>"><?php esc_html_e( 'وارد شوید', 'novin-members' ); ?></a>
	</p>
	<?php
	return novin_members_box( ob_get_clean() );
}
add_shortcode( 'novin_register', 'novin_members_register_shortcode' );

/**
 * [novin_login]
 *
 * @return string
 */
function novin_members_login_shortcode() {
	if ( is_user_logged_in() ) {
		return novin_members_box(
			'<p>' . esc_html__( 'شما وارد حساب خود هستید.', 'novin-members' ) . '</p>' .
			'<p><a class="btn btn--navy" href="' . esc_url( novin_members_account_url() ) . '">' . esc_html__( 'رفتن به حساب کاربری', 'novin-members' ) . '</a></p>'
		);
	}

	$target = isset( $_GET['redirect_to'] ) ? wp_validate_redirect( esc_url_raw( wp_unslash( $_GET['redirect_to'] ) ), '' ) : '';

	ob_start();
	novin_members_notices();
	?>
	<h2 class="novin-members__title"><?php esc_html_e( 'ورود به حساب کاربری', 'novin-members' ); ?></h2>

	<form class="novin-members-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
		<input type="hidden" name="action" value="novin_login" />
		<?php wp_nonce_field( 'novin_members_login', 'novin_nonce' ); ?>
		<input type="hidden" name="redirect_to" value="<?php echo esc_url( $target ); ?>" />

		<?php
		novin_members_field(
			array(
				'name'         => 'novin_email',
				'label'        => __( 'رایانامه', 'novin-members' ),
				'type'         => 'email',
				'required'     => true,
				'autocomplete' => 'username',
				'full'         => true,
			)
		);
		novin_members_field(
			array(
				'name'         => 'novin_pass',
				'label'        => __( 'گذرواژه', 'novin-members' ),
				'type'         => 'password',
				'required'     => true,
				'autocomplete' => 'current-password',
				'full'         => true,
			)
		);
		?>

		<div class="form-field form-field--full">
			<button class="btn btn--navy btn--lg" type="submit"><?php esc_html_e( 'ورود', 'novin-members' ); ?></button>
		</div>
	</form>

	<p class="novin-members__alt">
		<a href="<?php echo esc_url( novin_members_lost_password_url() ); ?>"><?php esc_html_e( 'گذرواژه را فراموش کرده‌اید؟', 'novin-members' ); ?></a>
	</p>

	<p class="novin-members__alt">
		<?php esc_html_e( 'حساب ندارید؟', 'novin-members' ); ?>
		<a href="<?php echo esc_url( novin_members_register_url() ); ?>"><?php esc_html_e( 'عضو شوید', 'novin-members' ); ?></a>
	</p>
	<?php
	return novin_members_box( ob_get_clean() );
}
add_shortcode( 'novin_login', 'novin_members_login_shortcode' );

/**
 * [novin_lost_password]
 *
 * @return string
 */
function novin_members_lost_password_shortcode() {
	ob_start();
	novin_members_notices();
	?>
	<h2 class="novin-members__title"><?php esc_html_e( 'بازیابی گذرواژه', 'novin-members' ); ?></h2>
	<p><?php esc_html_e( 'نشانی رایانامهٔ حساب خود را بنویسید تا پیوند تعیین گذرواژهٔ تازه برایتان فرستاده شود.', 'novin-members' ); ?></p>

	<form class="novin-members-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
		<input type="hidden" name="action" value="novin_lost_password" />
		<?php wp_nonce_field( 'novin_members_lost_password', 'novin_nonce' ); ?>

		<?php
		novin_members_field(
			array(
				'name'         => 'novin_email',
				'label'        => __( 'رایانامه', 'novin-members' ),
				'type'         => 'email',
				'required'     => true,
				'autocomplete' => 'email',
				'full'         => true,
			)
		);
		?>

		<div class="form-field form-field--full">
			<button class="btn btn--navy btn--lg" type="submit"><?php esc_html_e( 'فرستادن پیوند بازیابی', 'novin-members' ); ?></button>
		</div>
	</form>

	<p class="novin-members__alt">
		<a href="<?php echo esc_url( novin_members_login_url() ); ?>"><?php esc_html_e( 'بازگشت به ورود', 'novin-members' ); ?></a>
	</p>
	<?php
	return novin_members_box( ob_get_clean() );
}
add_shortcode( 'novin_lost_password', 'novin_members_lost_password_shortcode' );

/**
 * [novin_reset_password]
 *
 * @return string
 */
function novin_members_reset_password_shortcode() {
	$user = novin_members_reset_user();
	$key  = isset( $_GET['key'] ) ? (string) wp_unslash( $_GET['key'] ) : '';

	ob_start();
	novin_members_notices();

	if ( ! $user ) {
		?>
		<h2 class="novin-members__title"><?php esc_html_e( 'تعیین گذرواژهٔ تازه', 'novin-members' ); ?></h2>
		<p><?php esc_html_e( 'این پیوند بازیابی معتبر نیست یا منقضی شده است.', 'novin-members' ); ?></p>
		<p><a class="btn btn--navy" href="<?php echo esc_url( novin_members_lost_password_url() ); ?>"><?php esc_html_e( 'درخواست پیوند تازه', 'novin-members' ); ?></a></p>
		<?php
		return novin_members_box( ob_get_clean() );
	}
	?>
	<h2 class="novin-members__title"><?php esc_html_e( 'تعیین گذرواژهٔ تازه', 'novin-members' ); ?></h2>
	<p>
		<?php
		printf(
			/* translators: 1: نام عضو، 2: رایانامه */
			esc_html__( '%1$s گرامی، گذرواژهٔ تازه‌ای برای حساب %2$s بنویسید.', 'novin-members' ),
			esc_html( $user->display_name ),
			esc_html( $user->user_email )
		);
		?>
	</p>

	<form class="novin-members-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
		<input type="hidden" name="action" value="novin_reset_password" />
		<input type="hidden" name="novin_login" value="<?php echo esc_attr( $user->user_login ); ?>" />
		<input type="hidden" name="novin_key" value="<?php echo esc_attr( $key ); ?>" />
		<?php wp_nonce_field( 'novin_members_reset_password', 'novin_nonce' ); ?>

		<?php
		novin_members_field(
			array(
				'name'         => 'novin_pass',
				'label'        => __( 'گذرواژهٔ تازه', 'novin-members' ),
				'type'         => 'password',
				'required'     => true,
				'autocomplete' => 'new-password',
				'hint'         => __( 'دست‌کم ۸ نویسه.', 'novin-members' ),
			)
		);
		novin_members_field(
			array(
				'name'         => 'novin_pass2',
				'label'        => __( 'تکرار گذرواژهٔ تازه', 'novin-members' ),
				'type'         => 'password',
				'required'     => true,
				'autocomplete' => 'new-password',
			)
		);
		?>

		<div class="form-field form-field--full">
			<button class="btn btn--navy btn--lg" type="submit"><?php esc_html_e( 'ذخیرهٔ گذرواژهٔ تازه', 'novin-members' ); ?></button>
		</div>
	</form>
	<?php
	return novin_members_box( ob_get_clean() );
}
add_shortcode( 'novin_reset_password', 'novin_members_reset_password_shortcode' );

/**
 * جدول ثبت‌نام‌های یک عضو.
 *
 * @param int $user_id شناسهٔ کاربر.
 */
function novin_members_render_registrations( $user_id ) {
	$items = novin_members_user_registrations( $user_id );

	if ( ! $items ) {
		echo '<p class="empty-state">' . esc_html__( 'هنوز در هیچ دوره‌ای ثبت‌نام نکرده‌اید.', 'novin-members' ) . '</p>';
		return;
	}

	echo '<table class="novin-members-table"><thead><tr>';
	echo '<th scope="col">' . esc_html__( 'دوره', 'novin-members' ) . '</th>';
	echo '<th scope="col">' . esc_html__( 'تاریخ درخواست', 'novin-members' ) . '</th>';
	echo '<th scope="col">' . esc_html__( 'وضعیت', 'novin-members' ) . '</th>';
	echo '<th scope="col">' . esc_html__( 'اقدام', 'novin-members' ) . '</th>';
	echo '</tr></thead><tbody>';

	foreach ( $items as $item ) {
		$course_id = (int) get_post_meta( $item->ID, 'novin_course_id', true );
		$course    = $course_id ? get_post( $course_id ) : null;
		$status    = novin_members_status( $item->ID );

		echo '<tr>';

		echo '<td>';
		if ( $course ) {
			printf( '<a href="%1$s">%2$s</a>', esc_url( get_permalink( $course_id ) ), esc_html( $course->post_title ) );
		} else {
			echo '—';
		}
		echo '</td>';

		echo '<td>' . esc_html( novin_members_fa_digits( get_the_date( 'Y/m/d', $item ) ) ) . '</td>';

		printf(
			'<td><span class="novin-badge novin-badge--%1$s">%2$s</span></td>',
			esc_attr( $status ),
			esc_html( novin_members_status_label( $item->ID ) )
		);

		echo '<td>';
		if ( 'pending' === $status ) {
			?>
			<form class="novin-members-inline" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
				<input type="hidden" name="action" value="novin_course_cancel" />
				<input type="hidden" name="registration_id" value="<?php echo esc_attr( $item->ID ); ?>" />
				<?php wp_nonce_field( 'novin_course_cancel_' . $item->ID, 'novin_nonce' ); ?>
				<button class="novin-members-link" type="submit"><?php esc_html_e( 'لغو درخواست', 'novin-members' ); ?></button>
			</form>
			<?php
		} else {
			echo '—';
		}
		echo '</td>';

		echo '</tr>';
	}

	echo '</tbody></table>';
}

/**
 * [novin_account]
 *
 * @return string
 */
function novin_members_account_shortcode() {
	if ( ! is_user_logged_in() ) {
		return novin_members_login_shortcode();
	}

	$user = wp_get_current_user();

	ob_start();
	novin_members_notices();
	?>
	<div class="novin-members__head">
		<div>
			<h2 class="novin-members__title"><?php esc_html_e( 'حساب کاربری', 'novin-members' ); ?></h2>
			<p class="novin-members__sub">
				<?php
				printf(
					/* translators: %s: نام عضو */
					esc_html__( 'خوش آمدید، %s.', 'novin-members' ),
					esc_html( $user->display_name )
				);
				?>
			</p>
		</div>
		<a class="btn btn--ghost" href="<?php echo esc_url( wp_logout_url( home_url( '/' ) ) ); ?>"><?php esc_html_e( 'خروج از حساب', 'novin-members' ); ?></a>
	</div>

	<form class="novin-members-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
		<input type="hidden" name="action" value="novin_profile" />
		<?php wp_nonce_field( 'novin_members_profile', 'novin_nonce' ); ?>

		<?php
		novin_members_field(
			array(
				'name'         => 'novin_name',
				'label'        => __( 'نام و نام خانوادگی', 'novin-members' ),
				'value'        => $user->display_name,
				'required'     => true,
				'autocomplete' => 'name',
			)
		);
		novin_members_field(
			array(
				'name'         => 'novin_phone',
				'label'        => __( 'شمارهٔ تماس', 'novin-members' ),
				'type'         => 'tel',
				'value'        => novin_members_phone( $user->ID ),
				'autocomplete' => 'tel',
			)
		);
		?>

		<div class="form-field form-field--full">
			<p class="novin-members__hint"><?php echo esc_html( sprintf( __( 'رایانامه: %s', 'novin-members' ), $user->user_email ) ); ?></p>
			<button class="btn btn--outline" type="submit"><?php esc_html_e( 'ذخیرهٔ مشخصات', 'novin-members' ); ?></button>
		</div>
	</form>

	<h3 class="novin-members__title novin-members__title--sm"><?php esc_html_e( 'ثبت‌نام‌های من', 'novin-members' ); ?></h3>
	<?php novin_members_render_registrations( $user->ID ); ?>

	<p class="novin-members__alt">
		<a href="<?php echo esc_url( get_post_type_archive_link( 'course' ) ? get_post_type_archive_link( 'course' ) : home_url( '/' ) ); ?>"><?php esc_html_e( 'دیدن دوره‌ها', 'novin-members' ); ?></a>
	</p>
	<?php
	return novin_members_box( ob_get_clean() );
}
add_shortcode( 'novin_account', 'novin_members_account_shortcode' );

/**
 * پنل ثبت‌نام یک دوره.
 *
 * @param int $course_id شناسهٔ دوره.
 * @return string
 */
function novin_members_course_panel_html( $course_id ) {
	static $rendered = array();

	$course_id = (int) $course_id;

	if ( $course_id <= 0 || isset( $rendered[ $course_id ] ) ) {
		return '';
	}

	$rendered[ $course_id ] = true;

	$capacity = novin_members_capacity( $course_id );
	$seats    = novin_members_seats_left( $course_id );

	ob_start();
	echo '<div class="novin-members novin-members-reg" id="novin-register">';
	novin_members_notices();
	echo '<h2 class="novin-members__title">' . esc_html__( 'ثبت‌نام در این دوره', 'novin-members' ) . '</h2>';

	if ( $capacity > 0 && $seats > 0 ) {
		printf(
			'<p class="novin-members-reg__seats">%s</p>',
			esc_html(
				sprintf(
					/* translators: 1: ظرفیت، 2: جای خالی */
					__( 'ظرفیت دوره %1$s نفر است؛ %2$s جای خالی مانده.', 'novin-members' ),
					novin_members_fa_digits( $capacity ),
					novin_members_fa_digits( $seats )
				)
			)
		);
	}

	if ( 0 === $seats ) {
		echo '<p class="novin-members-reg__state">' . esc_html__( 'ظرفیت این دوره تکمیل شده است؛ برای اطلاع از دوره‌های بعدی با کانون در تماس باشید.', 'novin-members' ) . '</p>';
	} elseif ( ! is_user_logged_in() ) {
		echo '<p>' . esc_html__( 'برای ثبت‌نام ابتدا وارد حساب خود شوید یا حساب بسازید.', 'novin-members' ) . '</p>';
		echo '<p class="novin-members-reg__actions">';
		printf(
			'<a class="btn btn--navy" href="%1$s">%2$s</a> ',
			esc_url( add_query_arg( 'redirect_to', get_permalink( $course_id ), novin_members_login_url() ) ),
			esc_html__( 'ورود و ثبت‌نام', 'novin-members' )
		);
		printf(
			'<a class="btn btn--outline" href="%1$s">%2$s</a>',
			esc_url( novin_members_register_url() ),
			esc_html__( 'ساختن حساب', 'novin-members' )
		);
		echo '</p>';
	} else {
		$existing = novin_members_user_registration( get_current_user_id(), $course_id );

		if ( $existing ) {
			printf(
				'<p class="novin-members-reg__state">%1$s <span class="novin-badge novin-badge--%2$s">%3$s</span></p>',
				esc_html__( 'وضعیت درخواست شما:', 'novin-members' ),
				esc_attr( novin_members_status( $existing ) ),
				esc_html( novin_members_status_label( $existing ) )
			);
			printf(
				'<p><a class="novin-members__link" href="%1$s">%2$s</a></p>',
				esc_url( novin_members_account_url() ),
				esc_html__( 'دیدن همهٔ ثبت‌نام‌های من', 'novin-members' )
			);
		} else {
			?>
			<form class="novin-members-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
				<input type="hidden" name="action" value="novin_course_register" />
				<input type="hidden" name="course_id" value="<?php echo esc_attr( $course_id ); ?>" />
				<?php wp_nonce_field( 'novin_course_register_' . $course_id, 'novin_nonce' ); ?>

				<?php
				novin_members_field(
					array(
						'name'        => 'novin_notes',
						'label'       => __( 'یادداشت برای ما (اختیاری)', 'novin-members' ),
						'type'        => 'textarea',
						'placeholder' => __( 'مثلاً سابقهٔ مرتبط یا پرسشی که دارید.', 'novin-members' ),
						'full'        => true,
					)
				);
				?>

				<div class="form-field form-field--full">
					<button class="btn btn--navy btn--lg" type="submit"><?php esc_html_e( 'ثبت درخواست ثبت‌نام', 'novin-members' ); ?></button>
				</div>
			</form>
			<?php
		}
	}

	echo '</div>';

	return ob_get_clean();
}

/**
 * چاپ پنل ثبت‌نام دوره.
 *
 * @param int $course_id شناسهٔ دوره.
 */
function novin_members_course_panel( $course_id ) {
	echo novin_members_course_panel_html( $course_id ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
}
