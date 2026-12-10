/* Zelftest: Energiemeter (energiekosten en -baten, werk en privé) */
(function () {
  'use strict';
  const Z = window.RXZT; if (!Z) return;
  const esc = Z.esc;
  const DIMS = ['Cognitief', 'Emotioneel', 'Fysiek', 'Contextueel'];
  const STEPS = [
    { key: '1A', domain: 'Werk', kind: 'cost', title: 'Wat kost je werk je aan energie?', sub: 'Energiekosten op het werk', items: [
      'Ik moet langdurig schakelen tussen complexe taken, onderbrekingen verwerken of werken onder hoge tijdsdruk.',
      'Ik moet regelmatig lastige gesprekken voeren, emoties van anderen opvangen of mijn eigen gevoelens onderdrukken.',
      'Mijn werk vraagt een belastende houding, langdurig beeldschermwerk zonder pauze of fysieke inspanning.',
      'Ik ervaar onduidelijkheid over mijn taken, bureaucratie, rolconflicten of een gebrek aan grip op mijn planning.'] },
    { key: '1B', domain: 'Werk', kind: 'gain', title: 'Wat levert je werk je aan energie op?', sub: 'Energiebaten op het werk', items: [
      'Mijn werk biedt mij intellectuele uitdaging, flow-momenten en ruimte om nieuwe vaardigheden te leren.',
      "Ik voel mij gewaardeerd, ervaar psychologische veiligheid en krijg oprechte steun van collega's en leidinggevende.",
      'Mijn werkomgeving (licht, geluid, ergonomie) ondersteunt mijn vitaliteit en biedt ruimte voor beweging en pauzes.',
      'Ik heb voldoende autonomie om zelf te bepalen hoe, waar en wanneer ik mijn werk uitvoer, en zie het nut ervan in.'] },
    { key: '2A', domain: 'Privé', kind: 'cost', title: 'Wat kost je privéleven je aan energie?', sub: 'Energiekosten privé', items: [
      'Ik draag veel mentale last (mental load) voor het regelen van het huishouden, financiën, planning of administratie.',
      'Ik heb zorgen over naasten, mantelzorgtaken, relatiespanningen of het gevoel tekort te schieten richting anderen.',
      'Ik heb een tekort aan kwalitatieve slaap, ervaar lichamelijke onrust of verricht zware huishoudelijke of fysieke taken.',
      'Mijn vrije tijd wordt versnipperd door sociale verplichtingen, bereikbaarheid voor werk of reistijd.'] },
    { key: '2B', domain: 'Privé', kind: 'gain', title: 'Wat levert je privéleven je aan energie op?', sub: 'Herstel en energiebronnen privé', items: [
      'Ik kan na werktijd mentaal volledig loskomen van mijn werk zonder te piekeren.',
      'Ik ervaar diepe verbinding, plezier en steun in mijn sociale relaties en voel ruimte om helemaal mezelf te zijn.',
      'Ik ervaar actieve ontspanning (sport, natuur) én passieve rust waardoor mijn lichaam aantoonbaar oplaadt.',
      'Ik heb volledige regie over mijn vrije tijd en besteed die aan zaken die mij zingeving of meesterschap geven.'] }
  ];

  function mountTest(root, done) {
    const a = new Array(16).fill(0);
    let step = -1;
    const render = () => {
      if (step < 0) {
        root.innerHTML = `<div class="zt-card">
          <span class="zt-eyebrow">Zo werkt het</span>
          <p>De meter verdeelt je leven in <b>werk</b> en <b>privé</b>, en kijkt in beide naar wat energie <b>kost</b> en wat energie <b>oplevert</b>. Steeds over vier kanten:</p>
          <div class="zt-grid4">
            <div class="zt-pill"><b>Cognitief</b><span>Denken, schakelen, focus</span></div>
            <div class="zt-pill"><b>Emotioneel</b><span>Gevoelens, relaties, steun</span></div>
            <div class="zt-pill"><b>Fysiek</b><span>Lichaam, slaap, omgeving</span></div>
            <div class="zt-pill"><b>Contextueel</b><span>Regie, duidelijkheid, autonomie</span></div>
          </div>
          <p>Geef bij elk van de 16 stellingen een score van <b>1</b> (helemaal niet van toepassing) tot <b>5</b> (zeer sterk van toepassing). Denk daarbij aan <b>de afgelopen vier weken</b>. Het kost ongeveer 4 minuten.</p>
          <div class="zt-row zt-end"><button type="button" class="zt-btn zt-cta" data-go="0">Start de test</button></div></div>`;
      } else {
        const s = STEPS[step], n = a.filter(Boolean).length;
        root.innerHTML = `
          <div class="zt-progress"><i style="width:${n / 16 * 100}%"></i></div>
          <div class="zt-stepinfo"><span>Stap ${step + 1} van 4 · ${s.domain}</span><span>${n} van 16 beantwoord</span></div>
          <div class="zt-card">
            <div class="zt-domain">${s.domain} <span class="zt-badge ${s.kind}">${s.kind === 'cost' ? 'Kosten' : 'Baten'}</span></div>
            <h3>${s.title}</h3><p class="zt-muted">${s.sub} · afgelopen vier weken</p>
            ${s.items.map((t, i) => { const k = step * 4 + i; return `<div class="zt-q" role="radiogroup" aria-label="${esc(t)}">
              <div class="zt-dim">${DIMS[i]}</div><div class="zt-stm">${t}</div>
              <div class="zt-scale">${[1, 2, 3, 4, 5].map(v => `<button type="button" class="${a[k] === v ? 'on' : ''}" data-k="${k}" data-v="${v}" aria-pressed="${a[k] === v}">${v}</button>`).join('')}</div>
              <div class="zt-anchors"><span>Helemaal niet</span><span>Zeer sterk</span></div></div>`; }).join('')}
          </div>
          <div class="zt-row zt-between">
            <button type="button" class="zt-btn zt-ghost" data-go="${step - 1}" ${step === 0 ? 'style="visibility:hidden"' : ''}>Vorige</button>
            <button type="button" class="zt-btn zt-cta" data-go="${step + 1}" ${s.items.every((_, i) => a[step * 4 + i]) ? '' : 'disabled'}>${step === 3 ? 'Bekijk mijn uitslag' : 'Volgende'}</button>
          </div>`;
      }
    };
    root.onclick = e => {
      const b = e.target.closest('button'); if (!b || !root.contains(b)) return;
      if (b.dataset.k !== undefined) {
        const k = +b.dataset.k; a[k] = +b.dataset.v;
        const q = b.closest('.zt-q');
        q.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
        const s = STEPS[step], n = a.filter(Boolean).length;
        root.querySelector('.zt-progress i').style.width = (n / 16 * 100) + '%';
        root.querySelector('.zt-stepinfo span:last-child').textContent = `${n} van 16 beantwoord`;
        root.querySelector('[data-go="' + (step + 1) + '"]').disabled = !s.items.every((_, i) => a[step * 4 + i]);
        const next = q.nextElementSibling;
        if (next && next.classList.contains('zt-q')) next.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      if (b.dataset.go !== undefined && !b.disabled) {
        const g = +b.dataset.go;
        if (g > 3) { root.onclick = null; done(a.slice()); return; }
        step = g; render(); root.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    render();
  }

  function calc(a) {
    const sub = i => a[i * 4] + a[i * 4 + 1] + a[i * 4 + 2] + a[i * 4 + 3];
    const A1 = sub(0), B1 = sub(1), A2 = sub(2), B2 = sub(3), cost = A1 + A2, gain = B1 + B2, net = gain - cost;
    let zone, zc, zt;
    if (net >= 6) { zone = 'Positieve spiraal'; zc = 'pos'; zt = 'Je energiebronnen vangen je belasting ruim op. Je bouwt reserves op en bent veerkrachtig.'; }
    else if (net >= -2) { zone = 'Kwetsbaar evenwicht'; zc = 'mid'; zt = 'Je speelt quitte, maar hebt weinig buffer. Een onverwachte tegenslag op je werk of thuis kan je direct in het rood trekken.'; }
    else { zone = 'Verliesspiraal'; zc = 'neg'; zt = 'Je teert in op je reserves. Houdt dit langer dan enkele weken aan, dan neemt het risico op chronische vermoeidheid, prikkelbaarheid en uitval sterk toe.'; }
    return { A1, B1, A2, B2, cost, gain, net, zone, zc, zt };
  }

  function hero(r) {
    const pos = ((r.net + 32) / 64 * 100).toFixed(1);
    return `<div class="zt-card zt-hero zt-z-${r.zc}">
      <div class="zt-muted zt-small"><b>Netto energiebalans</b></div>
      <div class="zt-num">${r.net > 0 ? '+' : ''}${r.net}</div>
      <div class="zt-lbl">${r.zone}</div>
      <p>${r.zt}</p>
      <div class="zt-gauge"><div class="zt-mark" style="left:${pos}%"></div></div>
      <div class="zt-gauge-lbl"><span>−32</span><span>−3</span><span>+6</span><span>+32</span></div>
      <div class="zt-totals"><div><b class="gain">${r.gain}</b><small>Totale baten (8–40)</small></div><div><b class="cost">${r.cost}</b><small>Totale kosten (8–40)</small></div></div>
    </div>`;
  }

  function renderShort(el, a) {
    const r = calc(a);
    el.innerHTML = `<span class="zt-eyebrow">Jouw uitslag</span><h2>Jouw energiebalans</h2>${hero(r)}
      <p class="zt-muted">In je volledige rapport zie je waar het lek zit (werk of privé), welke dimensie het zwaarst weegt en wat je eraan kunt doen, met al je antwoorden op een rij.</p>`;
    return { label: 'Energiemeter', kern: `${r.zone} (netto ${r.net > 0 ? '+' : ''}${r.net})` };
  }

  function renderFull(el, a) {
    if (!Array.isArray(a) || a.length !== 16) { el.innerHTML = '<p>Dit rapport kon niet worden gelezen.</p>'; return; }
    const r = calc(a);
    const adv = [];
    const highC = r.cost >= 28, highG = r.gain >= 28, lowC = r.cost <= 20, lowG = r.gain <= 20;
    const workOut = r.A1 - r.B1 >= 4, privStrong = r.B2 - r.A2 >= 4, privOut = r.A2 - r.B2 >= 4, workStrong = r.B1 - r.A1 >= 4;
    if (highC && highG) adv.push(['Overdrive: bevlogen, maar risicovol', 'Je haalt veel energie uit je werk en privéleven, maar betaalt ook een hoge prijs. De oplossing is niet nóg meer leuke dingen doen, maar je kosten verlagen en je hersteltijd bewaken.']);
    if (lowC && lowG) adv.push(['Onderprikkeling: risico op bore-out', 'Er wordt weinig van je gevraagd, maar je krijgt er ook weinig energie voor terug. Zoek het in meer uitdaging, iets nieuws leren en meer eigen regie.']);
    if (workOut && privStrong) adv.push(['Je privéleven is de accu van een te zware baan', 'Thuis laad je op, maar je werk vraagt meer dan het geeft. Onderzoek op je werk hoe je meer autonomie krijgt of de taakeisen begrenst.']);
    if (privOut && workStrong) adv.push(['Werk geeft energie, thuis laad je niet op', 'Je werk biedt structuur en energie, maar privé raak je meer kwijt dan je terugkrijgt. Richt je op het verminderen van je mentale last en bescherm pure hersteltijd.']);
    if (!adv.length) {
      if (workOut) adv.push(['Je werk kost meer dan het oplevert', 'Op het werk is je balans negatief. Kijk welke taakeisen je kunt begrenzen en waar je meer regie of steun kunt organiseren.']);
      if (privOut) adv.push(['Privé kost je meer dan het oplevert', 'Thuis is je balans negatief. Kijk waar je mentale last kunt delen of laten vallen en hoe je echte hersteltijd vrijmaakt.']);
    }
    if (!adv.length && r.A1 > r.B1 && r.A2 > r.B2) adv.push(['Zowel werk als privé kosten meer dan ze opleveren', 'Er is niet één duidelijk lek: je balans is op beide terreinen negatief. Begin bij de dimensie met het laagste saldo in de tabel hieronder.']);
    if (!adv.length) adv.push(['Geen uitgesproken patroon', 'Werk en privé liggen redelijk in lijn met elkaar. Gebruik de tabel hieronder om te zien welke dimensie het meest kost of het minst oplevert: daar zit je kleinste, meest gerichte verbeterstap.']);

    const rows = DIMS.map((d, i) => ({ d, a1: a[i], b1: a[4 + i], a2: a[8 + i], b2: a[12 + i] }));
    rows.forEach(x => { x.net = (x.b1 + x.b2) - (x.a1 + x.a2); });
    const minNet = Math.min(...rows.map(x => x.net));
    const worst = rows.filter(x => x.net === minNet);
    const joinNl = arr => arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' en ' + arr[arr.length - 1];
    const sgn = n => (n > 0 ? '+' : '') + n;
    const worstTxt = worst.length === rows.length
      ? `Alle vier de dimensies hebben hetzelfde saldo (${sgn(minNet)}). Er springt er dus niet één uit; kijk vooral naar de losse scores in de tabel.`
      : worst.length === 1
        ? `Je zwakste dimensie is <b>${worst[0].d.toLowerCase()}</b> (saldo ${sgn(minNet)}). Daar levert een kleine verandering waarschijnlijk het meeste op.`
        : `Je zwakste dimensies zijn <b>${joinNl(worst.map(x => x.d.toLowerCase()))}</b> (${worst.length === 2 ? 'allebei' : 'elk'} saldo ${sgn(minNet)}). Daar levert een kleine verandering waarschijnlijk het meeste op.`;
    const cc = v => v >= 4 ? 'zt-c-bad' : '', gc = v => v <= 2 ? 'zt-c-warn' : (v >= 4 ? 'zt-c-good' : '');
    const sg = n => `<b class="${n > 0 ? 'gain' : n < 0 ? 'cost' : ''}">${n > 0 ? '+' : ''}${n}</b>`;
    const bar = (l, v, c) => `<div class="zt-barrow"><span>${l}</span><div class="zt-bar"><i class="${c}" style="width:${v / 20 * 100}%"></i></div><b>${v}</b></div>`;

    el.innerHTML = hero(r) + `
      <div class="zt-card"><h3>Werk en privé naast elkaar</h3>
        ${bar('Werk · kosten', r.A1, 'cost')}${bar('Werk · baten', r.B1, 'gain')}${bar('Privé · kosten', r.A2, 'cost')}${bar('Privé · baten', r.B2, 'gain')}
        <div class="zt-pair"><div>Balans werk<br>${sg(r.B1 - r.A1)}</div><div>Balans privé<br>${sg(r.B2 - r.A2)}</div></div></div>
      <div class="zt-card"><h3>Waar zit het lek?</h3>${adv.map(x => `<div class="zt-advice"><h4>${x[0]}</h4><p>${x[1]}</p></div>`).join('')}</div>
      <div class="zt-card"><h3>Per dimensie</h3><p class="zt-muted zt-small">Hoge kosten zijn rood gemarkeerd, lage baten geel.</p>
        <div class="zt-scroll"><table class="zt-table"><thead><tr><th>Dimensie</th><th>Werk kosten</th><th>Werk baten</th><th>Privé kosten</th><th>Privé baten</th><th>Saldo</th></tr></thead>
        <tbody>${rows.map(x => `<tr><td><b>${x.d}</b></td><td><span class="zt-cell ${cc(x.a1)}">${x.a1}</span></td><td><span class="zt-cell ${gc(x.b1)}">${x.b1}</span></td><td><span class="zt-cell ${cc(x.a2)}">${x.a2}</span></td><td><span class="zt-cell ${gc(x.b2)}">${x.b2}</span></td><td>${sg(x.net)}</td></tr>`).join('')}</tbody></table></div>
        <p>${worstTxt}</p></div>
      <div class="zt-card"><h3>Al je antwoorden</h3><p class="zt-muted zt-small">Schaal: 1 = helemaal niet van toepassing, 5 = zeer sterk van toepassing. Periode: de afgelopen vier weken.</p>
        ${STEPS.map((s, si) => `<h4 class="zt-anshead">${s.key} · ${s.sub} <span class="zt-badge ${s.kind}">${s.kind === 'cost' ? 'Kosten' : 'Baten'}</span></h4>
          ${s.items.map((t, i) => `<div class="zt-arow"><div><div class="zt-dim">${DIMS[i]}</div>${t}</div><div class="zt-opts">${[1, 2, 3, 4, 5].map(n => `<span class="${n === a[si * 4 + i] ? 'on' : ''}">${n}</span>`).join('')}</div></div>`).join('')}
          <div class="zt-subt">Subtotaal ${s.key}: <b>${[0, 1, 2, 3].reduce((x, i) => x + a[si * 4 + i], 0)}</b> (4–20)</div>`).join('')}
      </div>
      <p class="zt-fine">De energiemeter is gebaseerd op het Job Demands-Resources-model, onderzoek naar herstel en de Conservation of Resources-theorie. De uitkomst is een hulpmiddel voor reflectie, geen medische of psychologische diagnose. Heb je langer last van uitputting of somberheid? Neem dan contact op met je huisarts of bedrijfsarts.</p>`;
  }

  Z.register('energiemeter', { title: 'Energiemeter', optinText: 'Met waar het lek zit (werk of privé), je scores per dimensie, concrete aandachtspunten en al je antwoorden op een rij.', mountTest, renderShort, renderFull });
})();
