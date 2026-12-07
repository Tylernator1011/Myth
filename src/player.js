'use strict';
// ============================================================
//  Spieler: Bewegung, Angriffe, Kombo-Cancels, Würfe, Aussehen
// ============================================================

const PHYS = { grav: 0.3, maxFall: 6.5, run: 2.1, jump: -5.8, airJump: -5.2 };
// Parieren: Fenster (Frames ab Tastendruck), Dauer bei Fehlversuch, Abklingzeit, Haltungsschaden am Boss
const PARRY = { win: 10, whiffT: 22, whiffCd: 50, bossPoise: 22 };
// Abklingzeiten gegen Dauer-Spammen (Frames, 60 = 1 Sekunde)
const COOLDOWN = { dash: 30, chainEnd: 16, heavy: 22, upper: 12 };

// Angriffe stehen in moves.js (ein Moveset pro Waffe)

const LOOK_OPTIONS = {
  skin: ['#f2c9a0', '#d9a477', '#a86f48', '#6e4630'],
  hair: ['#1d1a2b', '#8a3b2b', '#e8e0d0', '#3d6fb5', '#c94a7a'],
  outfit: ['#e9e4d6', '#2f3a6b', '#a3282b', '#2f6b4a', '#3a2f4f'],
  accent: ['#d9473b', '#f2c14e', '#4aa3df', '#9b59d0'],
};
const DEFAULT_LOOK = { name: 'Held', skin: '#f2c9a0', hair: '#1d1a2b', outfit: '#e9e4d6', accent: '#d9473b', race: 'mensch', weapon: 'faust', armor: 'gewand' };

class Player {
  constructor(look) { this.look = look; this.reset(); }
  // Werte aus Volk + Waffe + Rüstung neu berechnen
  refreshStats() {
    if (typeof Traits !== 'undefined') Traits.refresh(this.look);
    this.stats = computeStats(this.look);
    this.h = BUILDS[this.stats.race.build].h;
    const bonus = Save.data && Save.data.world && !G.arena ? Save.data.world.bonusHp || 0 : 0;   // Lebens-Upgrades aus der Welt
    this.maxHp = this.stats.maxHp + bonus; this.hp = this.maxHp;
    this.moves = MOVESETS[this.stats.weapon.base || this.stats.weapon.id] || MOVESETS.faust;
  }
  mv(id) { return this.moves[id] || SHARED_MOVES[id] || MOVESETS.faust[id]; }
  dmg(v) {
    const rage = Skills.has('asura', 2) && Combo.count >= 10 ? 1.15 : 1;   // Passiv Kampfrausch
    const counter = this.counterT > 0 ? 1.5 + Traits.get('counter') / 100 : 1;                           // Konter nach einer Parade
    const admin = typeof Admin !== 'undefined' && Admin.power ? 10 : 1;
    return Math.max(1, Math.round(v * this.stats.dmg * rage * counter * admin));
  }
  gainKi(n) { this.ki = Math.min(KI_MAX, this.ki + n * (Skills.has('sonne', 2) ? 1.4 : 1)); }
  reset() {
    Object.assign(this, {
      x: G.spawnX || 80, y: LEVEL.ground, vx: 0, vy: 0, w: 10, h: 40, facing: 1, forcePose: null, isPlayer: true,
      rig: clonePose(HERO_POSES.idle),
      onGround: true, plat: null, drop: 0,
      hp: 100, maxHp: 100, state: 'move', st: 0, t: 0,
      atk: null, hitSet: new Set(), hitLanded: false,
      inv: 60, airJumps: 1, airDash: 1, airUpper: true, dashCd: 0,
      atkCd: 0, parryCd: 0, parried: false, counterT: 0, airChains: 0,
      trail: [], held: null, landT: 0, landCancel: false,
      ki: 50, tech: null, techLabel: 0, form: null, cloud: false, cloudFuel: 0,
    });
    this.refreshStats();
  }
  dirX() { return (Input.held('right') ? 1 : 0) - (Input.held('left') ? 1 : 0); }
  setState(s) { this.state = s; this.st = 0; }
  gravity(mul = 1) { this.vy = Math.min(this.vy + PHYS.grav * 1.2 * mul, PHYS.maxFall + 1); }   // Spieler fällt etwas schneller: knackigere Sprünge

  update() {
    this.t++; this.st++;
    Traits.tick(this);
    if (this.inv > 0) this.inv--;
    if (this.dashCd > 0) this.dashCd--;
    if (this.atkCd > 0) this.atkCd--;
    if (this.parryCd > 0) this.parryCd--;
    if (this.counterT > 0) this.counterT--;
    const dir = this.dirX();
    switch (this.state) {
      case 'move': this.updMove(dir); break;
      case 'parry': this.updParry(); break;
      case 'attack': this.updAttack(); break;
      case 'dash': this.updDash(); break;
      case 'slam': this.updSlam(); break;
      case 'hold': this.updHold(dir); break;
      case 'tech': this.updTech(); break;
      case 'form': this.updForm(dir); break;
      case 'land':
        this.vx *= 0.6; this.gravity();
        if (this.landCancel && this.st >= 4 && this.tryCancel(true)) break;
        if (this.st >= this.landT) this.setState('move');
        break;
      case 'hurt': this.vx *= 0.9; this.gravity(); if (this.st >= this.stats.hurtT) this.setState('move'); break;
      case 'dead':
        this.vx *= 0.9; this.gravity();
        if (this.st >= 100) {
          if (G.onDeath) G.onDeath();
          else { this.reset(); G.msg = { text: 'WIEDERGEBOREN', t: 90 }; }
        }
        break;
    }
    if (this.cloud && (this.state !== 'move' || this.cloudFuel <= 0)) this.endCloud();
    const wasAir = !this.onGround;
    moveBody(this);
    if (this.cloud && this.onGround) this.endCloud();
    if (this.onGround && typeof Wukong !== 'undefined') this.cloudFuel = Wukong.cloudMax();
    if (this.onGround) {
      this.airJumps = this.stats.airJumps + (Skills.has('wolke', 2) ? 1 : 0); this.airDash = 1; this.airUpper = true; this.airChains = 0;
      if (wasAir) {
        if (this.state === 'slam' && this.st >= 8) this.slamImpact();
        else if (this.state === 'attack' && this.mv(this.atk).air) { this.setState('land'); this.landT = 3; this.landCancel = false; }
        else if (this.landVy > 3) FX.dust(this.x, this.y, 4);
      }
    }
    // Pose weich anpassen; Angriffe schnappen schneller in Position
    const snappy = this.state === 'attack' || this.state === 'dash' || this.state === 'slam' || this.state === 'hurt' || this.state === 'tech' || this.state === 'parry';
    if (this.techLabel > 0) this.techLabel--;
    lerpPose(this.rig, heroPose(this.pose(), this.t), snappy ? 0.55 : 0.3);
    if (this.state === 'dash' && this.st % 2 === 0) this.trail.push({ x: this.x, y: this.y, f: this.facing, rig: clonePose(this.rig), g: this.onGround, life: 12 });
    for (const t of this.trail) t.life--;
    this.trail = this.trail.filter(t => t.life > 0);
  }

  // ---------- Bewegung ----------
  updMove(dir) {
    if (this.cloud) return this.updCloud(dir);
    this.vx += (dir * this.stats.run - this.vx) * (this.onGround ? 0.45 : 0.25);
    if (dir) this.facing = dir;
    if (Input.peek('jump') && this.doJump()) Input.take('jump');
    if (this.tryActions()) return;
    this.gravity(Input.held('jump') && this.vy < 0 ? 0.8 : 1.15);
  }
  doJump() {
    if (this.onGround) {
      if (Input.held('down') && this.plat) { this.drop = 10; this.onGround = false; this.y += 1; return true; }
      this.vy = this.stats.jump; this.onGround = false; FX.dust(this.x, this.y, 4);
      return true;
    }
    if (this.airJumps <= 0 && this.cloudFuel > 0 && typeof Wukong !== 'undefined' && Wukong.hasCloud()) { this.startCloud(); return true; }
    if (this.airJumps > 0) {
      this.airJumps--; this.vy = this.stats.airJump; this.airChains = 0;   // Doppelsprung erlaubt eine weitere Luftkette
      FX.burst(this.x, this.y, ['#ffffff', this.look.accent], 8, 1.4, 1, 14, 0);
      return true;
    }
    return false;
  }
  // ---------- Purzelbaumwolke: in der Luft ohne Luftsprung nochmal springen ----------
  startCloud() {
    this.cloud = true; this.vy = Math.min(this.vy, 0) * 0.3;
    FX.burst(this.x, this.y, ['#ffffff', '#ffe9a8', '#fff6dc'], 18, 2, 2, 22, -0.02);
  }
  endCloud() {
    if (!this.cloud) return;
    this.cloud = false;
    FX.burst(this.x, this.y, ['#ffffff', '#fff6dc'], 10, 1.4, 2, 18, -0.01);
  }
  updCloud(dir) {
    const sp = Wukong.cloudSpeed(), up = (Input.held('down') ? 1 : 0) - (Input.held('up') ? 1 : 0);
    this.vx += (dir * sp - this.vx) * 0.12;
    this.vy += (up * sp * 0.8 + Math.sin(this.t * 0.08) * 0.15 - this.vy) * 0.12;
    if (dir) this.facing = dir;
    this.cloudFuel--;
    if (Input.take('jump')) { this.endCloud(); return; }
    if (Input.held('down') && this.vy > 0) this.drop = 2;           // durch Plattformen nach unten sinken
    this.tryActions();
  }
  canDash() { return this.dashCd <= 0 && (this.onGround || this.airDash > 0); }
  tryActions() {
    if (Input.peek('dash') && this.canDash()) { Input.take('dash'); this.startDash(); return true; }
    if (Input.peek('parry') && this.parryCd <= 0) { Input.take('parry'); this.startParry(); return true; }
    if (this.trySkill()) return true;
    // Abklingzeit nach einem Ketten-Ende / schweren Schlag: Gedrückte Tasten verfallen (kein Dauer-Spammen)
    if (this.atkCd > 0) { Input.take('light'); Input.take('heavy'); Input.take('grab'); return false; }
    if (Input.take('light')) {
      if (this.onGround) { this.startAttack('l1'); return true; }
      if (this.airChains < 1) { this.airChains++; this.startAttack('a1'); return true; }   // eine Luftkette pro Sprung
      return false;
    }
    if (Input.take('heavy')) { this.startHeavy(); return true; }
    if (Input.take('grab')) { this.startAttack('grab'); return true; }
    return false;
  }

  // ---------- Parieren ----------
  //  Kurz vor einem gegnerischen Treffer drücken (Blick zum Gegner): kein Schaden, Gegner taumelt,
  //  Ki und ein Konter-Fenster (50 % mehr Schaden). Daneben gedrückt: kurze Starre + Abklingzeit.
  startParry() {
    this.setState('parry'); this.parried = false;
    this.parryCd = PARRY.whiffCd; this.vx *= 0.3;
    if (!this.onGround) this.vy = Math.min(this.vy, 0.5);
    gameEvent('parryTry');
  }
  updParry() {
    this.vx *= 0.75; this.gravity(this.onGround ? 1 : 0.5);
    if (this.parried) {                            // gelungen: sofort zurückschlagen erlaubt
      if (this.st >= 4 && this.tryActions()) return;
      if (this.st >= 12) this.setState('move');
    } else if (this.st >= PARRY.whiffT) this.setState('move');
  }
  parrySuccess(src) {
    this.parried = true; this.st = 0; this.parryCd = 0; this.inv = 20; this.counterT = 50;
    G.hitstop = Math.max(G.hitstop, 9); G.shake = Math.max(G.shake, 5);
    const fx = this.x + this.facing * 10;
    FX.burst(fx, this.y - 26, ['#ffffff', '#ffd36b', '#fff6c0'], 18, 2.8, 1, 16, 0);
    FX.num(this.x, this.y - 56, 'PARIERT', '#ffd36b');
    this.gainKi(20); Skills.track('parries'); gameEvent('parry');
    if (Traits.get('parryKi')) this.ki = Math.min(KI_MAX, this.ki + Traits.get('parryKi'));
    if (Traits.get('parryHeal') && this.hp > 0) { this.hp = Math.min(this.maxHp, this.hp + Traits.get('parryHeal')); FX.num(this.x, this.y - 64, '+' + Traits.get('parryHeal'), '#7dff9a'); }
    if (src instanceof BossWave) { src.done = true; return; }
    if (src instanceof EnemyShot) { src.reflect(this.facing); return; }     // Geschoss fliegt zurück
    if (src.onParry) { src.onParry(this); return; }                         // Bodenwellen, Feuer, Rauch
    src.hitDone = true;
    if (src.boss) {                                // Boss: kein Taumeln, aber viel Haltungsschaden und Angriff abgebrochen
      if (!(src.stagger > 0)) {
        src.poise += PARRY.bossPoise;
        if (src.poise >= src.poiseMax) src.breakPoise(100);
        else { src.mode = 'rec'; src.mt = 40; src.vx = -src.facing * 1.5; }
      }
      return;
    }
    src.hitstun = 55; src.flash = 6; src.vx = -src.facing * 2.2; src.vy = -1.2; src.onGround = false;
    src.mode = 'walk'; src.cd = 70; src.thrown = 0;
  }
  // Cancel nach einem Treffer: Sprung, Dash, Technik oder Relaunch-Uppercut
  tryCancel(allowUpper) {
    if (Input.peek('dash') && this.canDash()) { Input.take('dash'); this.startDash(); return true; }
    if (this.trySkill()) return true;
    if (Input.peek('jump') && this.doJump()) { Input.take('jump'); this.setState('move'); return true; }
    if (allowUpper && Input.held('up') && Input.take('heavy')) { this.startAttack('upper'); return true; }
    return false;
  }

  // ---------- Techniken aus den Skill-Trees (Tasten 1-5) ----------
  trySkill() {
    for (let i = 0; i < SKILL_SLOTS; i++) if (Input.take('skill' + (i + 1)) && this.startTech(i)) return true;
    return false;
  }
  startTech(slot) {
    const s = Skills.slot(slot);
    if (!s) return false;
    const cost = Math.ceil(s.ki * (1 - Math.min(60, Traits.get('kiCost')) / 100));
    if (this.ki < cost) { FX.num(this.x, this.y - 52, 'KI', '#8fa3c0'); return false; }
    this.ki -= cost;
    const d = this.dirX(); if (d) this.facing = d;
    this.tech = { T: s.fn, lv: s.lv, m: {}, name: s.name.toUpperCase(), col: s.col };
    if (s.fn.form) { if (this.startForm(s, slot)) return true; this.ki += cost; return false; }
    this.setState('tech');
    this.hitLanded = false; this.tips = []; this.techLabel = 45;
    if (s.fn.start) s.fn.start(this, this.tech.lv, this.tech.m);
    return true;
  }
  updTech() {
    const { T, lv, m } = this.tech;
    const done = T.update(this, lv, m, this.st);
    if (this.state !== 'tech') return;              // z. B. Naga-Peitsche hat in den Griff gewechselt
    if (this.hitLanded && this.st > 6 && this.tryCancel(false)) return;
    if (done) this.setState('move');
  }

  // ---------- Verwandlungen (72 Verwandlungen): das Tier ein paar Sekunden selbst steuern ----------
  //  Dieselbe Taste nochmal verwandelt zurück. Andere Techniken, Ausweichen und Parieren gibt es solange nicht.
  startForm(s, slot) {
    const F = s.fn, lv = this.tech.lv, [w, h] = F.size;
    // große Gestalten brauchen Platz: nicht in Wänden verwandeln
    if (LEVEL.grid) for (let yy = this.y - h + 2; yy < this.y - 1; yy += 8) for (let xx = this.x - w / 2 + 1; xx < this.x + w / 2; xx += 8)
      if (tileAtPx(xx, yy, false) === 1) { FX.num(this.x, this.y - 52, 'KEIN PLATZ', '#8fa3c0'); return false; }
    if (this.held) { this.held.held = false; this.held.hitstun = 10; this.held = null; }
    this.form = { F, lv, slot, m: {}, w0: this.w, h0: this.h, ext: 0, dur: Math.round(F.dur(lv) * (F.durMul ? F.durMul() : 1)) };
    [this.w, this.h] = F.size;
    this.setState('form');
    this.hitLanded = false; this.tips = []; this.techLabel = 45;
    F.start(this, lv, this.form.m);
    return true;
  }
  updForm(dir) {
    const f = this.form;
    if (Input.take('skill' + (f.slot + 1)) || this.st >= f.dur) return this.endForm();
    for (let i = 0; i < SKILL_SLOTS; i++) Input.take('skill' + (i + 1));
    Input.take('dash'); Input.take('parry'); Input.take('grab');
    if (f.F.update(this, f.lv, f.m, this.st, dir) === true) this.endForm();
  }
  endForm(dead = false) {
    const f = this.form; if (!f) return;
    this.form = null; this.w = f.w0; this.h = f.h0;
    if (!dead) {
      if (f.F.end) f.F.end(this, f.lv, f.m);
      if (f.F.wandel) wEnd(this, true); else FX.burst(this.x, this.y - 20, ['#ffffff', '#8fd0b0'], 14, 1.8, 2, 18, -0.02);
      this.setState('move'); this.inv = Math.max(this.inv, 20);
    }
  }
  hurtForm(dmg, kx, ky) {
    if (this.form.F.noHurt) return false;                       // Mücke, Steinaffe: nicht zu treffen
    const F = this.form.F;
    if (F.armor) dmg *= F.armor();                               // Wandelhaut, Fengxi-Gestalt
    if (Skills.rank('fengxi', 'schwarte')) dmg *= 0.85;
    dmg = Math.max(1, Math.round(dmg * (1 - this.stats.def)));
    this.hp -= dmg;
    if (!F.heavy) { this.vx = kx * 0.6; this.vy = Math.min(this.vy, ky * 0.5); }
    this.inv = 50; G.shake = 5; G.hitstop = Math.max(G.hitstop, 4);
    FX.burst(this.x, this.y - 8, ['#ff5a5a', '#ffffff'], 10, 2, 1, 14, 0);
    FX.num(this.x, this.y - 30, dmg, '#ff6b6b');
    if (Combo.count > 0) Combo.reset();
    if (this.hp <= 0) { this.hp = 0; this.endForm(true); this.setState('dead'); G.msg = { text: 'BESIEGT', t: 100 }; }
    return true;
  }

  // ---------- Angriffe ----------
  startHeavy() {
    if (Input.held('up') && (this.onGround || this.airUpper)) {
      if (!this.onGround) this.airUpper = false;
      this.startAttack('upper');
    } else if (!this.onGround && Input.held('down')) this.startSlam();
    else this.startAttack(this.onGround ? 'heavy' : 'aheavy');
  }
  startAttack(id) {
    const a = this.mv(id);
    this.setState('attack'); this.tips = [];
    gameEvent('atk:' + id);
    this.atk = id; this.hitSet = new Set(); this.hitLanded = false;
    const d = this.dirX(); if (d) this.facing = d;
    if (a.air) this.vy = Math.min(this.vy, 1);
    if (a.rise) { this.vy = a.rise; this.vx = this.facing * 1.2; this.onGround = false; }
    // Bildfolge: Waffe (und zu schwere Waffe) macht Angriffe langsamer
    const sp = this.stats.atkSpeed;
    // Erholung zählt weniger als Ausholen: Angriffe gehen schnell raus und man ist sofort wieder frei
    this.fd = { s: Math.max(1, Math.round(a.s * sp)), a: Math.max(1, Math.round(a.a * sp)), r: Math.round(a.r * sp * 0.9) };
    // Ketten-Enden und schwere Schläge haben danach eine kurze Abklingzeit
    const total = this.fd.s + this.fd.a + this.fd.r;
    const extra = id === 'upper' ? COOLDOWN.upper : a.kind === 'heavy' ? COOLDOWN.heavy : a.kind === 'light' && !a.next ? COOLDOWN.chainEnd : 0;
    if (extra) this.atkCd = total + extra;
  }
  updAttack() {
    const a = this.mv(this.atk), fd = this.fd, t = this.st, total = fd.s + fd.a + fd.r, endA = fd.s + fd.a;
    if (a.air) { this.gravity(this.stats.airHang); this.vx *= 0.92; }
    else { if (t === fd.s && a.lunge) this.vx = this.facing * a.lunge; this.vx *= a.rise ? 0.95 : 0.82; this.gravity(a.rise ? 0.9 : 1); }
    if (t >= fd.s && t < fd.s + fd.a) {
      if (a.multi && t > fd.s && (t - fd.s) % a.multi === 0) this.hitSet.clear();   // Mehrfachtreffer
      if (a.quake && t === fd.s) { G.effects.push(new Shockwave(this.x + this.facing * 22, this.y, this.facing)); G.shake = Math.max(G.shake, 5); FX.dust(this.x + this.facing * 26, this.y, 10); }
      this.checkHits(a);
    }
    if (this.state !== 'attack') return;            // Wurf hat übernommen
    // Nach einem Treffer: Sprung/Dash/Technik und Relaunch-Uppercut sofort möglich
    if (this.hitLanded && t >= fd.s && this.tryCancel(this.atk !== 'upper' && a.kind !== 'grab')) return;
    // Kette: bei Treffer schon ab dem ersten aktiven Frame, sonst kurz vor Ende der aktiven Frames
    // Zu früh gedrückt (noch beim Ausholen) zählt nicht: Timing statt Hämmern
    if (t < fd.s && Input.buf.light === BUFFER) Input.buf.light = 0;
    const open = this.hitLanded ? t > fd.s : t >= endA - 1;
    if (open && a.kind !== 'grab') {
      if (a.next && Input.take('light')) { this.startAttack(a.next); return; }
      if (a.kind === 'light' && Input.take('heavy')) { this.startHeavy(); return; }
      if (a.kind === 'light' && Input.take('grab')) { this.startAttack('grab'); return; }
    }
    // Ohne Treffer: Erholung kann mit Dash oder Sprung abgebrochen werden
    if (t >= endA + 3 && a.kind !== 'grab') {
      if (Input.peek('dash') && this.canDash()) { Input.take('dash'); this.startDash(); return; }
      if (!a.air && Input.peek('jump') && this.doJump()) { Input.take('jump'); this.setState('move'); return; }
    }
    if (t >= total) this.setState('move');
  }
  hitbox(box) {
    const [bx, by, bw, bh] = box;
    return [this.facing > 0 ? this.x + bx : this.x - bx - bw, this.y + by, bw, bh];
  }
  checkHits(a) {
    const [x, y, w, h] = this.hitbox(a.box);
    for (const e of G.enemies) {
      if (e.dead || e.held || this.hitSet.has(e)) continue;
      if (!overlap(x, y, w, h, e.x - e.w / 2, e.y - e.h, e.w, e.h)) continue;
      this.hitSet.add(e);
      if (a.kind === 'grab') { if (e.grabbable) { this.startHold(e); return; } continue; }
      hitEnemy(e, { dmg: this.dmg(a.dmg), kx: a.kx * this.facing, ky: a.ky, stun: a.stun, stop: a.stop, name: a.name, launch: a.launch });
      this.hitLanded = true;
    }
  }

  // ---------- Dash ----------
  startDash() {
    const d = this.dirX(); if (d) this.facing = d;
    if (!this.onGround) this.airDash--;
    this.setState('dash'); gameEvent('dash');
    this.dashCd = COOLDOWN.dash; this.vy = 0; this.dashHit = new Set();
    if (this.stats.dashIF > 8) this.inv = Math.max(this.inv, this.stats.dashIF);
    FX.dust(this.x, this.y, 3);
  }
  updDash() {
    this.vx = this.facing * this.stats.dash * (this.st < 8 ? 1 : 0.55); this.vy = 0;
    const fox = G.hasTrait('kitsune'), zap = Skills.has('raijin', 2);   // Trait Kitsune / Passiv Donnerschritt
    if (fox || zap) {
      for (const e of G.enemies) {
        if (e.dead || e.held || this.dashHit.has(e)) continue;
        if (overlap(this.x - 6, this.y - 38, 12, 38, e.x - e.w / 2, e.y - e.h, e.w, e.h)) {
          this.dashHit.add(e);
          hitEnemy(e, { dmg: fox ? 5 : 4, kx: this.facing * 0.8, ky: -2.6, stun: 30, stop: 3, name: fox ? 'Fuchsschritt' : 'Donnerschritt' });
          if (zap) FX.burst(e.x, e.y - e.h / 2, ['#fff6a0', '#e8d44d'], 8, 2, 1, 10, 0);
        }
      }
      if (fox && this.st % 3 === 0) G.effects.push(new FoxFire(this.x, this.y));
    }
    if (this.st >= 3 && (Input.peek('light') || Input.peek('heavy') || Input.peek('grab') || Input.peek('skill1') || Input.peek('skill2') || Input.peek('skill3'))) {
      const keep = this.vx * 0.6;
      this.setState('move');
      if (this.tryActions()) this.vx = keep;
      return;
    }
    if (this.st >= 10) { this.setState('move'); this.vx *= 0.5; }
  }

  // ---------- Downslam ----------
  slamMul() { return Skills.has('dokkaebi', 2) ? 1.5 : 1; }   // Passiv Schwerer Fall
  startSlam() { this.setState('slam'); this.hitSet = new Set(); this.vy = -1.5; this.vx *= 0.3; }
  updSlam() {
    if (this.st < 8) { this.vy *= 0.6; this.vx *= 0.8; return; }
    this.vy = 8; this.vx *= 0.9;
    for (const e of G.enemies) {
      if (e.dead || e.held || this.hitSet.has(e)) continue;
      if (overlap(this.x - 13, this.y - 12, 26, 22, e.x - e.w / 2, e.y - e.h, e.w, e.h)) {
        this.hitSet.add(e);
        hitEnemy(e, { dmg: this.dmg(5 * this.slamMul()), kx: 0, ky: 7, stun: 36, stop: 3, name: 'Sturz' });
      }
    }
  }
  slamImpact() {
    const big = G.hasTrait('oni'), R = big ? 52 : 34;
    G.shake = big ? 8 : 5; G.hitstop = Math.max(G.hitstop, 5);
    FX.burst(this.x, this.y, ['#c9b9a6', '#8a7a6a', '#ffe1a0'], big ? 30 : 18, 3, 2, 30);
    for (const e of G.enemies) {
      if (e.dead || e.held) continue;
      if (Math.abs(e.x - this.x) < R && e.y > this.y - 50 && e.y <= this.y + 4) {
        const f = Math.sign(e.x - this.x) || this.facing;
        hitEnemy(e, { dmg: this.dmg(9 * this.slamMul()), kx: f * 1.6, ky: -4.6, stun: 38, stop: 5, name: 'Downslam' });
      }
    }
    Skills.track('slams'); gameEvent('slam');
    if (big) G.effects.push(new Shockwave(this.x, this.y, 1), new Shockwave(this.x, this.y, -1));
    this.setState('land'); this.landT = 14; this.landCancel = true;
  }

  // ---------- Packen & Werfen ----------
  startHold(e) {
    this.setState('hold');
    this.held = e; e.held = true; e.vx = 0; e.vy = 0; e.hitstun = 999;
    G.hitstop = Math.max(G.hitstop, 4);
    FX.burst(e.x, e.y - e.h / 2, ['#ffffff'], 6, 1.5, 1, 8, 0);
  }
  updHold(dir) {
    const e = this.held;
    this.vx *= 0.7; this.gravity();
    if (!e || e.dead) { this.held = null; this.setState('move'); return; }
    e.x = this.x + this.facing * 11; e.y = this.y - 4 - Math.min(this.st, 8); e.facing = -this.facing;
    if (this.st < 14) return;
    const f = dir || this.facing;
    this.facing = f; e.held = false; this.held = null;
    e.x = this.x + f * 10;
    let h;
    if (Input.held('up')) h = { dmg: 8, kx: 0.8 * f, ky: -5.6, stun: 48, stop: 6, name: 'Himmelswurf', launch: true };
    else if (Input.held('down')) h = { dmg: 11, kx: 0.6 * f, ky: 5, stun: 42, stop: 8, name: 'Bodenwurf' };
    else h = { dmg: 9, kx: 5 * f, ky: -2.6, stun: 36, stop: 6, name: 'Wurf' };
    if (h.ky > 0) e.y = this.y - 30;
    h.dmg = this.dmg(h.dmg * (Skills.has('naga', 2) ? 1.5 : 1));   // Passiv Würgegriff
    hitEnemy(e, h);
    Skills.track('throws'); gameEvent('throw');
    if (h.name === 'Wurf') e.thrown = 40;
    this.startAttack('throwRec');
    this.hitLanded = true;
  }

  // ---------- Schaden nehmen ----------
  hurt(dmg, kx, ky, src = null) {
    if (G.cutscene) return false;
    if (typeof Admin !== 'undefined' && Admin.god) return false;   // Admin: unverwundbar
    // Parade: Angriff kommt von vorn, innerhalb des Fensters
    if (src && this.state === 'parry' && this.st <= PARRY.win + Traits.get('parry') && !this.parried && Math.sign(src.x - this.x || this.facing) === this.facing) {
      this.parrySuccess(src); return true;
    }
    if (this.state === 'parry' && this.parried) return true;          // nach gelungener Parade kurz unantastbar
    if (this.inv > 0 || this.state === 'dead' || (this.state === 'dash' && this.st < 8)) return false;
    if (this.state === 'form') return this.hurtForm(dmg, kx, ky);
    if (Traits.dodge(this)) return false;
    if (Skills.rank('fengxi', 'schwarte')) dmg *= 0.85;          // Dicke Schwarte
    dmg = Math.max(1, Math.round(dmg * (1 - this.stats.def)));
    // Rüstungsbrecher-Angriffe (armor): Schaden ja, aber kein Unterbrechen
    if (this.state === 'attack' && this.mv(this.atk).armor && this.st < this.fd.s + this.fd.a) {
      this.hp = Math.max(1, this.hp - dmg); this.inv = 30; this.armorFlash = 8;
      FX.num(this.x, this.y - 50, dmg, '#ff6b6b'); G.shake = Math.max(G.shake, 3);
      return true;
    }
    if (this.held) { this.held.held = false; this.held.hitstun = 10; this.held = null; }
    const kb = this.stats.kb;
    this.hp -= dmg; this.vx = kx * kb; this.vy = ky * Math.min(1, 0.4 + kb * 0.6); this.onGround = false;
    this.inv = 50; G.shake = 6; G.hitstop = Math.max(G.hitstop, 5);
    FX.burst(this.x, this.y - 22, ['#ff5a5a', '#ffffff'], 10, 2, 1, 14, 0);
    FX.num(this.x, this.y - 50, dmg, '#ff6b6b');
    if (Combo.count > 0) Combo.reset();
    Traits.afterHurt(this, src);
    if (this.hp <= 0 && Traits.tryRevive(this)) { this.setState('hurt'); return true; }
    if (this.hp <= 0) { this.hp = 0; this.setState('dead'); G.msg = { text: 'BESIEGT', t: 100 }; }
    else this.setState('hurt');
    return true;
  }

  // ---------- Zeichnen ----------
  pose() {
    if (this.forcePose) return this.forcePose;
    switch (this.state) {
      case 'attack': {
        const a = this.mv(this.atk), fd = this.fd;
        if (a.poses === 'spin') return this.st < fd.s ? (a.air ? 'wpAirBack' : 'wpBack') : 'spin';
        return a.poses[this.st < fd.s ? 0 : this.st < fd.s + fd.a ? 1 : 2];
      }
      case 'tech': return this.tech.T.pose(this.st, this.tech.lv, this.tech.m);
      case 'form': return 'idle';
      case 'dash': return 'dash';
      case 'parry': return this.parried ? 'deflect' : 'guard';
      case 'slam': return this.st < 8 ? 'slamUp' : 'slam';
      case 'hold': return 'hold';
      case 'land': return 'land';
      case 'hurt': case 'dead': return 'hurt';
      default:
        if (this.cloud) return 'idle';
        if (!this.onGround) return this.vy < 0 ? 'jump' : 'fall';
        return Math.abs(this.vx) > 0.4 ? 'run' : 'idle';
    }
  }
  draw(ctx) {
    for (const t of this.trail) {
      ctx.globalAlpha = t.life / 24;
      drawHero(ctx, t.x, t.y, t.f, t.rig, this.look, { tint: this.look.accent, grounded: t.g, vx: this.vx, t: this.t });
    }
    ctx.globalAlpha = 1;
    const hidden = (this.state === 'tech' && this.tech.T.hide) || this.state === 'form';   // Verwandlung: statt der Figur wird das Tier gezeichnet
    if (this.state === 'dead') ctx.globalAlpha = Math.max(0, 1 - this.st / 60);
    else if (this.inv > 0 && (!hidden || this.state === 'form') && (this.t >> 2) % 2) ctx.globalAlpha = 0.45;
    if (this.cloud && typeof Wukong !== 'undefined') Wukong.drawCloud(ctx, this);
    const o = { grounded: this.onGround || this.cloud, vx: this.vx, vy: this.cloud ? 0 : this.vy, t: this.t };
    if (!hidden) drawHero(ctx, this.x, this.y, this.facing, this.rig, this.look, o);
    // goldenes Aufblitzen: unaufhaltsamer Angriff hat einen Treffer geschluckt
    if (this.armorFlash > 0) {
      this.armorFlash--;
      ctx.globalAlpha = this.armorFlash / 12;
      drawHero(ctx, this.x, this.y, this.facing, this.rig, this.look, { grounded: this.onGround, t: this.t, tint: '#ffd36b' });
    }
    ctx.globalAlpha = 1;
    // Leuchtstreifen hinter der Waffenspitze während des Schlags
    if (this.state === 'attack' && this.fd && this.st >= this.fd.s - 1 && this.st <= this.fd.s + this.fd.a + 2) {
      this.tips = this.tips || [];
      this.tips.push(o.tip);
      if (this.tips.length > 7) this.tips.shift();
    } else if (this.tips && this.tips.length) this.tips.shift();
    if (this.tips && this.tips.length > 1) drawSlash(ctx, this.tips, this.look.accent);
    // Parier-Fenster: goldener Schimmer vor dem Körper
    const pw = PARRY.win + Traits.get('parry');
    if (this.state === 'parry' && !this.parried && this.st <= pw) {
      ctx.fillStyle = `rgba(255,220,120,${0.9 - this.st / pw * 0.6})`;
      ctx.fillRect(Math.round(this.x + this.facing * 9) - 1, Math.round(this.y - 38), 2, 30);
    }
    // Abklingzeiten über dem Kopf: Ausweichen (weiß), Parieren (gold)
    const bars = [[this.dashCd, COOLDOWN.dash, '#e8f4ff'], [this.parryCd, PARRY.whiffCd, '#ffd36b']].filter(b => b[0] > 0);
    bars.forEach(([v, max, col], i) => {
      const w = 14, bx = Math.round(this.x - w / 2), by = Math.round(this.y - this.h - 8 - i * 3);
      ctx.fillStyle = 'rgba(20,10,32,0.7)'; ctx.fillRect(bx - 1, by - 1, w + 2, 3);
      ctx.fillStyle = col; ctx.fillRect(bx, by, Math.round(w * (1 - v / max)), 1);
    });
    // Technik: eigene Zeichnung (Peitsche, Geisterfäuste) und Name über dem Kopf
    if (this.state === 'tech' && this.tech.T.draw) this.tech.T.draw(ctx, this, this.tech.lv, this.tech.m, this.st);
    if (this.state === 'form') {
      const f = this.form;
      if (this.inv > 0 && (this.t >> 2) % 2 && !f.F.noHurt) ctx.globalAlpha = 0.45;
      f.F.draw(ctx, this, f.lv, f.m, this.st);
      ctx.globalAlpha = 1;
      // verbleibende Zeit der Verwandlung
      const w = 16, bx = Math.round(this.x - w / 2), by = Math.round(this.y - this.h - 6), left = 1 - this.st / f.dur;
      ctx.fillStyle = 'rgba(20,10,32,0.7)'; ctx.fillRect(bx - 1, by - 1, w + 2, 3);
      ctx.fillStyle = left < 0.25 && (this.t >> 2) % 2 ? '#ffffff' : '#f2c14e'; ctx.fillRect(bx, by, Math.round(w * left), 1);
    }
    if (this.techLabel > 0 && this.tech) {
      ctx.globalAlpha = Math.min(1, this.techLabel / 12);
      pixelText(ctx, this.tech.name, this.x, this.y - this.h - 22, this.tech.col, 'center');
      ctx.globalAlpha = 1;
    }
  }
}
