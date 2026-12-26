// Sharing: a picture drawn from the game's own art, a text with the link, and the ways to send it
(function () {
'use strict'; const HOME = 'https://dhruvg0ya1.github.io/kachumbar-game/', link = p => HOME + (p || '');
// counting visits without cookies: put the GoatCounter code here once the account exists. Empty: nothing is counted and nothing is sent
const CODE = '', count = name => { if (CODE && location.protocol === 'https:') new Image().src = `https://${CODE}.goatcounter.com/count?p=${encodeURIComponent(name)}&e=true&rnd=${Math.random().toString(36).slice(2, 8)}` };
const load = src => new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = src });
// a square picture, 1080 x 1080: {faces: [[file, x, size]], top, head, sub, rows: [[left, right, gold]], dots: [bool]}
async function poster(o) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), S = 1080; c.width = c.height = S; await Promise.all(['64px "Alfa Slab One"', '700 40px "Anek Latin"', '40px "Rozha One"'].map(f => document.fonts.load(f, 'Kachumbar कचुंबर').catch(() => { })));
  const [far, table, ...F] = await Promise.all([load('img/scene/far-wide.webp'), load('img/scene/table-wide.webp'), ...o.faces.map(f => load(`img/cast/${f[0]}.webp`))]), edge = 452;
  const fh = 900, fw = fh * far.width / far.height; g.drawImage(far, S / 2 - fw * .5395, edge - fh * .585, fw, fh); const th = 1300, tw = th * table.width / table.height; g.drawImage(table, (S - tw) / 2, edge - th * .502, tw, th);
  o.faces.forEach(([, x, h], i) => { const f = F[i], w = h * f.width / f.height; g.save(); g.shadowColor = '#000a'; g.shadowBlur = 24; g.shadowOffsetY = 14; g.drawImage(f, x - w / 2, edge + 26 - h, w, h); g.restore() });
  const sh = g.createLinearGradient(0, edge - 10, 0, S); sh.addColorStop(0, '#120a0700'); sh.addColorStop(.22, '#120a07b0'); sh.addColorStop(1, '#120a07ee'); g.fillStyle = sh; g.fillRect(0, edge - 10, S, S);
  const text = (t, x, y, font, col, al = 'left', max = S - 120) => { g.font = font; g.fillStyle = col; g.textAlign = al; let s = parseFloat(font.match(/(\d+)px/)[1]); while (g.measureText(t).width > max && s > 18) { s -= 2; g.font = font.replace(/\d+px/, s + 'px') } g.fillText(t, x, y) };
  g.shadowColor = '#000c'; g.shadowBlur = 14; g.shadowOffsetY = 5; 
  text(o.top, 60, edge + 118, '700 38px "Anek Latin"', '#ffcb5c'); text(o.head, 60, edge + 206, '78px "Alfa Slab One"', '#fff4df'); if (o.sub) text(o.sub, 60, edge + 266, '600 37px "Anek Latin"', '#f0d9ba'); g.shadowColor = 'transparent';
  let y = edge + (o.sub ? 306 : 246); if (o.dots) { const w = (S - 120 - 9 * 12) / 10; o.dots.forEach((d, i) => { const X = 60 + i * (w + 12); g.fillStyle = d ? '#1f9d7c' : '#c23324'; g.beginPath(); g.roundRect ? g.roundRect(X, y, w, w, 16) : g.rect(X, y, w, w); g.fill(); g.strokeStyle = '#fff4df'; g.lineWidth = 9; g.lineCap = g.lineJoin = 'round'; g.beginPath(); if (d) { g.moveTo(X + w * .27, y + w * .53); g.lineTo(X + w * .43, y + w * .69); g.lineTo(X + w * .74, y + w * .33) } else { g.moveTo(X + w * .31, y + w * .31); g.lineTo(X + w * .69, y + w * .69); g.moveTo(X + w * .69, y + w * .31); g.lineTo(X + w * .31, y + w * .69) } g.stroke() }); y += w + 34 }
  (o.rows || []).forEach(([a, b, gold]) => { g.fillStyle = gold ? '#5a2f0de0' : '#241812d0'; g.beginPath(); g.roundRect ? g.roundRect(60, y, S - 120, 68, 14) : g.rect(60, y, S - 120, 68); g.fill(); text(a, 88, y + 47, '700 37px "Anek Latin"', gold ? '#ffcb5c' : '#fff1d8', 'left', b ? 520 : S - 176); text(b, S - 88, y + 47, '700 37px "Anek Latin"', gold ? '#ffcb5c' : '#fff1d8', 'right', 380); y += 78 });
  text('Kachumbar', 60, S - 26, '40px "Alfa Slab One"', '#ffc93f'); text(o.foot || 'dhruvg0ya1.github.io/kachumbar-game', S - 60, S - 29, '600 31px "Anek Latin"', '#f0d9ba', 'right', 640); return c;
}
const blob = c => new Promise(r => { try { c.toBlob(r, 'image/jpeg', .9) } catch (e) { r(null) } });
// {text, url, picture: options of poster, title}
async function share(o) {
  count('share-' + (o.kind || 'game')); const full = o.text + '\n' + o.url, s = UI.sheet(`<h2>${esc(o.title || 'Show them')}</h2><div class="shown"><div class="ph"></div></div><div class="acts sharers"><button class="main" data-s="go">Share</button><a class="btn" data-s="wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(full)}">WhatsApp</a><a class="btn" data-s="x" target="_blank" rel="noopener" href="https://x.com/intent/post?text=${encodeURIComponent(o.text)}&url=${encodeURIComponent(o.url)}">Post on X</a><button data-s="copy">Copy the text</button><button data-s="save">Save the picture</button></div>`, {free: 1, cls: 'sharing', close: o.back});
  const go = $('[data-s=go]', s), save = $('[data-s=save]', s), copy = $('[data-s=copy]', s); let file = null; go.hidden = !navigator.share; if (go.hidden) copy.classList.add('main');
  copy.onclick = async () => { let ok = false; try { await navigator.clipboard.writeText(full); ok = true } catch (e) { const t = document.createElement('textarea'); t.value = full; document.body.append(t); t.select(); try { ok = document.execCommand('copy') } catch (e) { } t.remove() } copy.textContent = ok ? 'Copied' : 'Could not copy'; setTimeout(() => copy.textContent = 'Copy the text', 1800) };
  go.onclick = async () => { const d = {text: full}; if (file && navigator.canShare && navigator.canShare({files: [file]})) d.files = [file]; try { await navigator.share(d) } catch (e) { if (e.name !== 'AbortError') copy.click() } };
  try { const c = await poster(o.picture), b = await blob(c); if (!s.isConnected) return; c.className = 'poster'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', o.text); $('.shown', s).replaceChildren(c); if (b) { file = new File([b], 'kachumbar.jpg', {type: 'image/jpeg'}); save.onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'kachumbar.jpg'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000) } } else save.hidden = true } catch (e) { $('.shown', s).hidden = true; save.hidden = true }
}
Object.assign(UI, {share, poster, count, link});
})();
