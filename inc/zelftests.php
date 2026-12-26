<?php
/**
 * Zelftests: overzicht (/test-jezelf/), losse tests, rapportpagina en opt-in.
 *
 * Werking per test: korte uitslag op het scherm -> opt-in (naam, e-mail, toestemming) ->
 * de site mailt een persoonlijke link naar het volledige rapport (/rapport/?t=&d=&n=) ->
 * en meldt de deelnemer aan bij MailerLite (groep "Test jezelf"), als die koppeling is ingesteld.
 * De antwoorden zitten in de link zelf; de site slaat geen testresultaten op.
 *
 * MailerLite instellen: wp-admin -> Instellingen -> Test jezelf (API-sleutel), of in wp-config.php:
 *   define( 'RX_ML_API_KEY', '...' );     // API-sleutel van het Rexendaal-account
 *   define( 'RX_ML_GROUP_ID', '...' );    // id van de groep "Test jezelf"
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function rx_zt_tests() {
	return array(
		'energiemeter' => array(
			'title' => 'Energiemeter', 'page' => 'energiemeter', 'js' => 'zt-energiemeter.js', 'color' => '#c4553a',
			'q' => 'Hoe gaat het nu?', 'meta' => array( '16 stellingen', '± 4 minuten' ),
			'desc' => 'Wat kost je werk en je privéleven aan energie, en wat levert het je op? Ontdek of je reserves opbouwt of erop inteert.',
			'icon' => '<rect x="6" y="18" width="46" height="28" rx="6" fill="none" stroke="#c4553a" stroke-width="4"/><rect x="52" y="26" width="6" height="12" rx="2" fill="#c4553a"/><rect x="12" y="24" width="14" height="16" rx="2" fill="#2e7d5b"/><rect x="28" y="24" width="10" height="16" rx="2" fill="#f2c2b5"/>',
		),
		'werkgeluk' => array(
			'title' => 'Werkgeluk-test', 'page' => 'werkgeluk-test', 'js' => '', 'color' => '#0b4f5c',
			'q' => 'Past je werk bij jou?', 'meta' => array( '3 korte rondes', '± 8 minuten' ),
			'desc' => 'Wat heb jij nodig in je werk, waar schuurt het, en hoe staat de ruil tussen jou en je werk ervoor?',
			'icon' => '<circle cx="24" cy="32" r="15" fill="none" stroke="#0b4f5c" stroke-width="4"/><circle cx="40" cy="32" r="15" fill="none" stroke="#127a8a" stroke-width="4"/><path d="M32 19.3a15 15 0 0 1 0 25.4a15 15 0 0 1 0-25.4z" fill="#e8641b"/>',
		),
		'push-pull' => array(
			'title' => 'Push & pull', 'page' => 'push-pull', 'js' => 'zt-push-pull.js', 'color' => '#2e7d5b',
			'q' => 'Blijven of gaan?', 'meta' => array( '40 kaarten', '± 8 minuten' ),
			'desc' => 'Een kaartentest met 40 factoren. Wat duwt je weg naar een andere baan, en wat trekt je terug?',
			'icon' => '<path d="M30 32H8m0 0 8-8m-8 8 8 8" fill="none" stroke="#c4553a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 32h22m0 0-8-8m8 8-8 8" fill="none" stroke="#2e7d5b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="32" r="5" fill="#0f2e35"/>',
		),
		'ikigai' => array(
			'title' => 'Ikigai-generator', 'page' => 'ikigai', 'js' => 'zt-ikigai.js', 'color' => '#3a78b5',
			'q' => 'Waar wil je naartoe?', 'meta' => array( '4 cirkels', '± 15 minuten' ),
			'desc' => 'Breng in kaart wat je graag doet, waar je goed in bent, wat de wereld nodig heeft en waarvoor je betaald kunt worden.',
			'icon' => '<circle cx="32" cy="22" r="13" fill="#d0607a" fill-opacity=".25" stroke="#d0607a" stroke-width="3"/><circle cx="22" cy="32" r="13" fill="#3a78b5" fill-opacity=".25" stroke="#3a78b5" stroke-width="3"/><circle cx="42" cy="32" r="13" fill="#2e8b62" fill-opacity=".25" stroke="#2e8b62" stroke-width="3"/><circle cx="32" cy="42" r="13" fill="#d08a2c" fill-opacity=".25" stroke="#d08a2c" stroke-width="3"/>',
		),
		'teamtest' => array(
			'title' => 'Teamtest', 'page' => 'teamtest', 'js' => 'zt-teamtest.js', 'color' => '#0f2e35',
			'q' => 'Voor leidinggevenden', 'meta' => array( '21 vragen', '± 6 minuten' ),
			'group' => '206455482711279430', // MailerLite-groep "Teamtest" (eigen mailreeks)
			'desc' => 'Hoe staat jouw team ervoor op 7 kenmerken van een sterk team? En wat ziet de koffieautomaat dat jij misschien mist?',
			'icon' => '<circle cx="20" cy="24" r="7" fill="#9fd4db"/><circle cx="44" cy="24" r="7" fill="#9fd4db"/><circle cx="32" cy="20" r="8" fill="#e8641b"/><path d="M8 46c1-7 6-11 12-11s11 4 12 11M32 46c1-7 6-11 12-11s11 4 12 11" fill="none" stroke="#9fd4db" stroke-width="4" stroke-linecap="round"/><path d="M19 44c1-8 7-13 13-13s12 5 13 13" fill="none" stroke="#e8641b" stroke-width="4" stroke-linecap="round"/>',
		),
	);
}

/* Het jaartal in "Haalt jouw team [jaar]?": vanaf oktober het volgende jaar */
function rx_zt_teamjaar() {
	$y = (int) current_time( 'Y' );
	return (int) current_time( 'n' ) >= 10 ? $y + 1 : $y;
}
add_shortcode( 'rx_teamjaar', 'rx_zt_teamjaar' );
add_filter( 'the_title', function ( $title ) { return false !== strpos( (string) $title, '%jaar%' ) ? str_replace( '%jaar%', (string) rx_zt_teamjaar(), $title ) : $title; } );
add_filter( 'document_title_parts', function ( $parts ) {
	if ( isset( $parts['title'] ) ) { $parts['title'] = str_replace( '%jaar%', (string) rx_zt_teamjaar(), $parts['title'] ); }
	return $parts;
} );
add_filter( 'get_the_excerpt', function ( $ex ) { return str_replace( '%jaar%', (string) rx_zt_teamjaar(), (string) $ex ); } );

function rx_zt_enqueue_core() {
	wp_enqueue_style( 'rx-zt', get_theme_file_uri( 'assets/zelftests/zt.css' ), array(), RX_VERSION );
	wp_enqueue_script( 'rx-zt-core', get_theme_file_uri( 'assets/zelftests/zt-core.js' ), array(), RX_VERSION, true );
	wp_localize_script( 'rx-zt-core', 'RXZT_CFG', array( 'rest' => esc_url_raw( rest_url( 'rx/v1/rapport' ) ), 'teamPauze' => rx_pauze_team() ? 1 : ( rx_pauze_teamdag() ? 2 : 0 ) ) );
}
function rx_zt_enqueue_test( $id ) {
	$tests = rx_zt_tests();
	if ( empty( $tests[ $id ] ) ) { return; }
	rx_zt_enqueue_core();
	if ( 'werkgeluk' === $id ) {
		wp_enqueue_style( 'rx-test', get_theme_file_uri( 'assets/werkgeluk-test.css' ), array(), RX_VERSION );
		wp_enqueue_script( 'rx-test', get_theme_file_uri( 'assets/werkgeluk-test.js' ), array( 'rx-zt-core' ), RX_VERSION, true );
		return;
	}
	wp_enqueue_script( 'rx-zt-' . $id, get_theme_file_uri( 'assets/zelftests/' . $tests[ $id ]['js'] ), array( 'rx-zt-core' ), RX_VERSION, true );
}

/* Alles vooraf laden op de pagina's die het nodig hebben (zodat de scripts in de juiste volgorde komen) */
add_action( 'wp_enqueue_scripts', function () {
	if ( ! is_page() ) { return; }
	$slug = get_post_field( 'post_name', get_queried_object_id() );
	foreach ( rx_zt_tests() as $id => $t ) {
		if ( $slug === $t['page'] ) { rx_zt_enqueue_test( $id ); }
	}
	if ( in_array( $slug, array( 'test-jezelf', 'teamcoaching', 'teamontwikkeling', 'leiderschap' ), true ) ) { rx_zt_enqueue_core(); }
	if ( 'rapport' === $slug ) {
		$t = isset( $_GET['t'] ) ? sanitize_key( wp_unslash( $_GET['t'] ) ) : '';
		rx_zt_enqueue_test( $t );
		rx_zt_enqueue_core();
	}
}, 20 );

/* [rx_zelftest test="energiemeter"] */
add_shortcode( 'rx_zelftest', function ( $atts ) {
	$atts  = shortcode_atts( array( 'test' => '' ), $atts );
	$id    = sanitize_key( $atts['test'] );
	$tests = rx_zt_tests();
	if ( empty( $tests[ $id ] ) || 'werkgeluk' === $id ) { return ''; }
	rx_zt_enqueue_test( $id );
	return '<div class="rx-zt" data-zt="' . esc_attr( $id ) . '"><noscript><p>Zet JavaScript aan om deze test te doen.</p></noscript></div>';
} );

/* [rx_zt_rapport] */
add_shortcode( 'rx_zt_rapport', function () {
	$t = isset( $_GET['t'] ) ? sanitize_key( wp_unslash( $_GET['t'] ) ) : '';
	$out = '<div class="rx-zt" data-zt-rapport><noscript><p>Zet JavaScript aan om je rapport te bekijken.</p></noscript></div>';
	if ( 'werkgeluk' === $t ) {
		$file = get_theme_file_path( 'inc/werkgeluk-test.html' );
		$html = file_exists( $file ) ? file_get_contents( $file ) : '';
		$html = str_replace( '<div id="rx-test" class="rx-test">', '<div id="rx-test" class="rx-test" data-mode="rapport">', $html );
		$out .= '<div id="rx-wt-holder" hidden>' . $html . '</div>';
	}
	return $out;
} );

/* Brede kaart voor de teamtest (overzicht en teampagina's) */
function rx_zt_lead_card( $head = '' ) {
	$t = rx_zt_tests()['teamtest'];
	return ( $head ? '<div class="zt-subhead">' . esc_html( $head ) . '</div>' : '' )
		. '<a class="zt-lead" href="' . esc_url( home_url( '/teamtest/' ) ) . '">'
		. '<svg class="zt-icon" viewBox="0 0 64 64" aria-hidden="true">' . $t['icon'] . '</svg>'
		. '<div><span class="zt-q2">Teamtest · 21 vragen · ± 6 minuten · gratis</span>'
		. '<h3>Haalt jouw team ' . rx_zt_teamjaar() . '?</h3>'
		. '<p class="zt-sub">Wat weet de koffieautomaat dat jij nog niet weet?</p>'
		. '<p>' . esc_html( $t['desc'] ) . '</p></div>'
		. '<span class="zt-go">Start de teamtest →</span></a>';
}

/* Banner op de pagina's voor teams en leidinggevenden, vlak voor het contactblok */
add_filter( 'the_content', function ( $html ) {
	if ( ! is_page( array( 'teamcoaching', 'teamontwikkeling', 'leiderschap' ) ) || ! in_the_loop() ) { return $html; }
	$banner = '<div class="rx-zt rx-tt-banner">' . rx_zt_lead_card() . '</div>';
	$pos    = strpos( $html, '<div class="wp-block-group rx-cta-box' );
	return false === $pos ? $html . $banner : substr_replace( $html, $banner, $pos, 0 );
}, 20 );

/* [rx_zt_teamband]: uitgelichte sectie voor de teamtest op de homepage */
add_shortcode( 'rx_zt_teamband', function ( $atts = array() ) {
	$hero = ! empty( $atts['hero'] );
	$km = array( 'Richting', 'Duidelijkheid', 'Openheid', 'Eigenaarschap', 'Leren en verbeteren', 'De deal', 'De onderstroom' );
	return '<section class="rx-teamband' . ( $hero ? ' rx-teamband-hero' : '' ) . '" aria-labelledby="rx-teamband-h"><div class="rx-teamband-in">'
		. '<div class="rx-tb-text">'
		. '<p class="rx-eyebrow">Voor leidinggevenden · gratis quickscan · 6 minuten</p>'
		. '<h2 id="rx-teamband-h">Haalt jouw team ' . rx_zt_teamjaar() . '?</h2>'
		. '<p class="rx-tb-sub">Wat weet de koffieautomaat dat jij nog niet weet?</p>'
		. '<p class="rx-tb-lead">In 21 vragen zie je hoe je team ervoor staat op de 7 kenmerken van een sterk team, waar de grootste groeikans ligt en waar jij misschien niet alles ziet. Geen stellingen met een voor de hand liggend antwoord, maar dilemma\'s, concrete momenten en situaties.</p>'
		. '<ul class="rx-tb-km">' . implode( '', array_map( function ( $k ) { return '<li>' . esc_html( $k ) . '</li>'; }, $km ) ) . '</ul>'
		. '<p class="rx-tb-btns"><a class="rx-tb-btn" href="' . esc_url( home_url( '/teamtest/' ) ) . '">Start de teamtest</a><a class="rx-tb-link" href="' . esc_url( home_url( '/test-jezelf/' ) ) . '">Of bekijk de tests voor medewerkers →</a></p>'
		. '</div>'
		. '<div class="rx-tb-visual" aria-hidden="true">'
		. '<div class="rx-tb-layer up"><span class="rx-tb-lbl">In het overleg</span><div class="rx-tb-bubble">“Goed plan. Akkoord.”</div><div class="rx-tb-bubble alt">“Prima, doen we.”</div></div>'
		. '<div class="rx-tb-line"><span>bovenstroom</span><span>onderstroom</span></div>'
		. '<div class="rx-tb-layer down"><span class="rx-tb-lbl">Bij de koffieautomaat</span><div class="rx-tb-bubble dark">“Dit gaat nooit werken.”</div><div class="rx-tb-bubble dark alt">“Wie gaat dit eigenlijk doen?”</div></div>'
		. '</div>'
		. '</div>'
		. ( $hero ? '<svg class="rx-wave" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 C 240 10, 480 10, 720 45 S 1200 90, 1440 30 L1440 90 L0 90 Z" fill="#ffffff"/></svg>' : '' )
		. '</section>';
} );

/* [rx_zt_overzicht] */
add_shortcode( 'rx_zt_overzicht', function () {
	$order = array( 'energiemeter', 'werkgeluk', 'push-pull', 'ikigai' );
	$tests = rx_zt_tests();
	$h     = '<div class="rx-zt"><div class="zt-overview">';
	foreach ( $order as $i => $id ) {
		$t  = $tests[ $id ];
		$h .= '<a class="zt-test" style="--c:' . esc_attr( $t['color'] ) . '" href="' . esc_url( home_url( '/' . $t['page'] . '/' ) ) . '">'
			. '<svg class="zt-icon" viewBox="0 0 64 64" aria-hidden="true">' . $t['icon'] . '</svg>'
			. '<span class="zt-q2">' . esc_html( ( $i + 1 ) . ' · ' . $t['q'] ) . '</span>'
			. '<h3>' . esc_html( $t['title'] ) . '</h3><p>' . esc_html( $t['desc'] ) . '</p>'
			. '<span class="zt-meta"><span>' . implode( '</span><span>', array_map( 'esc_html', $t['meta'] ) ) . '</span><span>gratis</span></span>'
			. '<span class="zt-go">Start de test →</span></a>';
	}
	$h .= '</div>' . rx_zt_lead_card( 'Speciaal voor leidinggevenden' ) . '<div class="zt-notes">'
		. '<div><b>Direct een korte uitslag</b>Na elke test zie je meteen je belangrijkste uitkomst.</div>'
		. '<div><b>Volledig rapport per mail</b>Met al je antwoorden en de volledige analyse, ook als pdf te bewaren.</div>'
		. '<div><b>Bespreek het</b>Wil je verder met je uitslag? Plan een gratis online kennismaking.</div>'
		. '</div></div>';
	return $h;
} );

/* Rapportpagina niet indexeren */
add_action( 'wp_head', function () {
	if ( is_page( 'rapport' ) ) { echo "<meta name=\"robots\" content=\"noindex, nofollow\">\n"; }
}, 2 );

/* ---------- Mailfouten vastleggen (zonder e-mailadressen) ---------- */
add_action( 'wp_mail_failed', function ( $err ) {
	if ( ! defined( 'RX_ZT_SENDING' ) ) { return; }
	$msg = is_wp_error( $err ) ? $err->get_error_message() : 'onbekend';
	$msg = preg_replace( '/[^\s<>@]+@[^\s<>@]+/', '[adres]', $msg );
	update_option( 'rx_zt_mail_err', array( 'time' => current_time( 'mysql' ), 'msg' => mb_substr( $msg, 0, 400 ) ), false );
	$up = wp_upload_dir();
	if ( empty( $up['error'] ) ) { @file_put_contents( trailingslashit( $up['basedir'] ) . 'rx-zt-mail.log', current_time( 'mysql' ) . ' ' . $msg . "\n", FILE_APPEND ); }
} );

/* ---------- Opt-in: rapport mailen en aanmelden bij MailerLite ---------- */
add_action( 'rest_api_init', function () {
	register_rest_route( 'rx/v1', '/rapport', array(
		'methods'             => 'POST',
		'permission_callback' => '__return_true',
		'callback'            => 'rx_zt_handle_optin',
	) );
} );

function rx_zt_handle_optin( WP_REST_Request $req ) {
	$tests = rx_zt_tests();
	$test  = sanitize_key( (string) $req->get_param( 'test' ) );
	$email = sanitize_email( (string) $req->get_param( 'email' ) );
	$naam  = mb_substr( sanitize_text_field( (string) $req->get_param( 'naam' ) ), 0, 60 );
	$d     = (string) $req->get_param( 'd' );
	$kern  = mb_substr( sanitize_text_field( (string) $req->get_param( 'kern' ) ), 0, 200 );

	// Bots: honeypot of te snel ingevuld -> doe alsof het gelukt is
	if ( '' !== (string) $req->get_param( 'website' ) || (int) $req->get_param( 'ms' ) < 3000 ) {
		return array( 'ok' => true );
	}
	if ( empty( $tests[ $test ] ) || ! is_email( $email ) || ! $req->get_param( 'ok' ) ) {
		return new WP_REST_Response( array( 'ok' => false, 'message' => 'Controleer je e-mailadres en vink het vakje aan.' ), 400 );
	}
	if ( '' === $d || strlen( $d ) > 8000 || ! preg_match( '/^[A-Za-z0-9_-]+$/', $d ) ) {
		return new WP_REST_Response( array( 'ok' => false, 'message' => 'Je antwoorden konden niet worden verwerkt. Doe de test opnieuw.' ), 400 );
	}
	// Eenvoudige limiet: maximaal 6 aanvragen per 10 minuten per IP-adres
	$ip  = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	$key = 'rx_zt_' . md5( $ip );
	$n   = (int) get_transient( $key );
	if ( $n >= 6 ) {
		return new WP_REST_Response( array( 'ok' => false, 'message' => 'Je hebt al een paar rapporten aangevraagd. Probeer het over een kwartier nog eens.' ), 429 );
	}
	set_transient( $key, $n + 1, 10 * MINUTE_IN_SECONDS );

	$title = $tests[ $test ]['title'];
	$url   = add_query_arg( array_filter( array( 't' => $test, 'd' => $d, 'n' => $naam ) ), home_url( '/rapport/' ) );

	// 1. Rapportmail via de site (SMTP van rexendaal.nl)
	if ( ! defined( 'RX_ZT_SENDING' ) ) { define( 'RX_ZT_SENDING', 1 ); }
	$sent = wp_mail( $email, 'Je rapport: ' . $title, rx_zt_mail_html( $naam, $title, $kern, $url ), array( 'Content-Type: text/html; charset=UTF-8' ) );
	if ( ! $sent ) {
		return new WP_REST_Response( array( 'ok' => false, 'message' => 'Het versturen lukte niet. Probeer het later nog eens, of mail naar info@rexendaal.nl.' ), 500 );
	}

	// 2. Aanmelden bij MailerLite voor de mailreeks (alleen als de koppeling is ingesteld)
	rx_zt_mailerlite( $email, $naam, $title, $kern, $url, $ip, isset( $tests[ $test ]['group'] ) ? $tests[ $test ]['group'] : '' );

	// 3. Seintje aan de coach
	wp_mail( 'info@rexendaal.nl', 'Nieuwe test: ' . $title . ( $naam ? ' (' . $naam . ')' : '' ),
		"Er is een rapport aangevraagd via de site.\n\nTest: $title\nNaam: $naam\nE-mail: $email\nUitslag: $kern\n\nRapport: $url\n" );

	return array( 'ok' => true );
}

function rx_zt_ml_key() {
	if ( defined( 'RX_ML_API_KEY' ) && RX_ML_API_KEY ) { return RX_ML_API_KEY; }
	return trim( (string) get_option( 'rx_ml_api_key', '' ) );
}
function rx_zt_ml_group() {
	if ( defined( 'RX_ML_GROUP_ID' ) && RX_ML_GROUP_ID ) { return (string) RX_ML_GROUP_ID; }
	$g = trim( (string) get_option( 'rx_ml_group_id', '' ) );
	return $g ? $g : '206379673245976558'; // groep "Test jezelf" in het Rexendaal-account
}

function rx_zt_mailerlite( $email, $naam, $title, $kern, $url, $ip, $group = '' ) {
	$key = rx_zt_ml_key();
	if ( ! $key ) { return; }
	$body = array(
		'email'       => $email,
		'fields'      => array( 'name' => $naam, 'zt_test' => $title, 'zt_uitslag' => $kern, 'zt_rapport_url' => $url ),
		'groups'      => array( $group ? $group : rx_zt_ml_group() ),
		'status'      => 'active',
		'opted_in_at' => gmdate( 'Y-m-d H:i:s' ),
		'optin_ip'    => $ip,
	);
	$res = wp_remote_post( 'https://connect.mailerlite.com/api/subscribers', array(
		'timeout' => 10,
		'headers' => array( 'Authorization' => 'Bearer ' . $key, 'Content-Type' => 'application/json', 'Accept' => 'application/json' ),
		'body'    => wp_json_encode( $body ),
	) );
	$code = is_wp_error( $res ) ? 0 : (int) wp_remote_retrieve_response_code( $res );
	update_option( 'rx_ml_last', array( 'time' => current_time( 'mysql' ), 'code' => $code, 'msg' => is_wp_error( $res ) ? $res->get_error_message() : mb_substr( wp_remote_retrieve_body( $res ), 0, 300 ) ), false );
	if ( $code < 200 || $code >= 300 ) {
		error_log( 'Rexendaal zelftest: aanmelden bij MailerLite mislukt (' . $code . ')' );
	}
}

/* Instellingen -> Test jezelf: MailerLite-koppeling */
add_action( 'admin_menu', function () {
	add_options_page( 'Test jezelf', 'Test jezelf', 'manage_options', 'rx-zelftests', 'rx_zt_settings_page' );
} );
add_action( 'admin_init', function () {
	register_setting( 'rx_zelftests', 'rx_ml_api_key', array( 'type' => 'string', 'sanitize_callback' => 'sanitize_text_field' ) );
	register_setting( 'rx_zelftests', 'rx_ml_group_id', array( 'type' => 'string', 'sanitize_callback' => 'sanitize_text_field' ) );
} );
function rx_zt_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) { return; }
	$key  = rx_zt_ml_key();
	$last = get_option( 'rx_ml_last' );
	?>
	<div class="wrap">
		<h1>Test jezelf: MailerLite</h1>
		<p>Wie na een test het rapport aanvraagt, krijgt het rapport altijd per mail via de site. Met een MailerLite-sleutel wordt de deelnemer ook aangemeld in de groep "Test jezelf", waarmee de mailreeks start.</p>
		<p>Een sleutel maak je in MailerLite (Rexendaal-account) via <strong>Integraties → MailerLite API → Genereer nieuw token</strong>.</p>
		<form method="post" action="options.php">
			<?php settings_fields( 'rx_zelftests' ); ?>
			<table class="form-table" role="presentation">
				<tr><th scope="row"><label for="rx_ml_api_key">API-sleutel</label></th>
					<td><input type="password" id="rx_ml_api_key" name="rx_ml_api_key" value="<?php echo esc_attr( get_option( 'rx_ml_api_key', '' ) ); ?>" class="large-text" autocomplete="off">
					<p class="description"><?php echo $key ? 'Er is een sleutel ingesteld.' : 'Nog geen sleutel ingesteld: deelnemers krijgen alleen hun rapport, zonder mailreeks.'; ?></p></td></tr>
				<tr><th scope="row"><label for="rx_ml_group_id">Groep-id</label></th>
					<td><input type="text" id="rx_ml_group_id" name="rx_ml_group_id" value="<?php echo esc_attr( get_option( 'rx_ml_group_id', '' ) ); ?>" class="regular-text" placeholder="206379673245976558">
					<p class="description">Leeg laten voor de groep "Test jezelf".</p></td></tr>
			</table>
			<?php submit_button( 'Opslaan' ); ?>
		</form>
		<?php $merr = get_option( 'rx_zt_mail_err' ); if ( $merr ) : ?>
			<h2>Laatste mailfout</h2>
			<p><?php echo esc_html( $merr['time'] . ' · ' . $merr['msg'] ); ?></p>
		<?php endif; ?>
		<?php if ( $last ) : ?>
			<h2>Laatste aanmelding</h2>
			<p><?php echo esc_html( $last['time'] . ' · resultaat ' . ( $last['code'] >= 200 && $last['code'] < 300 ? 'gelukt' : 'mislukt (' . $last['code'] . ')' ) ); ?></p>
		<?php endif; ?>
	</div>
	<?php
}

function rx_zt_mail_html( $naam, $title, $kern, $url ) {
	$hi  = $naam ? 'Hoi ' . esc_html( $naam ) . ',' : 'Hoi,';
	$btn = 'display:inline-block;background:#e8641b;color:#ffffff;text-decoration:none;font-weight:700;padding:14px 26px;border-radius:999px';
	return '<!DOCTYPE html><html lang="nl"><body style="margin:0;background:#f6f8f8;font-family:Arial,Helvetica,sans-serif;color:#0f2e35">'
		. '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f6f8f8;padding:24px 0"><tr><td align="center">'
		. '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border-radius:16px;padding:32px">'
		. '<tr><td style="font-size:13px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#127a8a;padding-bottom:12px">Rexendaal · ' . esc_html( $title ) . '</td></tr>'
		. '<tr><td style="font-size:16px;line-height:1.6">'
		. '<p style="margin:0 0 14px">' . $hi . '</p>'
		. '<p style="margin:0 0 14px">Bedankt voor het doen van de ' . esc_html( strtolower( $title ) ) . '. ' . ( 'Teamtest' === $title ? 'Het volledige rapport over je team staat voor je klaar.' : 'Je volledige rapport staat voor je klaar.' ) . ( $kern ? ' ' . ( 'Teamtest' === $title ? 'In het kort' : 'Je belangrijkste uitkomst' ) . ': <b>' . esc_html( $kern ) . '</b>.' : '' ) . '</p>'
		. '<p style="margin:22px 0"><a href="' . esc_url( $url ) . '" style="' . $btn . '">Bekijk je volledige rapport</a></p>'
		. '<p style="margin:0 0 14px">In het rapport vind je de volledige analyse en al je antwoorden. Je kunt het ook opslaan als pdf. Bewaar deze mail: de link is je persoonlijke toegang tot je rapport. We slaan je antwoorden zelf niet op.</p>'
		. '<p style="margin:0 0 14px">De komende weken stuur ik je een paar korte mails met uitleg en tips om met je uitslag verder te gaan. Afmelden kan altijd, met één klik onderaan elke mail.</p>'
		. '<p style="margin:0">Hartelijke groet,<br>Alexander Heijnen<br>Rexendaal</p>'
		. '</td></tr></table>'
		. '<p style="font-size:12px;color:#566c72;margin:14px 0 0">Je ontvangt deze mail omdat je via rexendaal.nl je rapport hebt aangevraagd.</p>'
		. '</td></tr></table></body></html>';
}

/* ---------- Inhoud v5: pagina's voor de zelftests en de privacyverklaring ---------- */
add_action( 'init', 'rx_install_content_v5', 33 );
function rx_install_content_v5() {
	$want = 4; // ophogen bij een wijziging in inc/pages-zelftests.json
	if ( (int) get_option( 'rx_content_v' ) < 4 || (int) get_option( 'rx_zt_pages_v' ) >= $want ) { return; }
	if ( ! add_option( 'rx_zt_lock_' . $want, time(), '', false ) ) { return; }
	$admins = get_users( array( 'role' => 'administrator', 'number' => 1, 'fields' => 'ID' ) );
	$author = $admins ? (int) $admins[0] : 0;
	$file   = get_theme_file_path( 'inc/pages-zelftests.json' );
	$pages  = file_exists( $file ) ? (array) json_decode( file_get_contents( $file ), true ) : array();
	foreach ( $pages as $slug => $pg ) {
		$existing = get_page_by_path( $slug );
		$args     = array( 'post_title' => $pg['title'], 'post_content' => $pg['content'], 'post_excerpt' => $pg['excerpt'] );
		if ( $existing ) {
			if ( get_post_meta( $existing->ID, '_rx_managed', true ) ) { $args['ID'] = $existing->ID; wp_update_post( $args ); }
		} else {
			$args += array( 'post_type' => 'page', 'post_status' => 'publish', 'post_name' => $slug, 'post_author' => $author );
			$id = wp_insert_post( $args );
			if ( $id && ! is_wp_error( $id ) ) { update_post_meta( $id, '_rx_managed', 1 ); }
		}
	}
	update_option( 'rx_content_v', 5, false );
	update_option( 'rx_zt_pages_v', $want, false );
	do_action( 'litespeed_purge_all' );
}
