// The pages around the game: start page, rules, all cards
(function () {
'use strict'; const {F, KIND, pic, colour, svg, card, chip, look, V, store} = UI, food = DATA.food, one = a => a[Math.floor(Math.random() * a.length)];
const jodis = []; food.forEach(f => f.jodi.forEach(j => { if (f.name < j) jodis.push([f.name, j]) }));
const plate = (n, o = {}) => { const f = n && F[n]; return `<div class="mini ${o.cls || ''}"><img class="plate" src="img/scene/thali.webp" alt="" loading="lazy">${(o.old || []).map((x, i) => `<img class="b b${i}" src="${pic(F[x])}" alt="" loading="lazy">`).join('')}${f ? `<img class="dish" src="${pic(f)}" alt="" loading="lazy">` : ''}${o.tag === 0 || !f ? '' : `<span class="tag"><b>${n}</b><i lang="hi">${f.hi}</i></span>`}</div>`}, pc = n => card(F[n]);
// ---------- rules, the same text on its own page and inside the game
UI.rules = () => `<h1>How to play</h1><p class="big">Empty your tiffin first. A card may only touch a dish it is really eaten with.</p>
<section class="r1"><div class="ex"><div>${plate('Chawal')}<p class="ok">Rajma goes on chawal</p></div><div class="cc">${pc('Rajma')}</div></div><div class="ex"><div>${plate('Chawal')}<p class="nope">Bharta does not. Never</p></div><div class="cc">${pc('Baingan ka Bharta')}</div></div></section>
<h2>Your turn</h2><p>Three thalis belong to everybody. Only the dish on top counts. You have eight cards, nine when two people play.</p>
<ul class="plain"><li><b>Serve one dish</b> that goes with the top of any thali. After a roti, rice, dal, sabzi or snack you may add <b>one side for free</b> if it goes with it, like achar on aloo paratha.</li><li><b>Or play one power.</b> It takes the whole turn.</li><li><b>Nothing fits?</b> Take a card and serve it if it fits. Or use a <b>clean plate</b>: one thali is cleared and you start it again with any dish. You have two clean plates. A card you took that fits nowhere brings one back.</li></ul>
<h2>What goes where</h2><p>Every card shows its own partners. On top of that, each kind has a habit.</p><div class="kindlist">${DATA.kinds.map(([k, n, t]) => `<div style="--c:${DATA.colour[k]}"><span>${svg(k)}</span><b>${n}</b><p>${t}</p></div>`).join('')}</div>
<h2>Six things that change a round</h2><dl class="six">
<div><dt>Jodi</dt><dd>Two dishes that are famous together, like chole and bhatura. Serve one on the other, in any order, and you serve again. Two jodis in one turn: somebody you choose takes a card.</dd></div>
<div><dt>Poori Thali</dt><dd>A thali with three different kinds is full. Put a sweet on it: the thali is finished and cleared, everybody else takes a card and you serve again.</dd></div>
<div><dt>Meetha</dt><dd>A sweet comes last. It goes only on a full thali or on its own jodi, like jalebi on poha.</dd></div>
<div><dt>Chai break</dt><dd>After any drink the thali is open again for every roti, rice and snack.</dd></div>
<div><dt>Same to same</dt><dd>Somebody serves samosa and you have one too? Throw yours on top for free, even when it is not your turn.</dd></div>
<div><dt>Kachumbar!</dt><dd>Press the button before you go down to one card. If you forget, you take two. If another player forgets, catch them. The kachumbar card itself goes with every roti, rice, dal, sabzi and snack.</dd></div></dl>
<h2>The end</h2><p>The round ends when one tiffin is empty. Everybody else gets one last bite. Then every card left is one dirty dish, and a power left is three. After the last round, whoever has the most dishes washes them. A power can never be your last card. If only a power is left, change it for a new card.</p>
<h2>All famous jodis</h2><div class="jodis">${jodis.map(([a, b]) => `<span><img src="${pic(F[a])}" alt="" loading="lazy"><img src="${pic(F[b])}" alt="" loading="lazy"><b>${a}</b> and <b>${b}</b></span>`).join('')}</div>
<h2>All powers</h2><div class="plist">${DATA.powers.map(p => `<button data-c="${p.name}" style="--c:${DATA.groups[p.group]}"><img src="${pic(p)}" alt="" loading="lazy"><span><b>${p.name}</b>${p.text}</span></button>`).join('')}</div>`;
UI.wire = r => $$('[data-c]', r).forEach(b => b.onclick = () => look(F[b.dataset.c]));
// ---------- start page
const yes = {j: ['Jodi! Made for each other.', 'Jodi! Nobody argues with this.', 'Jodi! You would serve again.'], y: ['Yes, that goes.', 'Of course. Every day.', 'Yes. Simple and good.'], n: ['Never. Dadi is watching.', 'No match. Put it back.', 'No. Who eats that together?']}; let Q, run = 0;
function quiz() {
  const el = $('#quiz'); const base = one(food.filter(f => 'BN'.includes(f.t))), r = Math.random(), L = r < .34 ? base.jodi : r < .6 ? base.also : null; let b = L && L.length ? one(L) : null; if (!b) do b = one(food.filter(f => 'SDXN'.includes(f.t))).name; while (b === base.name || base.also.includes(b) || base.jodi.includes(b) || b === DATA.wild);
  Q = [base.name, b, base.jodi.includes(b) ? 'j' : base.also.includes(b) ? 'y' : 'n'];
  el.innerHTML = `<div class="q">${plate(Q[0])}<div class="cc">${pc(b)}</div></div><div class="a"><p>${esc(b)} on ${esc(Q[0].toLowerCase())}?</p><div class="acts"><button data-v="1">It goes</button><button data-v="0">Never</button></div><small>${run ? run + ' right in a row' : 'Trust your stomach'}</small></div>`;
  $$('[data-v]', el).forEach(x => x.onclick = () => { const ok = (x.dataset.v === '1') === (Q[2] !== 'n'); run = ok ? run + 1 : 0; Fx.play(ok ? Q[2] === 'j' ? 'jodi' : 'sweet' : 'no'); const c = $('.q', el).getBoundingClientRect(); if (ok) Fx.burst('petal', c.left + c.width * .3, c.top + c.height * .5, Q[2] === 'j' ? 50 : 18, {up: 1}); $('.q', el).className = 'q ' + (Q[2] === 'n' ? 'off' : 'on'); $('.a', el).innerHTML = `<p>${ok ? 'Right. ' : 'Not quite. '}${one(yes[Q[2]])}</p><div class="acts"><button class="main">Next one</button></div><small>${run ? run + ' right in a row' : 'Start again'}</small>`; const n = $('.main', el); n.focus({preventScroll: true}); n.onclick = quiz });
}
function home() {
  quiz(); $('#how').innerHTML = [[plate('Chawal') + `<div class="cc">${pc('Dal Tadka')}</div>`, 'Look at the thali', 'The dish on top decides. Dal tadka on chawal, yes.'], [`<div class="duo"><img src="${pic(F.Chole)}" alt=""><img src="${pic(F.Bhatura)}" alt=""></div>`, 'Make a jodi', 'Chole on bhatura is famous, so you serve again.'], [plate('Gulab Jamun', {old: ['Chawal', 'Rajma', 'Papad']}), 'Finish with a sweet', 'Three kinds make a full thali. The sweet clears it and the others take cards.'], [`<div class="cut small"><span>Kachumbar!</span><span>Kachumbar!</span><i></i></div>`, 'Shout before your last card', 'Forget it and you take two more. The most cards at the end wash the dishes.']].map(([p, h, t]) => `<article><div class="art">${p}</div><div><h3>${h}</h3><p>${t}</p></div></article>`).join('');
  $('#meet').innerHTML = [['chacha', 'Chacha', 'Cutting chai. Has known your father since school. Plays slowly, forgets nothing.', 'sly'], ['bunty', 'Bunty', 'Vada pav from Dadar. The best card goes first, the regret comes later.', 'happy'], ['guddi', 'Guddi', 'Jalebi. Has never said one straight sentence, and there is always a lie in the box.', 'think']].map(([f, n, t, m]) => `<article><img src="img/cast/${f}-${m}.webp" alt="" loading="lazy"><div><h3>${n}</h3><p>${t}</p></div></article>`).join('');
  $('#powers').innerHTML = DATA.powers.map(p => `<button data-c="${p.name}" aria-label="${p.name}">${card(p)}</button>`).join(''); UI.wire($('#powers'));
}
// ---------- all cards
let kind = '', word = ''; const all = [...food, ...DATA.powers];
function grid() { const w = word.trim().toLowerCase(), L = all.filter(d => (!kind || d.t === kind) && (!w || d.name.toLowerCase().includes(w) || d.hi.includes(w) || (d.jodi || []).some(j => j.toLowerCase().includes(w)))); $('#grid').innerHTML = L.length ? L.map(d => `<button data-c="${d.name}" aria-label="${d.name}">${card(d)}</button>`).join('') : '<p>No dish with that name. Try rajma, dosa or chai.</p>'; UI.wire($('#grid')) }
$('#kinds').innerHTML = [['', 'All'], ...DATA.kinds.map(k => [k[0], k[1]]), ['P', 'Powers']].map(([k, n]) => `<button data-k="${k}" aria-pressed="${!k}">${k ? svg(k) : ''}${n}</button>`).join(''); $$('#kinds button').forEach(b => b.onclick = () => { kind = b.dataset.k; $$('#kinds button').forEach(x => x.setAttribute('aria-pressed', x === b)); grid() }); $('#find').oninput = e => { word = e.target.value; grid() };
// ---------- which page
const did = {};
function route() {
  const p = ({'#/play': 'play', '#/rules': 'rules', '#/cards': 'cards'})[location.hash.split('?')[0]] || 'home', was = document.body.dataset.page; document.body.dataset.page = p; UI.close(); UI.unsheet(); for (const i of ['home', 'rules', 'cards', 'play']) $('#' + i).hidden = i !== p; if (was === 'play' && p !== 'play') { UI.leave(); Fx.steam([]); Fx.rain(0) }
  if (!did[p]) { did[p] = 1; if (p === 'home') home(); if (p === 'rules') { $('#rulebook').innerHTML = UI.rules(); UI.wire($('#rulebook')) } if (p === 'cards') grid() }
  $('#cast').innerHTML = p === 'home' ? ['chacha', 'bunty', 'guddi'].map(f => `<img src="img/cast/${f}-idle.webp" data-f="${f}" alt="">`).join('') : ''; if (p === 'home') { const s = store.get('game', null), r = $('#resume'); r.hidden = !s; if (s) r.innerHTML = '<a href="#/play">Your last table is still laid. Go on eating</a>' }
  scrollTo(0, 0); UI.lay(); if (p === 'play') UI.open();
}
setInterval(() => { if (document.hidden || document.body.dataset.page !== 'home') return; const i = one($$('#cast img')); if (!i) return; const m = one(['blink', 'blink', 'blink', 'happy', 'think', 'sly']); i.src = `img/cast/${i.dataset.f}-${m}.webp`; setTimeout(() => i.src = `img/cast/${i.dataset.f}-idle.webp`, m === 'blink' ? 140 : 1700) }, 1600);
addEventListener('hashchange', route); route(); if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
})();
