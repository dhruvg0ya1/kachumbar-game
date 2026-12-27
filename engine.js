// The rules of Kachumbar. No screen code here: every picture, wait and question goes through `ui`.
(function (root) {
'use strict';
const START = 'BN', AFTER = 'BN', DISH = 'BSN'; // what may start an empty thali, what may follow a drink, what may take a free side
const lastOf = (a, f) => { for (let i = a.length; i--;) if (f(a[i])) return i; return -1 };
class Game {
  constructor({data, players, powers = true, ui, rng = Math.random, hand, rounds}) {
    Object.assign(this, {data, ui, rng, usePowers: powers, handSize: hand || (players.length === 2 ? 9 : 8), n: players.length});
    this.P = players.map(p => ({...p, hand: [], total: 0, dish: 0, st: {jodi: 0, full: 0, power: 0}}));
    const key = (a, b) => a < b ? a + '|' + b : b + '|' + a; this.key = key; this.J = new Set(); this.A = new Set();
    for (const f of data.food) { f.jodi.forEach(x => this.J.add(key(f.name, x))); f.also.forEach(x => this.A.add(key(f.name, x))) }
    let id = 0; this.all = []; this.byId = {};
    const add = (t, d) => { const c = {id: ++id, t, name: d.name, d}; this.all.push(c); this.byId[id] = c };
    for (const f of data.food) for (let i = 0; i < f.n; i++) add(f.t, f);
    if (powers) for (const p of data.powers) for (let i = 0; i < p.n; i++) add('P', p);
    this.round = 0; this.rounds = rounds || this.n; this.T = [[], [], []]; this.deck = []; this.used = []; this.aside = []; this.liz = [null, null, null]; this.out = null;
  }
  // small helpers
  r(n) { return Math.floor(this.rng() * n) }
  one(a) { return a[this.r(a.length)] }
  shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = this.r(i + 1); [a[i], a[j]] = [a[j], a[i]] } return a }
  others(p) { return this.P.map((_, i) => i).filter(i => i !== p && i !== this.out) }
  next(p) { return (p + this.dir + this.n) % this.n }
  order(p) { const o = []; for (let d = 1; d < this.n; d++) o.push((p + this.dir * d + this.n * d) % this.n); return o.filter(q => q !== this.out) }
  real(c) { return c.real || c }
  top(k) { return this.T[k][this.T[k].length - 1] }
  food(p) { return this.P[p].hand.filter(c => c.t !== 'P') }
  // several people on one phone: before a question the phone goes to the one who is asked. net: everybody on a phone of his own, then ui.at(p) asks him there
  get shared() { return !this.net && this.P.filter(p => p.human).length > 1 }
  async who(p, turn) { if (this.net) return this.ui.at(p); if (this.ui.hand && this.shared) await this.ui.hand(p, turn); return this.ui }
  s(p, one, many) { return this.P[p].human && !this.shared ? 'You ' + one : this.P[p].name + ' ' + many }

  // what goes with what
  jodi(a, b) { return !!a && !!b && this.J.has(this.key(a.name, b.name)) }
  pair(a, b) { return this.jodi(a, b) || this.A.has(this.key(a.name, b.name)) }
  kinds(t) { return new Set(t.filter(c => c.t !== 'W').map(c => c.t)).size + t.filter(c => c.t === 'W').length }
  full(k) { return this.kinds(this.T[k]) >= 3 }
  fits(c, k) {
    if (c.t === 'P' || this.liz[k] || (this.gas !== null && c.t === 'S')) return false;
    const x = this.top(k); if (!x) return START.includes(c.t); if (x.t === 'W' || this.pair(c, x)) return true;
    if (c.t === 'M') return this.full(k); return x.t === 'Q' && AFTER.includes(c.t);
  }
  why(c, k) { // the reason in plain words when a card may not be served on a thali
    if (this.liz[k]) return 'The chipkali is sitting on that thali.'; if (this.gas !== null && c.t === 'S') return 'Gas khatam! No sabzi and no dal now.';
    const x = this.top(k); if (!x) return (c.t === 'S' ? 'Nobody starts a thali with a sabzi. ' : '') + 'An empty thali starts with roti, rice or a snack.'; if (c.t === 'M') return `${c.name} comes last. The thali needs three different kinds first.`;
    return `${c.name} does not go with ${x.name}.`;
  }
  // for powers that serve what does not fit: even they cannot start an empty thali with anything but roti, rice or a snack
  open(c) { return [0, 1, 2].filter(k => !this.liz[k] && (this.T[k].length || START.includes(c.t))) }
  where(c) { return [0, 1, 2].filter(k => c.t === 'P' ? c.name === 'Tadka' && this.T[k].length && !this.liz[k] : this.fits(c, k)) }
  canPower(p, c) { return c.t === 'P' && c.name !== 'Nimbu Mirchi' && this.P[p].hand.length > 1 && (this.papa === null || this.papa === p) && (c.name !== 'Tadka' || this.where(c).length > 0) }
  // may this card be played now, in this step of the turn?
  can(p, c, ctx) {
    if (ctx.drawn && c !== ctx.drawn) return []; if (c.t === 'P') return ctx.step === 'free' && !ctx.drawn && this.canPower(p, c) ? (c.name === 'Tadka' ? this.where(c) : [-1]) : [];
    const ks = this.where(c); return ctx.step === 'side' ? (c.t === 'X' ? ks.filter(k => k === ctx.k) : []) : ctx.step === 'fresh' ? ks.filter(k => k === ctx.k) : ks;
  }
  // nothing in the tiffin fits: a clean plate may be used instead of taking a card. Start it with your own roti, rice or snack. If you have none, it comes with a roti or rice from the deck
  washable(p, ctx) { return this.P[p].wash > 0 && ctx.step === 'free' && ctx.canDraw && this.food(p).length && !this.food(p).some(c => this.where(c).length) ? [0, 1, 2].filter(k => !this.liz[k]) : [] }
  low(p) { const o = this.others(p), m = Math.min(...o.map(q => this.P[q].hand.length)); return this.one(o.filter(q => this.P[q].hand.length === m)) }

  // cards moving
  pull(p, c) { const h = this.P[p].hand, i = h.indexOf(c); if (i < 0) throw Error('not in hand: ' + c.name); h.splice(i, 1); return c }
  give(q, ...c) { this.P[q].hand.push(...c); if (this.P[q].hand.length > 1) this.P[q].shouted = this.P[q].forgot = false }
  take(q, n) {
    const got = []; while (n-- > 0) { if (!this.deck.length) { if (this.used.length < 25) for (const t of this.T) this.used.push(...t.splice(0, Math.max(0, t.length - 3)).map(this.real)); this.deck = this.shuffle(this.used.splice(0)) } if (!this.deck.length) break; got.push(this.deck.pop()) }
    this.give(q, ...got); return got;
  }
  async draw(q, n, why, by) { if (q === this.out) return []; const got = this.take(q, n); await this.ui.drew(q, got, why, by); return got }
  // everybody in Z takes a card at the same moment
  async drawAll(Z, why, by) { const L = Z.filter(q => q !== this.out).map(q => [q, this.take(q, 1)]); if (L.length) await this.ui.drewAll(L, why, by) }
  // the next roti or rice from the deck, one that is not on a thali yet
  bread() { const on = this.T.flat().map(x => x.name), f = c => c.t === 'B' && !on.includes(c.name); let i = lastOf(this.deck, f); if (i < 0) { this.deck = this.shuffle(this.used.splice(0).concat(this.deck)); i = lastOf(this.deck, f) } return i < 0 ? null : this.deck.splice(i, 1)[0] }
  count() { return this.aside.length + this.deck.length + this.used.length + this.P.reduce((s, p) => s + p.hand.length, 0) + this.T.reduce((s, t) => s + t.length, 0) + this.liz.filter(l => l && l.card).length }

  // a match, a round, a turn
  async playRound(resume) {
    let p;
    if (resume) p = this.now;
    else {
      const host = this.round % this.n; this.round++;
      this.all.forEach(c => { c.trips = 0 }); const R = this.shuffle(this.all.filter(c => c.d.rare)); this.aside = R.slice(1); this.deck = this.shuffle(this.all.filter(c => !this.aside.includes(c))); this.used = []; this.T = [[], [], []]; this.liz = [null, null, null]; this.gas = this.papa = this.last = this.out = null; this.dir = 1; this.turns = 0; this.again = false;
      for (const x of this.P) Object.assign(x, {hand: this.deck.splice(-this.handSize), shouted: false, forgot: false, skip: 0, blind: false, dish: 0, wash: 2});
      for (let k = 0; k < 3; k++) this.T[k].push(this.bread());
      p = (host + 1) % this.n; this.now = p; await this.ui.deal(host);
    }
    while (true) {
      this.now = p; this.turns++; this.begin(p); this.ui.save && this.ui.save(this); await this.ui.begin(p);
      const me = this.P[p];
      if (me.skip) { me.skip--; await this.ui.fasting(p) } else if (me.blind) { me.blind = false; await this.blind(p) } else await this.turn(p, false);
      const e = this.P.findIndex(x => !x.hand.length); if (e >= 0) { this.out = e; await this.lastBite(e, p); break }
      await this.shouts(p); if (this.turns > 500) break; if (this.again) this.again = false; else p = this.next(p);
    }
    this.P.forEach(x => { x.dish = x.hand.reduce((s, c) => s + (c.t === 'P' ? 3 : 1), 0); x.total += x.dish }); this.now = null; this.ui.save && this.ui.save(this.round < this.rounds ? this : null);
    // after every round: play more, or end the evening now
    const last = this.round >= this.rounds, a = await this.ui.scores(last); if (a === 'more' && last) this.rounds++; if (a === 'end') { this.rounds = this.round; this.ui.save && this.ui.save(null) }
  }
  begin(p) {
    if (this.gas === p) this.gas = null; if (this.papa === p) this.papa = null; this.P[p].forgot = false;
    this.liz.forEach((l, k) => { if (l && l.by === p) { if (l.card) this.used.push(l.card); this.liz[k] = null } });
  }
  async turn(p, last) {
    const me = this.P[p], chain = {n: 0}, ctx = {step: last ? 'bonus' : 'free', last, k: null, drawn: null, canDraw: !last};
    me.two = false;
    while (me.hand.length) {
      if (me.hand.length === 2) me.two = true; // now there is a moment to shout
      const any = me.hand.some(c => this.can(p, c, ctx).length);
      if (!any && ctx.step === 'side') break;
      if (!any && (ctx.step === 'bonus' || ctx.step === 'fresh' || ctx.drawn)) { await this.ui.nothing(p, ctx); break }
      let a; if (me.human) a = await (await this.who(p, 1)).turn(ctx, any); else { await this.ui.think(p, ctx); a = this.bot(p, ctx) }
      if (a.type === 'pass') break;
      if (a.type === 'wash') { me.wash--; await this.ui.wash(p, a.k); this.wipe(a.k); await this.ui.cleared(a.k, 'wash'); const b = this.food(p).some(c => START.includes(c.t)) ? null : this.bread(); if (b) { this.T[a.k].push(b); await this.ui.fresh(a.k, b) } ctx.canDraw = false; ctx.step = 'fresh'; ctx.k = a.k; continue }
      if (a.type === 'draw') { if (me.hand.length === 1 && me.hand[0].t === 'P') { const o = me.hand.pop(); this.used.push(o); await this.ui.changed(p, o) } const d = (await this.draw(p, 1, 'turn'))[0]; ctx.canDraw = false; if (!d) break; ctx.drawn = d; if (!this.can(p, d, ctx).length) { me.wash = Math.min(2, me.wash + 1); await this.ui.nothing(p, ctx); break } continue }
      if (!this.can(p, a.c, ctx).includes(a.k ?? -1)) throw Error('may not play ' + a.c.name);
      ctx.drawn = null; ctx.canDraw = false;
      if (a.type === 'power') { await this.power(p, a.c, a.k); break }
      const free = ctx.step === 'side', r = await this.serve(p, a.c, a.k, chain);
      if (r === 'again') { ctx.step = 'bonus'; ctx.k = null } else if (r === 'side' && !free) { ctx.step = 'side'; ctx.k = a.k } else break;
    }
  }
  async lastBite(w, p) { await this.ui.finished(w); for (const q of this.order(p).concat(p).filter(q => q !== w)) if (this.P[q].hand.length) { this.now = q; await this.ui.begin(q, true); await this.turn(q, true) } }
  // serve one dish with everything that follows from it. chain = null: served through a power, no jodi bonus
  async serve(p, c, k, chain) {
    const t = this.T[k], x = this.top(k), J = !!chain && x && x.t !== 'W' && this.jodi(c, x), full = this.full(k); let r = DISH.includes(c.t) ? 'side' : null;
    this.pull(p, c); t.push(c); await this.ui.served(p, c, k, J);
    if (J) {
      r = 'again'; chain.n++; this.P[p].st.jodi++; await this.ui.jodi(p, x, c, k, chain.n);
      if (chain.n > 1) { const o = this.others(p); if (o.length) { const z = o.length === 1 ? o[0] : this.P[p].human ? await (await this.who(p)).pickPlayer('Double jodi! Who takes a card?', o) : this.low(p); await this.draw(z, 1, 'Double jodi', p) } }
    } else if (!full && this.full(k) && c.t !== 'M') await this.ui.ready(k, p);
    if (c.t === 'M') {
      if (chain) r = 'again'; if (full) this.P[p].st.full++; await this.ui.sweet(p, c, k, full); this.wipe(k); await this.ui.cleared(k);
      if (full) await this.drawAll(this.order(p), 'Poori Thali', p);
    } else await this.same(p, c, k);
    return r;
  }
  wipe(k) { this.used.push(...this.T[k].splice(0).map(this.real)) }
  async same(p, c, k) {
    const has = z => this.P[z].hand.length > 1 && this.P[z].hand.find(y => y.name === c.name);
    if (this.net) { // on phones of their own everybody who has the card is asked at the same moment, the first one to throw it wins
      const Z = this.order(p).filter(z => this.P[z].human && has(z)), z = Z.length ? await this.ui.race(Z, has, k, p) : null, m = z !== null && has(z);
      if (m) { this.pull(z, m); this.T[k].push(m); await this.ui.sameDone(z, m, k); return }
    }
    for (const z of this.order(p).sort((a, b) => !!this.P[b].human - !!this.P[a].human)) {
      const m = this.P[z].hand.find(y => y.name === c.name); if (!m || this.P[z].hand.length < 2) continue;
      if (this.P[z].human ? !this.shared && !this.net && await (await this.who(z)).same(m, k, p) : this.rng() < .7) { this.pull(z, m); this.T[k].push(m); await this.ui.sameDone(z, m, k); return }
    }
  }
  async shouts(p) {
    for (let q = 0; q < this.n; q++) {
      const x = this.P[q]; if (x.hand.length !== 1) { x.shouted = x.forgot = false; continue } if (x.shouted) continue;
      if (x.human && this.net) { if (x.forgot) continue; if (q !== p || !x.two) { x.shouted = true; await this.ui.shouted(q) } else { x.forgot = true; await this.ui.forgot(q) } } // the others may catch him now, until he shouts or it is his turn again
      else if (x.human) { if (q !== p || !x.two) { x.shouted = true; await this.ui.shouted(q) } else { await this.ui.caughtYou(this.others(q)[0]); await this.draw(q, 2, 'forgot to shout Kachumbar') } }
      else if (x.forgot) continue; else if (this.rng() < .85) { x.shouted = true; await this.ui.shouted(q) } else { x.forgot = true; await this.ui.forgot(q) }
    }
  }
  shout(q) { const x = this.P[q]; if (x.hand.length > 2 || x.shouted) return false; x.shouted = true; x.forgot = false; return true }
  caught(q) { const x = this.P[q]; if (!x.forgot || x.hand.length !== 1) return null; x.forgot = false; return this.take(q, 2) }
  async blind(p) {
    const me = this.P[p]; await this.ui.dark(p, true); const c = me.human ? await (await this.who(p)).pickBlind(this.shuffle(me.hand.slice())) : this.one(me.hand), ks = this.where(c).filter(() => c.t !== 'P');
    await this.ui.dark(p, false, c, ks.length > 0);
    if (ks.length) { const k = me.human && ks.length > 1 ? await (await this.who(p)).pickThali(`${c.name} fits! Where does it go?`, ks) : ks[0]; await this.serve(p, c, k, {n: 0}) } else await this.draw(p, 1, 'Light Gayi');
  }

  // powers
  async power(p, c, k) {
    this.pull(p, c); this.P[p].st.power++;
    if (c.name === 'Tadka') { this.T[k].push({id: c.id, t: 'W', name: 'Tadka', d: c.d, real: c}); await this.ui.power(p, c, k); return }
    if (c.name !== 'Chipkali' && c.name !== 'Soan Papdi') this.used.push(c);
    await this.ui.power(p, c); let n = c.name; const nx = this.next(p);
    if (n === 'Chhotu') { if (!this.last) { await this.ui.note('No power to copy yet. The next player takes one card.', p); if (!await this.hit(nx, p, n)) await this.draw(nx, 1, n, p); return } n = this.last; await this.ui.note(`Chhotu copies ${n}!`, p) } else this.last = n;
    await this[n.replace(/[^A-Za-z]/g, '')](p, c, nx);
  }
  async hit(z, src, n) {
    const h = this.P[z].hand, m = h.find(c => c.name === 'Nimbu Mirchi'); if (!m || h.length < 2 || z === src || (this.papa !== null && this.papa !== z)) return false;
    if (this.P[z].human && !await (await this.who(z)).shield(src, n, m)) return false;
    this.pull(z, m); this.used.push(m); await this.ui.power(z, m, null, src); await this.draw(src, 1, 'Nimbu Mirchi', z); return true;
  }
  async target(p, title) { const o = this.others(p); return o.length === 1 ? o[0] : this.P[p].human ? await (await this.who(p)).pickPlayer(title, o) : this.low(p) }
  async Mummy(p, c, nx) { if (!await this.hit(nx, p, 'Mummy')) await this.draw(nx, 2, 'Mummy', p) }
  async Dadi(p) {
    const o = this.others(p), m = Math.min(...o.map(q => this.P[q].hand.length)), t = o.filter(q => this.P[q].hand.length === m), z = t.length > 1 && this.P[p].human ? await (await this.who(p)).pickPlayer('A tie for the thinnest. Who eats?', t) : this.one(t);
    if (!await this.hit(z, p, 'Dadi')) await this.draw(z, 2, 'Dadi', p);
  }
  async Papa(p) { this.papa = p; await this.ui.state() }
  // one card of the own tiffin is gone, nobody chooses which. The last card has to be served
  async digest(p) {
    const h = this.P[p].hand; if (h.length < 2) { await this.ui.note('The last card is never digested. It has to be served.', p); return }
    const c = this.pull(p, this.one(h)); this.used.push(c); await this.ui.digested(p, c);
  }
  async HazmaGoli(p) { await this.digest(p) }
  async Saunf(p) { await this.digest(p) }
  async PadosiAunty(p) {
    const z = await this.target(p, 'Whose card will you pull?'); if (await this.hit(z, p, 'Padosi Aunty')) return;
    const g = this.P[p].human ? await (await this.who(p)).pickHidden(z, this.shuffle(this.P[z].hand.slice())) : this.one(this.P[z].hand); this.pull(z, g); this.give(p, g); await this.ui.moved(z, p, g);
    const c = this.P[p].human ? await (await this.who(p)).pickCard(`You pulled ${g.name}. Which card do you give back?`, () => true) : this.shed(p); this.pull(p, c); this.give(z, c); await this.ui.moved(p, z, c);
  }
  async DamaadJi(p) {
    for (let i = 0; i < 3 && this.P[p].hand.length; i++) {
      const o = this.food(p).filter(c => this.where(c).length); if (!o.length) { if (!i) await this.ui.note('No dish fits right now.', p); break }
      let c, k; if (this.P[p].human) { const a = await (await this.who(p)).pickServe(`VIP service: dish ${i + 1} of 3`, c => this.where(c), 'That is enough'); if (!a) break; ({c, k} = a) } else ({c, k} = this.bot(p, {step: 'bonus', last: true}));
      if (!c) break; await this.serve(p, c, k, null);
    }
  }
  async GasKhatam(p) { this.gas = p; await this.ui.state() }
  async LightGayi(p, c, nx) { if (!await this.hit(nx, p, 'Light Gayi')) { this.P[nx].blind = true; await this.ui.state() } }
  async Mehmaan() {
    const out = [], ask = async z => { const n = Math.min(2, this.P[z].hand.length); if (this.P[z].human) out[z] = await (await this.who(z)).pickCards(`Pick ${n === 1 ? 'one card' : 'two cards'} for ${this.P[(z + 1) % this.n].name}`, n) };
    if (this.net) await Promise.all(this.P.map((_, z) => ask(z))); else for (let z = 0; z < this.n; z++) await ask(z);
    for (let z = 0; z < this.n; z++) if (out[z]) out[z].forEach(c => this.pull(z, c)); else { out[z] = []; for (let i = Math.min(2, this.P[z].hand.length); i > 0; i--) { const c = this.shed(z); this.pull(z, c); out[z].push(c) } }
    for (let z = 0; z < this.n; z++) this.give((z + 1) % this.n, ...out[z]); await this.ui.passed(out);
  }
  async Vrat(p, c, nx) { if (!await this.hit(nx, p, 'Vrat')) { this.P[nx].skip++; await this.ui.state() } }
  async DoodhUbla(p) {
    const ks = [0, 1, 2].filter(k => this.T[k].length && !this.liz[k]); if (!ks.length) return; const mine = k => this.food(p).filter(c => this.fits(c, k)).length;
    const k = this.P[p].human ? await (await this.who(p)).pickThali('Over which thali does the milk spill?', ks) : ks.sort((a, b) => mine(a) - mine(b))[0]; await this.ui.spill(k); this.wipe(k); await this.ui.cleared(k);
  }
  async NamakZyada(p, c, nx) {
    const ks = [0, 1, 2].filter(k => this.T[k].length && !this.liz[k]); if (!ks.length) return;
    const k = this.P[p].human ? await (await this.who(p)).pickThali(`Which thali is too salty? ${this.P[nx].name} takes its top card.`, ks) : this.one(ks); if (await this.hit(nx, p, 'Namak Zyada')) return;
    const x = this.real(this.T[k].pop()); this.give(nx, x); await this.ui.moved(null, nx, x, k); await this.draw(nx, 1, 'Namak Zyada', p);
  }
  async Chipkali(p, c) {
    const free = [0, 1, 2].filter(k => !this.liz[k]), own = c.name === 'Chipkali'; if (!free.length) { if (own) this.used.push(c); return } const mine = k => this.food(p).filter(c => this.fits(c, k)).length;
    const k = this.P[p].human ? await (await this.who(p)).pickThali('Which thali does the chipkali sit on?', free) : free.sort((a, b) => mine(a) - mine(b))[0]; this.liz[k] = {by: p, card: own ? c : null}; await this.ui.lizard(k);
  }
  async MereGharMein(p) {
    const F = this.food(p).filter(c => this.open(c).length); if (!F.length) { await this.ui.note('No food card to serve.', p); return }
    let c, k; if (this.P[p].human) ({c, k} = await (await this.who(p)).pickServe('In your house, everything goes with everything. Serve any food card, anywhere.', c => c.t === 'P' ? [] : this.open(c), null, true));
    else { const o = F.filter(c => !this.where(c).length); c = this.worst(p, o.length ? o : F); k = this.one(this.open(c)) } await this.serve(p, c, k, null);
  }
  async UltaTawa(p) { this.dir = -this.dir; if (this.n === 2) this.again = true; await this.ui.state() }
  async DabbaBadlo(p) { const z = await this.target(p, 'Whose dabba do you want?'); if (await this.hit(z, p, 'Dabba Badlo')) return; const a = this.P[p], b = this.P[z];[a.hand, b.hand] = [b.hand, a.hand]; a.shouted = b.shouted = a.forgot = b.forgot = false; await this.ui.swapped(p, z) }
  async DhaniyaFree(p) {
    if (this.P[p].hand.length < 2) { await this.ui.note('Your last card cannot be given away.', p); return }
    const c = this.P[p].human ? await (await this.who(p)).pickCard('Which card do you give away?', () => true) : this.shed(p), z = await this.target(p, `Who gets ${c.name}?`); if (await this.hit(z, p, 'Dhaniya Free')) return; this.pull(p, c); this.give(z, c); await this.ui.moved(p, z, c);
  }
  async SoanPapdi(p, c) {
    const z = await this.target(p, 'Who gets the Soan Papdi?'), own = c.name === 'Soan Papdi'; if (await this.hit(z, p, 'Soan Papdi')) { if (own) this.used.push(c); return }
    if (own) { c.trips = (c.trips || 0) + 1; if (c.trips > 2) { c.trips = 0; this.used.push(c); await this.ui.note('The box is empty after three gifts. It goes away.', p) } else { this.give(z, c); await this.ui.moved(p, z, c) } } if (this.P[p].hand.length < 2) return;
    const x = this.P[p].human ? await (await this.who(p)).pickCard(`Which card goes with the box to ${this.P[z].name}?`, () => true) : this.shed(p); this.pull(p, x); this.give(z, x); await this.ui.moved(p, z, x);
  }
  async IceCreamDabba(p) {
    const me = this.P[p], F = this.food(p), names = k => this.data.food.filter(f => f.t !== 'M' && this.fits(f, k)), ks = [0, 1, 2].filter(k => !this.liz[k] && names(k).length); if (!F.length || me.hand.length < 2 || !ks.length) { await this.ui.note('No card to hide. Nothing happens.', p); return }
    let c, k, say; if (me.human) { ({c, k} = await (await this.who(p)).pickServe('Which food card goes into the box, and on which thali?', c => c.t === 'P' ? [] : ks, null, true)); say = await (await this.who(p)).pickName(names(k), c) }
    else { const o = []; for (const c of F) for (const k of this.where(c)) if (c.t !== 'M') o.push([c, k]); if (o.length && this.rng() < .45) { [c, k] = this.one(o); say = c.d } else { c = this.shed(p, true); k = this.one(ks); say = this.one(names(k)) } }
    const box = {id: c.id, t: say.t, name: say.name, d: say, real: c, down: true}; this.pull(p, c); this.T[k].push(box); await this.ui.hidden(p, box, k);
    for (const z of this.order(p)) {
      if (!(this.P[z].human ? await (await this.who(z)).doubt(p, say) : this.rng() < (me.hand.length < 3 ? .6 : .35))) { if (!this.P[z].human) await this.ui.note('Okay, I believe you.', z); continue }
      const lie = c.name !== say.name; box.down = false; if (lie) Object.assign(box, {t: c.t, name: c.name, d: c.d}); await this.ui.opened(z, p, box, k, lie);
      if (lie) { this.T[k].splice(this.T[k].indexOf(box), 1); this.give(p, c); await this.ui.moved(null, p, c, k); await this.draw(p, 2, 'caught lying', z) } else { this.T[k][this.T[k].indexOf(box)] = c; await this.draw(z, 2, 'wrong doubt', p) } return;
    }
    await this.ui.note('Nobody opened it. It stays.', p);
  }
  async KalkaKhaana(p) {
    const ks = [0, 1, 2].filter(k => this.T[k].length && !this.liz[k]), n = Math.min(2, this.food(p).length, this.P[p].hand.length - 1); if (!ks.length || n < 1) { await this.ui.note('Nothing to hide away.', p); return }
    let C, k; if (this.P[p].human) { C = await (await this.who(p)).pickCards(`Pick up to ${n === 1 ? 'one food card' : 'two food cards'} to hide under a thali`, n, c => c.t !== 'P', true); if (!C.length) return; k = ks.length > 1 ? await (await this.who(p)).pickThali('Under which thali?', ks) : ks[0] }
    else { C = []; const F = this.food(p); for (let i = 0; i < n; i++) { const c = this.worst(p, F); F.splice(F.indexOf(c), 1); C.push(c) } k = this.one(ks) }
    for (const c of C) { this.pull(p, c); this.T[k].unshift(c) } await this.ui.tucked(p, k, C);
  }
  async Mixie(p) {
    const all = this.P.map((_, i) => i); let a, b; if (this.n === 2) [a, b] = all; else if (this.P[p].human) { a = await (await this.who(p)).pickPlayer('Mixie: whose cards go in first?', all); b = await (await this.who(p)).pickPlayer('And who else?', all.filter(x => x !== a)) }
    else { const s = all.filter(x => x !== p).sort((x, y) => this.P[x].hand.length - this.P[y].hand.length); [a, b] = this.P[p].hand.length > this.P[s[0]].hand.length + 1 ? [p, s[0]] : [s[0], s[s.length - 1]] }
    if (this.P[a].hand.length < this.P[b].hand.length) [a, b] = [b, a]; const m = this.shuffle(this.P[a].hand.concat(this.P[b].hand)), h = Math.ceil(m.length / 2); this.P[a].hand = m.slice(0, h); this.P[b].hand = m.slice(h); for (const x of [a, b]) this.P[x].shouted = this.P[x].forgot = false; await this.ui.swapped(a, b, true);
  }
  async round1(p, title, pick, skip) { // everyone serves one, starting with p. Nobody but p can finish here.
    for (const z of [p, ...this.order(p)]) {
      const o = this.food(z).filter(c => pick(c).length); if (!o.length || (z !== p && this.P[z].hand.length < 2)) continue;
      let c, k; if (this.P[z].human) { const a = await (await this.who(z)).pickServe(title, c => c.t === 'P' ? [] : pick(c), skip); if (!a) continue; ({c, k} = a) } else { await this.ui.think(z); c = this.worst(z, o); k = this.one(pick(c)) } await this.serve(z, c, k, null);
    }
  }
  async Buffet(p) { await this.round1(p, 'Buffet! Serve one card that fits.', c => this.where(c), 'Nothing for me') }
  async Baarish(p) { await this.round1(p, 'Baarish! Serve one snack or drink on any thali, fit or no fit.', c => 'NQ'.includes(c.t) ? this.open(c) : [], 'Not now') }

  // how the computer players think. They see only their own cards, the thalis and how many cards the others hold.
  worst(p, F) { const n = {}; this.P[p].hand.forEach(c => n[c.t] = (n[c.t] || 0) + 1); const v = c => n[c.t] - (c.t === 'M' ? 1 : 0) - this.where(c).length * 1.2 - (c.name === 'Kachumbar' ? 3 : 0) + this.rng() * .3; return F.map(c => [v(c), c]).sort((a, b) => b[0] - a[0])[0][1] }
  shed(p, foodOnly) { const h = this.P[p].hand, W = h.filter(c => c.t === 'P'); if (!foodOnly && W.length && h.length < 6) return W.find(c => c.name === 'Nimbu Mirchi') || this.one(W); const F = this.food(p); return F.length ? this.worst(p, F) : this.one(h) }
  bot(p, ctx) {
    const me = this.P[p], h = me.hand, O = []; for (const c of h) for (const k of this.can(p, c, ctx)) O.push(k < 0 || c.t === 'P' ? {type: 'power', c, k: k < 0 ? undefined : k} : {type: 'serve', c, k});
    if (!O.length) {
      const ks = this.washable(p, ctx); if (ks.length && !(me.easy && this.rng() < me.easy)) return {type: 'wash', k: ks.sort((a, b) => this.T[a].length - this.T[b].length + (this.top(a)?.t === 'Q') * 9 - (this.top(b)?.t === 'Q') * 9)[0]};
      return {type: ctx.canDraw ? 'draw' : 'pass'};
    } if (me.easy && this.rng() < me.easy) return this.one(O);
    const F = this.food(p), W = h.length - F.length, min = Math.min(99, ...this.others(p).map(q => this.P[q].hand.length)), cnt = {}; h.forEach(c => cnt[c.t] = (cnt[c.t] || 0) + 1);
    const score = ({c, k}) => {
      let s = this.rng() * .2;
      if (c.t === 'P') {
        s += W * .3 + (min <= 2 ? 3 : .2) + (h.length <= 4 ? 1.6 : 0); const n = c.name;
        if (n === 'Dabba Badlo') s += (h.length - 1 - min) * 2 - 1; if (n === 'Kal ka Khaana' || n === 'Damaad Ji') s += n === 'Damaad Ji' ? F.filter(c => this.where(c).length).length - .5 : 4; if (n === 'Mixie') s += (h.length - 1 - min) * .8 - .6; if (n === 'Mere Ghar Mein') s += F.length === 1 ? 9 : 1.5; if (n === 'Soan Papdi') s += 2; if (n === 'Hazma Goli' || n === 'Saunf') s += h.length > 2 ? 3.2 : 0; if (n === 'Doodh Ubla') s -= .5;
      } else {
        const t = this.T[k], x = this.top(k), J = x && x.t !== 'W' && this.jodi(c, x); s += (cnt[c.t] || 0) * .15 + (J ? 5 : 0) + 1.2 / Math.max(1, this.where(c).length); if (c.name === 'Kachumbar') s -= ctx.step === 'side' ? 0 : 1.2;
        if (c.t === 'M') s += this.full(k) ? 8 : 2; else { const after = {name: c.name, t: c.t}; for (const y of h) if (y !== c && y.t !== 'P') { if (this.pair(y, after)) s += .25; if (J && this.jodi(y, after)) s += 2.5; if (DISH.includes(c.t) && y.t === 'X' && this.pair(y, after)) s += 1.4 } if (this.kinds(t.concat(c)) >= 3 && !this.full(k)) s += cnt.M ? 1.2 : -.5 }
        if (W && F.length === 1 && !J) s -= 6; if (START.includes(c.t) && F.filter(y => START.includes(y.t)).length === 1 && F.length > 1 && !J) s -= 1.5;
        if (F.length === 2 && !W && ctx.step !== 'side') { const o = F.find(y => y !== c); if (START.includes(o.t) || J && this.jodi(o, c)) s += 2 }
      } return s;
    };
    const best = O.map(a => [score(a), a]).sort((a, b) => b[0] - a[0])[0]; return ctx.step !== 'free' && !ctx.last && best[0] < -2 ? {type: 'pass'} : best[1];
  }

  // keeping a game for later
  pack() { const c = x => x.real ? {i: x.real.id, n: x.t === 'W' ? null : x.name, d: x.down} : x.id; return JSON.stringify({v: 8, pw: this.usePowers, round: this.round, rounds: this.rounds, now: this.now, dir: this.dir, turns: this.turns, gas: this.gas, papa: this.papa, last: this.last, again: this.again, deck: this.deck.map(c), used: this.used.map(c), aside: this.aside.map(c), T: this.T.map(t => t.map(c)), liz: this.liz.map(l => l && {by: l.by, c: l.card && l.card.id}), P: this.P.map(p => ({...p, hand: p.hand.map(c)}))}) }
  static unpack(s, data, ui) {
    const o = JSON.parse(s); if (o.v !== 8) return null; const g = new Game({data, ui, players: o.P, powers: o.pw, rounds: o.rounds}), c = x => { if (typeof x === 'number') return g.byId[x]; const r = g.byId[x.i]; if (!x.n) return {id: r.id, t: 'W', name: 'Tadka', d: r.d, real: r}; const f = data.food.find(f => f.name === x.n); return {id: r.id, t: f.t, name: f.name, d: f, real: r, down: x.d} };
    for (const k of ['round', 'now', 'dir', 'turns', 'gas', 'papa', 'last', 'again']) g[k] = o[k]; g.deck = o.deck.map(c); g.used = o.used.map(c); g.aside = o.aside.map(c); g.T = o.T.map(t => t.map(c)); g.liz = o.liz.map(l => l && {by: l.by, card: l.c ? g.byId[l.c] : null}); g.P = o.P.map(p => ({...p, hand: p.hand.map(c)})); return g.count() === g.all.length ? g : null;
  }
}
root.Game = Game;
})(typeof window === 'undefined' ? module.exports : window);
