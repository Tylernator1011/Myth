'use strict';
// ============================================================
//  Hauptschleife, Spielphasen, HUD
//    title = Titelmenü (Dorf brennt im Hintergrund)
//    play  = Spiel läuft (Tutorial im Dorf oder Trainingsarena)
//    menu  = Pause / Fass: Spiel steht still
// ============================================================
{
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  canvas.width = VW; canvas.height = VH;
  ctx.imageSmoothingEnabled = false;

  Save.load();
  Input.init();
  UI.init();
  G.player = new Player(Object.assign({}, DEFAULT_LOOK, Save.data ? Save.data.look : {}));
  G.arena = false;
  loadLevel('village');

  // ---------- Spielphasen ----------
  function applySave() {
    const P = G.player;
    P.look = Save.data.look;
    G.traits = (Save.data.traits || []).slice(); Traits.refresh();
    P.refreshStats();
  }
  function startStory(cp) {
    if (G.settings.full) UI.enterFull();
    UI.close(); G.arena = false; G.mode = 'play'; Input.clear();
    Story.start(cp);
    canvas.focus();
  }
  function startArena() {
    if (G.settings.full) UI.enterFull();
    UI.close(); Story.stop(); G.arena = true; G.mode = 'play'; Input.clear();
    loadLevel('shrine'); G.cam.y = 0;
    G.spawnX = 80;
    G.enemies = [new Dummy(200)];
    G.effects = []; G.wave = 0; G.waveT = 60;
    Combo.reset(); G.player.reset(); G.cam.x = 0;
    G.msg = { text: 'TRAININGSARENA', sub: 'DER STROHGEIST ZEIGT DEINEN KOMBO-SCHADEN', t: 150 };
    canvas.focus();
  }
  function toTitle() {
    Story.stop(); G.arena = false; G.mode = 'title';
    loadLevel('village'); G.enemies = []; G.effects = []; G.cam.y = 0;
    if (Save.data && Save.data.story.done) FIRE_LEVEL = 0;   // nach dem Tutorial brennt das Dorf nicht mehr
    UI.openTitle();
  }
  UI.onNewGame = look => { Save.newGame(look); applySave(); startStory(0); };
  UI.onContinue = () => { applySave(); startStory(Save.data.story.done ? 10 : Save.data.story.cp || 0); };
  UI.onArena = () => { applySave(); startArena(); };
  UI.onTitle = toTitle;
  UI.onCheckpoint = () => { G.mode = 'play'; Story.respawn(); canvas.focus(); };
  function pause() { if (G.mode !== 'play') return; G.mode = 'menu'; UI.openPause('char'); }
  canvas.addEventListener('pointerdown', () => { canvas.focus(); if (G.mode === 'play' && G.settings.full) UI.enterFull(); });
  // Vollbild verlassen (z. B. mit Esc) pausiert das Spiel
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) pause(); });

  // ---------- Update ----------
  function step() {
    G.frame++;
    Input.poll();
    updatePetals(); updateFires();
    if (G.shake > 0.3) G.shake *= 0.84; else G.shake = 0;
    if (G.mode === 'title') { G.cam.x = (Math.sin(G.frame * 0.002) * 0.5 + 0.5) * (LEVEL.w - VW); Input.decay(); return; }
    if (G.mode === 'map') {
      if (Input.take('map') || Input.take('pause') || Input.take('interact')) G.mode = 'play';
      Input.decay(); return;
    }
    if (G.mode !== 'play') { Input.decay(); return; }
    if (Input.buf.pause > 0) { Input.buf.pause = 0; pause(); return; }
    if (typeof Admin !== 'undefined') Admin.tick();
    if (typeof CutIn !== 'undefined' && CutIn.block()) return;   // Boss-Einblendung: alles steht still
    if (G.hitstop > 0) { G.hitstop--; return; }     // Eingaben bleiben im Puffer
    G.player.update();
    for (const e of G.enemies) e.update();
    for (const f of G.effects) f.update();
    G.effects = G.effects.filter(f => !f.done);
    G.enemies = G.enemies.filter(e => !e.dead);
    FX.update();
    Combo.tick();
    Story.update();
    Explore.update();
    if (G.mode !== 'play') { Input.decay(); return; }
    if (G.arena) updateWaves();
    if (G.msg && --G.msg.t <= 0) G.msg = null;
    const P = G.player;
    const lo = LEVEL.lockL || 0, hi = (LEVEL.lockR || LEVEL.w) - VW;
    let target = clamp(P.x - VW / 2 + P.facing * 28, lo, Math.max(lo, hi));
    if (G.cutscene && Story.boss) target = clamp((P.x + Story.boss.x) / 2 - VW / 2, lo, Math.max(lo, hi));
    G.cam.x += (target - G.cam.x) * 0.1;
    if (LEVEL.grid) {                                  // Räume der offenen Welt: Kamera folgt auch nach oben/unten
      const ty = clamp(P.y - 130, 0, Math.max(0, LEVEL.h - VH));
      G.cam.y += (ty - G.cam.y) * 0.12;
    } else G.cam.y = 0;
    Input.decay();
  }

  // ---------- Zeichnen ----------
  function render() {
    const sh = G.settings.shake ? G.shake : 0;
    const sx = sh ? (Math.random() * 2 - 1) * sh : 0, sy = sh ? (Math.random() * 2 - 1) * sh * 0.6 : 0;
    drawBackground(ctx);
    ctx.save();
    ctx.translate(Math.round(-G.cam.x + sx), Math.round(-G.cam.y + sy));
    drawWorld(ctx);
    if (G.mode !== 'title') {
      Story.drawWorld(ctx);
      Explore.drawWorld(ctx);
      for (const f of G.effects) if (f instanceof FoxFire) f.draw(ctx);
      for (const e of G.enemies) e.draw(ctx);
      G.player.draw(ctx);
      for (const f of G.effects) if (!(f instanceof FoxFire)) f.draw(ctx);
    }
    drawFires(ctx, true);
    FX.draw(ctx);
    ctx.restore();
    drawPetals(ctx);
    if (G.mode !== 'title') { drawHUD(); Explore.drawHUD(ctx); if (typeof CutIn !== 'undefined') CutIn.draw(ctx); }
    if (G.mode === 'map') Explore.drawMap(ctx);
    else { ctx.fillStyle = 'rgba(14,8,22,0.35)'; ctx.fillRect(0, 0, VW, VH); }
  }

  function drawHUD() {
    const P = G.player;
    pixelText(ctx, P.look.name.toUpperCase(), 8, 7, '#f3e9dc');
    ctx.fillStyle = '#1a0f24'; ctx.fillRect(7, 18, 84, 8);
    const w = Math.max(0, Math.round(82 * P.hp / P.maxHp));
    vbox(ctx, 8, 20, 82, 5, '#3a2440', 0);
    if (w > 0) vbox(ctx, 8, 20, w, 5, P.hp > P.maxHp * 0.3 ? '#e0503a' : '#ff2d55', 0);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(8, 20, w, 1);
    let y = 30;
    if (Skills.data.unlocked.length) {           // Ki erst, wenn es Techniken gibt
      ctx.fillStyle = '#1a0f24'; ctx.fillRect(7, 27, 84, 5);
      vbox(ctx, 8, 28, 82, 3, '#2a2448', 0);
      const kw = Math.round(82 * P.ki / KI_MAX);
      if (kw > 0) vbox(ctx, 8, 28, kw, 3, P.ki >= KI_MAX ? '#8ff3ff' : '#3fc6dc', 0);
      ctx.fillStyle = '#1a0f24';
      for (let k = 1; k < 4; k++) ctx.fillRect(8 + Math.round(82 * k / 4), 28, 1, 3);
      pixelText(ctx, 'KI', 96, 26, '#8ff3ff');
      y = 38;
    }
    // Spieler-Level und Erfahrung (goldene Linie unter den Leisten)
    if (!G.arena && Save.data && Save.data.story.done) {
      const D = Skills.data, need = xpNeed(D.level);
      pixelText(ctx, 'LV ' + D.level, 96, 16, '#f2c14e');
      ctx.fillStyle = '#1a0f24'; ctx.fillRect(7, y - 5, 84, 3);
      ctx.fillStyle = '#f2c14e'; ctx.fillRect(8, y - 4, D.level >= LEVEL_MAX ? 82 : Math.round(82 * D.xp / need), 1);
      if (Skills.points() > 0 && (G.frame >> 5) % 2) pixelText(ctx, '+' + Skills.points(), 120, 16, '#ffe29a');
      y += 2;
    }
    G.traits.forEach((id, i) => { const T = TRAITS.find(t => t.id === id); if (T) vbox(ctx, 10 + i * 12, y, 8, 8, T.col, 2); });
    if (!G.arena && Explore.active && Save.data) {          // Mon
      const mx = 10 + G.traits.length * 12 + (G.traits.length ? 4 : 0);
      vbox(ctx, mx, y + 1, 6, 6, '#e8b43a', 1); ctx.fillStyle = '#5a3a14'; ctx.fillRect(mx + 2, y + 3, 2, 2);
      pixelText(ctx, String(Traits.mon), mx + 9, y, Traits.monT > 0 ? '#fff2b0' : '#ffd36b');
      if (Traits.monT > 0) Traits.monT--;
      Titles.drawHUD(ctx, y + 11);                     // Titel: nur Zierde
    }
    pixelText(ctx, G.arena ? (G.wave ? 'WELLE ' + G.wave : 'TRAINING') : LEVEL.name.toUpperCase(), VW / 2, 7, '#f2c14e', 'center');
    if (Combo.count >= 2) {
      const pop = Combo.lastT > 44 ? 2 : 0;
      pixelText(ctx, String(Combo.count), VW - 10, 8 - pop, '#ffffff', 'right', 16);
      pixelText(ctx, 'TREFFER', VW - 10, 28, '#f2c14e', 'right');
      const g = Combo.grade();
      if (g) pixelText(ctx, 'STIL ' + g, VW - 10, 40, g === 'S' ? '#ff5ad1' : g === 'A' ? '#ffd54a' : '#9fd8ff', 'right');
      if (Combo.lastT > 0) pixelText(ctx, Combo.last.toUpperCase(), VW - 10, 52, '#f3e9dc', 'right');
      const bw = Math.round(60 * Combo.timer / 110);
      ctx.fillStyle = '#f2c14e'; ctx.fillRect(VW - 10 - bw, 64, bw, 1);
    }
    // Technik-Plätze unten links (nur wenn etwas gelernt ist)
    if (Skills.anySlot() && !(Story.boss && Story.boss.active && !Story.boss.dead)) {
      for (let i = 0; i < SKILL_SLOTS; i++) {
        const s = Skills.slot(i), x = 8 + i * 34, sy = VH - 24;
        ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(x, sy, 30, 18);
        const key = actionKey('skill' + (i + 1));
        if (!s) { pixelText(ctx, key.slice(0, 2), x + 15, sy + 5, '#4a4030', 'center'); continue; }
        ctx.globalAlpha = P.ki >= s.ki ? 1 : 0.4;
        vbox(ctx, x + 3, sy + 4, 9, 9, s.col, 2);
        pixelText(ctx, key.slice(0, 2), x + 15, sy + 3, '#ffffff');
        ctx.globalAlpha = 1;
        for (let k = 0; k < s.N.max; k++) { ctx.fillStyle = k < s.rank ? s.col : '#3a2a4a'; ctx.fillRect(x + 16 + k * 4, sy + 14, 3, 2); }
      }
    }
    // Level aufgestiegen
    if (Skills.lvlT > 0) {
      Skills.lvlT--;
      ctx.globalAlpha = Math.min(1, Skills.lvlT / 20);
      pixelText(ctx, 'LEVEL ' + Skills.data.level, VW / 2, 128, '#ffe29a', 'center', 16);
      pixelText(ctx, '+1 SKILLPUNKT · IM MENÜ UNTER SKILL-BAUM', VW / 2, 150, '#f2c14e', 'center');
      ctx.globalAlpha = 1;
    }
    Story.drawHUD(ctx);
    if (G.msg) {
      ctx.globalAlpha = Math.min(1, G.msg.t / 20);
      pixelText(ctx, G.msg.text, VW / 2, 82, '#ffffff', 'center', 16);
      if (G.msg.sub) pixelText(ctx, G.msg.sub, VW / 2, 104, '#f2c14e', 'center');
      ctx.globalAlpha = 1;
    }
    if (G.mode === 'menu') { ctx.fillStyle = 'rgba(14,8,22,0.45)'; ctx.fillRect(0, 0, VW, VH); }
  }

  // ---------- Schleife mit festem Zeitschritt (60/s) ----------
  let last = performance.now(), acc = 0;
  const STEP = 1000 / 60;
  function loop(now) {
    acc += Math.min(now - last, 100); last = now;
    while (acc >= STEP) { step(); acc -= STEP; }
    render();
    requestAnimationFrame(loop);
  }
  window.MYTHEN_DEBUG = { step, render, startStory, startArena, toTitle };   // für Tests in der Konsole
  const go = () => { toTitle(); requestAnimationFrame(loop); };
  if (document.fonts && document.fonts.load) document.fonts.load('8px "Press Start 2P"').then(go, go);
  else go();
}
