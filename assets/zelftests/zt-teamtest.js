/* Zelftest voor leidinggevenden: "Haalt jouw team [jaar]?" (21 vragen, 7 kenmerken) */
(function () {
  'use strict';
  const Z = window.RXZT; if (!Z) return;
  const esc = Z.esc;

  // Jaartal schuift mee: vanaf oktober gaat het over het volgende jaar
  const jaar = () => { const d = new Date(); return d.getFullYear() + (d.getMonth() >= 9 ? 1 : 0); };
  const titel = () => `Haalt jouw team ${jaar()}?`;
  const joinNl = arr => arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' en ' + arr[arr.length - 1];

  /* ---------- Het model: 7 kenmerken van een sterk team ---------- */
  const KEYS = ['R', 'D', 'O', 'E', 'L', 'K', 'S'];
  const KM = {
    R: { naam: 'Richting', vraag: 'Weet het team waarvoor het er is en waar het heen gaat?', voorzichtig: true,
      sterk: 'Je team weet waarvoor het er is en waar het heen wil. Dat geeft houvast als het druk wordt of als er iets verandert.',
      basis: 'Het werk van deze week is helder. Het waarom en het waarheen lijken nog niet voor iedereen even scherp.',
      groei: 'Het lijkt erop dat de dagelijkse taken de koers bepalen, meer dan een gedeeld beeld van waar jullie heen willen. Mogelijk werkt iedereen hard, maar niet altijd dezelfde kant op.',
      gesprek: ['Als we over een jaar terugkijken: waar zijn we dan trots op?', 'Voor wie doet ons werk ertoe, en waaraan merken zij dat?'],
      stap: ['Teamdag “Van samenwerken naar samenspel”', '/teamontwikkeling/'] },
    D: { naam: 'Duidelijkheid', vraag: 'Zijn rollen, afspraken en verwachtingen helder?',
      sterk: 'Rollen en afspraken zijn helder. Mensen weten wat ze van elkaar kunnen verwachten.',
      basis: 'De meeste afspraken zijn helder, maar een deel leeft vooral in hoofden en niet op papier.',
      groei: 'Werk valt soms tussen wal en schip, of wordt dubbel gedaan. Dat kost energie en geeft onnodige wrijving.',
      gesprek: ['Welke afspraak denken we allemaal te kennen, maar zou ieder van ons anders opschrijven?', 'Waar valt bij ons werk tussen wal en schip?'],
      stap: ['Teamcoachingtraject', '/teamcoaching/'] },
    O: { naam: 'Openheid', vraag: 'Komt wat er schuurt op tafel, en gebeurt er dan iets mee?',
      sterk: 'In je team wordt tegengesproken en schuurt het af en toe. Dat is precies wat een team scherp houdt.',
      basis: 'Er is ruimte voor tegenspraak, maar niet altijd en niet bij iedereen.',
      groei: 'Kritiek en twijfel komen niet altijd op tafel, of pas na afloop. Daardoor mis je informatie die er wel is.',
      gesprek: ['Wanneer heb je in ons overleg voor het laatst iets níet gezegd, en waarom?', 'Wat zou het makkelijker maken om mij tegen te spreken?'],
      stap: ['Workshop Psychologische veiligheid', '/trainingen-workshops/'] },
    E: { naam: 'Eigenaarschap', vraag: 'Pakken mensen zelf op en komen ze afspraken na?',
      sterk: 'Teamleden pakken zelf dingen op, ook buiten hun eigen taak. Jij hoeft niet overal bovenop te zitten.',
      basis: 'Mensen nemen verantwoordelijkheid voor hun eigen werk. Voor wat daartussen valt, minder vanzelf.',
      groei: 'Veel loopt via jou. Dat werkt, maar het maakt het team afhankelijk en kost jou veel tijd.',
      gesprek: ['Wat gebeurt er als ik twee weken onbereikbaar ben?', 'Welke beslissing kunnen we voortaan zelf nemen, zonder het eerst te vragen?'],
      stap: ['Teamcoaching, eventueel met leiderschapscoaching', '/leiderschap/'] },
    L: { naam: 'Leren en verbeteren', vraag: 'Wordt er structureel geleerd en vernieuwd?', voorzichtig: true,
      sterk: 'Je team leert van wat er gebeurt en past de werkwijze daarop aan.',
      basis: 'Er wordt geleerd, maar het lijkt vaak te blijven bij oplossen en doorgaan.',
      groei: 'Het lijkt erop dat fouten vooral worden opgelost, en minder vaak leiden tot een andere werkwijze. Mogelijk maken jullie daardoor dezelfde soort fouten opnieuw.',
      gesprek: ['Wat zijn we het afgelopen kwartaal anders gaan doen, en waardoor?', 'Welk klein experiment durven we de komende maand aan?'],
      stap: ['Agile- of lean-teambegeleiding', '/teamcoaching/'] },
    K: { naam: 'De deal', vraag: 'Krijgt elk teamlid wat hij nodig heeft, of krijgt iedereen hetzelfde?',
      sterk: 'Je weet wat je mensen nodig hebben en stemt je aanpak daarop af.',
      basis: 'Je hebt een goed beeld van je mensen, maar het gesprek over wat ieder nodig heeft is er niet altijd.',
      groei: 'Iedereen krijgt ongeveer hetzelfde, terwijl mensen verschillende dingen nodig hebben. Juist goede mensen haken daardoor soms stil af.',
      gesprek: ['Wat heb jij nodig om je werk goed én met plezier te doen?', 'Wat zou je hier missen als je morgen vertrok, en wat juist niet?'],
      stap: ['Teamscan werkgeluk en teameffectiviteit', '/teamcoaching/'] },
    S: { naam: 'De onderstroom', vraag: 'Wordt er gehoord wat ongehoord is?',
      sterk: 'Ook wat ongemakkelijk is, wordt uitgesproken. Wat bij de koffieautomaat gezegd wordt, hoor jij ook.',
      basis: 'Veel wordt uitgesproken, maar er is een laag die je vooral via via bereikt.',
      groei: 'Onder de oppervlakte speelt meer dan in het overleg zichtbaar wordt. Wat niet gezegd wordt, stuurt toch het gedrag.',
      gesprek: ['Wat wordt er in de wandelgangen gezegd dat hier niet op tafel komt?', 'Welk geluid in ons team horen we het minst?'],
      stap: ['Teamsessie over de onderstroom', '/teamcoaching/'] }
  };

  /* ---------- Vragen ---------- */
  // Ronde 1: dilemma's. pts = punten voor stand 1..5 (1 = helemaal links)
  const DIL = [
    { a: 'Iedereen weet precies wat er deze week af moet', b: 'Iedereen kan uitleggen waarom ons werk ertoe doet', k: 'R', pts: [1, 2, 3, 5, 4] },
    { a: 'We leggen vast wat we afspreken', b: 'Wij hebben aan een half woord genoeg', k: 'D', pts: [4, 5, 3, 2, 1] },
    { a: 'In ons overleg zijn we het meestal snel eens', b: 'In ons overleg schuurt het regelmatig', k: 'O', pts: [1, 2, 3, 5, 4] },
    { a: 'Mijn team stuurt zichzelf bij, ik kijk op afstand mee', b: 'Ik houd het overzicht en stuur bij waar nodig', k: 'E', pts: [4, 5, 3, 2, 1] },
    { a: 'We doen de dingen zoals ze goed werken', b: 'We proberen regelmatig iets nieuws, ook als het misgaat', k: 'L', pts: [1, 2, 3, 5, 4] },
    { a: 'De een krijgt van mij meer ruimte dan de ander', b: 'Ik geef al mijn mensen dezelfde ruimte en kansen', k: 'K', pts: [4, 5, 3, 2, 1] },
    { a: 'In mijn team is de sfeer goed en is er weinig gedoe', b: 'In mijn team zijn er spanningen, en die mogen er zijn', k: 'S', pts: [1, 2, 3, 5, 4] }
  ];
  // Ronde 2: gedragsvragen. Antwoordindex 0..4; laatste optie = weet ik niet (of "nooit" bij vraag 14)
  const WHEN = ['Deze week', 'Deze maand', 'Dit kwartaal', 'Langer geleden', 'Weet ik niet'];
  const NORM = [5, 4, 3, 1, null], OMG = [1, 2, 4, 5, null];
  const BEH = [
    { t: 'je met je team sprak over waar jullie over een jaar willen staan?', k: 'R', pts: NORM },
    { t: 'twee teamleden allebei dachten dat iets bij de ander hoorde, of bij niemand?', k: 'D', pts: OMG },
    { t: 'een teamlid je openlijk tegensprak, waar anderen bij waren?', k: 'O', pts: NORM },
    { t: 'een teamlid uit zichzelf een probleem oppakte dat niet van hem was?', k: 'E', pts: NORM },
    { t: 'jullie werkwijze veranderde naar aanleiding van een fout of evaluatie?', k: 'L', pts: NORM },
    { t: 'je een teamlid vroeg wat hij nodig heeft om zijn werk goed en met plezier te doen?', k: 'K', pts: NORM },
    { t: 'je via via iets over je team hoorde dat je liever rechtstreeks had gehoord?', k: 'S', pts: [1, 2, 4, 5, 3], last: 'Nooit' }
  ];
  // Ronde 3: situaties. o = antwoorden met punten per kenmerk; ord = volgorde op het scherm
  const SIT = [
    { t: 'Een deadline dreigt te worden gemist.', ord: [2, 0, 3, 1], o: [
      ['Iemand trekt aan de bel en het team pakt het samen op', { E: 5, O: 4 }],
      ['Ik merk het zelf en grijp in', { E: 2 }],
      ['Het wordt pas duidelijk als de deadline al voorbij is', { D: 1, O: 1 }],
      ['Er wordt stil overgewerkt; niemand zegt er iets over', { S: 1, K: 2 }]] },
    { t: 'Je legt in het overleg een nieuw plan voor.', ord: [1, 3, 0, 2], o: [
      ['Een paar mensen stellen kritische vragen en het plan wordt er beter van', { O: 5 }],
      ['Iedereen knikt instemmend', { S: 2, O: 2 }],
      ['Het blijft stil, maar na afloop hoor ik bezwaren', { S: 1, O: 1 }],
      ['De discussie gaat alle kanten op en we komen niet tot een besluit', { O: 3, D: 2 }]] },
    { t: 'Een gewaardeerd teamlid lijkt de laatste tijd minder betrokken. Hoe kom je erachter wat er speelt?', ord: [1, 0, 2, 3], o: [
      ['Hij of zij komt er zelf mee naar mij', { O: 5, K: 4 }],
      ['Ik merk het en vraag ernaar', { K: 4 }],
      ['Een collega vertelt het me', { S: 2, K: 2 }],
      ['Waarschijnlijk pas als er een andere baan is gevonden', { S: 1, K: 1 }]] },
    { t: 'Er gaat iets flink mis bij een klant of in een project. Wat is de stand een week later?', ord: [2, 1, 0, 3], o: [
      ['We hebben uitgezocht hoe het kwam en iets aan onze werkwijze veranderd', { L: 5 }],
      ['Het is opgelost en we zijn doorgegaan', { L: 2, E: 4 }],
      ['Er wordt nog over gepraat, vooral over wie het had moeten zien', { O: 1, S: 2 }],
      ['Niemand heeft het er meer over', { L: 1, S: 2 }]] },
    { t: 'Je vraagt drie teamleden los van elkaar wat de belangrijkste prioriteit van het team is.', ord: [2, 0, 1, 3], o: [
      ['Ze noemen alle drie hetzelfde', { R: 5, D: 4 }],
      ['Ze noemen iets anders, maar het past bij elkaar', { R: 4 }],
      ['Ze noemen vooral hun eigen werk', { R: 2 }],
      ['Ze kijken mij vragend aan', { R: 1, E: 2 }]] },
    { t: 'Er komt een nieuwe taak binnen die niet duidelijk bij iemand hoort.', ord: [1, 3, 0, 2], o: [
      ['Iemand pakt hem op en laat dat weten', { E: 5, D: 4 }],
      ['Ik wijs hem toe', { D: 4, E: 2 }],
      ['Hij blijft een tijd liggen', { D: 1, E: 1 }],
      ['Twee mensen beginnen er allebei aan', { D: 1, O: 3 }]] },
    { t: 'Een nieuwe collega vraagt na een maand aan het team: “Hoe werkt het hier nou écht?” Wat vertelt het team waarschijnlijk?', ord: [1, 0, 2, 3], o: [
      ['Ongeveer wat ik zou vertellen, plus wat ongeschreven regels', { S: 5 }],
      ['Precies wat ik zou vertellen', { S: 3 }],
      ['Iets heel anders dan wat ik zou vertellen', { S: 1 }],
      ['Dat weet ik eerlijk gezegd niet', {}]] }
  ];
  const N = 21;
  const ROUNDS = [
    { n: 'Ronde 1 van 3', h: 'Wat lijkt het meest op jouw team?', sub: 'Kies een punt: hoe dichter bij een uitspraak, hoe meer die op jouw team lijkt. Er is geen goed of fout: beide kanten hebben voordelen.', from: 0, to: 7 },
    { n: 'Ronde 2 van 3', h: 'Wanneer gebeurde dit voor het laatst?', sub: 'Denk aan concrete momenten in jouw team. Weet je het niet? Dat is ook een antwoord.', from: 7, to: 14 },
    { n: 'Ronde 3 van 3', h: 'Wat gebeurt er waarschijnlijk?', sub: 'Kies wat er in jouw team echt zou gebeuren, niet wat je zou willen.', from: 14, to: 21 }
  ];

  /* ---------- Test afnemen ---------- */
  function mountTest(root, done) {
    const a = new Array(N).fill(null);
    let r = -1;
    const answered = () => a.filter(x => x !== null).length;
    const qHtml = i => {
      if (i < 7) {
        const d = DIL[i];
        return `<div class="zt-q zt-tt-dil" data-q="${i}">
          <div class="zt-dim">Vraag ${i + 1}</div>
          <div class="zt-tt-ends"><span>${esc(d.a)}</span><span>${esc(d.b)}</span></div>
          <div class="zt-tt-slide" role="radiogroup" aria-label="${esc(d.a)} of ${esc(d.b)}">${[1, 2, 3, 4, 5].map(v =>
            `<button type="button" class="${a[i] === v ? 'on' : ''}" data-k="${i}" data-v="${v}" aria-pressed="${a[i] === v}" aria-label="${['Helemaal links', 'Meer links', 'Midden', 'Meer rechts', 'Helemaal rechts'][v - 1]}"><i></i></button>`).join('')}</div>
        </div>`;
      }
      if (i < 14) {
        const b = BEH[i - 7], opts = WHEN.slice(0, 4).concat(b.last || WHEN[4]);
        return `<div class="zt-q" data-q="${i}">
          <div class="zt-dim">Vraag ${i + 1}</div>
          <div class="zt-stm">Wanneer was het voor het laatst dat ${esc(b.t)}</div>
          <div class="zt-tt-opts zt-tt-when" role="radiogroup">${opts.map((o, v) =>
            `<button type="button" class="${a[i] === v ? 'on' : ''}${v === 4 ? ' zt-tt-dk' : ''}" data-k="${i}" data-v="${v}" aria-pressed="${a[i] === v}">${o}</button>`).join('')}</div>
        </div>`;
      }
      const s = SIT[i - 14];
      return `<div class="zt-q" data-q="${i}">
        <div class="zt-dim">Vraag ${i + 1}</div>
        <div class="zt-stm">${esc(s.t)}</div>
        <div class="zt-tt-opts zt-tt-sit" role="radiogroup">${s.ord.map(c =>
          `<button type="button" class="${a[i] === c ? 'on' : ''}" data-k="${i}" data-v="${c}" aria-pressed="${a[i] === c}">${esc(s.o[c][0])}</button>`).join('')}</div>
      </div>`;
    };
    const render = () => {
      if (r < 0) {
        root.innerHTML = `<div class="zt-card">
          <span class="zt-eyebrow">Voor leidinggevenden · zo werkt het</span>
          <p>Elk team heeft een bovenstroom: wat er in het overleg gezegd wordt. En een onderstroom: wat er bij de koffieautomaat gezegd wordt. Deze quickscan laat zien hoe jouw team ervoor staat op <b>7 kenmerken van een sterk team</b>, en waar jij misschien niet alles ziet.</p>
          <div class="zt-grid3">
            <div class="zt-pill"><b>7 dilemma's</b><span>Wat lijkt het meest op jouw team?</span></div>
            <div class="zt-pill"><b>7 momenten</b><span>Wanneer gebeurde het voor het laatst?</span></div>
            <div class="zt-pill"><b>7 situaties</b><span>Wat gebeurt er waarschijnlijk?</span></div>
          </div>
          <p>Er zijn geen goede of foute antwoorden. Denk aan je team <b>zoals het nu is</b>, niet zoals je het zou willen. Het kost ongeveer 6 minuten.</p>
          <div class="zt-row zt-end"><button type="button" class="zt-btn zt-cta" data-go="0">Start de teamtest</button></div></div>`;
        return;
      }
      const R = ROUNDS[r], n = answered(), complete = a.slice(R.from, R.to).every(x => x !== null);
      root.innerHTML = `
        <div class="zt-progress"><i style="width:${n / N * 100}%"></i></div>
        <div class="zt-stepinfo"><span>${R.n}</span><span>${n} van ${N} beantwoord</span></div>
        <div class="zt-card">
          <h3>${R.h}</h3><p class="zt-muted">${R.sub}</p>
          ${Array.from({ length: R.to - R.from }, (_, j) => qHtml(R.from + j)).join('')}
        </div>
        <div class="zt-row zt-between">
          <button type="button" class="zt-btn zt-ghost" data-go="${r - 1}" ${r === 0 ? 'style="visibility:hidden"' : ''}>Vorige</button>
          <button type="button" class="zt-btn zt-cta" data-go="${r + 1}" ${complete ? '' : 'disabled'}>${r === 2 ? 'Bekijk de uitslag' : 'Volgende ronde'}</button>
        </div>`;
    };
    root.onclick = e => {
      const b = e.target.closest('button'); if (!b || !root.contains(b)) return;
      if (b.dataset.k !== undefined) {
        const k = +b.dataset.k; a[k] = +b.dataset.v;
        const q = b.closest('.zt-q');
        q.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
        const R = ROUNDS[r], n = answered();
        root.querySelector('.zt-progress i').style.width = (n / N * 100) + '%';
        root.querySelector('.zt-stepinfo span:last-child').textContent = `${n} van ${N} beantwoord`;
        root.querySelector('[data-go="' + (r + 1) + '"]').disabled = !a.slice(R.from, R.to).every(x => x !== null);
        const next = q.nextElementSibling;
        if (next && next.classList.contains('zt-q') && a[+next.dataset.q] === null) next.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      if (b.dataset.go !== undefined && !b.disabled) {
        const g = +b.dataset.go;
        if (g > 2) { root.onclick = null; done(a.slice()); return; }
        r = g; render(); root.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    render();
  }

  /* ---------- Scoring ---------- */
  function calc(a) {
    const pts = {}; KEYS.forEach(k => { pts[k] = []; });
    DIL.forEach((d, i) => { pts[d.k].push(d.pts[a[i] - 1]); });
    BEH.forEach((b, i) => { const p = b.pts[a[7 + i]]; if (p != null) pts[b.k].push(p); });
    SIT.forEach((s, i) => { const o = s.o[a[14 + i]]; if (o) Object.keys(o[1]).forEach(k => pts[k].push(o[1][k])); });
    const score = {};
    KEYS.forEach(k => { const l = pts[k]; score[k] = l.length ? Math.round((l.reduce((x, y) => x + y, 0) / l.length - 1) / 4 * 100) : 50; });

    // Blinde vlekken: per kenmerk de signalen
    const blind = {};
    const add = (k, why) => { (blind[k] = blind[k] || []).push(why); };
    BEH.forEach((b, i) => {
      if (a[7 + i] !== 4) return;
      if (b.last) add(b.k, `Bij vraag ${8 + i} koos je “nooit”. Iets via via horen gebeurt in elk team; misschien bereikt het jou gewoon niet.`);
      else add(b.k, `Bij vraag ${8 + i} wist je het niet. Dat is eerlijk, en het zegt ook iets: hier heb je minder zicht op wat er speelt.`);
    });
    if (a[20] === 3) add('S', 'Bij vraag 21 wist je niet wat het team een nieuwe collega zou vertellen over hoe het hier écht werkt.');
    if (a[2] <= 2 && a[6] <= 2 && a[9] >= 2) {
      const w = 'Het overleg lijkt rustig en eensgezind, terwijl openlijke tegenspraak al een tijd niet is voorgekomen. Rust kan ook betekenen dat dingen niet gezegd worden.';
      add('O', w); add('S', w);
    }
    if (a[5] >= 4 && a[12] >= 3) add('K', 'Je geeft iedereen dezelfde ruimte, en het gesprek over wat ieder nodig heeft is al even geleden. Wat ieder nodig heeft, zie je dan makkelijk over het hoofd.');

    const lvl = s => s >= 75 ? ['Draagt je team', 'hi'] : s >= 50 ? ['Stevige basis', 'mid'] : ['Hier zit groei', 'lo'];
    const sorted = KEYS.slice().sort((x, y) => score[y] - score[x]);
    const max = score[sorted[0]], min = score[sorted[6]];
    const top = KEYS.filter(k => score[k] === max), low = KEYS.filter(k => score[k] === min);
    const groei = KEYS.filter(k => score[k] < 50).length;
    return { score, blind, lvl, sorted, top, low, max, min, groei, nBlind: Object.keys(blind).length };
  }

  function samenvatting(c) {
    if (c.min >= 75) return 'Je team staat er sterk voor. De kunst is om het zo te houden.';
    if (c.groei === 0) return 'Je team heeft een stevige basis. Er liggen nog kansen om van goed naar sterk te gaan.';
    if (c.groei <= 2) return 'Je team heeft een basis om op te bouwen, met een of twee duidelijke groeikansen.';
    return 'Er liggen meerdere groeikansen. Goed nieuws: die hangen vaak samen, dus één goede stap werkt door.';
  }

  function profiel(c) {
    return `<div class="zt-tt-prof">${KEYS.map(k => {
      const s = c.score[k], L = c.lvl(s);
      return `<div class="zt-tt-bar zt-tt-${L[1]}"><span>${KM[k].naam}${c.blind[k] ? ' <em title="Mogelijke blinde vlek">◐</em>' : ''}</span><div class="zt-bar"><i style="width:${Math.max(4, s)}%"></i></div><b>${L[0]}</b></div>`;
    }).join('')}</div>`;
  }

  /* ---------- Korte uitslag ---------- */
  function renderShort(el, a) {
    const c = calc(a);
    const same = c.max === c.min;
    const topTxt = joinNl(c.top.map(k => KM[k].naam.toLowerCase()));
    const lowTxt = joinNl(c.low.map(k => KM[k].naam.toLowerCase()));
    el.innerHTML = `<span class="zt-eyebrow">De uitslag</span><h2>${titel()}</h2>
      <div class="zt-card zt-hero zt-tt-hero"><p class="zt-tt-sum">${samenvatting(c)}</p></div>
      ${same ? `<div class="zt-card"><h3>Een vlak profiel</h3><p>Alle zeven kenmerken scoren ongeveer gelijk. Er springt er dus niet één uit. In het volledige rapport zie je per kenmerk waar het staat.</p></div>` : `
      <div class="zt-tt-two">
        <div class="zt-card zt-tt-plus"><span class="zt-eyebrow">Dit draagt je team</span><h3>${c.top.map(k => esc(KM[k].naam)).join(' · ')}</h3>
          <p>${c.top.length === 1 ? KM[c.top[0]].sterk : `Je team is het sterkst op ${topTxt}.`}</p></div>
        <div class="zt-card zt-tt-grow"><span class="zt-eyebrow">De grootste groeikans</span><h3>${c.low.map(k => esc(KM[k].naam)).join(' · ')}</h3>
          <p>${c.low.length === 1 ? KM[c.low[0]][c.min < 50 ? 'groei' : 'basis'] : `Hier ligt de meeste ruimte: ${lowTxt}.`}</p></div>
      </div>`}
      <div class="zt-card zt-tt-blind"><span class="zt-eyebrow">Wat weet de koffieautomaat?</span>
        ${c.nBlind ? `<h3>${c.nBlind} ${c.nBlind === 1 ? 'mogelijke blinde vlek' : 'mogelijke blinde vlekken'}</h3>
          <p>Bij ${c.nBlind === 1 ? 'één kenmerk' : c.nBlind + ' kenmerken'} zagen we een signaal dat jij misschien niet alles ziet wat er in je team speelt. Welke dat ${c.nBlind === 1 ? 'is' : 'zijn'} en waaraan we dat zien, lees je in het volledige rapport.</p>`
        : `<h3>Geen duidelijke blinde vlekken</h3><p>Je antwoorden laten geen signalen zien dat je iets mist. Of je team het net zo ziet, merk je pas als je het vraagt.</p>`}
      </div>
      <p class="zt-muted">In het volledige rapport zie je het profiel op alle 7 kenmerken, je 2 grootste groeikansen met vragen om met je team te bespreken, je mogelijke blinde vlekken en al je antwoorden.</p>`;
    return { label: 'Teamtest', kern: `Sterkst: ${topTxt} · groeikans: ${lowTxt} · ${c.nBlind} ${c.nBlind === 1 ? 'mogelijke blinde vlek' : 'mogelijke blinde vlekken'}` };
  }

  /* ---------- Volledig rapport ---------- */
  function renderFull(el, a) {
    if (!Array.isArray(a) || a.length !== N || a.some(x => typeof x !== 'number')) { el.innerHTML = '<p>Dit rapport kon niet worden gelezen.</p>'; return; }
    const c = calc(a);
    // Twee grootste groeikansen (bij gelijke scores: alle met dezelfde score als de tweede)
    const asc = c.sorted.slice().reverse();
    const cut = c.score[asc[Math.min(1, asc.length - 1)]];
    const kansen = asc.filter(k => c.score[k] <= cut && c.score[k] < 75);
    const blindKeys = KEYS.filter(k => c.blind[k]);
    // inc/aanbod-pauze.php: 0 = alles beschikbaar, 1 = teamcoaching gepauzeerd, 2 = alleen teamdag en workshops gepauzeerd
    const PZ = +(window.RXZT_CFG || {}).teamPauze || 0;
    const SCAN = ['Teamscan werkgeluk en teameffectiviteit', '/teamontwikkeling/'], TRAJECT = ['Teamcoachingtraject', '/teamcoaching/'];
    const stapVan = k => !PZ ? KM[k].stap : k === 'K' ? SCAN : k === 'E' ? (PZ === 1 ? ['Leiderschapscoaching', '/leiderschap/'] : KM.E.stap) : PZ === 1 ? SCAN : TRAJECT;
    const stappen = [];
    kansen.concat(blindKeys.length ? ['K'] : []).forEach(k => { const st = stapVan(k); if (!stappen.some(s => s[0] === st[0])) stappen.push(st); });

    const ansDil = DIL.map((d, i) => `<div class="zt-arow zt-tt-arow"><div><div class="zt-dim">Vraag ${i + 1} · dilemma</div>${esc(d.a)} <span class="zt-muted">↔</span> ${esc(d.b)}</div>
      <div class="zt-opts">${[1, 2, 3, 4, 5].map(v => `<span class="${v === a[i] ? 'on' : ''}">${['◀◀', '◀', '•', '▶', '▶▶'][v - 1]}</span>`).join('')}</div></div>`).join('');
    const ansBeh = BEH.map((b, i) => { const opts = WHEN.slice(0, 4).concat(b.last || WHEN[4]); return `<div class="zt-tt-alist"><div class="zt-dim">Vraag ${8 + i} · moment</div><p>Wanneer was het voor het laatst dat ${esc(b.t)}</p>
      <div class="zt-tt-chips">${opts.map((o, v) => `<span class="${v === a[7 + i] ? 'on' : ''}">${o}</span>`).join('')}</div></div>`; }).join('');
    const ansSit = SIT.map((s, i) => `<div class="zt-tt-alist"><div class="zt-dim">Vraag ${15 + i} · situatie</div><p>${esc(s.t)}</p>
      <ul class="zt-tt-ul">${s.ord.map(o => `<li class="${o === a[14 + i] ? 'on' : ''}">${esc(s.o[o][0])}</li>`).join('')}</ul></div>`).join('');

    el.innerHTML = `
      <div class="zt-card zt-hero zt-tt-hero"><span class="zt-eyebrow">${titel()}</span><p class="zt-tt-sum">${samenvatting(c)}</p></div>
      <div class="zt-card"><h3>Het profiel van je team</h3>
        <p class="zt-muted zt-small">Zo ziet jouw team eruit op de 7 kenmerken van een sterk team, gezien door jouw ogen. ◐ = mogelijke blinde vlek.</p>
        ${profiel(c)}
        <div class="zt-tt-legend"><span class="hi">Draagt je team</span><span class="mid">Stevige basis</span><span class="lo">Hier zit groei</span></div>
      </div>
      <div class="zt-card"><h3>Per kenmerk</h3>
        ${KEYS.map(k => { const s = c.score[k], L = c.lvl(s), m = KM[k]; return `<div class="zt-tt-km zt-tt-${L[1]}"><h4>${m.naam} <span class="zt-tt-tag">${L[0]}</span></h4>
          <p class="zt-muted zt-small">${m.vraag}</p><p>${s >= 75 ? m.sterk : s >= 50 ? m.basis : m.groei}</p>
          ${m.voorzichtig ? '<p class="zt-muted zt-small">Dit kenmerk meet de quickscan met drie vragen. Zie het als een eerste indruk.</p>' : ''}</div>`; }).join('')}
      </div>
      <div class="zt-card"><h3>${kansen.length ? (kansen.length === 1 ? 'Je grootste groeikans' : 'Je grootste groeikansen') : 'Groeikansen'}</h3>
        ${kansen.length ? kansen.map(k => `<div class="zt-advice"><h4>${KM[k].naam}</h4><p>${c.score[k] >= 50 ? KM[k].basis : KM[k].groei}</p>
          <p><b>Bespreek met je team:</b></p><ul>${KM[k].gesprek.map(q => `<li>${esc(q)}</li>`).join('')}</ul></div>`).join('')
        : '<p>Alle kenmerken dragen je team. Gebruik de gespreksvragen hieronder om scherp te blijven.</p>'}
      </div>
      <div class="zt-card"><h3>Wat weet de koffieautomaat?</h3>
        ${blindKeys.length ? `<p>Bij ${blindKeys.length === 1 ? 'dit kenmerk' : 'deze kenmerken'} zagen we een signaal dat jij misschien niet alles ziet. Dat is geen verwijt: als leidinggevende hoor je nu eenmaal niet alles. Wat bij de koffieautomaat gezegd wordt, bereikt jou vaak als laatste.</p>
          ${blindKeys.map(k => `<div class="zt-advice zt-tt-bl"><h4>◐ ${KM[k].naam}</h4>${c.blind[k].map(w => `<p>${w}</p>`).join('')}</div>`).join('')}
          <p><b>Tip:</b> de snelste manier om je blinde vlekken te verkleinen, is je team zelf te laten meedoen. Dan zie je hoe jouw beeld zich verhoudt tot dat van je team.</p>`
        : `<p>Je antwoorden laten geen signalen zien dat je iets mist. Toch kijkt een leidinggevende altijd vanaf een andere plek dan het team. Wil je het zeker weten? Laat je team dezelfde vragen beantwoorden en vergelijk.</p>`}
      </div>
      <div class="zt-card"><h3>Een passende volgende stap</h3>
        <ul>${stappen.map(s => `<li><a href="${s[1]}">${esc(s[0])}</a></li>`).join('')}${stappen.length ? '' : '<li><a href="/teamontwikkeling/">Teamscan werkgeluk en teameffectiviteit</a>: houd zicht op hoe je team ervoor staat.</li>'}</ul>
        <p class="zt-muted zt-small">In een gratis kennismaking kijken we samen welke stap bij jouw team past.</p>
      </div>
      <div class="zt-card"><h3>Al je antwoorden</h3>
        <h4 class="zt-anshead">Ronde 1 · dilemma's</h4><p class="zt-muted zt-small">◀◀ = helemaal de linker uitspraak, ▶▶ = helemaal de rechter uitspraak.</p>${ansDil}
        <h4 class="zt-anshead">Ronde 2 · momenten</h4>${ansBeh}
        <h4 class="zt-anshead">Ronde 3 · situaties</h4>${ansSit}
      </div>
      <div class="zt-card zt-tt-model"><h3>Het model achter de test</h3>
        <p>De 7 kenmerken van een sterk team zijn gebaseerd op onderzoek naar high performance organisaties (André de Waal), het teamonderzoek van Google (Project Aristotle), het werk van J. Richard Hackman over effectieve teams, het 7 Keys-model over wat mensen nodig hebben in hun werk, en Deep Democracy (Myrna Lewis) voor de onderstroom.</p>
        <p>De vragen zijn zo gemaakt dat het goede antwoord niet voor de hand ligt. Elk kenmerk kan doorschieten: te veel rust is net zo goed een signaal als te veel gedoe.</p>
      </div>
      <p class="zt-fine">Deze quickscan geeft het beeld van één persoon: jou. Het is een hulpmiddel voor reflectie en gesprek, geen oordeel over jou of je team.</p>`;
  }

  Z.register('teamtest', {
    title: titel(),
    optinText: 'Met het profiel op alle 7 kenmerken, je 2 grootste groeikansen met gespreksvragen voor je team, je mogelijke blinde vlekken en al je antwoorden op een rij.',
    consentText: 'Stuur mij het rapport en twee korte mails met tips voor mijn team.',
    reportCta: ['Wil je hier samen naar kijken?', 'In een gratis online kennismaking van 30 minuten bespreken we de uitslag en kijken we welke stap het meeste oplevert voor jouw team. Vrijblijvend.', '/teamcoaching/#contact'],
    noReferral: true,
    mountTest, renderShort, renderFull
  });
})();
