<?php
/**
 * Vloeiende kopbalk en hero-fit (nf-responsive).
 * Was eerst een must-use plugin (wp-content/mu-plugins/nf-responsive.php); op 10-12-2026 naar het thema verplaatst.
 * - Menu blijft zichtbaar zolang het op een regel past, daarna hamburger. Logo, menu en hamburger schalen vloeiend mee.
 * - Hero-fit: de eerste .rx-hero met .rx-hero-cols wordt passend gemaakt voor het eerste scherm.
 *   Let op: een .rx-hero die niet bovenaan de pagina staat, moet andere kolomklassen hebben (zie rx-mid-cols op de homepage).
 * - Portret en kolommen op /over/, kleine tekstcorrecties in de kwalificaties.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

/* Zolang de oude must-use plugin nog actief is, doet het thema niets (anders dubbel). */
function rx_nf_old_mu_active() {
	$f = defined( 'WPMU_PLUGIN_DIR' ) ? WPMU_PLUGIN_DIR . '/nf-responsive.php' : '';
	if ( ! $f || ! file_exists( $f ) ) { return false; }
	$src = (string) file_get_contents( $f );
	return false === strpos( $src, 'NF_MOVED_TO_THEME' );
}

add_action( 'wp_head', function () {
	if ( is_admin() || rx_nf_old_mu_active() ) { return; }
	echo "<style id=\"nf-responsive-css\">" . <<<'NFCSS'
html.nf-fit .nf-box{display:grid !important;grid-template-columns:minmax(0,1fr) minmax(0,var(--nf-ac,.9fr)) !important;column-gap:clamp(20px,4vw,64px) !important;row-gap:var(--nf-rg,12px) !important;align-items:center !important;padding-top:var(--nf-pt,0px) !important;padding-bottom:var(--nf-pb,0px) !important;margin-top:0 !important;margin-bottom:0 !important}html.nf-fit .nf-box > .nf-h{grid-column:1/-1;grid-row:1;zoom:var(--nf-z,1);position:relative;z-index:2;margin:0 !important;min-width:0}html.nf-fit .nf-box > .nf-h > :last-child{margin-bottom:0 !important}html.nf-fit .nf-box > .nf-t{grid-column:1;grid-row:2;zoom:var(--nf-z,1);position:relative;z-index:2;margin:0 !important;min-width:0;width:auto !important;max-width:none !important}html.nf-fit .nf-box > .nf-t > :first-child{margin-top:0 !important}html.nf-fit .nf-box > .nf-t > :last-child{margin-bottom:0 !important}html.nf-fit .nf-box > .nf-a{grid-column:2;grid-row:2;justify-self:end;align-self:center;position:relative;z-index:1;margin:0 !important;min-width:0;flex:none !important}html.nf-fit .nf-az{zoom:var(--nf-za,1)}html.nf-fit.nf-over .nf-box > .nf-a{grid-row:1/span 2}html.nf-fit.nf-over .nf-box > .nf-h{text-shadow:var(--nf-shadow,none)}html.nf-fit.nf-stack .nf-box{grid-template-columns:minmax(0,1fr) !important}html.nf-fit.nf-stack .nf-box > .nf-a{grid-column:1;grid-row:2;justify-self:center}html.nf-fit.nf-stack .nf-box > .nf-t{grid-row:3}html.nf-fit .nf-opt-off{display:none !important}html.nf-fit .nf-sec{min-height:0 !important}html.nf-fit.nf-side.nf-headcol .nf-box > .nf-h{grid-column:1}html.nf-ready.nf-collapsed .rx-header .wp-block-navigation__responsive-container-open{display:flex !important}html.nf-ready.nf-collapsed .rx-header .wp-block-navigation__responsive-container:not(.is-menu-open){display:none !important}.rx-header:has(.is-menu-open){backdrop-filter:none !important;-webkit-backdrop-filter:none !important;background:#fff}.rx-header .wp-block-navigation__responsive-container-open{width:44px;height:44px;align-items:center;justify-content:center;color:var(--rx-ink)}.rx-header .wp-block-navigation__responsive-container-open svg{display:none}.rx-header .wp-block-navigation__responsive-container-open::before{content:"";display:block;width:30px;height:4px;border-radius:2px;background:currentColor;box-shadow:0 -9px 0 currentColor,0 9px 0 currentColor}.rx-logo{white-space:nowrap}.rx-logo svg{width:clamp(36px,1.5vw + 22px,44px);height:auto}.rx-logo-word{font-size:clamp(1.12rem,.5vw + .85rem,1.32rem)}.rx-header .wp-block-navigation a{font-size:clamp(.86rem,.25vw + .72rem,.93rem)}.rx-header .wp-block-navigation__container{gap:clamp(12px,2vw - 4px,28px)}.rx-header .wp-block-navigation .rx-nav-cta a{padding:clamp(8px,.3vw + 5px,9px) clamp(14px,.6vw + 8px,18px);white-space:nowrap}header.wp-block-template-part:has(> .rx-header){position:sticky;top:var(--wp-admin--admin-bar--height,0px);z-index:100}.rx-hero-art .rx-ring.r1 text{transform:translate(4px,10px)}.rx-hero-art .rx-ring.r2 text{transform:translate(-5px,7px)}.rx-hero-art .rx-ring.r3 text{transform:translate(0,-22px)}.rx-hero-art .rx-core{font-size:16px !important;transform:translate(0,-3px)}html.nf-fit .rx-hero{padding:0 0 clamp(40px,6vh,70px) !important}html.nf-fit .rx-hero > .rx-hero-inner{margin:0 !important}html.nf-fit .rx-hero-art svg{width:470px !important;max-width:none !important;height:auto !important;margin:0 !important}html.nf-fit.nf-side .rx-hero-cols > .nf-a{justify-self:end;align-self:center}html.nf-fit.nf-stack .rx-hero-cols > .nf-t{display:flex !important;flex-direction:column}html.nf-fit.nf-stack .rx-hero-cols > .nf-t > .wp-block-buttons{order:-1;margin:0 0 26px !important}html.nf-fit.nf-stack .rx-hero-cols > .nf-t > .rx-lead{margin:0 !important}html.nf-fit.nf-stack .rx-hero-cols .nf-az{margin:-34px 0 -40px !important}.rx-portrait{position:relative}.rx-portrait > span{visibility:hidden}.rx-portrait::after{content:"";position:absolute;inset:4px;border-radius:28px;background:#0b4f5c url(/wp-content/themes/rexendaal-praktijk/assets/img/alexander-heijnen-2.webp) center 35%/cover no-repeat}.rx-portrait--side{float:right;width:180px;height:180px;margin:4px 0 16px 32px;border-radius:40px;background:conic-gradient(from 210deg,#0b4f5c,#127a8a,#e8641b,#0b4f5c)}.rx-portrait--side::after{inset:5px !important;border-radius:35px !important}.rx-portrait--side ~ h2{clear:both}@media (max-width:600px){.rx-portrait--side{float:none;width:150px;height:150px;margin:8px 0 18px}}.rx-quote-section .rx-quote{background:none !important;border:0 !important;padding:0 !important;border-radius:0 !important}.home .rx-over-cols > .wp-block-column:has(.rx-person){display:none !important}.home .rx-over-cols > .wp-block-column{flex-basis:100% !important;max-width:780px}.rx-bio-cols{display:grid;grid-template-columns:minmax(0,240px) minmax(0,1fr);gap:40px;align-items:center;margin:14px 0 34px}.rx-bio-cols .rx-portrait--side{float:none;width:100%;height:auto;aspect-ratio:1/1;margin:0}.rx-portrait--side::after{background-image:url(/wp-content/themes/rexendaal-praktijk/assets/img/alexander-heijnen-2.webp) !important;background-position:center !important}.rx-bio-cols .rx-creds{margin:0 !important}
.rx-bio-cols .rx-creds li{font-size:17.5px !important;line-height:1.5 !important;margin-bottom:8px !important}
.rx-bio-cols .rx-creds li:last-child{margin-bottom:0 !important}@media (max-width:640px){.rx-bio-cols{grid-template-columns:1fr;gap:22px}.rx-bio-cols .rx-portrait--side{max-width:260px}}
NFCSS
	. "</style>\n";
}, 200 );

add_action( 'wp_footer', function () {
	if ( is_admin() || rx_nf_old_mu_active() ) { return; }
	echo "<script id=\"nf-responsive-js\">" . <<<'NFJS'
window.NF={"nav": ".rx-header .wp-block-navigation", "items": ".wp-block-navigation__container > li", "host": ".rx-header > .wp-block-group", "logo": ".rx-logo", "min": 600, "portrait": "Alexander Heijnen", "textfix": {"WO bedrijfskundige": "Bedrijfskunde Drs/MSc"}, "hero": {"bar": ".rx-header", "sec": ".rx-hero", "box": ".rx-hero-cols", "text": ":scope > .rx-hero-text", "head": ":scope > .rx-eyebrow, :scope > h1, :scope > .rx-lead-strong", "art": ":scope > .wp-block-column:not(.rx-hero-text)", "az": ".rx-hero-art", "body": ".rx-lead", "over": true, "headcol": true, "ac": 1, "aw": 1.25, "zaMax": 1.2, "fold": ".wp-block-buttons", "stackZ": 0.9}};
(function () {
  var d = document, h = d.documentElement, c = window.NF || {};
  // Hero: kopregels uit de tekstkolom halen en over de volle breedte erboven zetten
  if (c.hero) {
    var hb = d.querySelector(c.hero.box), ht = hb && hb.querySelector(c.hero.text);
    if (ht) {
      var hs = ht.querySelectorAll(c.hero.head);
      if (hs.length) {
        var hw = d.createElement('div');
        hw.className = 'nf-hero-head';
        [].forEach.call(hs, function (e) { hw.appendChild(e); });
        hb.insertBefore(hw, hb.firstChild);
        // lege regels (ook &nbsp;) die nu bovenaan de tekstkolom staan weghalen
        while (ht.firstChild && ht.firstChild.nodeType === 3 && !ht.firstChild.textContent.replace(/[\s\u00a0]/g, '')) ht.removeChild(ht.firstChild);
        h.classList.add('nf-hero-split');
        if (c.hero.sec) heroFit(c.hero);
      }
    }
  }
  // ---- Hero-fit: titel, ondertitel, tekst, beeld en knoppen altijd boven de vouw ----
  function heroFit(c) {
    var sec = d.querySelector(c.sec), box = sec && sec.querySelector(c.box);
    if (!box || !window.CSS || !CSS.supports('zoom', '1')) return;
    var head = box.querySelector(':scope > .nf-hero-head'), text = box.querySelector(c.text), art = box.querySelector(c.art);
    if (!head || !text || !art) return;
    var az = c.az ? art.querySelector(c.az) : art; if (!az) return;
    var body = text.querySelector(c.body) || text, opt = c.opt ? [].slice.call(box.querySelectorAll(c.opt)) : [];
    sec.classList.add('nf-sec'); box.classList.add('nf-box'); head.classList.add('nf-h'); text.classList.add('nf-t'); art.classList.add('nf-a'); az.classList.add('nf-az');
    var ac = c.ac || 0.9, aw = c.aw || 1, zaMax = c.zaMax || 1.3, lastW = -1, lastH = -1, raf = 0;
    var fold = c.fold ? text.querySelector(c.fold) : null;   // op telefoon hoeft alleen tot hier boven de vouw
    if (c.headcol) h.classList.add('nf-headcol');
    function px(v) { return parseFloat(v) || 0; }
    function set(k, v) { box.style.setProperty(k, v); }
    function mode(m) { h.classList.toggle('nf-side', m === 'side'); h.classList.toggle('nf-stack', m === 'stack'); h.classList.toggle('nf-over', m === 'side' && !!c.over); }
    function fit() {
      raf = 0;
      var W = innerWidth, V = innerHeight;
      lastW = W; lastH = V;
      h.classList.add('nf-fit');
      set('--nf-pt', '0px'); set('--nf-pb', '0px'); set('--nf-z', 1); set('--nf-za', 1);
      opt.forEach(function (e) { e.classList.remove('nf-opt-off'); });
      mode('side');
      var ar = az.getBoundingClientRect(), dW = ar.width || 1, dH = ar.height || 1;     // ontwerpmaat van het beeld
      // in de stapel kan het beeld negatieve marges hebben (deco mag over de rand); dan telt de hoogte zonder die rand
      mode('stack'); var am = getComputedStyle(az), dHs = Math.max(1, az.getBoundingClientRect().height + px(am.marginTop) + px(am.marginBottom)); mode('side');
      var bodyPx = px(getComputedStyle(body).fontSize) || 16;
      var P = Math.min(40, Math.max(12, V * 0.03)), rg = Math.min(22, Math.max(8, V * 0.018));
      set('--nf-rg', rg + 'px');
      // vaste menubalk die over de hero heen valt (BrainSprint): die ruimte telt niet mee
      var bar = c.bar ? d.querySelector(c.bar) : null, ov = bar ? Math.max(0, bar.getBoundingClientRect().bottom - (sec.getBoundingClientRect().top + scrollY)) : 0;
      var zMin = 13 / bodyPx, zMax = Math.max(1, Math.min(1.35, W / 700, V / 760));
      if (zMax < zMin) zMax = zMin;
      var cs = getComputedStyle(box), inner = box.clientWidth - px(cs.paddingLeft) - px(cs.paddingRight), gap = px(cs.columnGap);
      function room(m) {   // beschikbare hoogte voor de inhoud van het raster
        var sr = sec.getBoundingClientRect(), br = box.getBoundingClientRect();
        // onder elkaar met 'fold': de rest van de tekst loopt toch door onder de vouw, dus de ruimte onderin de sectie telt niet
        var under = (m === 'stack' && fold) ? 0 : sr.bottom - br.bottom;
        return V - (br.top + scrollY) - under - 2 * P - ov;
      }
      function tryAt(m, z, C) {   // geeft beeldschaal terug, of -1 als het niet past
        set('--nf-z', z); set('--nf-za', 0.01);
        var hh = head.getBoundingClientRect().height, th = text.getBoundingClientRect().height, used, avail, wl, minA;
        if (m === 'side') {
          used = hh + rg + th; avail = c.over ? C : C - hh - rg; wl = (inner - gap) * ac / (1 + ac) * aw / dW; minA = Math.max(120, C * 0.32);
        } else {
          if (fold) th = fold.getBoundingClientRect().bottom - text.getBoundingClientRect().top;
          used = hh + th + 2 * rg; avail = C - used; wl = inner / dW; minA = Math.max(90, C * 0.2);
        }
        var h1 = m === 'stack' ? dHs : dH, za = Math.min(avail / h1, wl, zaMax, z * zaMax);
        return used <= C && za * h1 >= minA ? za : -1;
      }
      function best(m) {
        mode(m);
        if (m === 'side' && (inner - gap) / (1 + ac) < 260) return null;   // tekstkolom te smal
        var C = room(m);
        if (tryAt(m, zMin, C) < 0) return null;
        var lo = zMin, hi = m === 'stack' && c.stackZ ? Math.max(zMin, Math.min(zMax, c.stackZ)) : zMax;   // stackZ: op telefoon gaat het beeld voor
        if (tryAt(m, hi, C) >= 0) lo = hi;
        else for (var i = 0; i < 7; i++) { var mid = (lo + hi) / 2; if (tryAt(m, mid, C) >= 0) lo = mid; else hi = mid; }
        return { m: m, z: lo, za: tryAt(m, lo, C), C: C };
      }
      function pick() {
        var s = best('side'), t = best('stack');
        // liggend scherm: naast elkaar zodra dat past; anders de opbouw met de grootste tekst
        if (s && (!t || W >= V * 1.25 || s.z >= t.z * 0.9)) return s;
        return t;
      }
      var r = pick();
      for (var k = 0; !r && k < opt.length; k++) { opt[k].classList.add('nf-opt-off'); r = pick(); }   // laatste redmiddel
      if (!r) { mode('stack'); r = { m: 'stack', z: zMin, za: Math.max(0.2, 90 / dH), C: room('stack') }; }
      mode(r.m); set('--nf-z', r.z); set('--nf-za', r.za);
      var extra = Math.max(0, r.C - box.getBoundingClientRect().height) / 2;
      set('--nf-pt', (P + ov + extra) + 'px'); set('--nf-pb', (P + extra) + 'px');
      h.setAttribute('data-nf-hero', r.m + ' ' + r.z.toFixed(2) + '/' + r.za.toFixed(2));
    }
    function queue() {
      // telefoon: de adresbalk verschuift tijdens scrollen; dan niet opnieuw schalen
      if (innerWidth === lastW && (innerHeight === lastH || scrollY > 40)) return;
      if (!raf) raf = requestAnimationFrame(fit);
    }
    fit();
    addEventListener('resize', queue);
    function again() { lastW = -1; queue(); }
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(again);
    addEventListener('load', again);
    [].forEach.call(art.querySelectorAll('img'), function (i) { if (!i.complete) i.addEventListener('load', again); });
    window.nfHeroFit = fit;
  }
  // pagina 'Over': onder de kop en de inleiding twee kolommen, foto links en de opsomming rechts
  if (c.portrait) [].forEach.call(d.querySelectorAll('.entry-content > h2'), function (e) {
    if (e.textContent.trim() !== c.portrait || d.querySelector('.entry-content .rx-portrait')) return;
    var list = e.nextElementSibling;
    while (list && list.tagName !== 'UL' && list.tagName !== 'H2') list = list.nextElementSibling;
    if (!list || list.tagName !== 'UL') return;
    var cols = d.createElement('div'); cols.className = 'rx-bio-cols';
    var p = d.createElement('div'); p.className = 'rx-portrait rx-portrait--side'; p.setAttribute('aria-hidden', 'true'); p.innerHTML = '<span></span>';
    list.parentNode.insertBefore(cols, list); cols.appendChild(p); cols.appendChild(list);
  });
  // kleine tekstcorrecties in de opsomming van kwalificaties
  if (c.textfix) [].forEach.call(d.querySelectorAll('.rx-creds li'), function (li) { var t = li.textContent.trim(); if (c.textfix[t]) li.textContent = c.textfix[t]; });
  var nav = d.querySelector(c.nav), host = d.querySelector(c.host), logo = c.logo ? d.querySelector(c.logo) : null;
  if (!nav || !host) return;
  // korte labels: eerste woord in een eigen span, zodat een stap het kan verbergen ('Creativity Training' -> 'Training')
  if (c.short) [].forEach.call(d.querySelectorAll(c.short), function (e) {
    var t = e.firstChild; if (!t || t.nodeType !== 3) return;
    var m = t.textContent.match(/^(\s*\S+)(\s+)([\s\S]*)$/); if (!m) return;
    var w = d.createElement('span'); w.className = 'nf-w1'; w.textContent = m[1] + ' ';
    e.insertBefore(w, t); t.textContent = m[3];
  });
  var min = c.min || 768, gap = c.gap || 16, levels = c.levels || 0, raf = 0, lastW = -1;

  function visibleItems() {
    return [].filter.call(nav.querySelectorAll(c.items), function (e) { return e.getClientRects().length > 0; });
  }
  function fits() {
    var list = visibleItems();
    if (!list.length) return true;
    var hr = host.getBoundingClientRect(), top = list[0].getBoundingClientRect().top, minL = Infinity, maxR = -Infinity;
    for (var i = 0; i < list.length; i++) {
      var r = list[i].getBoundingClientRect();
      if (Math.abs(r.top - top) > 4) return false;           // menu loopt over 2 regels
      if (r.left < minL) minL = r.left;
      if (r.right > maxR) maxR = r.right;
    }
    if (maxR > hr.right + 1) return false;                    // valt buiten de balk
    if (logo && minL < logo.getBoundingClientRect().right + gap) return false; // botst met logo
    return true;
  }
  // stap 0 = normaal; stap 1..n = steeds compacter (kleinere letters, kleiner logo, ...)
  function level(n) { for (var i = 1; i <= levels; i++) h.classList.toggle('nf-l' + i, i <= n); }
  function check(force) {
    raf = 0;
    var w = h.clientWidth;
    if (!force && w === lastW) return;
    lastW = w;
    var found = -1;
    if (w >= min) {
      h.classList.add('nf-measure');
      h.classList.remove('nf-collapsed');
      for (var n = 0; n <= levels; n++) { level(n); if (fits()) { found = n; break; } }
      h.classList.remove('nf-measure');
    }
    if (found < 0) level(0);
    h.classList.toggle('nf-collapsed', found < 0);
  }
  function queue() { if (!raf) raf = requestAnimationFrame(function () { check(false); }); }
  function recheck() { lastW = -1; queue(); }

  h.classList.add('nf-ready');
  check(true);
  if (window.ResizeObserver) new ResizeObserver(queue).observe(h); else addEventListener('resize', queue);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(recheck);
  addEventListener('load', recheck);
})();
NFJS
	. "</script>\n";
}, 5 );
