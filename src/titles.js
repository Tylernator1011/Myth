'use strict';
// ============================================================
//  Titel: reine Zierde. Sie bringen keine Werte, man trägt einen
//  davon, er steht neben dem Namen (Menü und Anzeige im Spiel).
//  Freigeschaltet werden sie durch Erfolge.
// ============================================================

const TITLE_TIERS = { g: { name: 'Gewöhnlich', col: '#e8e0d0' }, s: { name: 'Selten', col: '#6fb8ff' }, e: { name: 'Episch', col: '#c98aff' }, l: { name: 'Legendär', col: '#ffcf4a' } };

// [id, Titel, Seltenheit, wie man ihn bekommt, Prüfung]
const titleStat = k => (typeof Skills !== 'undefined' && Skills.data && Skills.data.stats[k]) || 0;
const TITLES = [
  ['wanderer', 'Wanderer', 'g', 'Von Anfang an.', () => true],
  ['jaeger', 'Jäger', 'g', '50 Gegner besiegt.', () => titleStat('kills') >= 50],
  ['schlaechter', 'Schlächter', 's', '250 Gegner besiegt.', () => titleStat('kills') >= 250],
  ['plage', 'Dämonenplage', 'e', '1000 Gegner besiegt.', () => titleStat('kills') >= 1000],
  ['kappafaenger', 'Kappa-Fänger', 'g', '30 Kappas besiegt.', () => titleStat('kappa') >= 30],
  ['geisterbann', 'Geisterbanner', 'g', '40 Gaki besiegt.', () => titleStat('gaki') >= 40],
  ['onibrecher', 'Oni-Brecher', 's', '25 Oni besiegt.', () => titleStat('oni') >= 25],
  ['donnerbaendiger', 'Donnerbändiger', 's', '20 Raijū besiegt.', () => titleStat('raiju') >= 20],
  ['lichtloescher', 'Lichtlöscher', 's', '30 Irrlichter besiegt.', () => titleStat('onibi') >= 30],
  ['keilerbezwinger', 'Keilerbezwinger', 's', 'Fengxi besiegt.', () => titleStat('fengxi') >= 1],
  ['keilerplage', 'Keilerplage', 'e', 'Fengxi 10-mal besiegt.', () => titleStat('fengxi') >= 10],
  ['konter', 'Konterkünstler', 'g', '50 Paraden.', () => titleStat('parries') >= 50],
  ['spiegelhand', 'Spiegelhand', 'e', '300 Paraden.', () => titleStat('parries') >= 300],
  ['wirbelwind', 'Wirbelwind', 's', 'Eine Kombo mit 30 Treffern.', () => titleStat('combo') >= 30],
  ['sturmfaust', 'Sturmfaust', 'e', 'Eine Kombo mit 60 Treffern.', () => titleStat('combo') >= 60],
  ['stilvoll', 'Stilvoll', 's', 'Eine Kombo mit Note S.', () => titleStat('styleS') >= 1],
  ['himmelstaenzer', 'Himmelstänzer', 's', '200 Treffer in der Luft.', () => titleStat('airHits') >= 200],
  ['bodenbeben', 'Bodenbeben', 'g', '100 Slams.', () => titleStat('slams') >= 100],
  ['werfer', 'Weitwerfer', 'g', '50 Würfe.', () => titleStat('throws') >= 50],
  ['erfahren', 'Erfahrener', 'g', 'Stufe 10 erreicht.', () => Skills.data.level >= 10],
  ['veteran', 'Veteran', 's', 'Stufe 25 erreicht.', () => Skills.data.level >= 25],
  ['legende', 'Lebende Legende', 'l', 'Stufe 50 erreicht.', () => Skills.data.level >= 50],
  ['helfer', 'Hilfsbereit', 'g', '5 Quests erledigt.', () => Titles.quests() >= 5],
  ['heldkirihara', 'Held von Kirihara', 'e', '20 Quests erledigt.', () => Titles.quests() >= 20],
  ['erbe', 'Erbe des Gōzan', 'e', 'Das Erbe des Kommandanten erfüllt.', () => typeof Quests !== 'undefined' && Quests.done('gozan1')],
  ['kartograf', 'Kartograf', 's', '25 Orte entdeckt.', () => ((Save.data.world || {}).seen || []).length >= 25],
  ['schatzjaeger', 'Schatzjäger', 's', '20 Truhen geöffnet.', () => ((Save.data.world || {}).chests || []).length >= 20],
  ['pfeffersack', 'Pfeffersack', 's', '3000 Mon auf einmal besessen.', () => (Save.data.mon || 0) >= 3000],
  ['kartenleger', 'Sōens Schüler', 's', '15 Traits gesammelt.', () => Traits.owned().length >= 15],
  ['auserwaehlt', 'Auserwählt', 'l', 'Ein legendäres Trait gefunden.', () => Traits.owned().some(T => T.tier === 'l')],
  ['schmied', 'Meisterschmied', 'e', 'Ein Teil auf +3 verbessert.', () => Object.values(Save.data.up || {}).some(n => n >= 3)],
  ['sammler', 'Reliktsammler', 'e', 'Alle Relikte besessen.', () => RELICS.every(R => Items.owns(R.id))],
  ['waffennarr', 'Waffennarr', 's', '15 Waffen besessen.', () => Save.data.unlocked.weapons.length >= 15],
].map(([id, name, tier, how, ok]) => ({ id, name, tier, how, ok, col: TITLE_TIERS[tier].col }));

const Titles = {
  quests() { return typeof Quests !== 'undefined' && Quests.data ? Object.keys(Quests.data.done || {}).length : 0; },
  list() { const S = Save.data; if (!S.titles) { S.titles = ['wanderer']; this.check(true); } return S.titles; },   // alter Spielstand: Verdientes still nachtragen
  has(id) { return this.list().includes(id); },
  cur() { const S = Save.data; return S && S.title ? TITLES.find(T => T.id === S.title) : null; },
  wear(id) { const S = Save.data; S.title = S.title === id ? null : (this.has(id) ? id : S.title); Save.write(); },
  // neue Titel freischalten (läuft im Spiel etwa jede Sekunde)
  check(quiet) {
    const S = Save.data; if (!S || !S.unlocked) return;
    const L = this.list(); let fresh = null, n = 0;
    for (const T of TITLES) {
      if (L.includes(T.id)) continue;
      let ok = false; try { ok = T.ok(); } catch (e) { ok = false; }
      if (ok) { L.push(T.id); fresh = T; n++; }
    }
    if (fresh && !quiet) {
      G.msg = { text: n > 1 ? n + ' NEUE TITEL' : 'NEUER TITEL', sub: fresh.name.toUpperCase(), t: 200 };
      if (typeof Items !== 'undefined') Items.note('Titel: ' + fresh.name, fresh.col, true);
      Save.write();
    }
  },
  tick(P) { if (Explore.active && !G.arena && P.t % 60 === 0) this.check(); },
  // Anzeige links unter Leben, Ki und Mon
  drawHUD(ctx, y) {
    const T = this.cur(); if (!T) return;
    pixelText(ctx, T.name, 10, y, T.col);
  },
};

// ---------- Menü: Titel wählen ----------
Object.assign(UI, {
  openTitles() {
    G.mode = 'menu';
    this.show('pause board titles', () => this.renderTitles(), () => this.openPause('char'));
  },
  renderTitles() {
    const b = this.box; b.innerHTML = ''; Titles.check(true);
    const head = this.el('div', 'mhead'); head.append(this.el('h2', 'btitle', 'Titel')); b.append(head);
    b.append(this.el('p', 'note bnote', 'Titel bringen keine Werte, sie sehen nur gut aus. Einer steht neben deinem Namen. Nochmal klicken legt ihn ab.'));
    const own = TITLES.filter(T => Titles.has(T.id)), cur = Save.data.title;
    const grid = this.el('div', 'titlegrid');
    for (const T of own) {
      const c = this.btn('', () => { Titles.wear(T.id); this.renderTitles(); }, 'tcardt' + (cur === T.id ? ' on' : ''));
      c.style.setProperty('--tc', T.col);
      c.append(this.el('span', 'ttier', TITLE_TIERS[T.tier].name), this.el('b', null, T.name), this.el('span', 'thow', T.how));
      if (cur === T.id) c.append(this.el('span', 'eqmark', 'E'));
      grid.append(c);
    }
    b.append(grid);
    const left = TITLES.length - own.length;
    if (left) b.append(this.el('p', 'note bnote', `Noch ${left} Titel zu entdecken.`));
    const nav = this.el('div', 'row'); nav.append(this.btn('Zurück', () => this.openPause('char'), 'btn')); b.append(nav);
  },
});
