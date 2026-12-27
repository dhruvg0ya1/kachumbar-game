// The TV of the dhaba: the best half minute of one food song after another, from the official videos on YouTube.
// The video always stays in sight and nothing lies over it: YouTube asks for that. No song is copied to this site
const TV = (() => {
  const {V, store, sheet, unsheet} = UI, FIRST = 'miAwePWyV78', WIDE = 325, DOCK = 212, LEN = 40;
  const cfg = {on: true, ch: null, vol: 45, like: [], out: [], mine: [], ...store.get('tv', {})}, keep = () => store.set('tv', cfg);
  let el, player = null, api = null, live = false, sat = false, cur = null, bag = [], first = true, fails = 0, since = 0, lost = false, shown = '', quiet = 0;
  const all = () => [...SONGS, ...cfg.mine], song = id => all().find(s => s.id === id), liked = id => cfg.like.includes(id);
  const small = () => V.tall ? innerHeight < 700 : V.low;                                    // no room for a TV that is big enough to be allowed
  const channel = () => lost ? 'dhaba' : cfg.ch || (V.tall && innerHeight < 780 ? 'dhaba' : 'hits');
  const mode = () => !sat || !cfg.on ? 'off' : small() || channel() === 'dhaba' ? 'tune' : 'tv';
  const DRY = /[?&]tv=dry/.test(location.search) || navigator.webdriver && !/[?&]tv=real/.test(location.search), /* the tests do not bother YouTube */ NAME = {hits: 'Dhaba hits', mine: 'My tapes', dhaba: 'Dhaba tune'};
  const tapes = () => { const L = channel() === 'mine' ? all().filter(s => liked(s.id) || cfg.mine.includes(s)) : SONGS.filter(s => !cfg.out.includes(s.id)); return L.length ? L : SONGS };
  // ---------- which song comes next: Tandoori Nights opens the evening, then everything in a new order each time
  function draw_() {
    if (first && song(FIRST) && channel() === 'hits') { first = false; return {s: song(FIRST), i: 0} } first = false; const L = tapes();
    bag = bag.filter(x => L.includes(x)); if (!bag.length) { bag = L.filter(s => L.length < 4 || !cur || s !== cur.s).flatMap(s => liked(s.id) && channel() === 'hits' ? [s, s] : [s]); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]] } }
    let i = bag.findIndex(s => !cur || s.id !== cur.s.id); const s = bag.splice(Math.max(0, i), 1)[0], P = s.parts, o = P.length > 1 && cur && cur.s === s ? 1 - Math.min(1, cur.i) : Math.floor(Math.random() * P.length); return {s, i: o};
  }
  function next(t, told) { const x = t || draw_(); cur = {...x, a: x.s.parts[x.i][0], b: x.s.parts[x.i][1], from: x.at || 0}; since = Date.now(); quiet = 0; load(); label(); if (!told && C.tell) C.tell({id: cur.s.id, a: cur.a, b: cur.b, name: cur.s.name}) }
  function load() {
    if (mode() !== 'tv' || !cur || DRY) return; const o = {videoId: cur.s.id, startSeconds: cur.a + cur.from, endSeconds: cur.b};
    if (player && live) { player.loadVideoById(o); return } if (player) return;
    if (!api) { api = new Promise((ok, no) => { const p = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { p && p(); ok() }; const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = no; document.head.append(s); setTimeout(no, 9000) }) }
    api.then(() => { if (player || mode() !== 'tv') return; $('.scr', el).innerHTML = '<div id="yt"></div>'; player = new YT.Player('yt', {host: 'https://www.youtube-nocookie.com', width: 267, height: 200, videoId: cur.s.id, playerVars: {autoplay: 1, controls: 0, playsinline: 1, rel: 0, fs: 0, disablekb: 1, iv_load_policy: 3, start: Math.floor(cur.a), end: cur.b, origin: location.origin},
      events: {onReady: () => { live = true; try { player.unloadModule('captions') } catch (e) { } player.setVolume(cfg.vol); player.playVideo(); if (mode() !== 'tv') player.stopVideo() }, onStateChange: e => { if (e.data === 1) { try { player.unloadModule('captions') } catch (x) { } fails = 0; since = Date.now(); quiet = 0 } if (e.data === 0 && mode() === 'tv' && Date.now() - since > 1500) next(); label() }, onError: () => miss()}}) }).catch(() => { api = null; gone() });
  }
  function miss() { if (++fails > 3) return gone(); if (cur && cfg.mine.includes(cur.s)) { toast_(`${cur.s.name || 'This tape'} may only be watched on YouTube itself.`); cfg.mine = cfg.mine.filter(s => s !== cur.s); keep() } next() }
  function gone() { lost = true; toast_('The TV has no signal. The dhaba plays its own tune.'); apply() }
  const toast_ = t => UI.toast ? UI.toast(t) : 0;
  // the clock: a song fades in, fades out, and one that never starts is left alone after a while
  setInterval(() => {
    if (!player || !live || mode() !== 'tv' || !cur) return; const st = player.getPlayerState(), t = player.getCurrentTime();
    if (st === 1) { if (t >= cur.b - .15 || t < cur.a - 3) return next(); player.setVolume(Math.round(cfg.vol * Math.max(.05, Math.min(1, (t - cur.a) / .9 + .1, (cur.b - t) / 1.3)))) }
    else if ((st === -1 || st === 3 || st === 5) && Date.now() - since > 9000) { if (st === 3) { since = Date.now(); miss() } else if (!quiet) { quiet = 1; label() } }
  }, 300);
  // ---------- the set
  const I = {heart: '<svg viewBox="0 0 24 24"><path d="M12 21C5 15.500 2.500 12 2.500 8.300 2.500 5.300 4.800 3.200 7.500 3.200c1.900 0 3.500 1 4.500 2.700 1-1.700 2.600-2.700 4.500-2.700 2.700 0 5 2.100 5 5.100 0 3.700-2.500 7.200-9.500 12.700z"/></svg>', next: '<svg viewBox="0 0 24 24"><path d="M4 4.500v15l10.500-7.500zM16 4.500h4v15h-4z"/></svg>', off: '<svg viewBox="0 0 24 24"><path d="M12 3v8M6.700 6.300a7.800 7.800 0 1 0 10.600 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'};
  function make() {
    if (el) return; el = document.createElement('div'); el.id = 'tv'; el.hidden = true; el.innerHTML = `<div class="set"><div class="scr"></div><div class="fire" aria-hidden="true"><i></i><i></i><i></i></div><div class="keys"><button class="kn" data-v="ch"><img src="img/props/knob.webp" alt=""></button><button class="nm" data-v="box" aria-label="Open the box of tapes"><b></b><small></small></button><button data-v="like" aria-label="I like this song" aria-pressed="false">${I.heart}</button><button data-v="next" aria-label="Next song">${I.next}</button><button data-v="off" aria-label="Turn the TV off">${I.off}</button></div></div>`;
    document.body.append(el); $$('[data-v]', el).forEach(b => b.onclick = () => { Fx.play('tap'); ({ch: turn, box, like, next: () => { if (mode() === 'tv') next(); else turn() }, off: () => C.power(false)})[b.dataset.v]() });
  }
  function label() {
    if (!el) return; const c = channel(), s = cur && cur.s, m = mode(), T = m === 'tv' && s; $('.nm b', el).textContent = T ? s.name || 'Your tape' : 'Dhaba tune'; $('.nm small', el).textContent = T ? quiet ? 'Tap the picture' : NAME[c] : 'Tanpura and tabla';
    const h = $('[data-v=like]', el); h.disabled = !T; h.setAttribute('aria-pressed', !!T && liked(s.id)); const k = $('.kn', el); k.style.setProperty('--r', {hits: -48, mine: 0, dhaba: 48}[c] + 'deg'); k.setAttribute('aria-label', `Channel: ${NAME[c]}. Change it`);
    $$('#tapes [data-id]').forEach(b => b.closest('.tape').classList.toggle('on', !!T && b.dataset.id === s.id)); const b = $('[data-t=song]'); if (b) b.setAttribute('aria-pressed', m !== 'off');
  }
  function turn() { const L = ['hits', 'mine', 'dhaba'], c = L[(L.indexOf(channel()) + 1) % 3]; lost = false; fails = 0; cfg.ch = c; keep(); if (c === 'mine' && !cfg.like.length && !cfg.mine.length) toast_('No tapes of your own yet. Press the heart on a song you like.'); bag = []; cur = null; apply(); if (mode() === 'tv') next() }
  function like() { if (!cur) return; const id = cur.s.id; cfg.like = liked(id) ? cfg.like.filter(x => x !== id) : [...cfg.like, id]; keep(); label() }
  // turns on and off what the mode asks for, and tells the table how much room is left
  function apply() {
    make(); const m = mode(), k = m + (V.tall ? 't' : V.low ? 'l' : 'w'); el.hidden = m === 'off' || m === 'tune' && (V.tall || V.low); el.className = (V.tall ? 'dock ' : 'wide ') + m; document.documentElement.style.setProperty('--tvr', !el.hidden && !V.tall ? WIDE + 'px' : '0px');
    if (m === 'tune') { if (!Fx.music) Fx.song(true) } else if (Fx.music) Fx.song(false);
    if (m !== 'tv' && player && live) player.stopVideo(); if (k !== shown) { shown = k; if (m === 'tv') cur ? load() : next(); UI.lay() } label();
  }
  // ---------- the box of tapes
  const C1 = ['#c8261c', '#e8940c', '#0f8a7c', '#2b55b0', '#8a2a6a', '#4a8a24'], tape = (s, i) => `<li class="tape ${cfg.out.includes(s.id) ? 'out' : ''}" style="--c:${C1[i % 6]}"><button class="p" data-id="${s.id}" aria-label="Play ${esc(s.name)}"><span class="lab"><b>${esc(s.name || 'Your tape')}</b><small>${esc(s.film && s.film !== s.name ? s.film : s.by || 'Yours')}</small></span><span class="win"><i></i><i></i></span></button><button class="h" data-like="${s.id}" aria-pressed="${liked(s.id)}" aria-label="I like ${esc(s.name)}">${I.heart}</button><button class="o" data-out="${s.id}">${s.own ? 'Throw away' : cfg.out.includes(s.id) ? 'Play it again' : 'Not this one'}</button></li>`;
  function box() {
    const s = sheet(`<h2>The box of tapes</h2><p>Only the best part of every song. Tap a tape to play it. Songs with a heart come twice as often.</p><ol id="tapes">${all().map(tape).join('')}</ol><form class="rec"><label for="rec">Record your own tape: paste the link of a YouTube song</label><div><input id="rec" name="u" inputmode="url" autocomplete="off" placeholder="https://youtu.be/..."><span class="acts"><button class="main">Record</button></span></div></form><label class="fader">Loudness<input type="range" min="5" max="100" value="${cfg.vol}"></label>`, {cls: 'tapebox', free: 1});
    $$('[data-id]', s).forEach(b => b.onclick = () => { const x = song(b.dataset.id); lost = false; fails = 0; if (small()) return toast_('This screen is too small for the TV. The dhaba tune plays.'); cfg.on = true; if (channel() === 'dhaba') cfg.ch = 'hits'; keep(); first = false; next({s: x, i: Math.floor(Math.random() * x.parts.length)}); apply() });
    $$('[data-like]', s).forEach(b => b.onclick = () => { const id = b.dataset.like, on = !liked(id); cfg.like = on ? [...cfg.like, id] : cfg.like.filter(x => x !== id); keep(); b.setAttribute('aria-pressed', on); label() });
    $$('[data-out]', s).forEach(b => b.onclick = () => { const id = b.dataset.out, x = song(id); if (x.own) { cfg.mine = cfg.mine.filter(y => y !== x); cfg.like = cfg.like.filter(y => y !== id) } else cfg.out = cfg.out.includes(id) ? cfg.out.filter(y => y !== id) : [...cfg.out, id]; keep(); bag = []; if (cur && cur.s === x && (x.own || cfg.out.includes(id))) next(); unsheet(); box() });
    $('.fader input', s).oninput = e => { cfg.vol = +e.target.value; keep(); live && player && player.setVolume(cfg.vol) };
    $('.rec', s).onsubmit = e => { e.preventDefault(); const u = $('#rec', s).value, m = u.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/), t = +((u.match(/[?&]t=(\d+)/) || [])[1] || 40); if (!m) return toast_('That is not a link to a YouTube song.'); if (!song(m[1])) cfg.mine.push({id: m[1], name: 'Your tape', by: 'Yours', own: 1, parts: [[t, t + LEN]]}); keep(); unsheet(); box(); $(`#tapes [data-id="${m[1]}"]`).click(); named(m[1]) };
    label();
  }
  function named(id) { let n = 0; const w = setInterval(() => { const d = player && live && player.getVideoData && player.getVideoData(), x = cfg.mine.find(s => s.id === id); if (!x || n++ > 30) return clearInterval(w); if (d && d.video_id === id && d.title) { x.name = d.title.slice(0, 40); x.by = (d.author || 'Yours').slice(0, 30); keep(); clearInterval(w); label(); const b = $(`#tapes [data-id="${id}"] b`); if (b) b.textContent = x.name } }, 400) }
  const C = {
    box, cfg, sit() { sat = true; apply() }, leave() { sat = false; if (el) apply() },
    power(on) { cfg.on = on; lost = false; fails = 0; keep(); apply(); if (on && V.low) toast_('The dhaba tune plays. Turn the phone upright for the TV with the songs.'); else if (on && small()) toast_('This screen is too small for the TV. The dhaba tune plays.') },
    get on() { return mode() !== 'off' }, get dock() { return document.body.dataset.page === 'play' && mode() === 'tv' && V.tall ? DOCK + (parseFloat(getComputedStyle($('#safe')).paddingTop) || 0) : 0 }, get right() { return document.body.dataset.page === 'play' && el && !el.hidden && !V.tall && !V.low ? WIDE : 0 },
    // at a table with friends everybody watches the same: what one person changes is told to the others
    tell: null, hear(m) { if (mode() !== 'tv') return; const s = song(m.id) || {id: m.id, name: m.name, parts: [[m.a, m.b]]}; first = false; next({s: {...s, parts: [[m.a, m.b]]}, i: 0, at: Math.max(0, Math.min(m.b - m.a - 5, m.late || 0))}, true) },
    state: () => ({mode: mode(), cur, ch: channel(), first, live, fails, bag: bag.map(s => s.id)})
  };
  addEventListener('laid', () => { if (sat && el) { const k = mode() + (V.tall ? 't' : V.low ? 'l' : 'w'); if (k !== shown) apply() } });
  return C;
})();
window.TV_ = () => TV;
