// Today's ten: ten questions "does it go?", the same for everybody on one day (Indian time), a streak, and a result to show
(function () {
'use strict'; const {F, colour, store} = UI, food = DATA.food, el = $('#daily'), H = 36e5, NOW = () => Date.now() + 5.5 * H, DAY = 24 * H, FIRST = Date.UTC(2026, 11, 27), today = () => Math.floor((NOW() - FIRST) / DAY) + 1;
const RANK = [[10, 'Dadi approved', 'Not one wrong plate. She is telling the neighbours.', 'happy'], [8, 'Shaadi caterer', 'Nearly perfect. Nobody at the buffet noticed.', 'happy'], [6, 'Home tiffin', 'Honest food. Two small accidents, maybe three.', 'sly'], [4, 'Hostel mess', 'Edible. People have survived worse.', 'think'], [0, 'Ketchup on biryani', 'Chacha has left the table. Come back tomorrow.', 'shock']], rank = s => RANK.find(r => s >= r[0]);
const SAY = {ok: ['Shabash!', 'Correct. Eat.', 'Ekdum sahi!', 'You were raised well.', 'Of course!'], no: ['Arre arre!', 'Who taught you this?', 'Beta, no.', 'My tea went cold.', 'Dadi heard that.'], j: ['Jodi! Since forever.', 'Made for each other.', 'A famous jodi!']};
const rand = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
// two or three jodis, three pairs that go, the rest never. A "never" is always a dish of a kind that the plate does take, so it is worth a thought
function ten(n) {
  const r = rand(n * 7919 + 13), one = a => a[Math.floor(r() * a.length)], mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }, used = new Set(), W = DATA.wild, j3 = r() < .5;
  return mix([...'jj', j3 ? 'j' : 'n', ...'yyy', ...'nnnn']).map(k => {
    for (let t = 0; t < 400; t++) {
      const a = one(food); if (a.name === W || used.has(a.name) || !'BNS'.includes(a.t)) continue; const also = a.also.filter(x => x !== W && !a.jodi.includes(x)), kinds = new Set([...also, ...a.jodi].map(x => F[x].t)), no = food.filter(f => f.name !== a.name && f.name !== W && 'SXNQ'.includes(f.t) && kinds.has(f.t) && !a.also.includes(f.name) && !a.jodi.includes(f.name) && !f.also.includes(a.name) && !f.jodi.includes(a.name)).map(f => f.name), L = (k === 'j' ? a.jodi : k === 'y' ? also : no).filter(x => !used.has(x)); if (!L.length) continue;
      const b = one(L); used.add(a.name); used.add(b); return [a.name, b, k];
    } return ['Chawal', 'Rajma', 'j'];
  });
}
let Q, D, open = false;
const load = () => { const n = today(), d = store.get('daily', {}); return d.n === n ? d : {n, a: [], streak: d.last === n - 1 ? d.streak : 0, best: d.best || 0, last: d.last, days: d.days || 0} };
const dots = () => `<ol class="dots" aria-label="${D.a.length} of 10 answered">${Q.map((_, i) => `<li class="${i < D.a.length ? D.a[i] ? 'ok' : 'no' : i === D.a.length ? 'now' : ''}"></li>`).join('')}</ol>`;
function react(kind) { const L = $$('#cast img'); if (!L.length) return; const i = Math.floor(Math.random() * L.length), f = L[i].dataset.f; L[i].src = `img/cast/${f}-${kind === 'no' ? 'shock' : 'happy'}.webp`; L[i].dataset.hold = 1; const b = $('.say', el), r = L[i].getBoundingClientRect(); b.textContent = SAY[kind][Math.floor(Math.random() * SAY[kind].length)]; b.hidden = false; const w = b.offsetWidth, x = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)); b.style.left = x + 'px'; const over = r.top - b.offsetHeight - 8; b.style.top = (over < 50 ? r.bottom - 8 : over) + scrollY + 'px' }
const calm = () => { $$('#cast img').forEach(i => { delete i.dataset.hold; i.src = `img/cast/${i.dataset.f}-idle.webp` }); const b = $('.say', el); if (b) b.hidden = true };
function ask() {
  const i = D.a.length, [a, b] = Q[i]; open = true; el.innerHTML = `<div class="dtop"><h1>Today's ten</h1>${dots()}</div><p class="say" role="status" hidden></p><div class="dq"><div class="q">${UI.plate(a)}<div class="cc">${UI.pc(b)}</div></div><div class="a"><p>${esc(b)} on ${esc(a.toLowerCase())}?</p><div class="acts"><button class="stamp" data-v="1">It goes</button><button class="stamp never" data-v="0">Never</button></div><small>${i ? '' : 'Ten plates, the same for everybody today.'}</small></div></div>`;
  $$('[data-v]', el).forEach(x => x.onclick = () => { if (!open) return; open = false; answer(x.dataset.v === '1') });
}
const argue = (a, b, k) => UI.share({kind: 'fight', title: 'Fight about it', url: UI.link('#/daily'), text: `Kachumbar says ${b.toLowerCase()} on ${a.toLowerCase()} ${k === 'n' ? 'never goes' : 'goes'}. I say ${k === 'n' ? 'it does' : 'never'}. Who is right?`, picture: {pair: [a, b, k !== 'n'], faces: [['chacha-angry', 190, 250], ['bunty-' + (k === 'n' ? 'shock' : 'happy'), 500, 250], ['guddi-sly', 880, 240]]}});
function answer(v) {
  const [a, b, k] = Q[D.a.length], ok = v === (k !== 'n'); D.a.push(ok); if (D.a.length === 1) UI.count('daily-start');
  if (D.a.length === 10) { D.streak = (D.last === D.n - 1 ? D.streak : 0) + 1; D.last = D.n; D.best = Math.max(D.best || 0, D.streak); D.days = (D.days || 0) + 1; UI.count('daily-done') } store.set('daily', D);
  const q = $('.q', el), c = q.getBoundingClientRect(); q.className = 'q ' + (k === 'n' ? 'off' : 'on'); Fx.play(ok ? k === 'j' ? 'jodi' : 'sweet' : 'no'); if (ok) Fx.burst('petal', c.left + c.width * .4, c.top + c.height * .5, k === 'j' ? 50 : 20, {up: 1}); react(ok ? k === 'j' ? 'j' : 'ok' : 'no');
  $('.dots', el).outerHTML = dots(); $('.a', el).innerHTML = `<p class="${ok ? 'ok' : 'nope'}">${ok ? 'Right.' : 'Wrong.'} ${k === 'j' ? 'It is a famous jodi.' : k === 'y' ? 'It goes.' : 'It never goes.'}</p><div class="acts"><button class="main" data-n>${D.a.length < 10 ? 'Next plate' : 'See the result'}</button>${ok ? '' : '<button data-f>Fight about it</button>'}</div><small></small>`;
  const fb = $('[data-f]', el); if (fb) fb.onclick = () => argue(a, b, k); const nx = $('[data-n]', el); nx.onclick = () => { calm(); D.a.length < 10 ? ask() : result(1) }; nx.focus({preventScroll: true});
}
const left = () => { const m = Math.ceil((DAY - (NOW() - FIRST) % DAY) / 6e4); return m > 90 ? `${Math.round(m / 60)} hours` : `${m} minutes` };
function result(fresh) {
  const s = D.a.filter(Boolean).length, r = rank(s), wrong = Q.filter((_, i) => !D.a[i]), days = D.streak === 1 ? 'Day one. Come tomorrow to start a streak.' : `${D.streak} days in a row${D.best > D.streak ? `, your best is ${D.best}` : ''}.`;
  el.innerHTML = `<div class="dtop"><h1>Today's ten</h1>${dots()}</div><p class="say" hidden></p><div class="dres"><p class="sc">${s}<small>of 10</small></p><div><h2>${r[1]}</h2><p>${r[2]}</p><p class="soft">${days} The next ten plates come in ${left()}.</p></div><div class="acts"><button class="main" data-s>Show your result</button><a class="btn" href="#/play">Play the card game</a></div>${wrong.length ? `<div class="wr"><h3>Where you slipped</h3><ul>${wrong.map(([a, b, k], i) => `<li><b>${esc(b)} on ${esc(a.toLowerCase())}</b><span>${k === 'n' ? 'never' : k === 'j' ? 'a famous jodi' : 'goes'}</span><button data-w="${i}">Fight about it</button></li>`).join('')}</ul></div>` : ''}</div>`;
  if (fresh) { $$('#cast img').forEach(i => { i.dataset.hold = 1; i.src = `img/cast/${i.dataset.f}-${r[3]}.webp` }); if (s >= 8) Fx.shower(['petal', 'coin'], 140); Fx.play(s >= 6 ? 'win' : 'lose') }
  $$('[data-w]', el).forEach(x => x.onclick = () => argue(...wrong[x.dataset.w]));
  $('[data-s]', el).onclick = () => UI.share({kind: 'daily', title: 'Show your result', url: UI.link('#/daily'), text: `Kachumbar, today's ten, No. ${D.n}\n${s}/10 ${D.a.map(x => x ? '🍛' : '🌶️').join('')}\n${r[1]}${D.streak > 1 ? `. ${D.streak} days in a row` : ''}. Can you do better?`,
    picture: {faces: [['chacha-' + r[3], 200, 300], ['you-' + (s >= 6 ? 'happy' : 'sad'), 540, 330], ['guddi-' + r[3], 880, 290]], top: `Today's ten, No. ${D.n}`, head: `${s} of 10. ${r[1]}`, sub: r[2], dots: D.a, rows: [['Ten plates a day, the same for everybody', '', true]]}});
}
UI.daily = () => { D = load(); Q = ten(D.n); D.a.length < 10 ? ask() : result() };
UI.dailyLeft = () => { const d = load(); return d.a.length < 10 ? d.a.length ? 'go on' : 'new' : 'done' };
document.addEventListener('visibilitychange', () => { if (!document.hidden && document.body.dataset.page === 'daily' && D && D.n !== today()) UI.daily() }); UI.ten = ten;
})();
