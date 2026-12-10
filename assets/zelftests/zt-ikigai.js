/* Zelftest: Ikigai-generator */
(function () {
  'use strict';
  const Z = window.RXZT; if (!Z) return;
  const esc = Z.esc;
const C = {
  love:{n:"Wat je graag doet", s:"Liefde", col:"#d0607a", hex:"#d0607a",
    qs:["Waarbij vergeet je de tijd?","Waar zou je over praten als niemand je tegenhield?","Wat deed je als kind graag, en doe je nog steeds graag?","Welke taken op je werk doe je het liefst?"],
    ph:"Bijv. puzzelen op complexe vraagstukken",
    sug:["Mensen helpen groeien","Schrijven","Organiseren","Lesgeven","Ontwerpen","Buiten zijn","Problemen oplossen","Verhalen vertellen","Met data werken","Bouwen en maken","Samenwerken","Nieuwe dingen leren","Koken","Muziek","Sport en beweging","Onderzoeken"]},
  good:{n:"Waar je goed in bent", s:"Talent", col:"#3a78b5", hex:"#3a78b5",
    qs:["Waarvoor vragen anderen jou om hulp?","Welke complimenten krijg je vaak?","Wat gaat jou makkelijker af dan anderen?","Welke kennis of vaardigheden heb je opgebouwd?"],
    ph:"Bijv. ingewikkelde dingen eenvoudig uitleggen",
    sug:["Luisteren","Analyseren","Structuur aanbrengen","Presenteren","Overtuigen","Creatief denken","Plannen","Verbinden van mensen","Rust bewaren onder druk","Techniek","Schrijven","Coachen","Onderhandelen","Details zien","Overzicht houden","Leidinggeven"]},
  need:{n:"Wat de wereld nodig heeft", s:"Behoefte", col:"#2e8b62", hex:"#2e8b62",
    qs:["Welk probleem in je omgeving of vak raakt je?","Wat zou je willen verbeteren als je de macht had?","Waar hebben mensen om je heen behoefte aan?","Welke bijdrage zou je willen leveren?"],
    ph:"Bijv. minder uitval door werkdruk",
    sug:["Goede zorg","Duurzaamheid","Gelijke kansen","Goed onderwijs","Gezond werk","Eenzaamheid tegengaan","Betere leiders","Begrijpelijke informatie","Veilige omgeving","Innovatie","Verbinding tussen mensen","Kunst en cultuur","Betaalbaar wonen","Mentale gezondheid"]},
  paid:{n:"Waarvoor je betaald kunt worden", s:"Beroep", col:"#d08a2c", hex:"#d08a2c",
    qs:["Waarvoor word je nu betaald?","Waarvoor hebben mensen je ooit betaald, ook buiten je baan?","Welke vacatures of opdrachten trekken je aan, en wat vragen die?","Waar is vraag naar op de markt die jij zou kunnen leveren?"],
    ph:"Bijv. projectmanagement",
    sug:["Advies","Training geven","Projectleiding","Coaching","Verkoop","Zorgverlening","Software ontwikkelen","Communicatie","Beleid maken","Ontwerp","Financiën","Onderzoek","Klantcontact","Management","Vakmanschap","Ondernemen"]}
};
const KEYS = ['love', 'good', 'need', 'paid'];
const REGIONS = [
  {id:"ikigai", keys:["love","good","need","paid"], n:"Ikigai", d:"Het hart van het model: je doet het graag, je bent er goed in, de wereld heeft het nodig én je kunt ervan leven."},
  {id:"passie", keys:["love","good"], n:"Passie", d:"Je doet het graag en je bent er goed in."},
  {id:"missie", keys:["love","need"], n:"Missie", d:"Je doet het graag en de wereld heeft het nodig."},
  {id:"roeping", keys:["need","paid"], n:"Roeping", d:"De wereld heeft het nodig en je kunt ervoor betaald worden."},
  {id:"professie", keys:["good","paid"], n:"Professie", d:"Je bent er goed in en je kunt ervoor betaald worden."}
];
const THREE = [
  {miss:"need", n:"Voldoening, maar soms een leeg gevoel", d:"Je doet het graag, je bent er goed in en je wordt ervoor betaald, maar je mist het gevoel dat het ertoe doet."},
  {miss:"paid", n:"Vreugde en voldoening, maar geen inkomen", d:"Je doet het graag, je bent er goed in en het is nodig, maar er staat (nog) geen betaling tegenover."},
  {miss:"love", n:"Comfortabel, maar weinig bezieling", d:"Je bent er goed in, het is nodig en het betaalt, maar het raakt je niet echt."},
  {miss:"good", n:"Enthousiasme, maar onzekerheid", d:"Je doet het graag, het is nodig en het betaalt, maar je voelt je er (nog) niet bekwaam genoeg in."}
];
const GAPQ = {
  love:"Wat zou dit leuker maken? Welk onderdeel ervan geeft je wél energie?",
  good:"Wat heb je nodig om hier beter in te worden: oefening, een opleiding, een mentor?",
  need:"Voor wie zou dit waardevol zijn? Hoe kun je het inzetten voor een groter doel?",
  paid:"Wie zou hiervoor willen betalen? Welke functie, rol of opdracht hoort hierbij?"
};


  // items: [{t, f: index cirkel van herkomst, m: bitmasker cirkels}]
  const has = (it, k) => !!(it.m & (1 << KEYS.indexOf(k)));
  const size = it => [0, 1, 2, 3].filter(b => it.m & (1 << b)).length;

  function mountTest(root, done) {
    const items = [];
    let step = -1;
    function view() {
      if (step < 0) {
        root.innerHTML = `<div class="zt-card"><span class="zt-eyebrow">Zo werkt het</span>
          <p>Ikigai is Japans voor ongeveer "dat waarvoor het de moeite waard is om op te staan". Je verkent vier cirkels en ziet waar ze elkaar raken.</p>
          <div class="zt-four">${KEYS.map(k => `<div style="--c:${C[k].col}"><b>${C[k].n}</b></div>`).join('')}</div>
          <ol><li><b>Vullen:</b> per cirkel schrijf je zo veel mogelijk punten op, minstens drie.</li><li><b>Kruisen:</b> per punt geef je aan in welke andere cirkels het ook past.</li><li><b>Uitslag:</b> je persoonlijke ikigai-diagram.</li></ol>
          <p class="zt-muted zt-small">Trek er 15 tot 20 minuten voor uit.</p>
          <div class="zt-row zt-end"><button type="button" class="zt-btn zt-cta" data-a="next">Begin</button></div></div>`;
        return;
      }
      if (step < 4) {
        const k = KEYS[step], c = C[k], mine = items.filter(it => it.f === step);
        root.innerHTML = `<div class="zt-progress"><i style="width:${step / 5 * 100 + 4}%"></i></div>
          <div class="zt-stepinfo"><span>Stap ${step + 1} van 5 · ${c.n}</span><span>${items.length} punten in totaal</span></div>
          <div class="zt-card"><div class="zt-circlehead"><span class="zt-ring" style="border-color:${c.col}"></span><div><div class="zt-eyebrow">Cirkel ${step + 1} · ${c.s}</div><h3>${c.n}</h3></div></div>
          <ul class="zt-qs">${c.qs.map(q => `<li>${q}</li>`).join('')}</ul>
          <div class="zt-adder"><input type="text" maxlength="80" placeholder="${esc(c.ph)}" aria-label="Nieuw punt voor ${esc(c.n)}"><button type="button" class="zt-btn" data-a="add" style="background:${c.col}">Toevoegen</button></div>
          <div class="zt-chiplist">${mine.map(it => `<span class="zt-chip" style="background:${c.col}">${esc(it.t)}<button type="button" aria-label="Verwijder ${esc(it.t)}" data-del="${items.indexOf(it)}">×</button></span>`).join('')}</div>
          <div class="zt-muted zt-small">${mine.length} ${mine.length === 1 ? 'punt' : 'punten'}${mine.length < 3 ? ' · probeer er minstens 3' : ''}</div>
          <details class="zt-insp"><summary>Inspiratie nodig? Klik op een voorbeeld om het toe te voegen</summary><div class="zt-sugg">${c.sug.map(x => `<button type="button" data-s="${esc(x)}" ${mine.some(it => it.t.toLowerCase() === x.toLowerCase()) ? 'disabled' : ''}>${esc(x)}</button>`).join('')}</div></details></div>
          <div class="zt-row zt-between"><button type="button" class="zt-btn zt-ghost" data-a="prev" ${step === 0 ? 'style="visibility:hidden"' : ''}>Vorige</button><button type="button" class="zt-btn zt-cta" data-a="next" ${mine.length ? '' : 'disabled'}>${step === 3 ? 'Naar kruisen' : 'Volgende cirkel'}</button></div>`;
        const inp = root.querySelector('.zt-adder input');
        inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); add(inp.value); } };
        if (window.innerWidth > 700) inp.focus();
        return;
      }
      root.innerHTML = `<div class="zt-progress"><i style="width:84%"></i></div><div class="zt-stepinfo"><span>Stap 5 van 5 · Kruisen</span><span></span></div>
        <div class="zt-card"><h3>Wat past in meerdere cirkels?</h3><p class="zt-muted">Vink per punt de cirkels aan waar het óók in past. De cirkel waarin je het opschreef staat al aan. Alleen aanvinken als het echt klopt.</p>
        <div class="zt-scroll"><table class="zt-table zt-mx"><thead><tr><th>Punt</th>${KEYS.map(k => `<th style="color:${C[k].col}">${C[k].n}</th>`).join('')}</tr></thead><tbody>
        ${items.map((it, i) => `<tr><td><b>${esc(it.t)}</b><span class="zt-orig">uit: ${C[KEYS[it.f]].n.toLowerCase()}</span></td>${KEYS.map((k, b) => `<td><input type="checkbox" class="zt-tick" style="color:${C[k].col}" data-i="${i}" data-b="${b}" ${it.m & (1 << b) ? 'checked' : ''} ${b === it.f ? 'disabled' : ''} aria-label="${esc(it.t)} past bij ${esc(C[k].n)}"></td>`).join('')}</tr>`).join('')}
        </tbody></table></div></div>
        <div class="zt-row zt-between"><button type="button" class="zt-btn zt-ghost" data-a="prev">Terug</button><button type="button" class="zt-btn zt-cta" data-a="done">Maak mijn ikigai</button></div>`;
      root.querySelectorAll('.zt-tick').forEach(t => { t.onchange = () => { const it = items[+t.dataset.i], bit = 1 << +t.dataset.b; it.m = t.checked ? (it.m | bit) : (it.m & ~bit); }; });
    }
    function add(v) {
      v = String(v || '').trim().slice(0, 80); if (!v) return;
      if (!items.some(it => it.f === step && it.t.toLowerCase() === v.toLowerCase()) && items.length < 60) items.push({ t: v, f: step, m: 1 << step });
      const open = root.querySelector('.zt-insp') && root.querySelector('.zt-insp').open;
      view(); if (open) root.querySelector('.zt-insp').open = true;
      const inp = root.querySelector('.zt-adder input'); if (inp) inp.focus();
    }
    root.onclick = e => {
      const b = e.target.closest('button'); if (!b || !root.contains(b) || b.disabled) return;
      if (b.dataset.del !== undefined) { items.splice(+b.dataset.del, 1); view(); return; }
      if (b.dataset.s) { add(b.dataset.s); return; }
      const a = b.dataset.a;
      if (a === 'add') add(root.querySelector('.zt-adder input').value);
      else if (a === 'prev') { step--; view(); root.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      else if (a === 'next') { const inp = root.querySelector('.zt-adder input'); if (inp && inp.value.trim()) add(inp.value); step++; view(); root.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      else if (a === 'done') { root.onclick = null; done({ i: items.map(it => [it.t, it.f, it.m]) }); }
    };
    view();
  }

  function parse(st) {
    return (Array.isArray(st && st.i) ? st.i : []).slice(0, 60).map(x => ({ t: String(x[0] || '').slice(0, 80), f: Math.min(3, Math.max(0, +x[1] || 0)), m: (+x[2] || 0) & 15 })).filter(it => it.t);
  }

  function venn(items) {
    const cnt = keys => items.filter(it => keys.every(k => has(it, k))).length;
    const only = k => items.filter(it => size(it) === 1 && has(it, k)).length;
    const W = 760, H = 640, r = 150, ox = 80, oy = 20;
    const pos = { love: [380, 200], good: [260, 320], need: [500, 320], paid: [380, 440] };
    const lab = { love: [380, 22, 'middle', 'Wat je graag doet'], good: [20, 120, 'start', 'Waar je goed in bent'], need: [740, 120, 'end', 'Wat de wereld nodig heeft'], paid: [380, 630, 'middle', 'Waarvoor je betaald wordt'] };
    const bub = (x, y, n, name, big) => { x += ox; y += oy; return `<g><text x="${x}" y="${y - (big ? 20 : 12)}" text-anchor="middle" font-size="${big ? 15 : 12}" font-weight="700" fill="#0f2e35" paint-order="stroke" stroke="#fff" stroke-width="3">${name}</text><circle cx="${x}" cy="${y + 8}" r="${big ? 24 : 17}" fill="${big && n ? '#0b4f5c' : '#fff'}" stroke="${big ? '#0b4f5c' : '#c9d1d7'}" stroke-width="2"/><text x="${x}" y="${y + 14}" text-anchor="middle" font-size="${big ? 18 : 15}" font-weight="800" fill="${big && n ? '#fff' : '#0f2e35'}">${n}</text></g>`; };
    return `<svg class="zt-venn" viewBox="0 0 ${W} ${H}" role="img" aria-label="Ikigai-diagram met het aantal punten per overlap">
      ${KEYS.map(k => `<circle cx="${pos[k][0]}" cy="${pos[k][1]}" r="${r}" fill="${C[k].hex}" fill-opacity=".16" stroke="${C[k].hex}" stroke-width="3"/>`).join('')}
      ${KEYS.map(k => `<text x="${lab[k][0]}" y="${lab[k][1]}" text-anchor="${lab[k][2]}" font-size="16" font-weight="800" fill="${C[k].hex}">${lab[k][3]}</text>`).join('')}
      ${bub(300, 110, only('love'), 'Alleen', false)}${bub(105, 300, only('good'), 'Alleen', false)}${bub(495, 300, only('need'), 'Alleen', false)}${bub(300, 480, only('paid'), 'Alleen', false)}
      ${bub(205, 212, cnt(['love', 'good']), 'Passie', false)}${bub(395, 212, cnt(['love', 'need']), 'Missie', false)}${bub(205, 385, cnt(['good', 'paid']), 'Professie', false)}${bub(395, 385, cnt(['need', 'paid']), 'Roeping', false)}
      ${bub(300, 300, cnt(KEYS), 'IKIGAI', true)}</svg>`;
  }
  const chips = arr => arr.length ? `<div class="zt-items">${arr.map(it => `<span>${esc(it.t)}</span>`).join('')}</div>` : '<div class="zt-none">Nog niets in deze overlap.</div>';

  function renderShort(el, st) {
    const items = parse(st), ik = items.filter(it => size(it) === 4), near = items.filter(it => size(it) === 3).length;
    el.innerHTML = `<span class="zt-eyebrow">Jouw uitslag</span><h2>Jouw ikigai</h2>
      <div class="zt-card">${venn(items)}<p class="zt-muted zt-small zt-center">Aantal punten per overlap (${items.length} punten in totaal).</p></div>
      <div class="zt-card zt-ikigai-box"><h3>In het hart: ${ik.length ? ik.length + ' ' + (ik.length === 1 ? 'punt' : 'punten') : 'nog leeg'}</h3>${ik.length ? chips(ik) : '<p>Je hebt nog geen punt dat in alle vier de cirkels past. Dat is heel gewoon. De punten die er dichtbij liggen, zijn je beste aanknopingspunten.</p>'}
      ${near ? `<p class="zt-small"><b>${near}</b> ${near === 1 ? 'punt ligt' : 'punten liggen'} bijna in het hart: daar ontbreekt nog één cirkel.</p>` : ''}</div>
      <p class="zt-muted">In je volledige rapport vind je de vier overlappen (passie, missie, roeping en professie), wat er bij de punten dicht bij het hart nog ontbreekt, een voorstel voor je eigen ikigai-zin en al je antwoorden.</p>`;
    return { label: 'Ikigai-generator', kern: ik.length ? `${ik.length} ${ik.length === 1 ? 'punt' : 'punten'} in het hart van je ikigai` : `${near} ${near === 1 ? 'punt' : 'punten'} dicht bij het hart` };
  }

  function renderFull(el, st) {
    const items = parse(st);
    const three = THREE.map(t => ({ ...t, list: items.filter(it => size(it) === 3 && !has(it, t.miss)) }));
    const near = three.flatMap(t => t.list.map(it => ({ it, miss: t.miss })));
    const ik = items.filter(it => size(it) === 4);
    const pickFrom = k => { const p = items.filter(it => has(it, k)).sort((a, b) => size(b) - size(a)); return p[0] ? p[0].t.toLowerCase() : '…'; };
    const perC = k => items.filter(it => has(it, k)).length;
    const minC = Math.min(...KEYS.map(perC));
    const weakest = KEYS.filter(k => perC(k) === minC);
    const joinNl = arr => arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' en ' + arr[arr.length - 1];
    const pn = n => n + (n === 1 ? ' punt' : ' punten');
    const weakTxt = weakest.length === KEYS.length
      ? `Je vier cirkels zijn even groot (${pn(minC)}). Welke cirkel zou je nog kunnen aanvullen?`
      : weakest.length === 1
        ? `Je kleinste cirkel is <b>${C[weakest[0]].n.toLowerCase()}</b> (${pn(minC)}). Wat zou je hier nog aan kunnen toevoegen?`
        : `Je kleinste cirkels zijn <b>${joinNl(weakest.map(k => C[k].n.toLowerCase()))}</b> (elk ${pn(minC)}). Wat zou je hier nog aan kunnen toevoegen?`;
    el.innerHTML = `
      <div class="zt-card">${venn(items)}<p class="zt-muted zt-small zt-center">Aantal punten per overlap (${items.length} punten in totaal). Een punt in drie of vier cirkels telt mee in elke overlap die erbij hoort.</p></div>
      <div class="zt-card zt-ikigai-box"><h3>In het hart: ${ik.length ? ik.length + ' ' + (ik.length === 1 ? 'punt' : 'punten') : 'nog leeg'}</h3><p class="zt-small">${REGIONS[0].d}</p>${ik.length ? chips(ik) : '<p>Je hebt nog geen punt dat in alle vier de cirkels past. Dat is heel gewoon: de meeste mensen vinden hun ikigai niet in één keer.</p>'}</div>
      <div class="zt-card"><h3>De vier overlappen</h3><div class="zt-grid2">${REGIONS.slice(1).map(g => `<div class="zt-region"><h4>${g.n} <small>${g.keys.map(k => C[k].s).join(' + ')}</small></h4><p>${g.d}</p>${chips(items.filter(it => g.keys.every(k => has(it, k))))}</div>`).join('')}</div></div>
      <div class="zt-card"><h3>Bijna in het hart</h3><p class="zt-muted zt-small">Deze punten passen in drie van de vier cirkels. Er ontbreekt nog één ding.</p>
        ${three.map(t => `<div class="zt-region"><h4>${t.n} <small>mist: ${C[t.miss].s.toLowerCase()}</small></h4><p>${t.d}</p>${chips(t.list)}</div>`).join('')}
        ${near.length ? '<h4>Vragen om verder te komen</h4>' + near.slice(0, 6).map(n => `<div class="zt-advice"><p><b>${esc(n.it.t)}</b>: ${GAPQ[n.miss]}</p></div>`).join('') : ''}</div>
      <div class="zt-card"><h3>Een voorstel voor je ikigai-zin</h3><p class="zt-muted zt-small">Gemaakt van je punten die in de meeste cirkels passen. Herschrijf hem tot hij echt als jou klinkt.</p>
        <p class="zt-statement">Ik zet mijn talent voor ${esc(pickFrom('good'))} in voor ${esc(pickFrom('need'))}, op een manier waar ik plezier in heb (${esc(pickFrom('love'))}) en waarmee ik mijn brood verdien (${esc(pickFrom('paid'))}).</p></div>
      <div class="zt-card"><h3>Om verder over na te denken</h3><ul>
        <li>${weakTxt}</li>
        <li>Welk punt in het diagram verraste je het meest?</li>
        <li>Hoeveel van je werkweek besteed je nu aan dingen in je passie, missie, roeping en professie?</li>
        <li>Wat is één kleine stap die je de komende maand kunt zetten om dichter bij het hart te komen?</li></ul></div>
      <div class="zt-card"><h3>Al je antwoorden</h3>
        ${KEYS.map(k => `<h4 class="zt-anshead" style="color:${C[k].col}">${C[k].n} (${perC(k)})</h4><ul>${items.filter(it => has(it, k)).map(it => `<li>${esc(it.t)}${KEYS[it.f] !== k ? ` <span class="zt-muted">(uit: ${C[KEYS[it.f]].n.toLowerCase()})</span>` : ''}</li>`).join('') || '<li class="zt-muted">Geen punten</li>'}</ul>`).join('')}
        <h4 class="zt-anshead">Overzicht per punt</h4><div class="zt-scroll"><table class="zt-table"><thead><tr><th>Punt</th>${KEYS.map(k => `<th style="color:${C[k].col}">${C[k].s}</th>`).join('')}<th>Aantal</th></tr></thead><tbody>
        ${[...items].sort((a, b) => size(b) - size(a)).map(it => `<tr><td>${esc(it.t)}</td>${KEYS.map(k => `<td style="color:${C[k].col};font-weight:800">${has(it, k) ? '●' : '<span style="color:#c9d1d7">○</span>'}</td>`).join('')}<td><b>${size(it)}</b></td></tr>`).join('')}</tbody></table></div></div>
      <p class="zt-fine">Het ikigai-model met vier overlappende cirkels is een westerse uitwerking van het Japanse begrip ikigai, dat in Japan breder wordt opgevat als alles wat je leven zin en vreugde geeft. Gebruik de uitslag als startpunt voor reflectie en gesprek.</p>`;
  }

  Z.register('ikigai', { title: 'Ikigai-generator', optinText: 'Met je vier overlappen (passie, missie, roeping en professie), wat er bij de punten dicht bij het hart nog ontbreekt, een voorstel voor je ikigai-zin en al je antwoorden.', mountTest, renderShort, renderFull });
})();
