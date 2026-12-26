<?php
/**
 * Voornemens-challenge "Wat wil je echt in [jaar]?" op /voornemens/.
 *
 * Eigen, sobere pagina (zonder menu). De test zelf draait in de browser; de antwoorden komen niet op de server.
 * Wel bewaard: voornemen, startdatum, afgevinkte dagen, voornaam (optioneel) en, alleen na aanvinken, het verlangen.
 * Twee links per kaart: #k-<code> om af te vinken (prive) en #v-<code> om te bekijken (vrienden).
 * Vrijwillige mails bij de kaart: inc/voornemens-mails.php.
 * De codes staan na het #-teken en komen dus niet in serverlogs. Kaarten verdwijnen 120 dagen na de start.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

define( 'RX_VN_LIVE', true ); // false = alleen zichtbaar op een testsite (ont.)
define( 'RX_VN_DAGEN', 40 );
define( 'RX_VN_BEWAAR', 120 );

function rx_vn_aan() { return RX_VN_LIVE || false !== strpos( home_url(), '//ont.' ); }
function rx_vn_tabel() { global $wpdb; return $wpdb->prefix . 'rx_voornemens'; }

/* Tabel, pagina en privacytekst: eenmalig */
add_action( 'init', function () {
	if ( ! rx_vn_aan() || (int) get_option( 'rx_vn_v' ) >= 1 ) { return; }
	if ( ! add_option( 'rx_vn_lock_1', time(), '', false ) ) { return; }
	global $wpdb;
	require_once ABSPATH . 'wp-admin/includes/upgrade.php';
	dbDelta( 'CREATE TABLE ' . rx_vn_tabel() . " (
  id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  k_hash char(64) NOT NULL,
  v_code char(22) NOT NULL,
  doel varchar(160) NOT NULL,
  naam varchar(40) NOT NULL DEFAULT '',
  wens char(1) NOT NULL DEFAULT '',
  start date NOT NULL,
  dagen varchar(160) NOT NULL DEFAULT '',
  PRIMARY KEY  (id),
  UNIQUE KEY k_hash (k_hash),
  UNIQUE KEY v_code (v_code),
  KEY start (start)
) " . $wpdb->get_charset_collate() . ';' );

	if ( ! get_page_by_path( 'voornemens' ) ) {
		$admins = get_users( array( 'role' => 'administrator', 'number' => 1, 'fields' => 'ID' ) );
		wp_insert_post( array(
			'post_type' => 'page', 'post_status' => 'publish', 'post_name' => 'voornemens',
			'post_title' => 'Wat wil je echt in %jaar%?', 'post_author' => $admins ? (int) $admins[0] : 0,
			'post_excerpt' => rx_vn_omschrijving(),
			'post_content' => '<!-- wp:paragraph --><p>Deze pagina toont de voornemens-challenge. De inhoud staat in het thema.</p><!-- /wp:paragraph -->',
		) );
	}
	$p = get_page_by_path( 'privacy' );
	if ( $p && false === strpos( $p->post_content, 'Voornemens-challenge' ) ) {
		$anker = "<!-- wp:heading -->\n<h2 class=\"wp-block-heading\">Met wie delen we je gegevens?</h2>";
		$pos   = strpos( $p->post_content, $anker );
		if ( false !== $pos ) {
			wp_update_post( wp_slash( array( 'ID' => $p->ID, 'post_content' => substr_replace( $p->post_content, rx_vn_privacy(), $pos, 0 ) ) ) );
		}
	}
	update_option( 'rx_vn_v', 1, false );
	do_action( 'litespeed_purge_all' );
}, 40 );

function rx_vn_omschrijving() { return 'Kies twaalf keer tussen twee dingen die je allebei wel zou willen. Ontdek wat je echt wilt, en maak er een goed voornemen van dat je 40 dagen volhoudt.'; }

function rx_vn_privacy() {
	return "<!-- wp:heading {\"level\":3} -->\n<h3 class=\"wp-block-heading\">Voornemens-challenge</h3>\n<!-- /wp:heading -->\n\n"
		. "<!-- wp:paragraph -->\n<p>Je antwoorden op de twaalf vragen blijven in je eigen browser. Kies je een voornemen, dan bewaren we dat voornemen, je startdatum, de dagen die je afvinkt en je voornaam, als je die invult. Wat je volgens de test echt wilt, bewaren we alleen als je aanvinkt dat je vrienden dat mogen zien. Iedereen met wie je de vriendenlink deelt, kan deze gegevens bekijken. Je kunt je kaart zelf verwijderen. Anders verwijderen we hem automatisch 120 dagen na je startdatum.</p>\n<!-- /wp:paragraph -->\n\n";
}

/* Opruimen */
add_action( 'init', function () {
	if ( rx_vn_aan() && ! wp_next_scheduled( 'rx_vn_opruimen' ) ) { wp_schedule_event( time() + 3600, 'daily', 'rx_vn_opruimen' ); }
}, 41 );
add_action( 'rx_vn_opruimen', function () {
	global $wpdb;
	$wpdb->query( $wpdb->prepare( 'DELETE FROM ' . rx_vn_tabel() . ' WHERE start < %s', gmdate( 'Y-m-d', time() - RX_VN_BEWAAR * DAY_IN_SECONDS ) ) );
} );

/* ---------- Opslag ---------- */
add_action( 'rest_api_init', function () {
	if ( ! rx_vn_aan() ) { return; }
	foreach ( array( 'maak', 'mijn', 'bewaar', 'weg', 'bekijk' ) as $r ) {
		register_rest_route( 'rx/v1', '/voornemen/' . $r, array( 'methods' => 'POST', 'permission_callback' => '__return_true', 'callback' => 'rx_vn_' . $r ) );
	}
} );

/* Eindigt nooit op - of _, want apps laten zo'n laatste teken soms buiten de link */
function rx_vn_code( $n ) {
	do { $c = rtrim( strtr( base64_encode( random_bytes( $n ) ), '+/', '-_' ), '=' ); } while ( ! ctype_alnum( substr( $c, -1 ) ) );
	return $c;
}
function rx_vn_fout( $msg, $code = 400 ) { return new WP_REST_Response( array( 'ok' => false, 'message' => $msg ), $code ); }

/* Controleert de velden die zijn meegestuurd. Geeft een array of een foutmelding (string). */
function rx_vn_velden( WP_REST_Request $q ) {
	$uit = array();
	if ( null !== $q->get_param( 'doel' ) ) {
		$d = mb_substr( sanitize_text_field( (string) $q->get_param( 'doel' ) ), 0, 120 );
		if ( '' === $d ) { return 'Schrijf eerst op wat je elke dag gaat doen.'; }
		if ( preg_match( '#https?:|www\.|://|@#i', $d ) ) { return 'Gebruik in je voornemen geen links of e-mailadressen.'; }
		$uit['doel'] = $d;
	}
	if ( null !== $q->get_param( 'naam' ) ) {
		$n = mb_substr( sanitize_text_field( (string) $q->get_param( 'naam' ) ), 0, 40 );
		$uit['naam'] = preg_match( '#https?:|www\.|://|@#i', $n ) ? '' : $n;
	}
	if ( null !== $q->get_param( 'wens' ) ) {
		$w = (string) $q->get_param( 'wens' );
		$uit['wens'] = preg_match( '/^[RVAGWKME]$/', $w ) ? $w : '';
	}
	if ( null !== $q->get_param( 'start' ) ) {
		$s = (string) $q->get_param( 'start' );
		$t = preg_match( '/^\d{4}-\d{2}-\d{2}$/', $s ) ? strtotime( $s . ' UTC' ) : false;
		if ( ! $t || gmdate( 'Y-m-d', $t ) !== $s || abs( $t - time() ) > 45 * DAY_IN_SECONDS ) { return 'Kies een andere startdatum.'; }
		$uit['start'] = $s;
	}
	if ( is_array( $q->get_param( 'dagen' ) ) ) {
		$g = array_unique( array_filter( array_map( 'intval', $q->get_param( 'dagen' ) ), function ( $d ) { return $d >= 1 && $d <= RX_VN_DAGEN; } ) );
		sort( $g );
		$uit['dagen'] = implode( ',', $g );
	}
	return $uit;
}
function rx_vn_rij( $kolom, $waarde ) {
	global $wpdb;
	return $wpdb->get_row( $wpdb->prepare( 'SELECT * FROM ' . rx_vn_tabel() . " WHERE $kolom = %s", $waarde ) ); // $kolom komt nooit van buiten
}
function rx_vn_bij_k( WP_REST_Request $q ) {
	$k = (string) $q->get_param( 'k' );
	return preg_match( '/^[A-Za-z0-9_-]{32}$/', $k ) ? rx_vn_rij( 'k_hash', hash( 'sha256', $k ) ) : null;
}
function rx_vn_uit( $r ) {
	return array( 'ok' => true, 'doel' => $r->doel, 'naam' => $r->naam, 'wens' => $r->wens, 'start' => $r->start,
		'dagen' => '' === $r->dagen ? array() : array_map( 'intval', explode( ',', $r->dagen ) ) );
}

function rx_vn_maak( WP_REST_Request $q ) {
	global $wpdb;
	if ( '' !== (string) $q->get_param( 'website' ) ) { return rx_vn_fout( 'Opslaan is niet gelukt.' ); }
	$f = rx_vn_velden( $q );
	if ( is_string( $f ) ) { return rx_vn_fout( $f ); }
	if ( empty( $f['doel'] ) || empty( $f['start'] ) ) { return rx_vn_fout( 'Schrijf eerst op wat je elke dag gaat doen.' ); }
	$ip  = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	$key = 'rx_vn_' . md5( wp_salt() . $ip );
	$n   = (int) get_transient( $key );
	if ( $n >= 40 ) { return rx_vn_fout( 'Er zijn vanaf deze verbinding veel kaarten gemaakt. Probeer het over een uur nog eens.', 429 ); }
	set_transient( $key, $n + 1, HOUR_IN_SECONDS );
	$k = rx_vn_code( 24 );
	$v = rx_vn_code( 16 );
	$ok = $wpdb->insert( rx_vn_tabel(), array_merge( array( 'naam' => '', 'wens' => '', 'dagen' => '' ), $f, array( 'k_hash' => hash( 'sha256', $k ), 'v_code' => $v ) ) );
	return $ok ? array( 'ok' => true, 'k' => $k, 'v' => $v ) : rx_vn_fout( 'Opslaan is niet gelukt. Probeer het zo nog eens.', 500 );
}
function rx_vn_mijn( WP_REST_Request $q ) {
	$r = rx_vn_bij_k( $q );
	return $r ? array_merge( rx_vn_uit( $r ), array( 'v' => $r->v_code, 'mail' => ! empty( $r->email ) ) ) : rx_vn_fout( 'Deze kaart bestaat niet meer.', 404 );
}
function rx_vn_bewaar( WP_REST_Request $q ) {
	global $wpdb;
	$r = rx_vn_bij_k( $q );
	if ( ! $r ) { return rx_vn_fout( 'Deze kaart bestaat niet meer.', 404 ); }
	$f = rx_vn_velden( $q );
	if ( is_string( $f ) ) { return rx_vn_fout( $f ); }
	if ( $f && false === $wpdb->update( rx_vn_tabel(), $f, array( 'id' => $r->id ) ) ) { return rx_vn_fout( 'Opslaan is niet gelukt.', 500 ); }
	return array( 'ok' => true );
}
function rx_vn_weg( WP_REST_Request $q ) {
	global $wpdb;
	$r = rx_vn_bij_k( $q );
	if ( $r ) { $wpdb->delete( rx_vn_tabel(), array( 'id' => $r->id ) ); }
	return array( 'ok' => true );
}
function rx_vn_bekijk( WP_REST_Request $q ) {
	$v = (string) $q->get_param( 'v' );
	$r = preg_match( '/^[A-Za-z0-9_-]{22}$/', $v ) ? rx_vn_rij( 'v_code', $v ) : null;
	return $r ? rx_vn_uit( $r ) : rx_vn_fout( 'Deze kaart bestaat niet meer.', 404 );
}

/* ---------- Pagina ---------- */
add_action( 'template_redirect', function () {
	if ( ! is_page( 'voornemens' ) || ! rx_vn_aan() ) { return; }
	$jaar = rx_zt_teamjaar();
	$url  = home_url( '/voornemens/' );
	$ver  = '?ver=' . RX_VERSION;
	$tit  = 'Wat wil je echt in ' . $jaar . '?';
	$cfg  = array( 'rest' => esc_url_raw( rest_url( 'rx/v1/voornemen/' ) ), 'url' => $url, 'jaar' => $jaar, 'privacy' => home_url( '/privacy/' ), 'mail' => rx_vm_aan(), 'contact' => home_url( '/#contact' ) );
	?><!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?php echo esc_html( $tit ); ?></title>
<meta name="description" content="<?php echo esc_attr( rx_vn_omschrijving() ); ?>">
<?php if ( false !== strpos( home_url(), '//ont.' ) ) { echo "<meta name=\"robots\" content=\"noindex\">\n"; } ?>
<meta name="referrer" content="strict-origin">
<link rel="canonical" href="<?php echo esc_url( $url ); ?>">
<meta property="og:type" content="website">
<meta property="og:locale" content="nl_NL">
<meta property="og:title" content="<?php echo esc_attr( $tit ); ?>">
<meta property="og:description" content="Ontdek het in drie minuten, en maak het waar in 40 dagen.">
<meta property="og:url" content="<?php echo esc_url( $url ); ?>">
<meta property="og:image" content="<?php echo esc_url( get_theme_file_uri( 'assets/voornemens/deel.png' ) . $ver ); ?>">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="627">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="<?php echo esc_url( get_theme_file_uri( 'assets/favicon.svg' ) ); ?>">
<link rel="apple-touch-icon" href="<?php echo esc_url( get_theme_file_uri( 'assets/apple-touch-icon.png' ) ); ?>">
<link rel="stylesheet" href="<?php echo esc_url( rx_fonts_url() ); ?>">
<link rel="stylesheet" href="<?php echo esc_url( get_theme_file_uri( 'assets/voornemens/voornemens.css' ) . $ver ); ?>">
</head>
<body class="v-start">
<script>if(location.hash.indexOf('#v-')===0)document.body.className='v-vriend';</script>
<header class="thuis"><a href="<?php echo esc_url( home_url( '/' ) ); ?>" aria-label="Naar de homepage van Rexendaal"><svg viewBox="0 0 48 36" width="32" height="24" aria-hidden="true"><circle cx="18" cy="18" r="13" fill="none" stroke="currentColor" stroke-width="3.2"/><circle cx="30" cy="18" r="13" fill="none" stroke="#127a8a" stroke-width="3.2"/><path d="M24 6.47A13 13 0 0 1 24 29.53A13 13 0 0 1 24 6.47Z" fill="#e8641b"/></svg>Rexendaal</a></header>
<main id="app"><noscript><p>Zet JavaScript aan om deze test te doen.</p></noscript></main>
<footer>Een idee van <a class="merk" href="<?php echo esc_url( home_url( '/' ) ); ?>">Rexendaal</a><br>KvK 76092771 · <a href="mailto:info@rexendaal.nl">info@rexendaal.nl</a> · <a href="<?php echo esc_url( home_url( '/privacy/' ) ); ?>">Privacy</a></footer>
<script>window.RXVN=<?php echo wp_json_encode( $cfg ); ?>;</script>
<script src="<?php echo esc_url( get_theme_file_uri( 'assets/voornemens/voornemens.js' ) . $ver ); ?>"></script>
</body>
</html><?php
	exit;
}, 5 );

/* ---------- Verwijzingen op de site ---------- */
function rx_vn_kaart() {
	if ( ! rx_vn_aan() ) { return ''; }
	return '<a class="rx-vn-kaart" href="' . esc_url( home_url( '/voornemens/' ) ) . '"><span><strong>Wat wil je echt in ' . rx_zt_teamjaar() . '?</strong>'
		. '<span>Ontdek het in drie minuten, en maak er een goed voornemen van dat je 40 dagen volhoudt.</span></span><b>Doe de test</b></a>'
		. '<style>.rx-vn-kaart{display:flex;flex-wrap:wrap;gap:14px 28px;align-items:center;justify-content:space-between;background:#e6f1f2;color:#0f2e35!important;border-radius:18px;padding:20px 24px;text-decoration:none!important;line-height:1.45}.rx-vn-kaart>span{flex:1 1 300px}.rx-vn-kaart strong{display:block;font-size:1.3rem;line-height:1.25;color:#0b4f5c}.rx-vn-kaart b{background:var(--rx-cta,#e8641b);color:#fff;border-radius:999px;padding:12px 22px;white-space:nowrap}.rx-vn-kaart:hover b{background:var(--rx-cta-d,#c9520f)}</style>';
}
/* Homepage: eigen sectie rond de jaarwisseling, onder de teamtest */
function rx_vn_sectie() {
	$dagen = '';
	for ( $i = 1; $i <= 40; $i++ ) { $dagen .= '<i' . ( $i <= 12 ? ' class="ja"' : '' ) . '>' . $i . '</i>'; }
	return '<section class="rx-vn-sectie" aria-labelledby="rx-vn-h"><div class="rx-vn-in"><div>'
		. '<p class="rx-eyebrow">Goede voornemens · gratis test · 3 minuten</p>'
		. '<h2 id="rx-vn-h">Wat wil je echt in ' . rx_zt_teamjaar() . '?</h2>'
		. '<p class="rx-vn-sub">Ontdek het, en maak het waar.</p>'
		. '<p>Je kiest twaalf keer tussen twee dingen die je allebei wel zou willen. Aan je keuzes zie je wat je echt wilt. Daar maak je een klein voornemen van, dat je 40 dagen lang elke dag doet. Je vrienden kunnen meekijken en je aanmoedigen.</p>'
		. '<p class="rx-vn-knop"><a class="rx-btn" href="' . esc_url( home_url( '/voornemens/' ) ) . '">Doe de voornemenstest</a></p>'
		. '</div><div class="rx-vn-dagen" aria-hidden="true"><b>Mijn 40 dagen</b><div>' . $dagen . '</div></div></div></section>'
		. '<style>.rx-vn-sectie{margin-top:0!important;background:#fdeee3;color:#0f2e35;padding:72px 24px 88px}.rx-vn-in{max-width:1080px;margin:0 auto;display:grid;grid-template-columns:1.15fr 1fr;gap:56px;align-items:center}.rx-vn-sectie h2{font-size:clamp(2rem,4vw,2.9rem);line-height:1.1;margin:.2em 0;color:#0b4f5c}.rx-vn-sectie p{margin:0 0 1em;line-height:1.6}.rx-vn-sectie .rx-eyebrow{color:#0b4f5c!important}.rx-vn-sectie .rx-vn-sub{font-size:1.3rem;font-weight:700}.rx-vn-sectie .rx-vn-knop{margin:1.6em 0 0}.rx-vn-dagen{background:#fff;border-radius:22px;padding:26px}.rx-vn-dagen b{display:block;margin-bottom:14px;color:#0b4f5c}.rx-vn-dagen div{display:grid;grid-template-columns:repeat(8,1fr);gap:7px}.rx-vn-dagen i{font-style:normal;font-size:.85rem;font-weight:600;display:flex;align-items:center;justify-content:center;aspect-ratio:1;border-radius:9px;background:#e6f1f2;color:#0b4f5c}.rx-vn-dagen i.ja{background:#0b4f5c;color:#fff}.rx-vn-sectie~.rx-facts-section{padding-top:96px!important}@media (max-width:860px){.rx-vn-sectie{padding:48px 20px 60px}.rx-vn-in{grid-template-columns:1fr;gap:32px}.rx-vn-sectie~.rx-facts-section{padding-top:70px!important}}</style>';
}
add_filter( 'do_shortcode_tag', function ( $out, $tag ) {
	if ( 'rx_zt_teamband' === $tag && in_array( (int) current_time( 'n' ), array( 12, 1 ), true ) && rx_vn_aan() ) { return str_replace( 'fill="#ffffff"', 'fill="#fdeee3"', $out ) . rx_vn_sectie(); }
	if ( 'rx_zt_overzicht' === $tag && rx_vn_aan() ) { return '<div style="margin:24px 0">' . rx_vn_kaart() . '</div>' . $out; }
	return $out;
}, 10, 2 );
