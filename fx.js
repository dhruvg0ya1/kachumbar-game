// Pictures that move and the sounds of the dhaba. Everything is drawn and played by code, there are no sound files.
(function () {
'use strict';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, R = (a, b) => a + Math.random() * (b - a), one = a => a[Math.floor(Math.random() * a.length)];
const Fx = window.Fx = {calm, on: true, music: false};
// ---------- particles
let cv, g, W, H, D, L = [], rain = 0, air = [], embers = 0, last = 0, busy = false;
const DRAW = {
  petal(p) { g.fillStyle = p.c; g.beginPath(); g.ellipse(0, 0, p.s, p.s * .55 * Math.abs(Math.cos(p.t * 3 + p.q)) + p.s * .1, 0, 0, 7); g.fill() },
  leaf(p) { g.fillStyle = p.c; g.beginPath(); g.moveTo(0, -p.s); g.quadraticCurveTo(p.s * .9, -p.s * .2, 0, p.s); g.quadraticCurveTo(-p.s * .9, -p.s * .2, 0, -p.s); g.fill() },
  onion(p) { g.lineWidth = p.s * .17; for (const [r, c] of [[1, '#a92f78'], [.72, '#f6dbe8'], [.44, '#eab4d2']]) { g.strokeStyle = c; g.beginPath(); g.ellipse(0, 0, p.s * r, p.s * r * .8, 0, 0, 7); g.stroke() } },
  tomato(p) { g.fillStyle = '#d2281c'; g.beginPath(); g.arc(0, 0, p.s, 0, Math.PI); g.fill(); g.fillStyle = '#f0644c'; g.beginPath(); g.arc(0, 0, p.s * .78, 0, Math.PI); g.fill(); g.fillStyle = '#ffd98a'; for (const a of [.6, 1.3, 1.9, 2.6]) { g.beginPath(); g.ellipse(Math.cos(a) * p.s * .5, Math.sin(a) * p.s * .5, p.s * .1, p.s * .06, a, 0, 7); g.fill() } },
  kheera(p) { g.fillStyle = '#3c8428'; g.beginPath(); g.arc(0, 0, p.s, 0, 7); g.fill(); g.fillStyle = '#d5eba6'; g.beginPath(); g.arc(0, 0, p.s * .86, 0, 7); g.fill(); g.fillStyle = '#a9cf6c'; for (let a = 0; a < 6.2; a += 1.05) { g.beginPath(); g.ellipse(Math.cos(a) * p.s * .45, Math.sin(a) * p.s * .45, p.s * .17, p.s * .08, a, 0, 7); g.fill() } },
  mirch(p) { g.strokeStyle = '#4f9e24'; g.lineWidth = p.s * .34; g.lineCap = 'round'; g.beginPath(); g.moveTo(-p.s, 0); g.quadraticCurveTo(0, p.s * .8, p.s, -p.s * .2); g.stroke() },
  spark(p) { g.strokeStyle = p.c; g.lineWidth = p.s * .3; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-p.vx * .03, -p.vy * .03); g.stroke() },
  dot(p) { g.fillStyle = p.c; g.beginPath(); g.arc(0, 0, p.s, 0, 7); g.fill() },
  coin(p) { g.fillStyle = p.c; g.beginPath(); g.ellipse(0, 0, p.s * Math.abs(Math.cos(p.t * 7 + p.q)) + .5, p.s, 0, 0, 7); g.fill() },
  bubble(p) { g.strokeStyle = 'rgba(214,240,255,.85)'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, p.s, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(-p.s * .35, -p.s * .4, p.s * .16, 0, 7); g.fill() },
  puff(p) { const r = p.s * (1 + p.t * 1.5), q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(${p.c},${.17 * p.a})`); q.addColorStop(1, `rgba(${p.c},0)`); g.fillStyle = q; g.fillRect(-r, -r, 2 * r, 2 * r) }
};
// an animation is over when it says so, or when its time is long up: no browser can make the game stand still
Fx.end = a => { const t = a.effect.getComputedTiming().endTime; return Promise.race([a.finished.catch(() => { }), new Promise(r => setTimeout(r, t * 1.5 + 900))]) };
Fx.start = el => { cv = el; g = cv.getContext('2d'); addEventListener('resize', size); size() };
function size() { if (!cv) return; D = Math.min(devicePixelRatio || 1, 1.75); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D }
function run() { if (!busy) { busy = true; last = performance.now(); requestAnimationFrame(step) } }
function step(now) {
  const dt = Math.min(.04, (now - last) / 1000); last = now; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
  if (!document.hidden && !calm && !document.querySelector('#cine.on,#look:not([hidden]),#sheet:not([hidden])')) for (const s of air) if (Math.random() < dt * s.rate) L.push({k: 'puff', x: s.x + R(-s.w, s.w), y: s.y, vx: R(-6, 6), vy: R(-34, -20), s: R(9, 17) * s.z, life: R(.9, 1.5), t: 0, c: s.c || '255,240,220', gy: 0, r: 0, w: 0, q: 0});
  if (embers && Math.random() < dt * embers) L.push({k: 'dot', x: R(W * .74, W * .98), y: H * .42, vx: R(-22, 8), vy: R(-60, -26), s: R(.8, 2), life: R(2, 4), t: 0, c: '#ff9b3d', gy: -4, r: 0, w: 0, q: R(0, 6), sway: 18});
  if (rain) { g.strokeStyle = 'rgba(190,215,255,.34)'; g.lineWidth = 1.3; g.beginPath(); for (let i = 0; i < rain * W / 9; i++) { const x = R(-40, W), y = R(-60, H), l = R(16, 40); g.moveTo(x, y); g.lineTo(x + l * .16, y + l) } g.stroke() }
  L = L.filter(p => (p.t += dt) < p.life);
  for (const p of L) { p.vy += p.gy * dt; p.x += (p.vx + (p.sway ? Math.sin(p.t * 3 + p.q) * p.sway : 0)) * dt; p.y += p.vy * dt; p.r += p.w * dt; if (p.drag) { p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt } p.a = Math.min(1, (p.life - p.t) / Math.min(.5, p.life * .5)); if (p.k === 'puff') p.a *= Math.min(1, p.t * 2.5); g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.globalAlpha = p.k === 'puff' ? 1 : p.a; DRAW[p.k](p); g.restore() }
  if (L.length || rain || air.length || embers) requestAnimationFrame(step); else { busy = false; g.clearRect(0, 0, W, H) }
}
Fx.burst = (kinds, x, y, n = 40, o = {}) => {
  if (calm) n = Math.min(n, 8); const cols = o.colours || ['#ff8a00', '#ffb81c', '#ffd65a', '#e2571c'];
  for (let i = 0; i < n; i++) { const a = o.up ? R(-2.6, -.54) : R(0, 6.28), v = R(.25, 1) * (o.v || 520); L.push({k: one([].concat(kinds)), x: x + R(-1, 1) * (o.w || 8), y: y + R(-1, 1) * (o.h || 6), vx: Math.cos(a) * v, vy: Math.sin(a) * v, gy: o.g ?? 760, drag: o.drag ?? 1.1, s: R(.6, 1.2) * (o.s || 9), life: R(.7, 1.3) * (o.life || 1.5), t: 0, r: R(0, 6), w: R(-7, 7), q: R(0, 6), c: one(cols), sway: o.sway || 0}) } run();
};
Fx.shower = (kinds, n = 90, o = {}) => { if (calm) n = 12; const cols = o.colours || ['#ff8a00', '#ffb81c', '#ffd65a', '#e2571c']; for (let i = 0; i < n; i++) L.push({k: one([].concat(kinds)), x: R(0, W), y: R(-H * .7, -20), vx: R(-20, 20), vy: R(120, 260), gy: o.g ?? 60, s: R(.6, 1.2) * (o.s || 9), life: R(3, 4.6), t: 0, r: R(0, 6), w: R(-4, 4), q: R(0, 6), c: one(cols), sway: 40}); run() };
Fx.rise = (kinds, x, y, w, n = 30, o = {}) => { for (let i = 0; i < n; i++) L.push({k: one([].concat(kinds)), x: x + R(-w, w), y: y + R(-10, 30), vx: R(-20, 20), vy: R(-190, -70), gy: 0, s: R(.5, 1.2) * (o.s || 9), life: R(1.2, 2.6), t: 0, r: 0, w: 0, q: R(0, 6), c: one(o.colours || ['#fff']), sway: 24}); run() };
Fx.steam = L_ => { air = calm ? [] : L_; if (L_.length) run() };
Fx.embers = n => { embers = calm ? 0 : n; run() };
Fx.rain = n => { rain = calm ? 0 : n; run() };
// ---------- sounds
let A, out, room, mus;
function ready() { if (!A) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return false; A = new C(); out = A.createDynamicsCompressor(); out.connect(A.destination); room = A.createGain(); room.gain.value = .75; room.connect(out) } if (A.state === 'suspended') A.resume().catch(() => { }); return true }
const env = (t, a, d, v) => { const e = A.createGain(); e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(v, t + a); e.gain.exponentialRampToValueAtTime(.0001, t + a + d); return e };
function tone(f, t, d, v, type = 'sine', to, dest = room) { const o = A.createOscillator(), e = env(t, .004, d, v); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); o.connect(e); e.connect(dest); o.start(t); o.stop(t + d + .1) }
let nb; function noise(t, d, v, f, q = 1, to, type = 'bandpass', dest = room, a = .005) { if (!nb) { nb = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const x = nb.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1 } const s = A.createBufferSource(), b = A.createBiquadFilter(), e = env(t, a, d, v); s.buffer = nb; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); s.connect(b); b.connect(e); e.connect(dest); s.start(t, Math.random()); s.stop(t + d + .1) }
const clink = (t, f = 2100, v = .10, dest) => [1, 2.76, 5.4, 8.93].forEach((m, i) => tone(f * m, t, .5 / (i + 1), v / (i + 1), 'sine', null, dest)), na = (t, v = .3, d) => { tone(330, t, .16, v, 'triangle', 300, d); noise(t, .03, v * .5, 3200, 1, null, 'bandpass', d) }, ge = (t, v = .4, d) => tone(120, t, .34, v, 'sine', 74, d), tin = (t, v = .2, d) => tone(410, t, .4, v, 'triangle', 402, d), bell = (t, f, v = .14) => [1, 2, 2.4, 3, 4.5].forEach((m, i) => tone(f * m, t, 1.6 / (i * .6 + 1), v / (i + 1)));
const S = {
  card: t => noise(t, .11, .22, 1800, .8, 4200), pick: t => noise(t, .06, .12, 2600, 1, 3600), place: t => { noise(t, .07, .2, 900, .8, 500); clink(t + .03, 1750, .07) }, open: t => { noise(t, .12, .1, 900, .7, 2600) }, no: t => { tone(180, t, .16, .16, 'triangle', 130); tone(150, t + .13, .2, .16, 'triangle', 105) }, tap: t => tone(620, t, .06, .06, 'triangle', 520),
  jodi: t => { [523, 659, 784, 1047].forEach((f, i) => { tone(f, t + i * .085, .5, .13, 'triangle'); tone(f * 2, t + i * .085, .3, .04) }); na(t, .22); na(t + .17, .2); ge(t + .34, .4); clink(t + .34, 2600, .06) }, full: t => { bell(t, 520); bell(t + .32, 660); bell(t + .64, 780, .18); [0, .16, .32, .4, .48, .64].forEach((d, i) => i % 3 ? na(t + d, .22) : ge(t + d, .4)) }, sweet: t => [880, 1109, 1319, 1760].forEach((f, i) => tone(f, t + i * .07, .6, .08, 'sine')),
  burp: t => { tone(150, t, .16, .22, 'sawtooth', 96); tone(98, t + .15, .34, .26, 'sawtooth', 62); noise(t, .45, .10, 320, 1.4, 180); clink(t + .62, 2500, .05) },
  toss: t => { noise(t, .16, .2, 1400, .8, 3800); noise(t + .19, .14, .2, 1800, .8, 4200); ge(t + .36, .5); [587, 740, 880, 1175].forEach((x, i) => tone(x, t + .36 + i * .08, .45, .12, 'triangle')); na(t + .54, .26); clink(t + .62, 2300, .07) }, power: t => { ge(t, .55); na(t + .13, .28); na(t + .22, .25); ge(t + .32, .5); noise(t, .5, .12, 400, .6, 2400) }, bad: t => { tone(330, t, .22, .13, 'sawtooth', 240); tone(247, t + .2, .4, .13, 'sawtooth', 150) },
  dark: t => { tone(120, t, .7, .3, 'sawtooth', 34); noise(t, .08, .35, 1200, 1) }, light: t => { tone(90, t, .2, .16, 'sawtooth', 180); clink(t + .12, 2400, .06) }, sizzle: t => { noise(t, 1.1, .3, 5200, .5, 7600, 'highpass'); [0, .1, .17, .31, .45, .52].forEach(d => noise(t + d, .02, .2, 3000, 3)) }, milk: t => { for (let i = 0; i < 14; i++) tone(R(180, 420), t + i * .06, .09, .1, 'sine', R(420, 760)); noise(t, 1, .16, 700, .7, 1800) }, rain: t => { noise(t, 4.2, .16, 2400, .3, 1900, 'lowpass', room, .6); noise(t + .15, 1.8, .5, 130, .7, 50, 'lowpass') }, salt: t => { for (let i = 0; i < 16; i++) noise(t + i * .045, .025, .09, R(5000, 8000), 4) }, lizard: t => { [0, .13, .26].forEach(d => tone(1500, t + d, .06, .13, 'square', 900)) }, mix: t => { tone(90, t, 1.3, .2, 'sawtooth', 310); noise(t, 1.3, .13, 900, 1, 3000) }, swoosh: t => noise(t, .34, .24, 500, .8, 2600), win: t => { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * .13, .5, .14, 'triangle')); for (let i = 0; i < 8; i++) i % 4 ? na(t + i * .13, .25) : ge(t + i * .13, .5) }, lose: t => { [440, 392, 349, 294].forEach((f, i) => tone(f, t + i * .22, .4, .12, 'triangle')); for (let i = 0; i < 4; i++) clink(t + 1 + i * .17, R(1200, 1900), .1) }, turn: t => { na(t, .17); na(t + .11, .13); tin(t + .22, .2) }
};
Fx.play = (n, d = 0) => { if (Fx.on && S[n] && ready()) S[n](A.currentTime + .01 + d) };
// a slow song for the table: tanpura, tabla in keherwa and a santoor that never plays the same line twice
let tick, beat = 0, nextT = 0, note = 4; const SA = 146.83, raag = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21].map(s => SA * 2 * 2 ** (s / 12));
function song() {
  while (nextT < A.currentTime + .5) {
    const b = beat % 16, t = nextT; if (b % 8 === 0) [SA * .75, SA, SA, SA / 2].forEach((f, i) => { const e = env(t + i * .36, .05, 2.2, .045), o = A.createOscillator(), l = A.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f; l.type = 'lowpass'; l.frequency.setValueAtTime(1500, t + i * .36); l.frequency.exponentialRampToValueAtTime(260, t + 2.2); o.connect(l); l.connect(e); e.connect(mus); o.start(t + i * .36); o.stop(t + i * .36 + 2.4) });
    if ([0, 7, 10].includes(b)) ge(t, .26, mus); if ([2, 4, 6, 12, 14].includes(b)) na(t, .06 + (b % 4 ? 0 : .03), mus); if ([3, 11, 15].includes(b)) tin(t, .05, mus);
    if (Math.random() < (b % 4 === 0 ? .6 : b % 2 ? .12 : .32)) { note = Math.max(0, Math.min(raag.length - 1, note + one([-2, -1, -1, 1, 1, 2]))); const f = raag[note]; tone(f, t, 1.1, .05, 'triangle', null, mus); tone(f * 2.01, t, .5, .018, 'sine', null, mus); if (Math.random() < .2) for (let i = 1; i < 4; i++) tone(f, t + i * .075, .3, .028, 'triangle', null, mus) }
    if (Math.random() < .05) { const c = t + R(0, .2); for (let i = 0; i < 5; i++) tone(4300, c + i * .045, .025, .012, 'sine', null, mus) } beat++; nextT += .205;
  }
}
Fx.song = on => { Fx.music = on; if (on && ready()) { if (!mus) { mus = A.createGain(); mus.gain.value = .5; mus.connect(out) } mus.gain.setTargetAtTime(.5, A.currentTime, .3); nextT = A.currentTime + .1; clearInterval(tick); tick = setInterval(song, 180); song() } else if (mus) { clearInterval(tick); mus.gain.setTargetAtTime(.0001, A.currentTime, .2) } };
document.addEventListener('visibilitychange', () => { if (!A) return; if (document.hidden) { clearInterval(tick); A.suspend() } else { A.resume().catch(() => { }); if (Fx.music) { nextT = A.currentTime + .1; tick = setInterval(song, 180) } } });
})();
