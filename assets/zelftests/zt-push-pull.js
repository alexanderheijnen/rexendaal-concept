/* Zelftest: Push & pull (wat duwt je weg, wat houdt je vast) */
(function () {
  'use strict';
  const Z = window.RXZT; if (!Z) return;
  const esc = Z.esc;
const THEMES = {
  inhoud:{n:"Werkinhoud", q:"Welke taken geven je energie en welke zou je willen laten vallen of veranderen? Wat zou je aan je huidige functie kunnen bijstellen (job crafting)?"},
  groei:{n:"Ontwikkeling en loopbaan", q:"Waar wil je over twee à drie jaar staan, en kan dat binnen deze organisatie? Wat heb je nodig om verder te groeien, en heb je dat al eens gevraagd?"},
  mensen:{n:"Mensen en leiding", q:"Welke relatie kost je de meeste energie, en welke geeft je juist steun? Is er een gesprek dat je al te lang uitstelt?"},
  org:{n:"Organisatie en cultuur", q:"Past de koers en cultuur nog bij wat jij belangrijk vindt? Wat zou er moeten veranderen om je weer verbonden te voelen, en ligt dat binnen je invloed?"},
  beloning:{n:"Beloning en zekerheid", q:"Wat is je werkelijke marktwaarde? Is een betere beloning bespreekbaar, en zou dat de push echt wegnemen of alleen verzachten?"},
  balans:{n:"Tijd, plek en balans", q:"Welke afspraak over tijd, plaats of belasting zou het grootste verschil maken? Is die afspraak te maken in je huidige baan?"},
  leven:{n:"Leven buiten het werk", q:"Welke omstandigheden buiten je werk sturen je keuze? Wat vinden de mensen om je heen, en wat wil jijzelf?"}
};
const CARDS = [
  ["inhoud","De inhoud van mijn werk","Hoe interessant en uitdagend vind ik wat ik elke dag doe?"],
  ["inhoud","Afwisseling in mijn taken","Is mijn werk gevarieerd genoeg, of juist te versnipperd?"],
  ["inhoud","Zingeving","Zie ik het nut en de bijdrage van mijn werk?"],
  ["inhoud","Werkdruk en tempo","De hoeveelheid werk en de snelheid waarmee het moet."],
  ["inhoud","Autonomie","Mag ik zelf bepalen hoe en wanneer ik mijn werk doe?"],
  ["inhoud","Verantwoordelijkheid en invloed","Heb ik zeggenschap over beslissingen die mij raken?"],
  ["groei","Leren en ontwikkelen","Leer ik nog nieuwe dingen in mijn werk?"],
  ["groei","Doorgroeimogelijkheden","Is er een volgende stap voor mij binnen deze organisatie?"],
  ["groei","Mijn talenten benutten","Kan ik laten zien waar ik echt goed in ben?"],
  ["groei","Opleidingen en cursussen","Krijg ik ruimte, tijd en budget om me te ontwikkelen?"],
  ["groei","Toekomstperspectief","Weet ik waar ik over een paar jaar sta als ik blijf?"],
  ["mensen","Mijn directe leidinggevende","De relatie met en de steun van mijn leidinggevende."],
  ["mensen","Mijn collega's en team","De samenwerking en sfeer in mijn team."],
  ["mensen","Waardering en erkenning","Word ik gezien en gewaardeerd voor wat ik doe?"],
  ["mensen","Psychologische veiligheid","Kan ik eerlijk zijn, vragen stellen en fouten maken?"],
  ["mensen","Vriendschappen op het werk","Mensen op mijn werk die meer zijn dan collega's."],
  ["mensen","Conflicten en spanningen","Onopgeloste irritaties of conflicten met anderen."],
  ["org","Cultuur en sfeer","Hoe het voelt om in deze organisatie te werken."],
  ["org","Visie en koers","Geloof ik in de richting die de organisatie op gaat?"],
  ["org","Reorganisaties en veranderingen","Onrust, onzekerheid of juist vernieuwing."],
  ["org","Bureaucratie en regels","Procedures, vergaderingen en administratieve rompslomp."],
  ["org","Communicatie en transparantie","Word ik op tijd en eerlijk geïnformeerd?"],
  ["org","Aansluiting bij mijn waarden","Past de organisatie bij wat ik belangrijk vind?"],
  ["org","Trots op de organisatie","Het imago en de reputatie van mijn werkgever."],
  ["beloning","Salaris","Mijn brutoloon in verhouding tot wat ik doe en kan."],
  ["beloning","Secundaire arbeidsvoorwaarden","Pensioen, bonus, leaseauto, verlof en andere regelingen."],
  ["beloning","Baanzekerheid","Mijn contractvorm en de zekerheid van mijn baan."],
  ["beloning","Opgebouwde positie","Anciënniteit, status en rechten die ik bij vertrek kwijtraak."],
  ["balans","Werktijden en rooster","Mijn werkuren, diensten of beschikbaarheid."],
  ["balans","Flexibiliteit en thuiswerken","Mag ik zelf kiezen waar en wanneer ik werk?"],
  ["balans","Reistijd","De afstand en reistijd tussen huis en werk."],
  ["balans","Werk-privébalans","Hoe goed mijn werk en privéleven samengaan."],
  ["balans","Werkplek en middelen","Kantoor, apparatuur en tools waarmee ik werk."],
  ["balans","Gezondheid en energie","Wat dit werk doet met mijn lichaam en energie."],
  ["leven","Gezin en partner","De situatie en wensen van de mensen thuis."],
  ["leven","Binding met mijn woonomgeving","Mijn netwerk, vrienden en verenigingen in de buurt."],
  ["leven","Kansen op de arbeidsmarkt","Wat er elders voor mij te halen valt."],
  ["leven","Levensfase en leeftijd","Waar ik nu sta in mijn leven en loopbaan."],
  ["leven","Vertrouwdheid en gewoonte","Het gemak van wat ik ken en waar ik de weg weet."],
  ["leven","Een droom of ander pad","Iets heel anders willen, zoals ondernemen of omscholen."]
];

  const INTRINSIC = new Set(['inhoud', 'groei', 'mensen', 'org']);
  const STR = ['', 'licht', 'duidelijk', 'sterk'];
  const dots = w => '●'.repeat(w) + '○'.repeat(3 - w);

  function mountTest(root, done) {
    const choice = new Array(CARDS.length).fill(null), weight = new Array(CARDS.length).fill(2);
    let idx = 0, busy = false, phase = 'intro';
    const count = k => choice.filter(x => x === k).length;
    const keyh = e => {
      if (phase !== 'sort') return;
      if (e.target.closest && e.target.closest('input,textarea')) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); pick('push'); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); pick('pull'); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); pick('none'); }
      else if (e.key === 'Backspace') { e.preventDefault(); undo(); }
    };
    document.addEventListener('keydown', keyh);

    function intro() {
      phase = 'intro';
      root.innerHTML = `<div class="zt-card"><span class="zt-eyebrow">Zo werkt het</span>
        <p>Je krijgt 40 kaarten te zien, één voor één. Bepaal bij elke kaart hoe die nu, in je huidige baan, op jou werkt:</p>
        <div class="zt-legend3"><div class="push"><b>← Push</b>Dit duwt me weg, naar een andere baan.</div><div class="none"><b>Geen rol</b>Neutraal of niet van toepassing.</div><div class="pull"><b>Pull →</b>Dit trekt me terug en houdt me hier.</div></div>
        <p>Daarna geef je aan hoe zwaar je push- en pull-kaarten wegen. Ga af op je eerste gevoel. Het kost ongeveer 8 minuten.</p>
        <div class="zt-row zt-end"><button type="button" class="zt-btn zt-cta" data-a="start">Start met sorteren</button></div></div>`;
    }
    function sortView(anim) {
      phase = 'sort';
      const c = CARDS[idx];
      root.innerHTML = `
        <div class="zt-progress"><i style="width:${idx / CARDS.length * 100}%"></i></div>
        <div class="zt-stepinfo"><span>Stap 1 van 2 · Sorteren</span><span>Kaart ${idx + 1} van ${CARDS.length}</span></div>
        <div class="zt-piles"><div class="push"><span>Push</span><b>${count('push')}</b></div><div class="none"><span>Geen rol</span><b>${count('none')}</b></div><div class="pull"><span>Pull</span><b>${count('pull')}</b></div></div>
        <div class="zt-stage" aria-live="polite"><div class="zt-fcard${anim ? ' in' : ''}"><div class="theme">${THEMES[c[0]].n}</div><div class="title">${c[1]}</div><div class="hint">${c[2]}</div></div></div>
        <div class="zt-choose"><button type="button" class="push" data-c="push">← Push<small>duwt me weg</small></button><button type="button" class="none" data-c="none">Geen rol<small>neutraal</small></button><button type="button" class="pull" data-c="pull">Pull →<small>houdt me vast</small></button></div>
        <div class="zt-keys">Op de computer: ← push · ↓ geen rol · → pull<br><button type="button" class="zt-link" data-a="undo" ${idx === 0 ? 'disabled' : ''}>↶ Vorige kaart opnieuw</button></div>`;
      if (anim) requestAnimationFrame(() => requestAnimationFrame(() => { const f = root.querySelector('.zt-fcard'); if (f) f.classList.remove('in'); }));
    }
    function pick(c) {
      if (busy) return; busy = true;
      choice[idx] = c;
      const f = root.querySelector('.zt-fcard'); if (f) f.classList.add(c === 'push' ? 'out-left' : c === 'pull' ? 'out-right' : 'out-down');
      setTimeout(() => { busy = false; if (idx < CARDS.length - 1) { idx++; sortView(true); } else weigh(); }, 260);
    }
    function undo() { if (idx > 0 && !busy) { idx--; choice[idx] = null; sortView(true); } }
    function wlist(kind) {
      const ids = CARDS.map((_, i) => i).filter(i => choice[i] === kind);
      const head = `<h3><span class="zt-dot ${kind}"></span>${kind === 'push' ? 'Push: wat duwt je weg?' : 'Pull: wat houdt je vast?'} (${ids.length})</h3>`;
      if (!ids.length) return head + '<p class="zt-muted">Je hebt geen kaarten op deze stapel gelegd.</p>';
      return head + ids.map(i => `<div class="zt-witem"><div><b>${CARDS[i][1]}</b><div class="zt-muted zt-small">${THEMES[CARDS[i][0]].n}</div></div>
        <div class="zt-seg ${kind}" role="group" aria-label="Gewicht ${esc(CARDS[i][1])}">${[1, 2, 3].map(v => `<button type="button" data-i="${i}" data-w="${v}" class="${weight[i] === v ? 'on' : ''}">${STR[v]}</button>`).join('')}</div></div>`).join('');
    }
    function weigh() {
      phase = 'weigh';
      root.innerHTML = `<div class="zt-progress"><i style="width:100%"></i></div>
        <div class="zt-stepinfo"><span>Stap 2 van 2 · Wegen</span><span></span></div>
        <h3>Hoe zwaar wegen ze?</h3><p class="zt-muted">Geef bij elke kaart aan hoe sterk die je nu wegduwt of vasthoudt. Standaard staat alles op <b>duidelijk</b>.</p>
        <div class="zt-card">${wlist('push')}</div><div class="zt-card">${wlist('pull')}</div>
        <div class="zt-row zt-between"><button type="button" class="zt-btn zt-ghost" data-a="back">Terug naar sorteren</button><button type="button" class="zt-btn zt-cta" data-a="done">Bekijk mijn uitslag</button></div>`;
      root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    root.onclick = e => {
      const b = e.target.closest('button'); if (!b || !root.contains(b) || b.disabled) return;
      if (b.dataset.c) return pick(b.dataset.c);
      if (b.dataset.w) { weight[+b.dataset.i] = +b.dataset.w; b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); return; }
      const a = b.dataset.a;
      if (a === 'start') { sortView(false); root.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      else if (a === 'undo') undo();
      else if (a === 'back') { idx = CARDS.length - 1; choice[idx] = null; sortView(true); }
      else if (a === 'done') {
        document.removeEventListener('keydown', keyh); root.onclick = null; phase = 'done';
        const map = { push: 'p', none: 'n', pull: 'q' };
        done({ c: choice.map(x => map[x] || 'n').join(''), w: weight.join('') });
      }
    };
    intro();
  }

  function parse(st) {
    const back = { p: 'push', n: 'none', q: 'pull' };
    const choice = String(st.c || '').split('').map(x => back[x] || 'none');
    const weight = String(st.w || '').split('').map(x => Math.min(3, Math.max(1, +x || 2)));
    while (choice.length < CARDS.length) choice.push('none');
    while (weight.length < CARDS.length) weight.push(2);
    const ids = CARDS.map((_, i) => i);
    const P = ids.filter(i => choice[i] === 'push'), Q = ids.filter(i => choice[i] === 'pull');
    const pushS = P.reduce((a, i) => a + weight[i], 0), pullS = Q.reduce((a, i) => a + weight[i], 0), tot = pushS + pullS;
    const share = tot ? Math.round(pushS / tot * 100) : 50;
    let zone, zc, zt;
    if (!tot) { zone = 'Geen uitgesproken krachten'; zc = 'mid'; zt = 'Je hebt alle kaarten als neutraal beoordeeld. Misschien staat je baan nu niet ter discussie, of vind je het lastig om er een oordeel over te hebben. Ook dat is een interessant gespreksonderwerp.'; }
    else if (share >= 60) { zone = 'De push wint'; zc = 'neg'; zt = 'De krachten die je wegduwen zijn duidelijk sterker dan wat je vasthoudt. Het is belangrijk om te onderzoeken of de push te verhelpen is binnen je huidige baan, of dat het tijd is voor een volgende stap.'; }
    else if (share > 40) { zone = 'Touwtrekken'; zc = 'mid'; zt = 'Push en pull houden elkaar ongeveer in evenwicht. Een kleine verandering, zoals een nieuwe leidinggevende, een reorganisatie of een aanbod van buiten, kan de balans snel laten doorslaan.'; }
    else { zone = 'De pull wint'; zc = 'pos'; zt = 'Wat je vasthoudt weegt duidelijk zwaarder dan wat je wegduwt. Je bent stevig verankerd in je huidige baan. Let wel op de push-kaarten die er zijn: die kun je nu nog relatief makkelijk aanpakken.'; }
    const sortTop = arr => [...arr].sort((a, b) => weight[b] - weight[a] || a - b);
    return { choice, weight, P, Q, pushS, pullS, tot, share, zone, zc, zt, topP: sortTop(P).slice(0, 6), topQ: sortTop(Q).slice(0, 6) };
  }

  function hero(r) {
    return `<div class="zt-card zt-hero zt-z-${r.zc}"><div class="zt-muted zt-small"><b>Uitslag van het touwtrekken</b></div>
      <div class="zt-lbl">${r.zone}</div><p>${r.zt}</p>
      ${r.tot ? `<div class="zt-tug"><div class="p" style="width:${r.share}%"></div><div class="q" style="width:${100 - r.share}%"></div></div>
      <div class="zt-tuglbl"><span class="cost">Push ${r.share}%</span><span class="gain">Pull ${100 - r.share}%</span></div>` : ''}
      <div class="zt-totals"><div><b class="cost">${r.pushS}</b><small>Push-score · ${r.P.length} kaarten</small></div><div><b class="gain">${r.pullS}</b><small>Pull-score · ${r.Q.length} kaarten</small></div></div></div>`;
  }
  const tl = (r, arr, kind) => arr.length ? `<ul class="zt-toplist">${arr.map(i => `<li><span>${CARDS[i][1]}</span><span class="zt-str ${kind}">${dots(r.weight[i])}</span></li>`).join('')}</ul>` : '<p class="zt-muted">Geen kaarten.</p>';
  const top2 = (r, n) => `<div class="zt-card"><h3>Je sterkste krachten</h3><div class="zt-top2"><div><h4 class="cost">← Duwt je weg</h4>${tl(r, r.topP.slice(0, n), 'cost')}</div><div><h4 class="gain">Houdt je vast →</h4>${tl(r, r.topQ.slice(0, n), 'gain')}</div></div></div>`;

  function renderShort(el, st) {
    const r = parse(st);
    el.innerHTML = `<span class="zt-eyebrow">Jouw uitslag</span><h2>Jouw push &amp; pull</h2>${hero(r)}${top2(r, 3)}
      <p class="zt-muted">In je volledige rapport zie je per thema waar de druk zit, of je vooral blijft om het werk zelf of om wat je zou opgeven, vragen om over na te denken en al je kaarten op een rij.</p>`;
    return { label: 'Push & pull', kern: `${r.zone} (push ${r.share}%, pull ${100 - r.share}%)` };
  }

  function renderFull(el, st) {
    const r = parse(st);
    const th = Object.keys(THEMES).map(k => ({ k, n: THEMES[k].n,
      push: r.P.filter(i => CARDS[i][0] === k).reduce((a, i) => a + r.weight[i], 0),
      pull: r.Q.filter(i => CARDS[i][0] === k).reduce((a, i) => a + r.weight[i], 0) }));
    const maxT = Math.max(...th.map(t => Math.max(t.push, t.pull)), 1);
    const ins = [];
    const maxD = Math.max(...th.map(t => t.push - t.pull));
    const pts = th.filter(t => t.push > 0 && t.push > t.pull && t.push - t.pull === maxD);
    const joinNl = arr => arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' en ' + arr[arr.length - 1];
    if (pts.length === 1) ins.push([`Grootste drukpunt: ${pts[0].n.toLowerCase()}`, `In dit thema is de push het sterkst ten opzichte van de pull (push ${pts[0].push}, pull ${pts[0].pull}).`, [THEMES[pts[0].k].q]]);
    else if (pts.length > 1) ins.push([`Grootste drukpunten: ${joinNl(pts.map(t => `‘${t.n.toLowerCase()}’`))}`, `In deze thema's is de push even sterk ten opzichte van de pull (${pts.map(t => `${t.n.toLowerCase()}: push ${t.push}, pull ${t.pull}`).join('; ')}).`, pts.map(t => THEMES[t.k].q)]);
    if (r.pullS > 0) {
      const intr = r.Q.filter(i => INTRINSIC.has(CARDS[i][0])).reduce((a, i) => a + r.weight[i], 0), pi = Math.round(intr / r.pullS * 100);
      if (pi < 40 && r.pushS > 0) ins.push(['Je blijft vooral om wat je zou opgeven', `Ongeveer ${100 - pi}% van je pull komt uit beloning, zekerheid, randvoorwaarden en je leven buiten het werk, en maar ${pi}% uit het werk zelf. Dat noemen we ook wel gouden handboeien: je blijft omdat vertrekken veel kost, niet omdat het werk je vasthoudt.`, ['Wat zou het werk zelf moeten bieden om je ook om de inhoud te laten blijven?', 'Welke van je pull-factoren zou je ook bij een andere werkgever kunnen krijgen?']]);
      else if (pi >= 60) ins.push(['Het werk zelf houdt je vast', `${pi}% van je pull komt uit het werk zelf: de inhoud, je ontwikkeling, de mensen en de organisatie. Dat is een stevige en gezonde vorm van binding.`, ['Wat maakt dat deze factoren voor jou zo goed werken, en hoe bescherm je ze?']]);
    }
    const sp = r.P.filter(i => r.weight[i] === 3);
    if (sp.length >= 3) ins.push([`${sp.length} sterke push-factoren`, 'Meerdere factoren duwen je sterk weg. Als die lang blijven bestaan, kost dat energie en motivatie, ook als je besluit te blijven.', ['Welke van deze factoren kun je zelf beïnvloeden, en welke niet?', 'Wat heb je al geprobeerd om ze te veranderen?']]);
    if (r.pushS >= 18 && r.pullS >= 18) ins.push(['Veel spanning aan beide kanten', "Er trekken sterke krachten aan je in beide richtingen. Zo'n spanningsveld kost energie, ongeacht wat je uiteindelijk kiest.", ['Wat zou je kiezen als je zeker wist dat het goed zou komen?']]);
    if (r.P.some(i => CARDS[i][1] === 'Kansen op de arbeidsmarkt')) ins.push(['De markt lonkt', 'Je ziet kansen elders. Juist het zicht op een alternatief maakt van een vertrekwens vaak een concrete vertrekstap.', ['Is het de aantrekkingskracht van iets nieuws, of vooral de wens om hier weg te zijn?']]);
    if (!ins.length) ins.push(['Geen uitgesproken patroon', 'Er springt geen thema duidelijk uit. Kijk naar je sterkste push- en pull-kaarten: daar zit het gesprek.', []]);

    el.innerHTML = hero(r) + top2(r, 6) + `
      <div class="zt-card"><h3>Per thema</h3><p class="zt-muted zt-small">Links de push, rechts de pull, gewogen per thema.</p>
        <div class="zt-divhead"><span class="cost">Push</span><span></span><span class="gain">Pull</span></div>
        ${th.map(t => `<div class="zt-divrow"><div class="zt-half l"><i style="width:${t.push / maxT * 100}%"></i></div><div class="zt-divlab">${t.n}<br><span class="zt-muted">${t.push} · ${t.pull}</span></div><div class="zt-half r"><i style="width:${t.pull / maxT * 100}%"></i></div></div>`).join('')}</div>
      <div class="zt-card"><h3>Wat valt op?</h3>${ins.map(x => `<div class="zt-advice"><h4>${x[0]}</h4><p>${x[1]}</p>${x[2].length ? `<ul>${x[2].map(q => `<li>${q}</li>`).join('')}</ul>` : ''}</div>`).join('')}</div>
      <div class="zt-card"><h3>Alle kaarten en je keuzes</h3><p class="zt-muted zt-small">Per kaart je keuze (Push, Geen rol of Pull) en bij push of pull het gewicht: ● licht, ●● duidelijk, ●●● sterk.</p>
        ${Object.keys(THEMES).map(k => `<h4 class="zt-anshead">${THEMES[k].n}</h4>${CARDS.map((c, i) => [c, i]).filter(([c]) => c[0] === k).map(([c, i]) => { const ch = r.choice[i];
          return `<div class="zt-arow"><div><b>${c[1]}</b><div class="zt-muted zt-small">${c[2]}</div></div><div class="zt-chips"><span class="push ${ch === 'push' ? 'on' : ''}">Push</span><span class="none ${ch === 'none' ? 'on' : ''}">Geen rol</span><span class="pull ${ch === 'pull' ? 'on' : ''}">Pull</span><span class="zt-str ${ch === 'push' ? 'cost' : 'gain'}">${ch === 'none' ? '' : dots(r.weight[i])}</span></div></div>`; }).join('')}`).join('')}</div>
      <p class="zt-fine">Deze kaartentest is gebaseerd op het push-pull-mooringmodel voor vrijwillig vertrek, onderzoek naar job embeddedness en Nederlandse onderzoeken naar vertrekredenen. De uitslag is een hulpmiddel voor reflectie en gesprek, geen voorspelling of advies om wel of niet te vertrekken.</p>`;
  }

  Z.register('push-pull', { title: 'Push & pull', optinText: 'Met de druk per thema, of je vooral blijft om het werk of om wat je zou opgeven, vragen om over na te denken en al je kaarten op een rij.', mountTest, renderShort, renderFull });
})();
