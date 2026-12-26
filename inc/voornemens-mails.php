<?php
/**
 * Vier vrijwillige mails bij de voornemens-challenge (zie inc/voornemens.php).
 *
 * Mail 1 gaat direct uit, mail 2 op dag 8, mail 3 op dag 20 en mail 4 na dag 40, geteld vanaf de startdatum van de kaart.
 * Zolang iemand is aangemeld, staan het e-mailadres en de prive-code (nodig voor de link in de mail) bij de kaart.
 * Beide worden gewist na mail 4, bij afmelden en bij het verwijderen van de kaart.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

define( 'RX_VM_AAN', true ); // false = geen aanmeldveld en geen verzending

function rx_vm_aan() { return RX_VM_AAN && rx_vn_aan() && (int) get_option( 'rx_vn_v' ) >= 2; }

/* Eenmalig: extra kolommen en privacytekst */
add_action( 'init', function () {
	if ( ! RX_VM_AAN || ! rx_vn_aan() || 1 !== (int) get_option( 'rx_vn_v' ) ) { return; }
	if ( ! add_option( 'rx_vn_lock_2', time(), '', false ) ) { return; }
	global $wpdb;
	$t = rx_vn_tabel();
	foreach ( array( "email varchar(190) NOT NULL DEFAULT ''", "mail_k varchar(32) NOT NULL DEFAULT ''", "u_code varchar(22) NOT NULL DEFAULT ''", 'mail_stap tinyint NOT NULL DEFAULT 0', 'mail_fout tinyint NOT NULL DEFAULT 0' ) as $k ) {
		$wpdb->query( "ALTER TABLE $t ADD COLUMN $k" );
	}
	$rij = $wpdb->query( "SELECT email, mail_k, u_code, mail_stap, mail_fout FROM $t LIMIT 1" );
	if ( false === $rij ) { delete_option( 'rx_vn_lock_2' ); return; }
	$p   = get_page_by_path( 'privacy' );
	$oud = 'Anders verwijderen we hem automatisch 120 dagen na je startdatum.</p>';
	if ( $p && false !== strpos( $p->post_content, $oud ) && false === strpos( $p->post_content, 'vier mails bij je voornemen' ) ) {
		$nieuw = substr( $oud, 0, -4 ) . "</p>\n<!-- /wp:paragraph -->\n\n<!-- wp:paragraph -->\n<p>Je kunt je e-mailadres achterlaten voor vier mails bij je voornemen. We gebruiken je adres alleen voor die mails. We verwijderen het na de laatste mail, als je je afmeldt of als je je kaart verwijdert. Afmelden kan met de link onder elke mail.</p>";
		wp_update_post( wp_slash( array( 'ID' => $p->ID, 'post_content' => str_replace( $oud, $nieuw, $p->post_content ) ) ) );
	}
	update_option( 'rx_vn_v', 2, false );
	do_action( 'litespeed_purge_all' );
}, 42 );

/* ---------- Aanmelden en afmelden ---------- */
add_action( 'rest_api_init', function () {
	if ( ! rx_vn_aan() ) { return; }
	register_rest_route( 'rx/v1', '/voornemen/mail', array( 'methods' => 'POST', 'permission_callback' => '__return_true', 'callback' => 'rx_vm_aanmelden' ) );
	register_rest_route( 'rx/v1', '/voornemen/mailuit', array( 'methods' => 'POST', 'permission_callback' => '__return_true', 'callback' => 'rx_vm_afmelden' ) );
} );

function rx_vm_leeg() { return array( 'email' => '', 'mail_k' => '', 'u_code' => '', 'mail_fout' => 0 ); }

/* Telt pogingen; geeft false als de grens is bereikt */
function rx_vm_teller( $naam, $max, $duur ) {
	$key = 'rx_vm_' . md5( wp_salt() . $naam );
	$n   = (int) get_transient( $key );
	if ( $n >= $max ) { return false; }
	set_transient( $key, $n + 1, $duur );
	return true;
}

function rx_vm_dag( $start ) {
	$nu = new DateTime( 'now', new DateTimeZone( 'Europe/Amsterdam' ) );
	return (int) round( ( strtotime( $nu->format( 'Y-m-d' ) . ' UTC' ) - strtotime( $start . ' UTC' ) ) / DAY_IN_SECONDS ) + 1;
}

function rx_vm_aanmelden( WP_REST_Request $q ) {
	global $wpdb;
	if ( ! rx_vm_aan() ) { return rx_vn_fout( 'Aanmelden kan nu niet.', 503 ); }
	if ( '' !== (string) $q->get_param( 'website' ) ) { return array( 'ok' => true ); }
	$r = rx_vn_bij_k( $q );
	if ( ! $r ) { return rx_vn_fout( 'Deze kaart bestaat niet meer.', 404 ); }
	$email = strtolower( sanitize_email( trim( (string) $q->get_param( 'email' ) ) ) );
	if ( ! is_email( $email ) || strlen( $email ) > 190 ) { return rx_vn_fout( 'Controleer je e-mailadres.' ); }
	$dag = rx_vm_dag( $r->start );
	if ( $dag > RX_VN_DAGEN ) { return rx_vn_fout( 'Je 40 dagen zitten erop, dus er komen geen mails meer.' ); }
	$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	if ( ! rx_vm_teller( 'ip' . $ip, 20, HOUR_IN_SECONDS ) || ! rx_vm_teller( 'kaart' . $r->id, 5, DAY_IN_SECONDS ) || ! rx_vm_teller( 'adres' . $email, 3, DAY_IN_SECONDS ) || ! rx_vm_teller( 'alles' . gmdate( 'YmdH' ), 60, HOUR_IN_SECONDS ) ) {
		return rx_vn_fout( 'Er zijn net veel aanmeldingen geweest. Probeer het over een uur nog eens.', 429 );
	}
	// Mails waarvan de dag al voorbij is, slaan we over
	$stap = $dag >= 20 ? 3 : ( $dag >= 8 ? 2 : 1 );
	$nw   = array( 'email' => $email, 'mail_k' => (string) $q->get_param( 'k' ), 'u_code' => rx_vn_code( 16 ), 'mail_stap' => $stap, 'mail_fout' => 0 );
	if ( false === $wpdb->update( rx_vn_tabel(), $nw, array( 'id' => $r->id ) ) ) { return rx_vn_fout( 'Aanmelden is niet gelukt. Probeer het zo nog eens.', 500 ); }
	foreach ( $nw as $k => $v ) { $r->$k = $v; }
	if ( ! rx_vm_stuur( $r, 1 ) ) {
		$wpdb->update( rx_vn_tabel(), rx_vm_leeg(), array( 'id' => $r->id ) );
		return rx_vn_fout( 'Het versturen is niet gelukt. Controleer je e-mailadres of probeer het later nog eens.', 500 );
	}
	return array( 'ok' => true );
}

/* Met de prive-code (vanaf de kaart) of de afmeldcode (vanuit een mail) */
function rx_vm_afmelden( WP_REST_Request $q ) {
	global $wpdb;
	$u = (string) $q->get_param( 'u' );
	$r = preg_match( '/^[A-Za-z0-9_-]{22}$/', $u ) ? rx_vn_rij( 'u_code', $u ) : rx_vn_bij_k( $q );
	if ( $r && false === $wpdb->update( rx_vn_tabel(), rx_vm_leeg(), array( 'id' => $r->id ) ) ) { return rx_vn_fout( 'Afmelden is niet gelukt. Probeer het zo nog eens.', 500 ); }
	return array( 'ok' => true );
}

/* ---------- Teksten ---------- */
function rx_vm_tekst( $r, $nr ) {
	$aantal = '' === $r->dagen ? 0 : count( explode( ',', $r->dagen ) );
	$dag    = rx_vm_dag( $r->start );
	$doel   = '<strong>' . rx_vm_esc( $r->doel ) . '.</strong>';
	if ( 1 === $nr ) {
		$stap = (int) $r->mail_stap;
		$rest = $stap >= 3 ? 'Je krijgt van mij nog één korte mail, als de 40 dagen voorbij zijn.'
			: ( 2 === $stap ? 'Je krijgt van mij nog twee korte mails: halverwege en als de 40 dagen voorbij zijn.' : 'Je krijgt van mij nog drie korte mails: na een week, halverwege en als de 40 dagen voorbij zijn.' );
		return array( 'Je kaart voor de komende 40 dagen', array( 'Dit is je voornemen:<br>' . $doel, 'Via de knop hieronder kom je altijd terug bij je kaart. Houd deze link voor jezelf, want wie hem heeft, kan je dagen afvinken. Voor je vrienden staat er een aparte link op je kaart.', 'KNOP', $rest ), 'Succes!' );
	}
	if ( 2 === $nr ) {
		return array( 'Al een dag gemist?', array( 'Je bent nu een week bezig. Grote kans dat er al een dag tussendoor is geglipt. Is alles gelukt? Dan mag je deze mail overslaan en een beetje trots zijn.', 'Een gemiste dag hoef je niet in te halen. Laat het vakje leeg en ga vandaag gewoon verder.', 'Gaat het vaker mis, maak je voornemen dan kleiner. Van een kwartier maak je vijf minuten. Het helpt ook om het vast te plakken aan iets wat je toch al doet, bijvoorbeeld meteen na het koffiezetten.', 'KNOP' ), 'Groet,' );
	}
	if ( 3 === $nr ) {
		$begin = $aantal < 5
			? "Vandaag is dag $dag en er staan nog niet zoveel vinkjes op je kaart. Dat geeft niet. Je kunt vandaag weer beginnen, of een ander voornemen kiezen dat beter bij je past."
			: "Vandaag is dag $dag en je hebt $aantal dagen afgevinkt.";
		return array( 'Je bent op de helft', array( $begin, 'Het nieuwe is er nu wel een beetje af. Kijk daarom eens terug op de afgelopen weken. Wat merk je er al van? En op welke dagen lukte het niet, wat was er toen aan de hand?', 'Vertel het vanavond aan iemand die je goed kent. Die ziet soms eerder dan jij wat er in de weg zit. En loop je steeds tegen hetzelfde aan, dan kun je er ook eens met een coach over praten.', 'KNOP' ), 'Groet,' );
	}
	return array( 'De 40 dagen zitten erop', array( 'Je voornemen was:<br>' . $doel . ( $aantal ? "<br>Het is $aantal van de 40 keer gelukt." : '' ), 'Neem vijf minuten voor deze drie vragen:</p><ol style="margin:0 0 14px;padding-left:22px"><li>Wat heeft het je opgeleverd?</li><li>Wil je ermee doorgaan?</li><li>Is dit wat je echt wilde, of zit er nog iets anders achter?</li></ol><p style="margin:0 0 14px">Ik ben benieuwd hoe het is gegaan. Je kunt gewoon op deze mail antwoorden. En wil je over die derde vraag eens doorpraten met een coach, dan weet je me te vinden.', 'Dit was de laatste mail. Je e-mailadres wordt hierna verwijderd.' ), 'Groet,' );
}
/* Voorkomt dat mailprogramma's van tekst van de deelnemer een link maken */
function rx_vm_esc( $x ) { return str_replace( '.', '.&#8203;', esc_html( $x ) ); }

function rx_vm_html( $r, $nr ) {
	list( $kop, $al, $groet ) = rx_vm_tekst( $r, $nr );
	$url  = home_url( '/voornemens/' );
	$knop = '<p style="margin:22px 0"><a href="' . esc_url( $url . '#k-' . $r->mail_k ) . '" style="display:inline-block;background:#e8641b;color:#ffffff;text-decoration:none;font-weight:700;padding:14px 26px;border-radius:999px">Open mijn kaart</a></p>';
	$h    = '<p style="margin:0 0 14px">Hoi' . ( '' !== $r->naam ? ' ' . rx_vm_esc( $r->naam ) : '' ) . ',</p>';
	foreach ( $al as $a ) { $h .= 'KNOP' === $a ? $knop : '<p style="margin:0 0 14px">' . $a . '</p>'; }
	return array( $kop, '<!DOCTYPE html><html lang="nl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#f6f8f8;font-family:Arial,Helvetica,sans-serif;color:#0f2e35">'
		. '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f6f8f8;padding:24px 12px"><tr><td align="center">'
		. '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border-radius:16px"><tr><td style="padding:32px;font-size:16px;line-height:1.6">'
		. $h . '<p style="margin:0">' . $groet . '<br>Alexander</p></td></tr></table>'
		. '<p style="font-size:12px;line-height:1.5;color:#566c72;margin:14px 0 0;max-width:560px">Je krijgt deze mail omdat je je e-mailadres hebt achtergelaten bij je voornemen op rexendaal.nl.<br>'
		. ( 4 === $nr ? '' : '<a href="' . esc_url( $url . '#u-' . $r->u_code ) . '" style="color:#566c72">Ik wil deze mails niet meer</a> · ' ) . 'Rexendaal · KvK 76092771 · info@rexendaal.nl</p>'
		. '</td></tr></table></body></html>' );
}

/* ---------- Verzenden ---------- */
function rx_vm_stuur( $r, $nr ) {
	global $wpdb;
	list( $kop, $html ) = rx_vm_html( $r, $nr );
	if ( ! defined( 'RX_ZT_SENDING' ) ) { define( 'RX_ZT_SENDING', 1 ); } // mailfouten zonder adres vastleggen
	// SureMail zet anders overal 'Rexendaal' als naam. Alleen tijdens deze mail mag onze eigen naam erin (niets wordt opgeslagen).
	$cm = 'SureMails\\Inc\\ConnectionManager';
	$cm = class_exists( $cm ) && method_exists( $cm, 'set_connections' ) && method_exists( $cm, 'instance' ) ? $cm::instance() : null;
	$cn = $cm ? $cm->get_connections() : null;
	if ( ! empty( $cn['connections'] ) ) {
		$tijdelijk = $cn;
		foreach ( $tijdelijk['connections'] as $i => $c ) { $tijdelijk['connections'][ $i ]['force_from_name'] = false; }
		$cm->set_connections( $tijdelijk );
	}
	$ok = wp_mail( $r->email, $kop, $html, array(
		'Content-Type: text/html; charset=UTF-8',
		'From: Alexander Heijnen <info@rexendaal.nl>',
		'Reply-To: Alexander Heijnen <info@rexendaal.nl>',
		'List-Unsubscribe: <' . rest_url( 'rx/v1/voornemen/mailuit' ) . '?u=' . $r->u_code . '>',
		'List-Unsubscribe-Post: List-Unsubscribe=One-Click',
	) );
	if ( ! empty( $cn['connections'] ) ) { $cm->set_connections( $cn ); }
	// SureMail bewaart een kopie met adres en prive-link; die halen we direct weg
	$log = $wpdb->prefix . 'suremails_email_log';
	if ( $wpdb->get_var( $wpdb->prepare( 'SHOW TABLES LIKE %s', $wpdb->esc_like( $log ) ) ) === $log ) {
		$wpdb->query( $wpdb->prepare( "DELETE FROM $log WHERE subject = %s AND email_to LIKE %s", $kop, '%' . $wpdb->esc_like( $r->email ) . '%' ) );
	}
	return (bool) $ok;
}

/* Welke mail is vandaag aan de beurt? 0 = geen */
function rx_vm_beurt( $stap, $dag ) {
	if ( $stap < 4 && $dag > RX_VN_DAGEN ) { return 4; }
	if ( $stap < 3 && $dag >= 20 && $dag <= 27 ) { return 3; }
	if ( $stap < 2 && $dag >= 8 && $dag <= 14 ) { return 2; }
	return 0;
}

add_action( 'init', function () {
	$gepland = wp_next_scheduled( 'rx_vm_ronde' );
	if ( rx_vm_aan() && ! $gepland ) { wp_schedule_event( time() + 300, 'hourly', 'rx_vm_ronde' ); }
	if ( ! rx_vm_aan() && $gepland ) { wp_clear_scheduled_hook( 'rx_vm_ronde' ); }
}, 43 );

add_action( 'rx_vm_ronde', 'rx_vm_ronde' );
function rx_vm_ronde( $altijd = false ) {
	global $wpdb;
	if ( ! rx_vm_aan() ) { return; }
	$uur = (int) ( new DateTime( 'now', new DateTimeZone( 'Europe/Amsterdam' ) ) )->format( 'G' );
	if ( true !== $altijd && ( $uur < 9 || $uur > 20 ) ) { return; }
	$t = rx_vn_tabel();
	$n = 0;
	foreach ( (array) $wpdb->get_results( "SELECT * FROM $t WHERE email <> '' ORDER BY start, id" ) as $r ) {
		$oud = (int) $r->mail_stap;
		$nr  = rx_vm_beurt( $oud, rx_vm_dag( $r->start ) );
		if ( ! $nr ) { continue; }
		if ( ++$n > 40 ) { break; }
		// Eerst claimen, zodat twee rondes tegelijk nooit dezelfde mail sturen
		if ( ! $wpdb->query( $wpdb->prepare( "UPDATE $t SET mail_stap = %d WHERE id = %d AND mail_stap = %d AND email <> ''", $nr, $r->id, $oud ) ) ) { continue; }
		if ( rx_vm_stuur( $r, $nr ) ) {
			$wpdb->update( $t, 4 === $nr ? rx_vm_leeg() : array( 'mail_fout' => 0 ), array( 'id' => $r->id ) );
		} elseif ( (int) $r->mail_fout >= 4 ) {
			$wpdb->update( $t, rx_vm_leeg(), array( 'id' => $r->id ) ); // vijf keer mislukt: stoppen
		} else {
			$wpdb->update( $t, array( 'mail_stap' => $oud, 'mail_fout' => (int) $r->mail_fout + 1 ), array( 'id' => $r->id ) );
		}
	}
}
