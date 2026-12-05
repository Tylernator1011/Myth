'use strict';
// ============================================================
//  Gegner: Basis-Klasse + Strohgeist (Trainingspuppe), Kappa, Oni
// ============================================================

class Enemy {
  constructor(x, y) {
    Object.assign(this, {
      x, y, vx: 0, vy: 0, facing: -1, onGround: false, plat: null, drop: 0,
      hitstun: 0, flash: 0, juggle: 0, float: 0, thrown: 0, bounce: false, frozen: 0, kind: '',
      held: false, dead: false, dying: false, dyingT: 0, t: 0,
      mode: 'walk', mt: 0, cd: 60, kbMul: 1, grabbable: true, dummy: false, rig: null,
    });
  }
  get player() { return G.player; }
  // In den offenen Welt-Räumen werden Gegner erst aktiv, wenn man ihnen nahe kommt
  asleep() {
    if (!LEVEL.grid || this.boss) return false;
    const P = this.player;
    if (Math.abs(P.x - this.x) < 230 && Math.abs(P.y - this.y) < 130) this.awake = true;
    return !this.awake;
  }
  update() {
    this.t++;
    if (this.flash > 0) this.flash--;
    if (this.float > 0) this.float--;
    if (this.held) { this.animate(); return; }
    // eingefroren: bleibt genau da, wo er ist (auch in der Luft)
    if (this.frozen > 0) { this.frozen--; this.vx = 0; this.vy = 0; this.hitstun = Math.max(this.hitstun, 12); return; }
    if (this.dying && ++this.dyingT > 150) { this.die(); return; }
    if (this.hitstun > 0) {
      this.hitstun--;
      if (!this.onGround) {
        const g = PHYS.grav * ((this.float > 0 && this.vy > 0 ? 0.3 : 0.6) + Math.min(this.juggle, 14) * 0.035);
        this.vy = Math.min(this.vy + g, PHYS.maxFall + 2);
        this.vx *= 0.985;
      } else { this.vx *= 0.8; this.vy += PHYS.grav; }
      if (this.hitstun === 0 && this.dying) { this.die(); return; }
    } else {
      if (this.dying) { this.die(); return; }
      this.juggle = 0;
      if (G.cutscene && !this.boss) this.vx *= 0.8;
      else if (this.asleep()) { this.vx *= 0.8; if (this.fly) this.vy *= 0.8; }   // weit weg: wartet
      else this.ai();
      if (!this.fly) this.vy = Math.min(this.vy + PHYS.grav, PHYS.maxFall);
    }
    const wasAir = !this.onGround, vyBefore = this.vy;
    moveBody(this);
    if (this.wall && this.thrown > 0) { this.vx = -this.vx * 0.4; G.shake = Math.max(G.shake, 3); }
    if (this.onGround && wasAir && this.hitstun > 0) {
      if (this.bounce && vyBefore > 2.5) {
        this.bounce = false; this.vy = -Math.min(vyBefore * 0.55, 4.2); this.onGround = false;
        G.shake = Math.max(G.shake, 3); FX.dust(this.x, this.y, 8);
      } else { this.hitstun = Math.min(this.hitstun, 14); this.juggle = 0; FX.dust(this.x, this.y, 3); }
    }
    if (this.thrown > 0) {
      this.thrown--;
      for (const o of G.enemies) {
        if (o === this || o.dead || o.held) continue;
        if (overlap(this.x - this.w / 2, this.y - this.h, this.w, this.h, o.x - o.w / 2, o.y - o.h, o.w, o.h)) {
          hitEnemy(o, { dmg: 6, kx: Math.sign(this.vx) * 3, ky: -3, stun: 30, stop: 4, name: 'Geschoss' });
          this.thrown = 0; break;
        }
      }
    }
    this.animate();
  }
  // Pose weich auf die Ziel-Pose zubewegen
  animate() {
    if (!this.rig) return;
    const p = this.targetPose();
    lerpPose(this.rig, p, this.hitstun > 0 || this.mode === 'swing' || this.mode === 'lunge' ? 0.5 : 0.25);
  }
  die() {
    this.dead = true; G.kills++;
    if (this.spawnKey && typeof Explore !== 'undefined') Explore.gone(this, RESPAWN.kill);   // bleibt eine Weile tot
    if (!this.dummy) {
      Skills.track('kills'); if (this.kind) Skills.track(this.kind);
      if (!G.arena && typeof Quests !== 'undefined') Quests.on('kill', { kind: this.kind });
      Traits.onKill(this);
      Items.drop(this); if (!G.arena) Skills.gainXP(ENEMY_XP[this.kind] || 10);
      const P = G.player;                              // Passiv Gier (Fengxi): Siege heilen
      if (P && P.hp > 0 && Skills.rank('fengxi', 'gier')) { P.hp = Math.min(P.maxHp, P.hp + 3); FX.num(P.x, P.y - 52, '+3', '#7dff9a'); }
    }
    G.shake = Math.max(G.shake, 6);
    FX.burst(this.x, this.y - this.h / 2, this.colors, 30, 3, 2, 40);
    FX.burst(this.x, this.y - this.h / 2, ['#ffffff', '#ffe27a'], 14, 3.5, 1, 16, 0);
  }
  facePlayer() { const d = this.player.x - this.x; if (d) this.facing = Math.sign(d); return Math.abs(d); }
  attackBox(bx, by, bw, bh, dmg, kx, ky) {
    if (this.hitDone) return;
    const x = this.facing > 0 ? this.x + bx : this.x - bx - bw, P = this.player;
    if (overlap(x, this.y + by, bw, bh, P.x - P.w / 2, P.y - P.h, P.w, P.h)) {
      if (P.hurt(dmg, kx * this.facing, ky, this)) this.hitDone = true;
    }
  }
  drawOpts(white) { return { tint: white, grounded: this.onGround, vx: this.vx, vy: this.vy, t: this.t }; }
  draw(ctx) {
    const sx = this.hitstun > 0 && G.hitstop > 0 ? (G.frame % 2 ? 1 : -1) : 0;
    const white = this.flash > 0 ? '#ffffff' : null;
    this.drawBody(ctx, this.x + sx, white);
    if (this.frozen > 0) {                       // Eis-Hülle
      ctx.globalAlpha = this.frozen < 30 && (this.frozen >> 2) % 2 ? 0.3 : 0.55;
      this.drawBody(ctx, this.x, '#bfe6ff');
      ctx.globalAlpha = 1;
    }
    if (this.dummy) {
      if (this.comboDmg) pixelText(ctx, 'SCHADEN ' + this.comboDmg, this.x, this.y - this.h - 16, '#ffe27a', 'center');
    } else if (this.hp < this.maxHp && !this.dead) {
      const w = 20, x = Math.round(this.x - w / 2), y = Math.round(this.y - this.h - 10);
      ctx.fillStyle = '#1a0f24'; ctx.fillRect(x - 1, y - 1, w + 2, 4);
      ctx.fillStyle = '#e0503a'; ctx.fillRect(x, y, Math.max(0, Math.round(w * this.hp / this.maxHp)), 2);
    }
  }
}

// ---------- Strohgeist: Trainingspuppe, kann nicht sterben ----------
class Dummy extends Enemy {
  constructor(x) {
    super(x, LEVEL.ground);
    Object.assign(this, { w: 14, h: 38, hp: 999, maxHp: 999, dummy: true, home: x, idleT: 0,
      colors: ['#d8b36a', '#e2c27a', '#9a7444'] });
  }
  ai() {
    this.vx *= 0.8;
    if (this.onGround && Math.abs(this.home - this.x) > 4) this.vx = Math.sign(this.home - this.x) * 0.6;
    if (++this.idleT > 120) this.comboDmg = 0;
  }
  update() { if (this.hitstun > 0) this.idleT = 0; super.update(); this.hp = this.maxHp; }
  drawBody(ctx, x, white) {
    const w = this.hitstun > 0 ? -1 : 0;
    const parts = [
      [-1, -16, 3, 16, '#7a5432'],
      [-5 + w, -33, 10, 19, '#d8b36a'],
      [-12 + w, -29, 24, 3, '#9a7444'],
      [-4 + w, -40, 7, 7, '#e2c27a'],
      [-5 + w, -19, 10, 2, '#c8372d', 1],
    ];
    for (const p of parts) rigBox(ctx, x, this.y, this.facing, p[0], p[1], p[2], p[3], white || p[4], p[5]);
    if (!white) {
      ctx.fillStyle = '#5a3424';
      ctx.fillRect(Math.round(x - 2), Math.round(this.y - 37), 1, 1);
      ctx.fillRect(Math.round(x + 1), Math.round(this.y - 37), 1, 1);
    }
  }
}

// ---------- Kappa: klein, schnell, springt dich an ----------
class Kappa extends Enemy {
  constructor(x, y) {
    super(x, y);
    Object.assign(this, { kind: 'kappa', w: 12, h: 26, hp: 30, maxHp: 30, hopT: 0, rig: clonePose(KAPPA_POSES.idle),
      colors: ['#4d9a4a', '#6b6a34', '#d4ece4'] });
  }
  ai() {
    const P = this.player;
    if (P.state === 'dead') { this.vx *= 0.8; return; }
    if (this.cd > 0) this.cd--;
    switch (this.mode) {
      case 'walk': {
        const d = this.facePlayer();
        if (this.onGround) {
          this.vx *= 0.8;
          if (d < 76 && this.cd <= 0) { this.mode = 'crouch'; this.mt = 20; }
          else if (--this.hopT <= 0) { this.vy = -2.6; this.vx = this.facing * 1.4; this.hopT = 34; }
        }
        break;
      }
      case 'crouch':
        this.vx *= 0.7;
        if (--this.mt <= 0) { this.mode = 'lunge'; this.vy = -3.6; this.vx = this.facing * 3.8; this.hitDone = false; this.onGround = false; }
        break;
      case 'lunge':
        this.attackBox(-6, -24, 18, 24, 7, 3, -2.5);
        if (this.onGround) { this.mode = 'walk'; this.cd = 80; this.vx *= 0.3; }
        break;
    }
  }
  targetPose() {
    if (this.hitstun > 0 || this.held) return KAPPA_POSES.hurt;
    if (this.mode === 'crouch') return KAPPA_POSES.crouch;
    if (this.mode === 'lunge') return KAPPA_POSES.lunge;
    if (!this.onGround) return KAPPA_POSES.hop;
    return KAPPA_POSES.idle;
  }
  drawBody(ctx, x, white) { drawKappa(ctx, x, this.y, this.facing, this.rig, this.drawOpts(white)); }
}

// ---------- Oni-Plünderer: kleiner blauer Oni, schnell, schwach (Tutorial-Gegner) ----------
class Gaki extends Enemy {
  constructor(x, y) {
    super(x, y);
    Object.assign(this, { kind: 'gaki', w: 12, h: 34, hp: 22, maxHp: 22, cd: 50 + Math.random() * 40,
      rig: clonePose(ONI_POSES.idle), colors: ['#4f6fa8', '#6b4a2e', '#1a1420'] });
  }
  ai() {
    const P = this.player;
    if (this.cd > 0) this.cd--;
    if (P.state === 'dead' || G.cutscene) { this.vx *= 0.8; this.mode = 'walk'; return; }
    switch (this.mode) {
      case 'walk': {
        const d = this.facePlayer();
        if (d > 20) this.vx += (this.facing * 1.1 - this.vx) * 0.15;
        else { this.vx *= 0.7; if (this.cd <= 0) { this.mode = 'wind'; this.mt = 20; } }
        for (const o of G.enemies) if (o !== this && !o.dead && Math.abs(o.x - this.x) < 12) this.vx += Math.sign(this.x - o.x || 1) * 0.25;
        break;
      }
      case 'wind': this.vx *= 0.7; if (--this.mt <= 0) { this.mode = 'swing'; this.mt = 7; this.hitDone = false; this.vx = this.facing * 1.6; } break;
      case 'swing': this.attackBox(2, -32, 22, 32, 6, 2.4, -2); this.vx *= 0.85; if (--this.mt <= 0) { this.mode = 'rec'; this.mt = 24; } break;
      case 'rec': this.vx *= 0.8; if (--this.mt <= 0) { this.mode = 'walk'; this.cd = 60 + Math.random() * 50; } break;
    }
  }
  targetPose() {
    if (this.hitstun > 0 || this.held) return ONI_POSES.hurt;
    if (this.mode === 'wind' || this.mode === 'swing' || this.mode === 'rec') return ONI_POSES[this.mode];
    if (Math.abs(this.vx) > 0.15) return cyclePose(this.t, 0.22, 26, 10);
    return ONI_POSES.idle;
  }
  drawBody(ctx, x, white) {
    drawOni(ctx, x, this.y, this.facing, this.rig, this.drawOpts(white), ONI_V.gaki);
    if (!white && this.mode === 'wind' && (this.t >> 2) % 2) pixelText(ctx, '!', x, this.y - this.h - 14, '#ff5a5a', 'center');
  }
}

// ---------- Oni-Kommandant: Boss des Dorfes ----------
//  Unaufhaltsam, bis seine Haltung (poise) bricht: dann kniet er und ist wehrlos.
//  Angriffe: Keulenschwung, Bodenschlag mit Wellen (drüberspringen), Sturmangriff (ausweichen;
//  rennt er dabei gegen die Wand, ist er betäubt). Ab halber Kraft ruft er Verstärkung.
class OniBoss extends Enemy {
  constructor(x, y) {
    super(x, y);
    Object.assign(this, { kind: 'boss', boss: true, name: 'Kommandant Gōzan', w: 28, h: 68, hp: 260, maxHp: 260, kbMul: 0.5,
      grabbable: false, cd: 50, poise: 0, poiseMax: 40, stagger: 0, phase: 1, active: false,
      rig: clonePose(ONI_POSES.idle), colors: ['#3a3f6e', '#a3282b', '#c9a24a'] });
  }
  update() { if (this.stagger > 0 && --this.stagger === 0) { this.mode = 'walk'; this.cd = 30; } super.update(); }
  breakPoise(t = 150) {
    this.poise = 0; this.stagger = t; this.mode = 'kneel'; this.hitDone = true; this.vx = 0;
    G.shake = Math.max(G.shake, 6);
    FX.burst(this.x, this.y - 50, ['#ffd36b', '#ffffff'], 20, 2.6, 2, 24, 0);
    FX.num(this.x, this.y - this.h - 14, 'BETÄUBT', '#ffd36b');
    gameEvent('bossStagger');
  }
  ai() {
    const P = this.player;
    if (this.stagger > 0) { this.vx *= 0.8; return; }
    if (!this.active || P.state === 'dead') { this.vx *= 0.8; this.mode = 'walk'; return; }
    if (this.cd > 0) this.cd--;
    const sp = this.phase === 2 ? 0.88 : 1;
    switch (this.mode) {
      case 'walk': {
        const d = this.facePlayer();
        if (this.phase === 1 && this.hp < this.maxHp * 0.5) { this.phase = 2; this.mode = 'roar'; this.mt = 70; this.vx = 0; G.shake = 8; break; }
        if (this.cd <= 0) {
          const r = Math.random();
          if (d < 70 && r < 0.55) { this.mode = 'wind'; this.mt = Math.round(30 * sp); }
          else if (d > 100 && r < 0.65) { this.mode = 'cwind'; this.mt = Math.round(42 * sp); }
          else { this.mode = 'swind'; this.mt = Math.round(38 * sp); }
          break;
        }
        if (d > 50) this.vx += (this.facing * 0.75 - this.vx) * 0.08; else this.vx *= 0.8;
        break;
      }
      case 'wind': this.vx *= 0.8; if (--this.mt <= 0) { this.mode = 'swing'; this.mt = 10; this.hitDone = false; G.shake = Math.max(G.shake, 3); } break;
      case 'swing': this.attackBox(4, -66, 58, 66, 11, 4, -3.5); if (--this.mt <= 0) { this.mode = 'rec'; this.mt = Math.round(34 * sp); } break;
      case 'swind': this.vx *= 0.8; if (--this.mt <= 0) { this.mode = 'slam'; this.mt = 10; this.hitDone = false; this.slamDone = false; } break;
      case 'slam':
        if (!this.slamDone) {
          this.slamDone = true; G.shake = 9; G.hitstop = Math.max(G.hitstop, 4);
          const x0 = this.x + this.facing * 30;
          FX.burst(x0, this.y, ['#c9b9a6', '#8a7a6a', '#ff7a2a'], 26, 3, 2, 30);
          const spd = this.phase === 2 ? 3.6 : 3;
          G.effects.push(new BossWave(x0, 1, spd), new BossWave(x0, -1, spd));
        }
        this.attackBox(6, -50, 46, 50, 12, 3, -4);
        if (--this.mt <= 0) { this.mode = 'rec'; this.mt = Math.round(42 * sp); }
        break;
      case 'cwind':
        this.vx *= 0.7;
        if (this.mt % 10 === 0) FX.dust(this.x - this.facing * 10, this.y, 4);
        if (--this.mt <= 0) { this.facePlayer(); this.mode = 'charge'; this.mt = 80; this.hitDone = false; this.wall = 0; }
        break;
      case 'charge':
        this.vx = this.facing * (this.phase === 2 ? 6.2 : 5.4);
        if (this.t % 3 === 0) FX.dust(this.x - this.facing * 12, this.y, 2);
        this.attackBox(-10, -62, 40, 62, 10, 5, -3);
        if (this.wall === this.facing) {          // gegen die Wand gerannt: betäubt
          G.shake = 10; this.vx = -this.facing * 2;
          FX.burst(this.x + this.facing * 14, this.y - 40, ['#ffffff', '#c9b9a6'], 20, 3, 2, 26);
          this.breakPoise(130); gameEvent('bossCrash');
        } else if (--this.mt <= 0 || (this.facing * (this.x - P.x) > 90)) { this.mode = 'rec'; this.mt = 36; }
        break;
      case 'rec': this.vx *= 0.8; if (--this.mt <= 0) { this.mode = 'walk'; this.cd = this.phase === 2 ? 30 : 45; } break;
      case 'roar':
        this.vx = 0;
        if (this.mt === 50) { gameEvent('bossSummon'); G.shake = 10; }
        if (--this.mt <= 0) { this.mode = 'walk'; this.cd = 30; }
        break;
    }
  }
  targetPose() {
    if (this.stagger > 0) return this.hitstun > 0 ? ONI_POSES.hurt : ONI_POSES.kneel;
    if (this.hitstun > 0) return ONI_POSES.hurt;
    switch (this.mode) {
      case 'wind': case 'swind': return ONI_POSES.wind;
      case 'swing': return ONI_POSES.swing;
      case 'slam': case 'rec': return ONI_POSES.rec;
      case 'cwind': case 'charge': return ONI_POSES.charge;
      case 'roar': return ONI_POSES.roar;
    }
    if (Math.abs(this.vx) > 0.15) return cyclePose(this.t, 0.12, 22, 8);
    return ONI_POSES.idle;
  }
  die() {
    super.die();
    FX.burst(this.x, this.y - 34, ['#ffd36b', '#ff7a2a', '#ffffff'], 60, 4, 2, 60);
    G.shake = 12; G.hitstop = 20;
    gameEvent('bossDead');
  }
  drawBody(ctx, x, white) {
    drawOni(ctx, x, this.y, this.facing, this.rig, this.drawOpts(white), ONI_V.boss);
    if (!white && (this.mode === 'wind' || this.mode === 'swind' || this.mode === 'cwind') && (this.t >> 2) % 2) pixelText(ctx, '!', x, this.y - this.h - 18, '#ff3b3b', 'center', 16);
  }
  draw(ctx) {                    // eigener Lebensbalken unten im HUD, deshalb hier keiner
    const sx = this.hitstun > 0 && G.hitstop > 0 ? (G.frame % 2 ? 1 : -1) : 0;
    this.drawBody(ctx, this.x + sx, this.flash > 0 ? '#ffffff' : null);
  }
}

// Bodenwelle des Kommandanten: trifft den Spieler, wenn er nicht darüberspringt
class BossWave {
  constructor(x, dir, spd) { Object.assign(this, { x, dir, spd, t: 0, done: false, hit: false }); }
  update() {
    this.t++; this.x += this.dir * this.spd;
    const P = G.player;
    if (!this.hit && Math.abs(P.x - this.x) < 9 && P.y > LEVEL.ground - 16) { if (P.hurt(8, this.dir * 2.5, -3.5, this)) this.hit = true; }
    if (this.t > 120 || this.x < (LEVEL.lockL || 0) + 4 || this.x > (LEVEL.lockR || LEVEL.w) - 4) this.done = true;
  }
  draw(ctx) {
    const h = 8 + ((this.t * 3) % 9), y = LEVEL.ground;
    vbox(ctx, this.x - 4, y - h, 8, h, '#8a3a2a', 2);
    vbox(ctx, this.x - this.dir * 9 - 3, y - h + 4, 6, h - 4, '#6a4a3a', 1);
    ctx.fillStyle = '#ff7a2a'; ctx.fillRect(Math.round(this.x) - 1, y - h - 2, 2, 2);
  }
}

// ---------- Dorfbewohner (keine Gegner): fliehen, ducken sich, jubeln ----------
class Villager {
  constructor(x, look, mode = 'flee', o = {}) {
    Object.assign(this, { x, y: LEVEL.ground, look: Object.assign({ race: 'mensch', weapon: 'faust', armor: 'gewand' }, look),
      mode, facing: o.facing || -1, speed: o.speed || 1.6, delay: o.delay || 0, t: (Math.random() * 100) | 0,
      rig: clonePose(HERO_POSES.idle), done: false, tx: 0, after: 'idle', name: o.name || '' });
  }
  walkTo(tx, after = 'idle', speed = 1.4) { this.tx = tx; this.after = after; this.speed = speed; this.mode = 'walkTo'; }
  update() {
    if (this.delay > 0) { this.delay--; return; }
    this.t++;
    if (this.mode === 'flee') { this.x += this.facing * this.speed; if (this.x < -30 || this.x > LEVEL.w + 30) this.done = true; }
    else if (this.mode === 'walkTo') {
      const d = this.tx - this.x;
      if (Math.abs(d) <= this.speed) { this.x = this.tx; this.mode = this.after; }
      else { this.facing = Math.sign(d); this.x += this.facing * this.speed; }
    }
    const moving = this.mode === 'flee' || this.mode === 'walkTo';
    const name = moving ? 'run' : this.mode === 'cheer' ? ((this.t >> 4) % 2 ? 'cheer' : 'idle') : this.mode;
    lerpPose(this.rig, heroPose(name, this.t), 0.3);
  }
  draw(ctx) {
    if (this.delay > 0) return;
    const hop = this.mode === 'cheer' && (this.t >> 4) % 2 ? -2 : 0;
    drawHero(ctx, this.x, this.y + hop, this.facing, this.rig, this.look, { grounded: true, t: this.t, vx: this.mode === 'flee' ? this.speed * this.facing : 0 });
  }
}

// ---------- Oni: groß, langsam, schwere Keule ----------
class Oni extends Enemy {
  constructor(x, y) {
    super(x, y);
    Object.assign(this, { kind: 'oni', w: 22, h: 54, hp: 70, maxHp: 70, kbMul: 0.75, cd: 40, rig: clonePose(ONI_POSES.idle),
      colors: ['#b8352a', '#d99a2b', '#46404f'] });
  }
  ai() {
    const P = this.player;
    if (this.cd > 0) this.cd--;
    if (P.state === 'dead') { this.vx *= 0.8; this.mode = 'walk'; return; }
    switch (this.mode) {
      case 'walk': {
        const d = this.facePlayer();
        if (d > 34) this.vx += (this.facing * 0.6 - this.vx) * 0.1;
        else { this.vx *= 0.7; if (this.cd <= 0) { this.mode = 'wind'; this.mt = 34; } }
        break;
      }
      case 'wind': this.vx *= 0.8; if (--this.mt <= 0) { this.mode = 'swing'; this.mt = 10; this.hitDone = false; G.shake = Math.max(G.shake, 2); } break;
      case 'swing': this.attackBox(4, -48, 42, 48, 12, 3.6, -3); if (--this.mt <= 0) { this.mode = 'rec'; this.mt = 30; } break;
      case 'rec': this.vx *= 0.8; if (--this.mt <= 0) { this.mode = 'walk'; this.cd = 50; } break;
    }
  }
  targetPose() {
    if (this.hitstun > 0 || this.held) return ONI_POSES.hurt;
    if (this.mode === 'wind' || this.mode === 'swing' || this.mode === 'rec') return ONI_POSES[this.mode];
    if (Math.abs(this.vx) > 0.15) return cyclePose(this.t, 0.14, 22, 8);
    return ONI_POSES.idle;
  }
  drawBody(ctx, x, white) {
    drawOni(ctx, x, this.y, this.facing, this.rig, this.drawOpts(white));
    if (!white && this.mode === 'wind' && (this.t >> 2) % 2) pixelText(ctx, '!', x, this.y - this.h - 22, '#ff5a5a', 'center');
  }
}

// ============================================================
//  Gegner der offenen Welt
//    Himmel:     Himmelssoldat (Tianbing), Raijū (Donnerbiest, fliegt)
//    Unterwelt:  Onibi (Geisterflamme, fliegt, schießt), Gozu & Mezu (Höllenwächter)
// ============================================================

// ---------- Himmelssoldat: goldene Rüstung, Hellebarde mit langem Stoß ----------
class Tianbing extends Enemy {
  constructor(x, y) {
    super(x, y);
    Object.assign(this, { kind: 'tianbing', w: 12, h: 40, hp: 60, maxHp: 60, cd: 40 + Math.random() * 40, rig: clonePose(HERO_POSES.idle),
      look: { name: '', race: 'mensch', skin: '#f2c9a0', hair: '#1d1a2b', outfit: '#e8e0d0', accent: '#c9a24a', weapon: 'guandao', armor: 'panzer' },
      colors: ['#c9a24a', '#e8e0d0', '#dfe6ee'] });
  }
  ai() {
    const P = this.player;
    if (this.cd > 0) this.cd--;
    if (P.state === 'dead') { this.vx *= 0.8; this.mode = 'walk'; return; }
    switch (this.mode) {
      case 'walk': {
        const d = this.facePlayer();
        if (d > 48) this.vx += (this.facing * 1.05 - this.vx) * 0.12;
        else { this.vx *= 0.7; if (this.cd <= 0 && Math.abs(P.y - this.y) < 40) { this.mode = 'wind'; this.mt = 24; } }
        break;
      }
      case 'wind': this.vx *= 0.7; if (--this.mt <= 0) { this.mode = 'thrust'; this.mt = 10; this.hitDone = false; this.vx = this.facing * 3.4; } break;
      case 'thrust': this.attackBox(0, -36, 48, 14, 12, 3.2, -2); this.vx *= 0.88; if (--this.mt <= 0) { this.mode = 'rec'; this.mt = 26; } break;
      case 'rec': this.vx *= 0.8; if (--this.mt <= 0) { this.mode = 'walk'; this.cd = 55 + Math.random() * 40; } break;
    }
  }
  targetPose() {
    const name = this.hitstun > 0 || this.held ? 'hurt' : this.mode === 'wind' ? 'wpThrustWind' : this.mode === 'thrust' || this.mode === 'rec' ? 'wpThrust'
      : !this.onGround ? 'fall' : Math.abs(this.vx) > 0.3 ? 'run' : 'idle';
    return heroPose(name, this.t);
  }
  drawBody(ctx, x, white) {
    drawHero(ctx, x, this.y, this.facing, this.rig, this.look, { tint: white, grounded: this.onGround, vx: this.vx, vy: this.vy, t: this.t });
    if (!white && this.mode === 'wind' && (this.t >> 2) % 2) pixelText(ctx, '!', x, this.y - this.h - 16, '#ff5a5a', 'center');
  }
}

// ---------- Fliegende Gegner: schweben, fallen bei Treffern, fangen sich wieder ----------
class Flyer extends Enemy {
  constructor(x, y) { super(x, y); Object.assign(this, { fly: true, side: Math.random() < 0.5 ? -1 : 1, grabbable: true }); }
  hover(dx, dy, spd = 1.8) {
    const P = this.player;
    const tx = P.x + this.side * dx, ty = P.y + dy + Math.sin(this.t * 0.05) * 10;
    this.vx += (clamp((tx - this.x) * 0.04, -spd, spd) - this.vx) * 0.1;
    this.vy += (clamp((ty - this.y) * 0.04, -spd, spd) - this.vy) * 0.1;
    this.facing = Math.sign(P.x - this.x) || this.facing;
    return Math.hypot(P.x - this.x, P.y - this.y);
  }
}

// ---------- Raijū: Donnerbiest, stürzt sich blitzschnell herab ----------
class Raiju extends Flyer {
  constructor(x, y) {
    super(x, y);
    Object.assign(this, { kind: 'raiju', w: 18, h: 14, hp: 28, maxHp: 28, cd: 60 + Math.random() * 60, colors: ['#9fd8ff', '#ffe066', '#3d6fb5'] });
  }
  ai() {
    const P = this.player;
    if (this.cd > 0) this.cd--;
    switch (this.mode) {
      case 'walk': {
        const d = this.hover(70, -58);
        if (this.cd <= 0 && d < 220 && P.state !== 'dead') { this.mode = 'wind'; this.mt = 28; }
        break;
      }
      case 'wind':
        this.vx *= 0.85; this.vy *= 0.85;
        if (--this.mt <= 0) {
          const dx = P.x - this.x, dy = (P.y - 18) - (this.y - 7), l = Math.hypot(dx, dy) || 1;
          this.vx = dx / l * 4.8; this.vy = dy / l * 4.8; this.facing = Math.sign(dx) || 1;
          this.mode = 'dive'; this.mt = 36; this.hitDone = false;
        }
        break;
      case 'dive':
        this.attackBox(-10, -15, 20, 16, 9, 2.5, -2.5);
        if (this.t % 2 === 0) FX.burst(this.x, this.y - 7, ['#fff6a0', '#9fd8ff'], 1, 0.5, 1, 10, 0);
        if (this.wall || this.onGround || --this.mt <= 0) { this.mode = 'rec'; this.mt = 30; this.side = -this.side; }
        break;
      case 'rec': this.vy += (-1.6 - this.vy) * 0.1; this.vx *= 0.9; if (--this.mt <= 0) { this.mode = 'walk'; this.cd = 90 + Math.random() * 60; } break;
    }
  }
  drawBody(ctx, x, white) {
    const f = this.facing, y = this.y, c = col => white || col, t = this.t;
    const wob = this.mode === 'wind' ? (t % 2 ? 1 : -1) : 0;
    // Blitzschwanz
    for (let i = 0; i < 4; i++) vbox(ctx, x - f * (10 + i * 3) - 1, y - 10 + (i % 2 ? -2 : 1), 3, 2, c(i % 2 ? '#ffe066' : '#fff6a0'), 0);
    vbox(ctx, x - 8 + wob, y - 12, 16, 8, c('#9fd8ff'), 2);           // Körper
    vbox(ctx, x - 8 + wob, y - 6, 16, 2, c('#3d6fb5'), 0);
    vbox(ctx, x + f * 7 - 4 + wob, y - 15, 8, 7, c('#c8ecff'), 2);    // Kopf
    vbox(ctx, x + f * 7 - 3 + wob, y - 18, 2, 3, c('#ffe066'), 0);    // Ohren
    vbox(ctx, x + f * 7 + 1 + wob, y - 18, 2, 3, c('#ffe066'), 0);
    for (const lx of [-6, -1, 4]) vbox(ctx, x + lx + wob, y - 4, 2, 4, c('#3d6fb5'), 0);   // Beine
    if (!white) {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x + f * 9 - (f < 0 ? 1 : 0) + wob), Math.round(y - 13), 1, 1);
      if (this.mode === 'wind' && (t >> 2) % 2) pixelText(ctx, '!', x, y - 30, '#ff5a5a', 'center');
    }
  }
}

// ---------- Onibi: Geisterflamme, schießt Feuerkugeln (parieren wirft sie zurück!) ----------
class Onibi extends Flyer {
  constructor(x, y) {
    super(x, y);
    Object.assign(this, { kind: 'onibi', w: 12, h: 14, hp: 18, maxHp: 18, cd: 70 + Math.random() * 60, kbMul: 1.3, colors: ['#7af0ff', '#3fc6dc', '#ffffff'] });
  }
  ai() {
    const P = this.player;
    if (this.cd > 0) this.cd--;
    switch (this.mode) {
      case 'walk': { const d = this.hover(95, -46, 1.3); if (this.cd <= 0 && d < 240 && P.state !== 'dead') { this.mode = 'wind'; this.mt = 32; } break; }
      case 'wind':
        this.vx *= 0.9; this.vy *= 0.9;
        if (--this.mt <= 0) {
          const dx = P.x - this.x, dy = (P.y - 20) - (this.y - 7), l = Math.hypot(dx, dy) || 1;
          G.effects.push(new EnemyShot(this.x, this.y - 7, dx / l * 2.4, dy / l * 2.4, 8, '#7af0ff'));
          this.mode = 'rec'; this.mt = 24;
        }
        break;
      case 'rec': this.vx *= 0.9; this.vy *= 0.9; if (--this.mt <= 0) { this.mode = 'walk'; this.cd = 110 + Math.random() * 70; } break;
    }
  }
  drawBody(ctx, x, white) {
    const y = this.y, t = this.t, c = col => white || col, big = this.mode === 'wind' ? 2 : 0;
    for (let i = 0; i < 4; i++) {
      const w = 12 - i * 3 + big, h = 7 + ((t + i * 5) % 6), fl = Math.sin(t * 0.3 + i) * 1.5;
      vbox(ctx, x - w / 2 + fl, y - 4 - h - i * 2, w, h, c(['#3fc6dc', '#7af0ff', '#c8faff', '#ffffff'][i]), 0);
    }
    vbox(ctx, x - 4, y - 9, 8, 6, c('#d8e8ec'), 1);              // kleiner Schädel
    if (!white) {
      ctx.fillStyle = '#1a1420';
      ctx.fillRect(Math.round(x - 3), Math.round(y - 8), 2, 2); ctx.fillRect(Math.round(x + 1), Math.round(y - 8), 2, 2);
      ctx.fillRect(Math.round(x - 1), Math.round(y - 5), 2, 1);
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(80,220,255,0.07)';
      ctx.fillRect(Math.round(x - 11), Math.round(y - 22), 22, 18); ctx.fillRect(Math.round(x - 7), Math.round(y - 27), 14, 26);
      ctx.globalCompositeOperation = 'source-over';
    }
  }
}

// ---------- Geschoss eines Gegners: zurückparierbar ----------
class EnemyShot {
  constructor(x, y, vx, vy, dmg, col) { Object.assign(this, { x, y, vx, vy, dmg, col, t: 0, done: false, friendly: false }); }
  update() {
    this.t++; this.x += this.vx; this.y += this.vy;
    if (this.friendly) {
      for (const e of G.enemies) {
        if (e.dead || e.held) continue;
        if (Math.abs(e.x - this.x) < e.w / 2 + 4 && this.y > e.y - e.h - 4 && this.y < e.y + 4) {
          hitEnemy(e, { dmg: G.player.dmg(14), kx: Math.sign(this.vx) * 3, ky: -3, stun: 40, stop: 6, name: 'Zurückgeworfen' });
          this.pop(); return;
        }
      }
    } else {
      const P = G.player;
      if (Math.abs(P.x - this.x) < P.w / 2 + 3 && this.y > P.y - P.h && this.y < P.y) {
        if (P.hurt(this.dmg, Math.sign(this.vx) * 2, -2, this) && !this.friendly) { this.pop(); return; }
      }
    }
    if (this.t > 260 || (typeof solidAt === 'function' && solidAt(this.x, this.y))) this.pop();
  }
  pop() { this.done = true; FX.burst(this.x, this.y, [this.col, '#ffffff'], 8, 1.6, 1, 14, 0); }
  reflect(dir) {                                  // Parade: fliegt schneller zurück und trifft Gegner
    this.friendly = true; this.vx = dir * 4.2; this.vy = -0.2; this.col = '#ffd36b'; this.t = 0;
  }
  draw(ctx) {
    const s = 3 + ((this.t >> 2) % 2);
    vbox(ctx, this.x - s, this.y - s, s * 2, s * 2, this.col, 0);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(this.x - 1), Math.round(this.y - 1), 2, 2);
  }
}

// ---------- Gozu (Ochsenkopf) und Mezu (Pferdegesicht): Wächter der Unterwelt ----------
class Gozu extends Oni {
  constructor(x, y, horse = false) {
    super(x, y);
    Object.assign(this, { kind: horse ? 'mezu' : 'gozu', hp: 110, maxHp: 110, kbMul: 0.6, horse,
      colors: horse ? ['#8a8a92', '#3a2a4a', '#e8e0d0'] : ['#5a3a2a', '#7a1a1a', '#d8c8a0'] });
  }
  drawBody(ctx, x, white) {
    drawOni(ctx, x, this.y, this.facing, this.rig, this.drawOpts(white), this.horse ? ONI_V.mezu : ONI_V.gozu);
    if (!white && this.mode === 'wind' && (this.t >> 2) % 2) pixelText(ctx, '!', x, this.y - this.h - 22, '#ff5a5a', 'center');
  }
}
