// The parts every page uses: cards, the enlarged card, sheets, and the dhaba behind everything
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const F = {}, KIND = {}; DATA.food.forEach(f => F[f.name] = f); DATA.powers.forEach(p => F[p.name] = p); DATA.kinds.forEach(([k, n, t]) => KIND[k] = {name: n, text: t});
const pic = d => `img/d/${d.f}.webp`, colour = d => d.t === 'P' ? DATA.groups[d.group] : DATA.colour[d.t], svg = (id, c = '') => `<svg class="${c}" aria-hidden="true"><use href="#${id}"/></svg>`;
// the name as big as its longest line allows, on one line or two
// the words of a power, as big as four short lines allow
function words(t) { let f = .84; while (f > .4 && Math.ceil(t.length / (7.6 / (.49 * f))) * 1.16 * f > 3.3) f -= .02; return f.toFixed(2) }
function fit(n, wide = 8.35, cap = 1.62, per = .66) { const w = n.split(' '); let best = [0, [n]]; for (let i = 0; i < w.length; i++) { const L = i ? [w.slice(0, i).join(' '), w.slice(i).join(' ')] : [n], s = Math.min(i ? Math.min(cap, 1.36) : cap, wide / per / Math.max(...L.map(x => x.length))); if (s > best[0] + .06) best = [s, L] } return best }
function card(d, o = {}) {
  const [s, L] = fit(d.name), j = d.t === 'P' ? '' : d.jodi.map(n => `<img src="${pic(F[n])}" alt="" loading="lazy">`).join('');
  return `<div class="card ${d.t === 'P' ? 'power' : 'food'} ${d.rare ? 'rare ' : ''}${o.cls || ''}" style="--c:${colour(d)}">${d.t === 'P' ? '<span class="rays"></span>' : svg('arch', 'arch')}<span class="sym">${svg(d.t)}</span><img class="pic" src="${pic(d)}" alt="" draggable="false">
  <b class="en"><span style="font-size:${s.toFixed(2)}em">${L.map(esc).join('<br>')}</span></b><span class="hi" lang="hi">${d.hi}</span>${o.big ? (d.t === 'P' ? `<span class="does"><span style="font-size:${words(d.text)}em">${esc(d.text)}</span></span>` : `<span class="jl${d.jodi.length > 5 ? ' many' : ''}">${d.jodi.length ? d.jodi.map(n => `<span><img src="${pic(F[n])}" alt=""><em>${esc(n)}</em></span>`).join('') : `<em class="none">${d.name === DATA.wild ? 'Goes with every dish' : 'No jodi. It comes last'}</em>`}</span>`) : (j ? `<span class="jo${d.jodi.length > 4 ? ' two' : ''}">${j}</span>` : '')}</div>`;
}
const back = '<div class="card down"><span class="rose">' + svg('flower') + '</span></div>', chip = (n, x = '') => `<span class="chip ${x}"><img src="${pic(F[n])}" alt="" loading="lazy">${esc(n)}</span>`;
// ---------- the enlarged card. It only shows. Serving is always a button of its own, or dragging the card
const box = $('#look'); let lastFocus, gone;
function look(d, o = {}) {
  const food = d.t !== 'P', acts = o.acts || [];
  const goes = !food ? '' : (d.name === DATA.wild ? '<p>Goes with every roti, rice, sabzi and snack.</p>' : '') + (d.jodi.length ? `<h3>Jodi. You serve again</h3><div class="chips">${d.jodi.map(n => chip(n, 'j')).join('')}</div>` : '') + (d.also.length ? `<h3>${d.jodi.length ? 'Also goes with' : 'Goes with'}</h3><div class="chips">${d.also.map(n => chip(n)).join('')}</div>` : '') + `<p class="kind">${svg(d.t)}<span><b>${KIND[d.t].name}.</b> ${KIND[d.t].text}</span></p>`;
  box.innerHTML = `<div class="in" role="dialog" aria-modal="true" aria-label="${esc(d.name)}"><button class="x" aria-label="Close"></button><div class="tilt">${card(d, {big: 1})}</div><div class="info">${o.head || `<h2>${esc(d.name)}</h2><q>${esc(food ? d.joke : d.quote)}</q>`}${acts.length ? `<div class="acts">${acts.map((a, i) => `<button data-a="${i}" ${a.off ? 'disabled' : ''} class="${a.cls || ''}">${a.img ? `<img src="${a.img}" alt="">` : ''}<span>${esc(a.label)}${a.sub ? `<small>${esc(a.sub)}</small>` : ''}</span></button>`).join('')}</div>` : ''}${o.extra || ''}${food ? goes : `<p class="what">${esc(d.text)}</p><p class="kind">${svg('P')}<span><b>${d.group}.</b> A power takes your whole turn. It cannot be your last card.</span></p>`}</div></div>`;
  lastFocus = document.activeElement; box.hidden = false; box.classList.remove('out'); gone = o.close; Fx.play('open'); $('.x', box).focus({preventScroll: true});
  $$('[data-a]', box).forEach(b => b.onclick = () => { const a = acts[b.dataset.a]; close(); a.run() });
  const T = $('.tilt', box), C = $('.card', T); T.onpointermove = e => { const r = T.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; C.style.transform = `rotateY(${x * 22}deg) rotateX(${-y * 18}deg)`; C.style.setProperty('--gx', x * 100 + 50 + '%'); C.style.setProperty('--gy', y * 100 + 50 + '%') }; T.onpointerleave = () => C.style.transform = '';
}
function close() { if (box.hidden) return; box.hidden = true; const f = gone; gone = null; if (lastFocus && lastFocus.isConnected) lastFocus.focus({preventScroll: true}); f && f() }
box.addEventListener('click', e => { if (e.target === box || e.target.closest('.x')) close() });
// ---------- sheets: questions and menus
const sh = $('#sheet'); let shut;
function sheet(html, o = {}) { sh.innerHTML = `<div class="in ${o.cls || ''}" role="dialog" aria-modal="true">${o.free ? '<button class="x" aria-label="Close"></button>' : ''}${html}</div>`; sh.hidden = false; sh.classList.toggle('see', !!o.see); shut = o.free ? (o.close || (() => { })) : null; const b = $('.main', sh) || $('button', sh); b && b.focus({preventScroll: true}); return $('.in', sh) }
function unsheet() { sh.hidden = true; sh.innerHTML = ''; shut = null }
sh.addEventListener('click', e => { if (shut && (e.target === sh || e.target.closest('.x'))) { const f = shut; unsheet(); f() } });
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!box.hidden) close(); else if (shut) { const f = shut; unsheet(); f() } });
// ---------- the dhaba. The table edge sits where the page wants it, the far side moves a little less than the table
const far = $('#far'), tab = $('#table'), cast = $('#cast'); let mx = 0, my = 0, cx = 0, cy = 0, moving = false; const V = {};
function lay() {
  // three tables: wide (computers, tablets lying down), tall (phones and tablets upright), low (phones lying down). sf: what a notch or a home bar takes away
  const oy = window.TV_ ? TV_().dock : 0, W = innerWidth, H = innerHeight - oy, tall = W / innerHeight < (document.body.dataset.page === 'play' ? 1.05 : .82), play = document.body.dataset.page === 'play', low = play && !tall && H < 600, cs = getComputedStyle($('#safe')), sf = {t: oy ? 0 : parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0}, h = H - sf.t - sf.b, w = W - sf.l - sf.r;
  let u = tall ? Math.min(w / 390, h / 700) : low ? Math.min(w / 930, h / 470) : Math.min(w / 1440, h / 860), daily = document.body.dataset.page === 'daily', edge = Math.round(!play ? H * (daily ? H < 480 ? .36 : tall ? .33 : .41 : tall ? .435 : .62) : tall ? sf.t + Math.min(178 * u + .45 * Math.max(0, h - 700 * u), h * .32) : low ? 170 * u : H * .372);
  // the start page on a phone: the three sit above the title, whatever the height of the screen
  if (tall && document.body.dataset.page === 'home') { const L = $('.hero .lines'), b = document.body.classList; b.remove('tight'); let top = H - 30 - L.offsetHeight; if (top < 190) { b.add('tight'); top = H - 30 - L.offsetHeight } edge = Math.round(Math.max(96, Math.min(H * .435, top - 24))); document.documentElement.style.setProperty('--cast', Math.max(0, Math.min(H * .2, edge - 44)) + 'px') } else document.documentElement.style.removeProperty('--cast');
  const [r, e] = tall ? [1.95, .333] : [.60, .502], fh = Math.max(edge / (tall ? .375 : .57), W * r) * 1.04, th = Math.max((H - edge) / (1 - e), W * r) * 1.04, S = tall ? 'tall' : 'wide', ft = Math.max(edge - fh * (tall ? .385 : .58), -fh * (tall ? .1 : .04));
  Object.assign(far.style, {width: fh / r + 'px', height: fh + 'px', left: (W - fh / r) / 2 + 'px', top: Math.min(0, ft) + 'px', backgroundImage: `url(img/scene/far-${S}.webp)`}); Object.assign(tab.style, {width: th / r + 'px', height: th + 'px', left: (W - th / r) / 2 + 'px', top: edge - th * e + 'px', backgroundImage: `url(img/scene/table-${S}.webp)`});
  Object.assign(V, {W, H, tall, low, u, edge, sf, oy, tvr: window.TV_ ? TV_().right : 0}); const s = document.documentElement.style; s.setProperty('--u', u + 'px'); s.setProperty('--edge', edge + 'px'); s.setProperty('--dock', oy + 'px'); document.body.classList.toggle('tall', tall); document.body.classList.toggle('low', low); document.body.classList.toggle('docked', oy > 0);
  Fx.embers(play && !tall && !low ? 5 : 0); dispatchEvent(new Event('laid'));
}
addEventListener('resize', lay); addEventListener('orientationchange', () => setTimeout(lay, 250)); window.visualViewport && visualViewport.addEventListener('resize', () => visualViewport.scale === 1 && lay());
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || Fx.calm) return; mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; if (!moving) { moving = true; requestAnimationFrame(glide) } });
function glide() { cx += (mx - cx) * .07; cy += (my - cy) * .07; far.style.transform = `translate3d(${-cx * 14}px,${-cy * 6}px,0)`; cast.style.transform = `translate3d(${-cx * 20}px,${-cy * 5}px,0)`; tab.style.transform = `translate3d(${-cx * 26}px,0,0)`; if (Math.abs(mx - cx) + Math.abs(my - cy) > .002) requestAnimationFrame(glide); else moving = false }
const store = {get(k, d) { try { const v = localStorage.getItem('kachumbar.' + k); return v === null ? d : JSON.parse(v) } catch (e) { return d } }, set(k, v) { try { v === null ? localStorage.removeItem('kachumbar.' + k) : localStorage.setItem('kachumbar.' + k, JSON.stringify(v)) } catch (e) { } }};
Object.assign(window, {$, $$, esc, UI: {F, KIND, pic, colour, svg, card, back, chip, look, close, sheet, unsheet, lay, V, store, fit, busy: () => !box.hidden || !!shut}});
Fx.start($('#fx')); Fx.on = store.get('sound', true);
})();
