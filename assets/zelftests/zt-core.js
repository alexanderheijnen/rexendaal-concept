/* Rexendaal zelftests: gedeelde logica (korte uitslag, opt-in, rapportlink) */
(function () {
  'use strict';
  const CFG = window.RXZT_CFG || {};
  const MODS = {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Antwoorden compact in de link: JSON -> UTF-8 -> base64url
  function encode(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = ''; bytes.forEach(b => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decode(str) {
    try {
      const b64 = String(str).replace(/-/g, '+').replace(/_/g, '/');
      const bin = atob(b64 + '==='.slice((b64.length + 3) % 4));
      return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
    } catch (e) { return null; }
  }

  function datum() { return new Date().toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }); }

  /* Opt-in onder de korte uitslag */
  function optin(host, test, state, summary) {
    const mod = MODS[test];
    host.innerHTML = `
      <div class="zt-optin">
        <div class="zt-optin-txt">
          <span class="zt-eyebrow">Uitgebreid rapport</span>
          <h3>Ontvang je volledige rapport per mail</h3>
          <p>${esc(mod.optinText || 'Met al je antwoorden, de volledige analyse en tips om mee verder te gaan. Ook handig om te bespreken met een coach.')}</p>
        </div>
        <form class="zt-form" novalidate>
          <label>Voornaam<input type="text" name="naam" autocomplete="given-name" maxlength="60"></label>
          <label>E-mailadres*<input type="email" name="email" autocomplete="email" required maxlength="120"></label>
          <div class="zt-hp" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
          <label class="zt-consent"><input type="checkbox" name="ok" value="1" required><span>${esc(mod.consentText || 'Stuur mij mijn rapport en vier korte mails met uitleg en tips over werkgeluk en loopbaan.')} Afmelden kan altijd, met één klik. Lees de <a href="/privacy/" target="_blank" rel="noopener">privacyverklaring</a>.</span></label>
          <button type="submit" class="zt-btn zt-cta">Stuur mijn rapport</button>
          <div class="zt-msg" role="status"></div>
        </form>
      </div>`;
    const form = host.querySelector('form'), msg = host.querySelector('.zt-msg'), started = Date.now();
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const fd = new FormData(form);
      const email = String(fd.get('email') || '').trim();
      msg.className = 'zt-msg';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.textContent = 'Vul een geldig e-mailadres in.'; msg.classList.add('err'); return; }
      if (!fd.get('ok')) { msg.textContent = 'Vink het vakje aan om je rapport te ontvangen.'; msg.classList.add('err'); return; }
      const btn = form.querySelector('button'); btn.disabled = true; btn.textContent = 'Bezig met versturen…';
      try {
        const res = await fetch(CFG.rest, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ test, naam: fd.get('naam') || '', email, ok: 1, website: fd.get('website') || '', ms: Date.now() - started,
            d: encode(state), label: summary.label || '', kern: summary.kern || '' })
        });
        const out = await res.json().catch(() => ({}));
        if (!res.ok || !out.ok) throw new Error(out.message || 'fout');
        form.innerHTML = `<div class="zt-done"><strong>Gelukt!</strong> Je rapport is onderweg naar <b>${esc(email)}</b>. Zie je niets binnen een paar minuten? Kijk dan even in je map met reclame of spam.</div>`;
        if (window.gtag) window.gtag('event', 'generate_lead', { test });
      } catch (err) {
        btn.disabled = false; btn.textContent = 'Stuur mijn rapport';
        msg.textContent = (err && err.message && err.message !== 'fout') ? err.message : 'Er ging iets mis bij het versturen. Probeer het nog eens, of mail naar info@rexendaal.nl.';
        msg.classList.add('err');
      }
    });
  }

  /* Na afloop van een test: korte uitslag + opt-in */
  function finish(root, test, state) {
    const mod = MODS[test];
    root.innerHTML = `<div class="zt-short"></div><div class="zt-optin-host"></div>
      <div class="zt-after"><a href="/test-jezelf/" class="zt-btn zt-ghost">Bekijk de andere tests</a><button type="button" class="zt-btn zt-ghost" data-zt-restart>Test opnieuw doen</button></div>`;
    const summary = mod.renderShort(root.querySelector('.zt-short'), state) || {};
    optin(root.querySelector('.zt-optin-host'), test, state, summary);
    root.querySelector('[data-zt-restart]').onclick = () => { if (confirm('Opnieuw beginnen? Je huidige antwoorden verdwijnen.')) start(root, test); };
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function start(root, test) {
    const mod = MODS[test];
    if (!mod) return;
    root.classList.add('zt-' + test);
    mod.mountTest(root, state => finish(root, test, state));
  }

  /* Rapportpagina: /rapport/?t=...&d=...&n=... */
  function report(root) {
    const q = new URLSearchParams(location.search);
    const test = q.get('t'), data = decode(q.get('d') || ''), naam = (q.get('n') || '').slice(0, 60);
    const mod = MODS[test];
    if (!mod || !data) {
      root.innerHTML = `<div class="zt-card"><h2>Rapport niet gevonden</h2><p>De link naar je rapport is niet compleet. Open de link opnieuw vanuit je e-mail, of doe de test opnieuw via <a href="/test-jezelf/">Test jezelf</a>.</p></div>`;
      return;
    }
    const cta = mod.reportCta || ['Wil je hier samen naar kijken?', 'In een gratis online kennismaking van 30 minuten bespreken we je uitslag en kijken we welke stap het meeste oplevert. Vrijblijvend.', '/coaching/#contact'];
    root.classList.add('zt-' + test, 'zt-report');
    root.innerHTML = `
      <div class="zt-reporthead">
        <span class="zt-eyebrow">Volledig rapport</span>
        <h2>${esc(mod.title)}</h2>
        <p class="zt-muted">${naam ? 'Voor <b>' + esc(naam) + '</b> · ' : ''}Opgevraagd op ${datum()}</p>
        <div class="zt-noprint zt-row"><button type="button" class="zt-btn zt-cta" onclick="window.print()">Opslaan als pdf of printen</button></div>
      </div>
      <div class="zt-full"></div>
      <div class="zt-card zt-band zt-noprint">
        <h2>${esc(cta[0])}</h2>
        <p>${esc(cta[1])}</p>
        <a class="zt-btn zt-cta" href="${esc(cta[2])}">Plan een gratis kennismaking</a>
      </div>
      ${mod.noReferral ? '' : `<div class="zt-card zt-refer zt-noprint">
        <span class="zt-eyebrow">Speciaal voor je leidinggevende</span>
        <h3>Hoe staat jullie team ervoor?</h3>
        <p>Er is ook een korte teamtest voor leidinggevenden: 21 vragen, ongeveer 6 minuten. Denk je dat je leidinggevende er iets aan heeft? Stuur de link gerust door. Je eigen uitslag blijft van jou.</p>
        <div class="zt-row"><a class="zt-btn zt-ghost" href="mailto:?subject=${encodeURIComponent('Een korte teamtest')}&body=${encodeURIComponent('Ik kwam deze korte teamtest voor leidinggevenden tegen (21 vragen, 6 minuten). Misschien interessant voor ons team: ' + location.origin + '/teamtest/')}">Stuur de link door</a><a class="zt-link" href="/teamtest/">Bekijk de teamtest</a></div>
      </div>`}
      <div class="zt-after zt-noprint"><a href="/test-jezelf/" class="zt-btn zt-ghost">Doe ook de andere tests</a></div>`;
    mod.renderFull(root.querySelector('.zt-full'), data, { naam });
  }

  const RXZT = {
    register(id, mod) { MODS[id] = mod; },
    esc, encode, decode, datum, start, report, finish, optin,
    boot() {
      document.querySelectorAll('.rx-zt[data-zt]').forEach(el => start(el, el.dataset.zt));
      document.querySelectorAll('.rx-zt[data-zt-rapport]').forEach(el => report(el));
    }
  };
  window.RXZT = RXZT;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => RXZT.boot());
  else if (document.readyState === 'complete') setTimeout(() => RXZT.boot(), 0);
  else window.addEventListener('load', () => RXZT.boot());
})();
