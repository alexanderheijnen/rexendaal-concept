<?php
/**
 * Diensten die tijdelijk niet worden aangeboden (keuze Alexander, 26-12-2026).
 *
 * Terugzetten: haal de naam uit rx_pauze_lijst(), verhoog RX_VERSION en leeg de cache. De teksten in
 * WordPress zelf zijn niet gewijzigd; alles hieronder gebeurt bij het tonen van de pagina.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function rx_pauze_lijst() {
	return array(
		'NLP-coaching',
		'Teamdag Van samenwerken naar samenspel',
		'Workshop Psychologische veiligheid',
		'Agile- en Scrum-teamcoaching',
		'Begeleiding lean-verbeterteams',
		'Training Het goede gesprek',
		'Leertraject Leiderschap in de praktijk',
		'Workshop Creatief problemen oplossen',
		'Training Effectief communiceren met NLP',
		'Workshop Mindful werken en werkdruk',
		'Workshop Lean: verspilling eruit, werkplezier erin',
	);
}
/* Zijn al deze diensten gepauzeerd? */
function rx_pauze( ...$namen ) { return ! array_diff( $namen, rx_pauze_lijst() ); }
function rx_pauze_nlp() { return rx_pauze( 'NLP-coaching', 'Training Effectief communiceren met NLP' ); }
function rx_pauze_team() { return rx_pauze( 'Teamcoachingtraject' ); }
function rx_pauze_teamdag() { return rx_pauze( 'Teamdag Van samenwerken naar samenspel' ); }
function rx_pauze_leiding() { return rx_pauze( 'Training Het goede gesprek', 'Leertraject Leiderschap in de praktijk' ); }
function rx_pauze_verbeter() { return rx_pauze( 'Agile- en Scrum-teamcoaching', 'Begeleiding lean-verbeterteams' ); }
function rx_pauze_creatief() { return rx_pauze( 'Workshop Creatief problemen oplossen', 'Workshop Lean: verspilling eruit, werkplezier erin' ); }

/* Pagina's zonder eigen aanbod: tijdelijk (302) doorsturen */
add_action( 'template_redirect', function () {
	$naar = rx_pauze_nlp() && is_page( 'nlp-coaching' ) ? '/coaching/' : ( rx_pauze_team() && is_page( 'teamcoaching' ) ? '/teamontwikkeling/' : '' );
	if ( $naar ) { wp_safe_redirect( home_url( $naar ), 302 ); exit; }
}, 1 );

/* Veelgestelde vragen die over gepauzeerde diensten gaan */
function rx_pauze_vragen() {
	$v = array();
	if ( rx_pauze_team() ) { $v[] = 'Is teamontwikkeling iets anders dan teamcoaching?'; }
	if ( rx_pauze_verbeter() ) { $v[] = 'Werkt teamcoaching ook voor Scrum- of SAFe-teams?'; }
	if ( rx_pauze_leiding() ) { $v[] = 'Kan de training voor een groep leidinggevenden?'; }
	if ( rx_pauze( 'Workshop Psychologische veiligheid' ) ) { $v[] = 'Kunnen workshops worden gecombineerd?'; }
	return $v;
}

/* Koppen waarvan het hele stukje (kop en alinea) wegvalt */
function rx_pauze_stukjes() {
	$k = array();
	if ( rx_pauze_verbeter() ) { $k[] = 'Ervaring met lean en agile'; }
	if ( rx_pauze_creatief() ) { $k[] = 'Creativiteit en verbetering'; }
	if ( rx_pauze( 'Workshop Mindful werken en werkdruk' ) ) { $k[] = 'Voor teams'; }
	return $k;
}

function rx_pauze_teksten() {
	$t = array();
	if ( rx_pauze_team() ) {
		$t += array(
			'Daarna kiezen we de interventie die past: een teamdag, een traject, een workshop of begeleiding van verbeterteams.' => 'Daarna kijken we samen welke stap past, bijvoorbeeld de workshop Werkgeluk als prestatieversneller of coaching van de leidinggevende.',
			'We herhalen de teamscan na het traject en bespreken de verschillen.' => 'We herhalen de teamscan na een afgesproken periode en bespreken de verschillen.',
			'<strong>Meer over teamcoaching →</strong>' => '<strong>Meer over teamontwikkeling →</strong>',
			'<h2 class="wp-block-heading">Teamcoaching</h2>' => '<h2 class="wp-block-heading">Teams</h2>',
			'<h3 class="wp-block-heading">Teamcoaching</h3>' => '<h3 class="wp-block-heading">Teams</h3>',
			': teamcoaching"' => ': teamontwikkeling"',
			'<option>Teamcoaching of teamontwikkeling</option>' => '<option>Teamontwikkeling</option>',
			'Aanbod: coaching, teamcoaching en trainingen' => 'Aanbod: coaching, teamontwikkeling en trainingen',
			'Coaching, teamcoaching en ' => 'Coaching, teamontwikkeling en ',
		);
	}
	if ( rx_pauze_teamdag() ) {
		$t += array( // += : bestaande sleutels uit het blok hierboven gaan voor
			'Daarna kiezen we de interventie die past: een teamdag, een traject, een workshop of begeleiding van verbeterteams.' => 'Daarna kiezen we de stap die past: een teamcoachingtraject, een workshop of coaching van de leidinggevende.',
			' Een losse teamdag kan ook.' => '',
			'Teamontwikkeling en teamdag op maat' => 'Teamontwikkeling en teamscan',
		);
	}
	if ( rx_pauze_leiding() ) {
		$t += array(
			'Leiderschapscoaching (6 tot 8 sessies), de training Het goede gesprek (2 dagdelen), het leertraject Leiderschap in de praktijk, en coaching naast een teamtraject.' => 'Leiderschapscoaching (6 tot 8 sessies) en coaching naast een teamtraject.',
			'Coaching en training voor leidinggevenden' => 'Coaching voor leidinggevenden',
			'Leiderschapscoach en leiderschapstraining' => 'Leiderschapscoach voor leidinggevenden',
			'<option>Coaching of training voor leidinggevenden</option>' => '<option>Coaching voor leidinggevenden</option>',
			': leiderschapscoaching en training"' => ': leiderschapscoaching"',
		);
	}
	return $t;
}

/* Zoekmachinebeschrijvingen van pagina's waarvan het aanbod is veranderd */
function rx_pauze_meta( $slug ) {
	$m = array(
		'aanbod'               => 'Het aanbod van Rexendaal: individuele coaching, counselling, ' . ( rx_pauze_team() ? 'een teamscan' : 'teamscan en teamcoaching' ) . ', leiderschapscoaching en trainingen in company.',
		'teamontwikkeling'     => 'Teamontwikkeling die begint met inzicht: met de teamscan zie je waar je team sterk is en waar de winst zit.' . ( rx_pauze_team() ? '' : ' Daarna volgt teamcoaching die past.' ),
		'leiderschap'          => 'Leiderschapscoaching voor team- en afdelingsleiders die het beste uit hun mensen willen halen, en uit zichzelf.',
		'trainingen-workshops' => 'Training Persoonlijke effectiviteit en de workshop Werkgeluk als prestatieversneller, in company en afgestemd op jullie praktijk.',
		'work-life-balance'    => 'Coaching voor een gezonde work-life balance: grip op werkdruk, met praktische mindfulness-oefeningen. Op locatie of online.',
	);
	return rx_pauze_lijst() && isset( $m[ $slug ] ) ? $m[ $slug ] : '';
}

function rx_pauze_html( $html, $slug = '' ) {
	if ( ! rx_pauze_lijst() || false === stripos( $html, '<html' ) ) { return $html; }
	$oud = $html;
	$of  = function ( $lijst ) { return implode( '|', array_map( function ( $x ) { return str_replace( '\'', '(?:\'|&\#8217;|’)', preg_quote( $x, '~' ) ); }, $lijst ) ); };
	$dienst = $of( rx_pauze_lijst() );

	$html = preg_replace( '~<div class="wp-block-group rx-service-item[^"]*">\s*<h3[^>]*>(?:' . $dienst . ')</h3>\s*<p[^>]*>[^<]*</p>\s*<p[^>]*>[^<]*</p>\s*</div>~u', '', $html );
	$html = preg_replace( '~<li>\s*<a [^>]*>(?:' . $dienst . ')</a>\s*</li>~u', '', (string) $html );
	if ( rx_pauze_vragen() ) { $html = preg_replace( '~<details[^>]*>\s*<summary>(?:' . $of( rx_pauze_vragen() ) . ')</summary>.*?</details>~su', '', (string) $html ); }
	if ( rx_pauze_stukjes() ) { $html = preg_replace( '~<h2[^>]*>(?:' . $of( rx_pauze_stukjes() ) . ')</h2>\s*<p[^>]*>.*?</p>~su', '', (string) $html ); }
	$html = strtr( (string) $html, rx_pauze_teksten() );

	// Links naar pagina's die nu doorsturen
	if ( rx_pauze_nlp() ) { $html = preg_replace( '~<a href="[^"]*/nlp-coaching/">NLP-coaching</a>\s*(?:<br\s*/?>)?~', '', $html ); }
	if ( rx_pauze_team() ) {
		$html = preg_replace( '~<a href="[^"]*/teamcoaching/">Teamcoaching</a>\s*(?:<br\s*/?>)?~', '', (string) $html );
		$html = str_replace( '/teamcoaching/"', '/teamontwikkeling/"', (string) $html );
	}
	$m = rx_pauze_meta( $slug );
	if ( $m ) {
		$html = preg_replace_callback( '~<meta\s[^>]*(?:name|property)=["\'](?:description|og:description|twitter:description)["\'][^>]*>~i', function ( $x ) use ( $m ) {
			return preg_replace( '~content=(["\']).*?\1~s', 'content="' . esc_attr( $m ) . '"', $x[0] );
		}, (string) $html );
	}
	return is_string( $html ) && strlen( $html ) > 0.5 * strlen( $oud ) ? $html : $oud; // bij een fout: liever de oude pagina
}

add_action( 'template_redirect', function () {
	if ( is_feed() || is_robots() || is_page( 'voornemens' ) ) { return; }
	$slug = is_page() ? (string) get_post_field( 'post_name', get_queried_object_id() ) : '';
	ob_start( function ( $h ) use ( $slug ) { return rx_pauze_html( $h, $slug ); } );
}, 4 );
