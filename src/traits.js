'use strict';
// ============================================================
//  Trait-System
//  3 Plätze. Traits bekommt man beim Weisen in Kirihara: Man zahlt Mon (Geld),
//  er legt 3 Karten hin, man nimmt eine davon. Die 4 legendären Traits
//  (Garuda, Oni-Beben, Kitsune, Leigong) liegen weiter in Truhen.
//  Werte in m: Prozent, wenn nicht anders angegeben.
// ============================================================

const TRAIT_SLOTS_N = 3;
const TIERS = {
  g: { name: 'Gewöhnlich', col: '#c8b8a0', w: 60 },
  s: { name: 'Selten', col: '#6fb6ff', w: 30 },
  e: { name: 'Episch', col: '#c98aff', w: 10 },
  l: { name: 'Legendär', col: '#ffb347', w: 0 },
};
const SAGE = 'Weiser Sōen';
const SAGE_LOOK = { skin: '#d9a477', hair: '#f0ece4', outfit: '#4a2f5f', accent: '#e8b43a', weapon: 'bo' };
const SAGE_X = 1100;

// die alten vier sind legendär
for (const T of TRAITS) T.tier = 'l';

const NEW_TRAITS = [
  // ---------- gewöhnlich ----------
  ['scharf', 'Geschärfte Klinge', 'g', '#d0d0d8', { dmg: 5 }, '+5 % Schaden.'],
  ['eisenhaut', 'Eiserne Haut', 'g', '#8a8a9a', { def: 5 }, 'Du nimmst 5 % weniger Schaden.'],
  ['zaeh', 'Zähigkeit', 'g', '#e0503a', { hp: 10 }, '+10 maximales Leben.'],
  ['flink', 'Flinke Füße', 'g', '#7fd6c8', { run: 6 }, '+6 % Laufgeschwindigkeit.'],
  ['feder', 'Federnder Schritt', 'g', '#a8e0ff', { jump: 6 }, '+6 % Sprunghöhe.'],
  ['atem', 'Ruhiger Atem', 'g', '#7fd1ff', { ki: 10 }, '+10 % Ki aus Treffern.'],
  ['wissbegier', 'Wissbegier', 'g', '#f2c14e', { xp: 10 }, '+10 % Erfahrung.'],
  ['geizhals', 'Geizhals', 'g', '#ffd36b', { mon: 15 }, 'Gegner lassen 15 % mehr Mon fallen.'],
  ['knoechel', 'Harte Knöchel', 'g', '#c9a24a', { 'wd.faust': 12 }, 'Wickelfäuste: +12 % Schaden.'],
  ['messer', 'Messerstecher', 'g', '#c0c8d0', { 'wd.tanto': 12 }, 'Tantō: +12 % Schaden.'],
  ['stab', 'Stabkunde', 'g', '#a07a4a', { 'wd.bo': 12 }, 'Bō-Stab: +12 % Schaden.'],
  ['schwertschule', 'Schwertschule', 'g', '#9fd8ff', { 'wd.jian': 12 }, 'Jian: +12 % Schaden.'],
  ['keule', 'Keulenschwinger', 'g', '#8a5a34', { 'wd.kanabo': 12 }, 'Kanabō: +12 % Schaden.'],
  ['hellebarde', 'Hellebardier', 'g', '#c8372d', { 'wd.guandao': 12 }, 'Guandao: +12 % Schaden.'],
  ['kappajaeger', 'Kappa-Jäger', 'g', '#4f9a7a', { 'vs.kappa': 20 }, '+20 % Schaden gegen Kappas.'],
  ['geisterbann', 'Geisterbann', 'g', '#b8a8c8', { 'vs.gaki': 20 }, '+20 % Schaden gegen Gaki.'],
  ['onitoeter', 'Oni-Schlächter', 'g', '#d9473b', { 'vs.oni': 20 }, '+20 % Schaden gegen Oni.'],
  ['blitzableiter', 'Blitzableiter', 'g', '#e8d44d', { 'vs.raiju': 20 }, '+20 % Schaden gegen Raijū.'],
  ['laternen', 'Laternenlöscher', 'g', '#7af0ff', { 'vs.onibi': 20 }, '+20 % Schaden gegen Irrlichter.'],
  ['stierbaendiger', 'Stierbändiger', 'g', '#8a4a3a', { 'vs.gozu': 20, 'vs.mezu': 20 }, '+20 % Schaden gegen Gozu und Mezu.'],
  ['luftakrobat', 'Luftakrobat', 'g', '#a8e0ff', { air: 8 }, '+8 % Schaden in der Luft.'],
  ['aufwaerts', 'Aufwärtshaken', 'g', '#ffb347', { launch: 15 }, 'Hochschleudern (Uppercut, Himmelswurf): +15 % Schaden.'],
  ['wucht', 'Wucht von oben', 'g', '#a08a72', { slam: 15 }, 'Downslam und Sturz: +15 % Schaden.'],
  ['kraftwurf', 'Kraftwurf', 'g', '#c9b9a6', { throw: 25 }, 'Würfe und geworfene Gegner: +25 % Schaden.'],
  ['kraeuter', 'Kräuterkunde', 'g', '#7dff9a', { heal: 1 }, 'Jeder Sieg heilt 1 Leben.'],
  ['meditation', 'Meditation', 'g', '#8fa3ff', { kiCost: 10 }, 'Techniken kosten 10 % weniger Ki.'],
  ['schwung', 'Schwung', 'g', '#ffe27a', { comboTime: 30 }, 'Deine Kombo reißt 30 % später ab.'],
  ['ersterschlag', 'Erster Schlag', 'g', '#ffffff', { first: 20 }, '+20 % Schaden gegen unverletzte Gegner.'],
  ['scharfesauge', 'Scharfes Auge', 'g', '#ffd54a', { crit: 5 }, '5 % Chance auf kritische Treffer (+50 % Schaden).'],
  ['windschritt', 'Windschritt', 'g', '#c8f0e0', { dash: 10 }, 'Dash 10 % weiter.'],
  ['glueckspilz', 'Glückspilz', 'g', '#ffd36b', { chestMon: 60 }, 'Truhen enthalten zusätzlich 60 Mon.'],
  ['wachsam', 'Wachsam', 'g', '#fff6c0', { parry: 2 }, 'Parade-Fenster 2 Bilder länger.'],
  ['kampfgeist', 'Kampfgeist', 'g', '#7fd1ff', { kiKill: 5 }, 'Jeder Sieg gibt 5 Ki.'],
  ['feilscher', 'Feilscher', 'g', '#e8b43a', { price: 15 }, 'Der Weise verlangt 15 % weniger.'],
  // ---------- selten ----------
  ['berserker', 'Berserker', 's', '#ff3b3b', { low: 25 }, '+25 % Schaden, solange du unter 35 % Leben hast.'],
  ['vollkraft', 'Vollkraft', 's', '#7dff9a', { full: 12 }, '+12 % Schaden bei vollem Leben.'],
  ['kettenmeister', 'Kettenmeister', 's', '#ffe27a', { combo: 4 }, 'Je 10 Treffer in der Kombo +4 % Schaden (bis +20 %).'],
  ['praezision', 'Tödliche Präzision', 's', '#ffd54a', { crit: 10, critd: 25 }, '10 % kritische Treffer, die 75 % mehr Schaden machen.'],
  ['blutdurst', 'Blutdurst', 's', '#a8304a', { leech: 10 }, 'Jeder Treffer heilt mit 10 % Chance 1 Leben.'],
  ['dornenpanzer', 'Dornenpanzer', 's', '#6a8a3a', { thorns: 6 }, 'Wer dich trifft, nimmt 6 Schaden.'],
  ['schattenhaft', 'Schattenhaft', 's', '#4a3a6a', { dodge: 8 }, '8 % Chance, einem Treffer ganz auszuweichen.'],
  ['konterkunst', 'Konterkunst', 's', '#ffd36b', { counter: 30, parry: 2 }, 'Konter nach einer Parade +30 % stärker, Parade-Fenster länger.'],
  ['lebensquell', 'Lebensquell', 's', '#7dff9a', { regen: 1 }, 'Alle 3 Sekunden 1 Leben zurück.'],
  ['baerenkraft', 'Kraft des Bären', 's', '#8a5a34', { lightW: 1 }, 'Deine Waffe zählt eine Gewichtsstufe leichter.'],
  ['leichtgepaeck', 'Leichtes Gepäck', 's', '#c8f0e0', { lightA: 1 }, 'Deine Rüstung zählt eine Gewichtsstufe leichter.'],
  ['kifokus', 'Ki-Fokus', 's', '#8fa3ff', { tech: 15 }, 'Techniken aus Skill-Trees: +15 % Schaden.'],
  ['riesentoeter', 'Riesentöter', 's', '#c8372d', { boss: 15, poise: 25 }, '+15 % Schaden gegen Bosse, ihre Haltung bricht schneller.'],
  ['nachhall', 'Nachhall', 's', '#ffffff', { iframes: 25 }, 'Nach einem Treffer länger unverwundbar.'],
  ['nebelschritt', 'Nebelschritt', 's', '#c8d8d0', { dashIF: 6 }, 'Beim Dash länger unverwundbar.'],
  ['spiegelgeist', 'Spiegelgeist', 's', '#fff6c0', { parryKi: 15, parryHeal: 4 }, 'Paraden geben 15 Ki und heilen 4 Leben.'],
  ['erschuetterung', 'Erschütterung', 's', '#a08a72', { stun: 25 }, 'Gegner taumeln 25 % länger.'],
  ['rammbock', 'Rammbock', 's', '#6a5a4a', { kb: 35 }, 'Deine Treffer stoßen 35 % weiter.'],
  ['pfirsichsegen', 'Pfirsichsegen', 's', '#ff9ac0', { hp: 25 }, '+25 maximales Leben.'],
  ['lamellenhaut', 'Lamellenhaut', 's', '#a88c4e', { def: 10 }, 'Du nimmst 10 % weniger Schaden.'],
  ['schnellehaende', 'Schnelle Hände', 's', '#ffe29a', { atk: 8 }, 'Angriffe 8 % schneller.'],
  ['altweisheit', 'Weisheit der Alten', 's', '#f2c14e', { xp: 25 }, '+25 % Erfahrung.'],
  ['goldhand', 'Goldene Hand', 's', '#ffd36b', { mon: 40 }, 'Gegner lassen 40 % mehr Mon fallen.'],
  ['giftklinge', 'Giftklinge', 's', '#7dff9a', { 'sp.tanto': 1 }, 'Tantō: Jeder 4. Treffer macht doppelten Schaden.'],
  ['wolkenstab', 'Wolkenstab', 's', '#a8e0ff', { 'sp.bo': 1 }, 'Bō-Stab: Hochgeschleuderte Gegner schweben länger.'],
  ['schwertgeist', 'Schwertgeist', 's', '#9fd8ff', { 'sp.jian': 1 }, 'Jian: +15 % Chance auf kritische Treffer.'],
  ['erdbrecher', 'Erdbrecher', 's', '#8a5a34', { 'sp.kanabo': 1 }, 'Kanabō: Bosse verlieren doppelt so schnell ihre Haltung.'],
  ['drachenarm', 'Drachenarm', 's', '#c8372d', { 'sp.guandao': 1 }, 'Guandao: +8 Reichweite, Treffer stoßen weiter.'],
  ['innereflamme', 'Innere Flamme', 's', '#ff7a2a', { 'sp.faust': 1 }, 'Wickelfäuste: Treffer geben 50 % mehr Ki.'],
  // ---------- episch ----------
  ['wolkenlaeufer', 'Wolkenläufer', 'e', '#ffffff', { airJumps: 1 }, 'Ein zusätzlicher Sprung in der Luft.'],
  ['phoenix', 'Phönixfeder', 'e', '#ff7a2a', { revive: 1 }, 'Einmal pro Rast: Statt zu fallen, stehst du mit 40 % Leben wieder auf.'],
  ['drachenblut', 'Drachenblut', 'e', '#d8402a', { dmg: 12, hp: 15 }, '+12 % Schaden und +15 maximales Leben.'],
  ['unerschoepflich', 'Unerschöpflich', 'e', '#7fd1ff', { ki: 30, kiCost: 20 }, '+30 % Ki, Techniken 20 % billiger.'],
  ['geisterkoerper', 'Geisterkörper', 'e', '#c9b4ff', { dodge: 15, dashIF: 4 }, '15 % Ausweichen, längere Unverwundbarkeit beim Dash.'],
  ['vampirzahn', 'Vampirzahn', 'e', '#a8304a', { heal: 3, leech: 15 }, 'Siege heilen 3, Treffer heilen mit 15 % Chance 1.'],
  ['titan', 'Titanenkraft', 'e', '#c8ccd4', { lightA: 1, lightW: 1, kbIn: 30 }, 'Waffe und Rüstung zählen eine Stufe leichter, du stehst fester.'],
  ['waffenmeister', 'Waffenmeister', 'e', '#e8b43a', { dmg: 8, atk: 10 }, '+8 % Schaden, Angriffe 10 % schneller.'],
];
for (const [id, name, tier, col, m, desc] of NEW_TRAITS) TRAITS.push({ id, name, tier, col, m, desc });

const Traits = {
  m: {}, reviveReady: true,
  get(k) { return this.m[k] || 0; },
  // nach jeder Änderung der ausgerüsteten Traits
  // Traits + Werte der Ausrüstung (Waffe, Rüstung, Talisman, Relikt)
  refresh(look) {
    const m = {}, add = o => { if (o && o.m) for (const k in o.m) m[k] = (m[k] || 0) + o.m[k]; };
    for (const id of G.traits) add(TRAITS.find(t => t.id === id));
    const L = look || (G.player && G.player.look);
    if (L && typeof WEAPONS !== 'undefined') {
      add(WEAPONS.find(x => x.id === L.weapon)); add(ARMORS.find(x => x.id === L.armor));
      if (typeof TALISMANS !== 'undefined') { add(TALISMANS.find(x => x.id === L.talisman)); add(RELICS.find(x => x.id === L.relic)); }
    }
    this.m = m;
  },
  has(id) { return !!Save.data && Save.has('traits', id); },
  owned() { return TRAITS.filter(T => this.has(T.id)); },
  equip(id) {
    const S = Save.data; if (!S || !this.has(id) || S.traits.includes(id)) return;
    if (S.traits.length >= TRAIT_SLOTS_N) return;
    S.traits.push(id); this.apply();
  },
  unequip(id) { const S = Save.data; S.traits = S.traits.filter(t => t !== id); this.apply(); },
  apply() {
    G.traits = Save.data.traits.slice(); this.refresh();
    const P = G.player, frac = P.maxHp ? P.hp / P.maxHp : 1;
    P.refreshStats(); P.hp = Math.max(1, Math.round(P.maxHp * frac));
    Save.write();
  },

  // ---------- Mon (Geld) ----------
  get mon() { return (Save.data && Save.data.mon) || 0; },
  addMon(n, x, y) {
    if (!Save.data || !n) return;
    Save.data.mon = this.mon + Math.round(n);
    this.monT = 90;
    if (x !== undefined) FX.burst(x, y, ['#ffd36b', '#e8b43a', '#fff2b0'], Math.min(8, 2 + (n >> 2)), 1.6, 1, 22, 0.08);
  },
  killMon(e) {
    const base = Math.max(2, Math.round((ENEMY_XP[e.kind] || 10) * 0.6 * (0.8 + Math.random() * 0.4)));
    return base * (1 + this.get('mon') / 100);
  },

  // ---------- im Kampf ----------
  // Schaden eines Treffers anpassen (alle Treffer des Spielers laufen durch hitEnemy)
  hit(e, h) {
    const P = G.player; if (!P) return h;
    const g = k => this.get(k), wpn = wBase(P.look.weapon);
    let pct = g('dmg') + g('wd.' + wpn) + (Items.rageT > 0 ? 25 : 0);
    if (!P.onGround) pct += g('air');
    if (h.launch) pct += g('launch');
    if (h.name === 'Downslam' || h.name === 'Sturz') pct += g('slam');
    if (h.name === 'Wurf' || h.name === 'Zurückgeworfen' || h.name === 'Geschoss') pct += g('throw');
    if (h.tech) pct += g('tech');
    if (e.kind) pct += g('vs.' + e.kind);
    if (e.boss) pct += g('boss');
    pct += Math.min(5, Math.floor(Combo.count / 10)) * g('combo');
    if (P.hp < P.maxHp * 0.35) pct += g('low');
    if (P.hp >= P.maxHp) pct += g('full');
    if (e.hp >= e.maxHp) pct += g('first');
    let mult = 1 + pct / 100, crit = false;
    const cc = g('crit') + (wpn === 'jian' && g('sp.jian') ? 15 : 0);
    if (cc && Math.random() * 100 < cc) { crit = true; mult *= 1.5 + g('critd') / 100; }
    if (wpn === 'tanto' && g('sp.tanto') && !h.tech) { this.stab = (this.stab || 0) + 1; if (this.stab % 4 === 0) { mult *= 2; crit = true; } }
    if (mult === 1 && !g('kb') && !g('stun') && !(wpn === 'guandao' && g('sp.guandao'))) return h;
    const kb = 1 + g('kb') / 100 + (wpn === 'guandao' && g('sp.guandao') ? 0.4 : 0);
    const out = Object.assign({}, h, { dmg: Math.max(1, Math.round(h.dmg * mult)), kx: h.kx * kb, stun: Math.round((h.stun || 0) * (1 + g('stun') / 100)) });
    if (crit) out.crit = true;
    return out;
  },
  afterHit(e, h) {
    const P = G.player, g = k => this.get(k);
    if (h.launch && wBase(P.look.weapon) === 'bo' && g('sp.bo')) e.float = Math.max(e.float || 0, 50);
    if (g('leech') && P.hp > 0 && P.hp < P.maxHp && Math.random() * 100 < g('leech')) { P.hp = Math.min(P.maxHp, P.hp + 1); FX.num(P.x, P.y - 52, '+1', '#7dff9a'); }
    if (h.crit) FX.num(e.x, e.y - e.h - 18, 'KRITISCH', '#ffd54a');
  },
  poiseMul() { return 1 + this.get('poise') / 100 + (wBase(G.player.look.weapon) === 'kanabo' && this.get('sp.kanabo') ? 1 : 0); },
  kiHitMul() { return 1 + this.get('ki') / 100 + (wBase(G.player.look.weapon) === 'faust' && this.get('sp.faust') ? 0.5 : 0); },
  onKill(e) {
    const P = G.player; if (!P || P.hp <= 0 || e.dummy) return;
    if (this.get('heal')) { P.hp = Math.min(P.maxHp, P.hp + this.get('heal')); }
    if (this.get('kiKill')) P.ki = Math.min(KI_MAX, P.ki + this.get('kiKill'));
    if (!G.arena && Explore.active) this.addMon(this.killMon(e), e.x, e.y - e.h / 2);
  },
  // vor dem Schaden am Spieler: true = ausgewichen
  dodge(P) {
    if (this.get('dodge') && Math.random() * 100 < this.get('dodge')) {
      P.inv = 20; FX.num(P.x, P.y - 50, 'AUSGEWICHEN', '#c9b4ff');
      FX.burst(P.x, P.y - 20, ['#c9b4ff', '#ffffff'], 8, 1.6, 1, 14, 0);
      return true;
    }
    return false;
  },
  afterHurt(P, src) {
    if (this.get('thorns') && src && src instanceof Enemy && !src.dead && !src.dying && !src.held)
      hitEnemy(src, { dmg: this.get('thorns'), kx: Math.sign(src.x - P.x) * 1.5, ky: -1.5, stun: 14, stop: 1, name: 'Dornen' }, true);
    if (this.get('iframes')) P.inv += this.get('iframes');
    Items.relicHurt(P);
  },
  tryRevive(P) {
    if (!this.get('revive') || !this.reviveReady) return false;
    this.reviveReady = false;
    P.hp = Math.round(P.maxHp * 0.4); P.inv = 120;
    G.msg = { text: 'PHÖNIXFEDER', sub: 'DU STEHST WIEDER AUF', t: 120 };
    FX.burst(P.x, P.y - 24, ['#ff7a2a', '#ffd36b', '#ffffff'], 40, 3, 2, 40, -0.05);
    return true;
  },
  tick(P) {
    Items.tick(); Titles.tick(P);
    if (this.get('regen') && P.hp > 0 && P.hp < P.maxHp && G.frame % 180 === 0) P.hp = Math.min(P.maxHp, P.hp + this.get('regen'));
  },
  // Werte in computeStats
  stats(s) {
    const g = k => this.get(k);
    s.run *= 1 + g('run') / 100; s.dash *= 1 + g('dash') / 100;
    s.jump *= 1 + g('jump') / 100; s.airJump *= 1 + g('jump') / 100;
    s.dashIF += g('dashIF'); s.airJumps += g('airJumps');
    s.atkSpeed *= 1 - Math.min(40, g('atk')) / 100;
    s.def = Math.min(0.8, s.def + g('def') / 100);
    s.maxHp = Math.round(s.maxHp * (1 + g('hpPct') / 100)) + g('hp');
    s.kb *= 1 - Math.min(80, g('kbIn')) / 100;
    if ((s.weapon.base || s.weapon.id) === 'guandao' && g('sp.guandao')) s.reach += 8;
    return s;
  },

  // ---------- der Weise ----------
  sage() {
    const S = Save.data;
    if (!S.sage) S.sage = { draws: 0, cards: null };
    return S.sage;
  },
  price() { return Math.round((80 + 40 * this.sage().draws) * (1 - this.get('price') / 100) / 5) * 5; },
  pool() { return TRAITS.filter(T => T.tier !== 'l' && !this.has(T.id)); },
  draw() {
    const Sg = this.sage(), cost = this.price();
    if (Sg.cards || this.mon < cost) return false;
    const pool = this.pool();
    if (!pool.length) return false;
    Save.data.mon -= cost; Sg.draws++;
    const cards = [];
    while (cards.length < 3 && cards.length < pool.length) {
      const left = pool.filter(T => !cards.includes(T.id));
      let r = Math.random() * left.reduce((n, T) => n + TIERS[T.tier].w, 0);
      const pick = left.find(T => (r -= TIERS[T.tier].w) < 0) || left[0];
      cards.push(pick.id);
    }
    Sg.cards = cards; Save.write();
    return true;
  },
  // Sind alle Plätze voll, muss ein angelegtes Trait (out) dem neuen weichen; es bleibt in der Sammlung.
  choose(id, out) {
    const Sg = this.sage(), S = Save.data;
    if (!Sg.cards || !Sg.cards.includes(id)) return false;
    const full = S.traits.length >= TRAIT_SLOTS_N;
    if (full && !S.traits.includes(out)) return false;
    Save.unlock('traits', id); Sg.cards = null;
    if (full) S.traits[S.traits.indexOf(out)] = id; else S.traits.push(id);
    this.apply();
    return true;
  },
};

// ---------- Fenster beim Weisen und Trait-Plätze im Charakter-Tab ----------
Object.assign(UI, {
  openSage() {
    G.mode = 'menu'; this.sagePick = null;
    this.show('pause board sage', () => this.renderSage(), () => this.resume());
  },
  traitCard(T, cls = 'tcard') {
    const c = this.el('div', cls + ' tier-' + T.tier); c.style.setProperty('--tc', T.col); c.style.setProperty('--tier', TIERS[T.tier].col);
    if (cls.includes('big')) {                       // Spielkarte: Seltenheit, Zeichen, Name, Wirkung
      const top = this.el('div', 'ctop'); top.append(this.el('i', 'gem'), this.el('span', 'ttier', TIERS[T.tier].name), this.el('i', 'gem'));
      const art = this.el('div', 'cart'); art.append(this.el('span', 'kanji', traitEmblem(T)));
      c.append(top, art, this.el('b', 'tname', T.name), this.el('i', 'crule'), this.el('span', 'tdesc', T.desc));
      for (const k of ['tl', 'tr', 'bl', 'br']) c.append(this.el('i', 'corner ' + k));
      return c;
    }
    c.append(this.el('span', 'ttier', TIERS[T.tier].name), this.el('b', 'tname', T.name), this.el('span', 'tdesc', T.desc));
    return c;
  },
  renderSage() {
    const b = this.box; b.innerHTML = '';
    const Sg = Traits.sage(), cost = Traits.price(), mon = Traits.mon, left = Traits.pool().length;
    const head = this.el('div', 'mhead'); head.append(this.el('h2', 'btitle', SAGE)); b.append(head);
    const purse = this.el('p', 'note bnote');
    purse.textContent = `Du hast ${mon} Mon · ${Traits.owned().length} von ${TRAITS.length} Traits gefunden · noch ${left} beim Weisen`;
    b.append(purse);
    const full = Save.data.traits.length >= TRAIT_SLOTS_N;
    if (Sg.cards && this.sagePick && Sg.cards.includes(this.sagePick) && full) {
      // alle 3 Plätze belegt: eines muss dem neuen Trait weichen
      const N = TRAITS.find(t => t.id === this.sagePick);
      b.append(this.el('p', 'sagesay', '„Deine Hände sind voll. Was legst du ab, um ' + N.name + ' zu tragen?“'));
      b.append(this.el('p', 'note bnote', 'Wähle das Trait, das ersetzt wird. Es bleibt in deiner Sammlung und kann im Menü unter Charakter wieder angelegt werden.'));
      const swap = this.el('div', 'swap'), nw = this.traitCard(N, 'tcard big pick');
      const row = this.el('div', 'tcards');
      swap.append(nw, this.el('span', 'swaparrow', '⇄'), row);
      for (const id of Save.data.traits) {
        const T = TRAITS.find(t => t.id === id), c = this.traitCard(T, 'tcard big out');
        c.append(this.btn('Hierfür ersetzen', () => { Traits.choose(this.sagePick, id); this.sagePick = null; this.renderSage(); }, 'btn big'));
        c.style.setProperty('--d', (0.1 + Save.data.traits.indexOf(id) * 0.1) + 's');
        row.append(c);
      }
      b.append(swap);
      const back = this.el('div', 'row'); back.append(this.btn('Andere Karte ansehen', () => { this.sagePick = null; this.renderSage(); }, 'btn')); b.append(back);
    } else if (Sg.cards) {
      this.sagePick = null;
      b.append(this.el('p', 'sagesay', '„Drei Wege liegen vor dir. Nur einen kannst du gehen.“'));
      if (full) b.append(this.el('p', 'note bnote', 'Alle 3 Plätze sind belegt: Wenn du eine Karte nimmst, ersetzt sie eines deiner Traits.'));
      const row = this.el('div', 'tcards');
      for (const id of Sg.cards) {
        const T = TRAITS.find(t => t.id === id), c = this.traitCard(T, 'tcard big');
        const bt = this.btn(full ? 'Nehmen und ersetzen …' : 'Diese Karte nehmen', () => {
          if (full) this.sagePick = id; else Traits.choose(id);
          this.renderSage();
        }, 'btn big');
        c.style.setProperty('--d', (Sg.cards.indexOf(id) * 0.12) + 's');
        c.append(bt); row.append(c);
      }
      b.append(row);
    } else {
      b.append(this.el('p', 'sagesay', left ? '„Gib mir Mon, und ich lege dir drei Karten. Eine davon gehört dir.“'
        : '„Ich habe dir alles gezeigt, was ich weiß.“'));
      const row = this.el('div', 'row');
      if (left) {
        const bt = this.btn(`Karten legen lassen (${cost} Mon)`, () => { if (Traits.draw()) this.renderSage(); }, 'btn big');
        if (mon < cost) { bt.disabled = true; bt.title = 'Zu wenig Mon. Besiege Gegner, öffne Truhen oder erfülle Quests.'; }
        row.append(bt);
      }
      b.append(row);
      if (left && mon < cost) b.append(this.el('p', 'note bnote', `Dir fehlen ${cost - mon} Mon. Mon bekommst du von Gegnern, aus Truhen und für Quests.`));
      b.append(this.el('p', 'note bnote', 'Jedes Legen wird etwas teurer. Neue Traits kommen sofort in einen freien Platz; tauschen kannst du im Menü unter Charakter.'));
    }
    const nav = this.el('div', 'row'); nav.append(this.btn('Zurück ins Spiel', () => this.resume(), 'btn')); b.append(nav);
    b.append(this.el('p', 'foot', 'Esc: zurück zum Spiel'));
    const f = b.querySelector('button:not([disabled])'); if (f) f.focus();
  },
  // im Charakter-Tab: 3 Plätze und alle gefundenen Traits
  traitPanel(tr) {
    const S = Save.data;
    tr.append(this.el('h4', null, `Traits (${G.traits.length}/${TRAIT_SLOTS_N}) · ${Traits.mon} Mon`));
    const slots = this.el('div', 'tslots');
    for (let i = 0; i < TRAIT_SLOTS_N; i++) {
      const id = G.traits[i], T = id && TRAITS.find(t => t.id === id);
      if (T) {
        const c = this.traitCard(T, 'tcard slot on');
        c.append(this.btn('Ablegen', () => { Traits.unequip(id); this.renderPause(); }, 'btn ghost'));
        slots.append(c);
      } else slots.append(this.el('div', 'tcard slot empty', 'Freier Platz'));
    }
    tr.append(slots);
    const own = Traits.owned().filter(T => !G.traits.includes(T.id));
    if (!own.length && !G.traits.length) tr.append(this.el('p', 'note', `Noch keine Traits. Der ${SAGE} in Kirihara legt dir für Mon drei Karten.`));
    if (own.length) {
      const list = this.el('div', 'tlist');
      for (const T of own.sort((a, b) => 'lesg'.indexOf(a.tier) - 'lesg'.indexOf(b.tier))) {
        const full = G.traits.length >= TRAIT_SLOTS_N;
        const bt = this.btn(T.name, () => { if (!full) { Traits.equip(T.id); this.renderPause(); } }, 'titem');
        bt.style.setProperty('--tc', TIERS[T.tier].col);
        bt.title = TIERS[T.tier].name + ': ' + T.desc + (full ? ' (alle Plätze voll: erst einen ablegen)' : '');
        if (full) bt.setAttribute('aria-disabled', 'true');
        list.append(bt);
      }
      tr.append(list);
    }
  },
});

// Weiser im Dorf
function drawSageMark(ctx, x, gy, t) {
  if (Traits.sage().cards || (Traits.pool().length && Traits.mon >= Traits.price()))
    pixelText(ctx, '!', x, gy - 62 - ((t >> 4) % 2) * 2, '#c98aff', 'center', 16);
}

// Schriftzeichen auf der Karte, nach der Hauptwirkung des Traits
const TRAIT_EMBLEM = { garuda: '鳥', oni: '震', kitsune: '狐', leigong: '雷', phoenix: '鳳', wolkenlaeufer: '雲', schattenhaft: '影', geisterkoerper: '霊', vampirzahn: '牙', drachenblut: '竜', titan: '岩', waffenmeister: '武' };
function traitEmblem(T) {
  if (TRAIT_EMBLEM[T.id]) return TRAIT_EMBLEM[T.id];
  const k = Object.keys(T.m || {})[0] || '';
  const map = [['wd.', '刃'], ['sp.', '技'], ['vs.', '狩'], ['dmg', '力'], ['def', '守'], ['kbIn', '守'], ['thorns', '棘'], ['hp', '命'], ['regen', '癒'], ['heal', '癒'], ['leech', '血'],
    ['run', '速'], ['dash', '風'], ['jump', '跳'], ['iframes', '幻'], ['dodge', '影'], ['ki', '気'], ['xp', '知'], ['mon', '金'], ['chestMon', '宝'], ['price', '商'],
    ['air', '空'], ['launch', '昇'], ['slam', '落'], ['throw', '投'], ['crit', '鋭'], ['combo', '連'], ['low', '怒'], ['full', '満'], ['first', '先'],
    ['counter', '返'], ['parry', '返'], ['tech', '術'], ['boss', '巨'], ['stun', '撃'], ['kb', '撃'], ['atk', '疾'], ['light', '軽']];
  const hit = map.find(([p]) => k === p || k.startsWith(p));
  return hit ? hit[1] : '徳';
}
