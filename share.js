// Sharing: a picture drawn from the game's own art, a text with the link, and the ways to send it
(function () {
'use strict'; const HOME = 'https://dhruvg0ya1.github.io/kachumbar-game/', link = p => HOME + (p || '');
// counting visits with GoatCounter: no cookies, no names. A page is a visit, everything else is an event. Test browsers and copies on other addresses are not counted
const CODE = 'dhruvg0yal', LIVE = location.origin + '/kachumbar-game/' === HOME && !navigator.webdriver; let from = document.referrer;
const count = (name, page) => { if (!CODE || !LIVE) return; const q = new URLSearchParams({p: page ? '/' + (name === 'home' ? '' : name) : name, t: name, s: screen.width, rnd: Math.random().toString(36).slice(2, 8)}); if (page) { if (from) q.set('r', from); from = ''; if (location.search) q.set('q', location.search) } else q.set('e', 'true'); new Image().src = `https://${CODE}.goatcounter.com/count?${q}` };
// how many are new, and how many come back the next day and after a week. Only the day of the first visit is kept, on the player's own phone
{ const d = Math.floor((Date.now() + 198e5) / 864e5), S = UI.store.get('first', null); if (!S) { UI.store.set('first', {d, k: []}); count('new-player') } else for (const [k, a, b] of [['back-next-day', 1, 1], ['back-after-a-week', 7, 13]]) if (d - S.d >= a && d - S.d <= b && !S.k.includes(k)) { S.k.push(k); UI.store.set('first', S); count(k) } }
const load = src => new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = src });
// a square picture, 1080 x 1080: {faces: [[file, x, size]], top, head, sub, rows: [[left, right, gold]], dots: [bool]}
async function poster(o) { // or {pair: [below, above, goes], faces}: one plate to argue about
  const c = document.createElement('canvas'), g = c.getContext('2d'), S = 1080; c.width = c.height = S; await Promise.all(['64px "Alfa Slab One"', '700 40px "Anek Latin"', '40px "Rozha One"'].map(f => document.fonts.load(f, 'Kachumbar कचुंबर').catch(() => { })));
  const [far, table, ...F] = await Promise.all([load('img/scene/far-wide.webp'), load('img/scene/table-wide.webp'), ...o.faces.map(f => load(`img/cast/${f[0]}.webp`))]), edge = 452;
  const fh = 900, fw = fh * far.width / far.height; g.drawImage(far, S / 2 - fw * .5395, edge - fh * .585, fw, fh); const th = 1300, tw = th * table.width / table.height; g.drawImage(table, (S - tw) / 2, edge - th * .502, tw, th);
  const text = (t, x, y, font, col, al = 'left', max = S - 120) => { g.font = font; g.fillStyle = col; g.textAlign = al; let s = parseFloat(font.match(/(\d+)px/)[1]); while (g.measureText(t).width > max && s > 18) { s -= 2; g.font = font.replace(/\d+px/, s + 'px') } g.fillText(t, x, y) };
  if (o.pair) return fight();
  o.faces.forEach(([, x, h], i) => { const f = F[i], w = h * f.width / f.height; g.save(); g.shadowColor = '#000a'; g.shadowBlur = 24; g.shadowOffsetY = 14; g.drawImage(f, x - w / 2, edge + 26 - h, w, h); g.restore() });
  const sh = g.createLinearGradient(0, edge - 10, 0, S); sh.addColorStop(0, '#120a0700'); sh.addColorStop(.22, '#120a07b0'); sh.addColorStop(1, '#120a07ee'); g.fillStyle = sh; g.fillRect(0, edge - 10, S, S);
  g.shadowColor = '#000c'; g.shadowBlur = 14; g.shadowOffsetY = 5; 
  text(o.top, 60, edge + 118, '700 38px "Anek Latin"', '#ffcb5c'); text(o.head, 60, edge + 206, '78px "Alfa Slab One"', '#fff4df'); if (o.sub) text(o.sub, 60, edge + 266, '600 37px "Anek Latin"', '#f0d9ba'); g.shadowColor = 'transparent';
  let y = edge + (o.sub ? 306 : 246); if (o.dots) { const w = (S - 120 - 9 * 12) / 10; o.dots.forEach((d, i) => { const X = 60 + i * (w + 12); g.fillStyle = d ? '#1f9d7c' : '#c23324'; g.beginPath(); g.roundRect ? g.roundRect(X, y, w, w, 16) : g.rect(X, y, w, w); g.fill(); g.strokeStyle = '#fff4df'; g.lineWidth = 9; g.lineCap = g.lineJoin = 'round'; g.beginPath(); if (d) { g.moveTo(X + w * .27, y + w * .53); g.lineTo(X + w * .43, y + w * .69); g.lineTo(X + w * .74, y + w * .33) } else { g.moveTo(X + w * .31, y + w * .31); g.lineTo(X + w * .69, y + w * .69); g.moveTo(X + w * .69, y + w * .31); g.lineTo(X + w * .31, y + w * .69) } g.stroke() }); y += w + 34 }
  (o.rows || []).forEach(([a, b, gold]) => { g.fillStyle = gold ? '#5a2f0de0' : '#241812d0'; g.beginPath(); g.roundRect ? g.roundRect(60, y, S - 120, 68, 14) : g.rect(60, y, S - 120, 68); g.fill(); text(a, 88, y + 47, '700 37px "Anek Latin"', gold ? '#ffcb5c' : '#fff1d8', 'left', b ? 520 : S - 176); text(b, S - 88, y + 47, '700 37px "Anek Latin"', gold ? '#ffcb5c' : '#fff1d8', 'right', 380); y += 78 });
  text('Kachumbar', 60, S - 26, '40px "Alfa Slab One"', '#ffc93f'); text(o.foot || 'dhruvg0ya1.github.io/kachumbar-game', S - 60, S - 29, '600 31px "Anek Latin"', '#f0d9ba', 'right', 640); return c;
  // the plate stands on the table, the other dish comes down on it, a stamp says what the dhaba thinks
  async function fight() {
    const [a, b, ok] = o.pair, [pl, A, B] = await Promise.all([load('img/scene/thali.webp'), load(UI.pic(UI.F[a])), load(UI.pic(UI.F[b]))]);
    const draw = (im, x, y, w, r = 0) => { g.save(); g.translate(x, y); g.rotate(r); g.shadowColor = '#000b'; g.shadowBlur = 26; g.shadowOffsetY = 16; g.drawImage(im, -w / 2, -w * im.height / im.width, w, w * im.height / im.width); g.restore() };
    o.faces.forEach(([, x, h], i) => draw(F[i], x, 478, h * F[i].width / F[i].height)); draw(pl, 420, 776, 700); draw(A, 420, 732, 345); draw(B, 800, 640, 350, .2);
    const s = g.createLinearGradient(0, 700, 0, S); s.addColorStop(0, '#120a0700'); s.addColorStop(.3, '#120a07d8'); s.addColorStop(1, '#120a07f5'); g.fillStyle = s; g.fillRect(0, 700, S, S - 700);
    g.save(); g.translate(806, 716); g.rotate(-.13); g.font = '84px "Alfa Slab One"'; const t = ok ? 'IT GOES' : 'NEVER', w = g.measureText(t).width + 64, q = ok ? '#0f7f6c' : '#c5241a'; g.fillStyle = q; g.shadowColor = '#000a'; g.shadowBlur = 18; g.shadowOffsetY = 8; g.beginPath(); g.roundRect ? g.roundRect(-w / 2, -66, w, 124, 16) : g.rect(-w / 2, -66, w, 124); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = '#fff4df'; g.lineWidth = 5; g.beginPath(); g.roundRect ? g.roundRect(-w / 2 + 10, -56, w - 20, 104, 9) : g.rect(-w / 2 + 10, -56, w - 20, 104); g.stroke(); g.fillStyle = '#fff4df'; g.textAlign = 'center'; g.fillText(t, 0, 27); g.restore();
    g.shadowColor = '#000c'; g.shadowBlur = 14; g.shadowOffsetY = 5; text(`${b} on ${a.toLowerCase()}?`, 60, 892, '76px "Alfa Slab One"', '#fff4df'); text(ok ? 'The dhaba says yes. What do you say?' : 'The dhaba says never. What do you say?', 60, 956, '600 40px "Anek Latin"', '#ffcb5c'); g.shadowColor = 'transparent';
    text('Kachumbar', 60, S - 30, '40px "Alfa Slab One"', '#ffc93f'); text('dhruvg0ya1.github.io/kachumbar-game', S - 60, S - 33, '600 31px "Anek Latin"', '#f0d9ba', 'right', 640); return c;
  }
}
const blob = c => new Promise(r => { try { c.toBlob(r, 'image/jpeg', .9) } catch (e) { r(null) } });
// {text, url, picture: options of poster, title}
async function share(o) {
  count('share-' + (o.kind || 'game')); const full = o.text + '\n' + o.url, s = UI.sheet(`<h2>${esc(o.title || 'Show them')}</h2><div class="shown"><div class="ph"></div></div><div class="acts sharers"><button class="main" data-s="go">Share</button><a class="btn" data-s="wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(full)}">WhatsApp</a><button data-s="x">Post on X</button><button data-s="copy">Copy the text</button><button data-s="save">Save the picture</button><p class="tip" role="status" hidden></p></div>`, {free: 1, cls: 'sharing', close: o.back});
  const go = $('[data-s=go]', s), save = $('[data-s=save]', s), copy = $('[data-s=copy]', s); let file = null, png = null; go.hidden = !navigator.share; if (go.hidden) (o.kind === 'fight' ? $('[data-s=x]', s) : copy).classList.add('main');
  copy.onclick = async () => { let ok = false; try { await navigator.clipboard.writeText(full); ok = true } catch (e) { const t = document.createElement('textarea'); t.value = full; document.body.append(t); t.select(); try { ok = document.execCommand('copy') } catch (e) { } t.remove() } copy.textContent = ok ? 'Copied' : 'Could not copy'; setTimeout(() => copy.textContent = 'Copy the text', 1800) };
  go.onclick = async () => { const d = {text: full}; if (file && navigator.canShare && navigator.canShare({files: [file]})) d.files = [file]; try { await navigator.share(d) } catch (e) { if (e.name !== 'AbortError') copy.click() } };
  // X takes only text and a link from a page. So the picture goes along another way: on a phone through the phone's own share list, on a computer it is copied and pasted into the post
  const X = `https://x.com/intent/post?text=${encodeURIComponent(o.text)}&url=${encodeURIComponent(o.url)}`, tip = $('.tip', s), touch = matchMedia('(pointer:coarse)').matches;
  $('[data-s=x]', s).onclick = async () => {
    if (touch && file && navigator.canShare && navigator.canShare({files: [file]})) { try { await navigator.share({text: full, files: [file]}); return } catch (e) { if (e.name === 'AbortError') return } }
    let ok = false; if (png && navigator.clipboard && window.ClipboardItem) try { await navigator.clipboard.write([new ClipboardItem({'image/png': png})]); ok = true } catch (e) { }
    const mac = /Mac|iP(hone|ad)/.test(navigator.platform); tip.hidden = false; tip.innerHTML = ok ? `The picture is copied. In the post on X press <b>${mac ? 'Cmd' : 'Ctrl'} + V</b> and it is in.` : 'X takes no picture from a page. Save the picture here, then add it to your post.';
    setTimeout(() => window.open(X, "_blank", "noopener"), ok ? 900 : 1400);
  };
  try { const c = await poster(o.picture), b = await blob(c); c.toBlob(b => png = b, 'image/png'); if (!s.isConnected) return; c.className = 'poster'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', o.text); $('.shown', s).replaceChildren(c); if (b) { file = new File([b], 'kachumbar.jpg', {type: 'image/jpeg'}); save.onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'kachumbar.jpg'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000) } } else save.hidden = true } catch (e) { $('.shown', s).hidden = true; save.hidden = true }
}
Object.assign(UI, {share, poster, count, link});
})();
