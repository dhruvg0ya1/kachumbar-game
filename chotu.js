// Chotu, the waiter of the dhaba. He brings the thalis, deals the cards and carries finished thalis away
const Chotu = (() => {
  const POSES = ['idle', 'blink', 'run1', 'run2', 'carry0', 'carry1', 'carry2', 'stack1', 'stack2', 'deal1', 'deal2', 'put', 'joy', 'serve'], FEET = .9284, RATIO = 414 / 470, wait = ms => new Promise(r => setTimeout(r, ms));
  let el, body, load, at = {x: -200, y: 0, h: 100}, home = null, legs = 0, scene = 0, now = '', rest = 0, on = true;
  const C = {tempo: () => 1, get off() { return !on || Fx.calm }};
  function make() {
    if (el) return; el = document.createElement('div'); el.id = 'chotu'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = `<i></i><div>${POSES.map(p => `<img src="img/chotu/${p}.webp" data-p="${p}" alt="" decoding="async">`).join('')}<b></b></div>`;
    $('#thalis').before(el); body = $('div', el); load = $('b', el); setInterval(() => { if (now === 'idle' && !document.hidden && Math.random() < .3) { pose('blink'); setTimeout(() => now === 'blink' && pose('idle'), 140) } }, 1300);
  }
  const pose = p => { if (p === now) return; const a = $('.on', body), b = $(`[data-p="${p}"]`, body); a && a.classList.remove('on'); b.classList.add('on'); now = p };
  const T = (x, y) => `translate(${x - at.h * RATIO / 2}px,${y - at.h * FEET}px)`, set = () => { el.style.width = at.h * RATIO + 'px'; el.style.height = at.h + 'px'; el.style.transform = T(at.x, at.y) };
  const where = () => { const m = new DOMMatrix(getComputedStyle(el).transform); return {x: m.e + at.h * RATIO / 2, y: m.f + at.h * FEET} };
  const halt = () => { if (!el) return; Object.assign(at, where()); el.getAnimations().forEach(a => a.cancel()); clearInterval(legs); legs = 0; el.classList.remove('runs'); set() };
  // he runs to a place. kind: run, carry (one thali over his head) or stack (three)
  async function run(x, y, o = {}) {
    halt(); const kind = o.kind || 'run', d = Math.hypot(x - at.x, (y - at.y) * 1.6), ms = (o.ms || Math.max(170, Math.min(520, d / (at.h * .0062)))) * C.tempo(), me = scene; let s = 0; if (d < 3) return true;
    pose(kind + '1'); legs = setInterval(() => pose(kind + (s++ % 2 ? 1 : 2)), 92); el.classList.add('runs'); el.style.setProperty('--lean', (x > at.x ? 5 : -5) + 'deg');
    const a = el.animate([{transform: T(at.x, at.y)}, {transform: T(x, y)}], {duration: ms, easing: o.ease || 'cubic-bezier(.35,.1,.45,1)', fill: 'both'}); await Fx.end(a); if (me !== scene) return false; halt(); at.x = x; at.y = y; set(); return true;
  }
  const hop = () => body.animate([{transform: 'none'}, {transform: 'translateY(-9%) scale(.97,1.04)'}, {transform: 'scale(1.05,.94)'}, {transform: 'none'}], {duration: 340 * C.tempo(), easing: 'ease-out'});
  const hand = () => ({left: at.x + at.h * .26, top: UI.V.oy + at.y - at.h * .62, width: at.h * .16, height: at.h * .22}), over = () => ({left: at.x - at.h * .33, top: UI.V.oy + at.y - at.h * .92, width: at.h * .66, height: at.h * .15});
  // where he lives: behind the pile of cards on a wide table, outside the picture on a phone
  C.place = (s, u, edge, W, peek) => { make(); C.peek = peek; C.h = (s ? 250 : 205) * u; home = s ? {x: s.x, y: s.y} : {x: -160 * u, y: edge + 120 * u}; at.h = C.h; C.out = !s; el.classList.toggle('far', !s); if (!busy()) { halt(); Object.assign(at, home); set(); pose('idle') } C.W = W; el.hidden = C.off && !s };
  const busy = () => legs || rest;
  C.back = async () => { const me = scene; load.innerHTML = ''; if (await run(home.x, home.y) && me === scene) pose('idle') };
  // the evening begins: three thalis over his head, one for each place
  C.lay = async (S, put) => {
    make(); if (C.off) { [0, 1, 2].forEach(k => put(k, null)); return } const me = ++scene; halt(); at.h = C.h; rest = 1; at.x = -at.h * .5; at.y = S[0].y - S[0].w * .12; set(); const ms = 780 * C.tempo(), X = S[2].x + 4 - at.x, go = run(S[2].x + 4, at.y, {kind: 'stack', ms: 780, ease: 'linear'});
    for (let k = 0; k < 3; k++) { const t = (S[k].x + at.h * .5) / X * ms; setTimeout(() => { if (me !== scene) return; const p = where(); put(k, {left: p.x - at.h * .33, top: UI.V.oy + p.y - at.h * .92, width: at.h * .66, height: at.h * .2}) }, Math.min(ms - 10, t)) }
    await go; rest = 0;
  };
  // he stands in the middle and throws the cards round
  C.stand = async (x, y) => { if (C.off) return; scene++; at.h = C.h; await run(x, y, {ms: 200}); pose('deal1'); rest = 1 };
  C.flick = () => { if (C.off || !el) return; pose('deal2'); clearTimeout(C.t); C.t = setTimeout(() => { if (now === 'deal2') pose('deal1') }, 62 * C.tempo()) };
  C.done = () => { rest = 0; if (!C.off) { scene++; C.back() } };
  // a card for somebody: from his hand if he stands at the pile, from the pile on a phone
  C.give = () => {
    if (!el || C.off || legs || rest) return null; const me = scene;
    if (C.out) { if (!C.peek) return null; at.h = C.peek.h; at.x = C.peek.x; at.y = C.peek.y; set(); pose('deal2'); body.getAnimations().forEach(a => a.cancel()); body.animate([{transform: 'translateX(-90%)'}, {transform: 'none', offset: .22}, {transform: 'none', offset: .78}, {transform: 'translateX(-90%)'}], {duration: 760 * C.tempo(), easing: 'ease-out'}).finished.then(() => { if (me !== scene || legs || rest) return; at.h = C.h; Object.assign(at, home); set(); pose('idle') }).catch(() => { }); return null } pose('deal2'); clearTimeout(C.t); C.t = setTimeout(() => { if (me === scene && now === 'deal2') pose('idle') }, 420 * C.tempo()); return hand();
  };
  C.joy = () => { if (!el || C.off || C.out || legs || rest) return; const me = scene; pose('joy'); hop(); setTimeout(() => { if (me === scene && now === 'joy') pose('idle') }, 900 * C.tempo()) };
  // a thali is finished: he comes with a clean one, puts it down and runs off with the old one on his head
  C.swap = async (s, dish, put, lift) => {
    if (C.off || !el) return false; const me = ++scene; load.innerHTML = ''; const x = s.x, y = s.y - s.w * .12, left = home.x < x; if (C.out && !legs) { halt(); body.getAnimations().forEach(a => a.cancel()); at.h = C.h; at.x = x < C.W / 2 ? -at.h * .4 : C.W + at.h * .4; at.y = y; set() }
    if (!await run(x, y, {kind: 'carry', ms: C.out ? 330 : Math.min(430, 260 + Math.abs(x - at.x) * .25)})) return true; pose('put'); put(over()); await lift(over()); if (me !== scene) return true;
    load.innerHTML = dish ? `<img src="${dish}" alt="">` : ''; pose('carry0'); (async () => { if (await run(C.out ? (x < C.W / 2 ? -at.h * .5 : C.W + at.h * .5) : -at.h * .5, y, {kind: 'carry'}) && me === scene) { load.innerHTML = ''; if (!C.out) C.back(); else { Object.assign(at, home); set(); pose('idle') } } })(); return true;
  };
  C.hand = hand; C.stop = () => { scene++; rest = 0; clearTimeout(C.t); if (el) { halt(); load.innerHTML = ''; if (home) { Object.assign(at, home); set(); pose('idle') } } };
  C.show = v => { on = v };
  return C;
})();
