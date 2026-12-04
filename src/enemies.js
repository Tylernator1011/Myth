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
      if (G.cutscene && !this.boss) this.vx *= 0.8; else this.ai();
      this.vy = Math.min(this.vy + PHYS.grav, PHYS.maxFall);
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
    if (!this.dummy) { Skills.track('kills'); if (this.kind) Skills.track(this.kind); }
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
    Object.assign(this, { kind: 'boss', boss: true, name: 'Kommandant Gōzan', w: 28, h: 68, hp: 380, maxHp: 380, kbMul: 0.5,
      grabbable: false, cd: 50, poise: 0, poiseMax: 55, stagger: 0, phase: 1, active: false,
      rig: clonePose(ONI_POSES.idle), colors: ['#3a3f6e', '#a3282b', '#c9a24a'] });
  }
  update() { if (this.stagger > 0 && --this.stagger === 0) { this.mode = 'walk'; this.cd = 30; } super.update(); }
  breakPoise(t = 110) {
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
    const sp = this.phase === 2 ? 0.75 : 1;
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
      case 'swing': this.attackBox(4, -66, 58, 66, 14, 4, -3.5); if (--this.mt <= 0) { this.mode = 'rec'; this.mt = Math.round(34 * sp); } break;
      case 'swind': this.vx *= 0.8; if (--this.mt <= 0) { this.mode = 'slam'; this.mt = 10; this.hitDone = false; this.slamDone = false; } break;
      case 'slam':
        if (!this.slamDone) {
          this.slamDone = true; G.shake = 9; G.hitstop = Math.max(G.hitstop, 4);
          const x0 = this.x + this.facing * 30;
          FX.burst(x0, this.y, ['#c9b9a6', '#8a7a6a', '#ff7a2a'], 26, 3, 2, 30);
          const spd = this.phase === 2 ? 3.6 : 3;
          G.effects.push(new BossWave(x0, 1, spd), new BossWave(x0, -1, spd));
        }
        this.attackBox(6, -50, 46, 50, 16, 3, -4);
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
        this.attackBox(-10, -62, 40, 62, 12, 5, -3);
        if (this.wall === this.facing) {          // gegen die Wand gerannt: betäubt
          G.shake = 10; this.vx = -this.facing * 2;
          FX.burst(this.x + this.facing * 14, this.y - 40, ['#ffffff', '#c9b9a6'], 20, 3, 2, 26);
          this.breakPoise(130); gameEvent('bossCrash');
        } else if (--this.mt <= 0 || (this.facing * (this.x - P.x) > 90)) { this.mode = 'rec'; this.mt = 36; }
        break;
      case 'rec': this.vx *= 0.8; if (--this.mt <= 0) { this.mode = 'walk'; this.cd = this.phase === 2 ? 18 : 40; } break;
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
    if (!this.hit && Math.abs(P.x - this.x) < 9 && P.y > LEVEL.ground - 16) { if (P.hurt(10, this.dir * 2.5, -3.5, this)) this.hit = true; }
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
