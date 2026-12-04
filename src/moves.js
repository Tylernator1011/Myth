'use strict';
// ============================================================
//  Waffen-Movesets
//
//  Gleiche Tasten für alle Waffen, aber jede Waffe hat eigene Angriffe:
//    l1..l4  = Boden-Kette (J)       heavy  = schwerer Angriff (K)
//    upper   = Uppercut (W+K)        a1..a3 = Luft-Kette (J in der Luft)
//    aheavy  = Luft-Schwerangriff (K in der Luft). Downslam (S+K) und Packen (L) teilen sich alle.
//
//  Felder: s/a/r = Startup/aktive/Erholungs-Frames, dmg = Grundschaden,
//    kx/ky = Rückstoß, stun = Trefferstarre, stop = Hitstop,
//    box = Trefferzone [x, y, breite, höhe] ab den Füßen (negatives x = hinter dir),
//    poses = [Ausholen, Treffer, Nachschwung] oder 'spin' für Wirbelangriffe,
//    multi = trifft alle N Frames erneut, armor = Gegner können dich beim Ausholen nicht unterbrechen,
//    lunge = Vorwärtsschub, rise = Spieler steigt mit auf, launch = schleudert hoch,
//    quake = schickt eine Bodenwelle los
// ============================================================

const SHARED_MOVES = {
  grab:     { kind: 'grab', s: 3, a: 5, r: 16, box: [2, -36, 16, 24], poses: ['grab', 'grab', 'grab'], name: 'Packen' },
  throwRec: { kind: 'grab', s: 0, a: 0, r: 14, box: [0, 0, 0, 0], poses: ['throw', 'throw', 'throw'] },
};

const W_THRUST = ['wpThrustWind', 'wpThrust', 'wpThrust'];
const W_SWING = ['wpBack', 'wpFwd', 'wpFwd'];
const W_CHOP = ['wpUp', 'wpDownFwd', 'wpDownFwd'];
const W_RISE = ['wpLow', 'wpRise', 'wpRise'];
const W_AIRSWING = ['wpAirBack', 'wpAirFwd', 'wpAirFwd'];
const W_AIRCHOP = ['wpAirUp', 'wpAirDownFwd', 'wpAirDownFwd'];

const MOVESETS = {
  // ---------- Fäuste: schnelle Schläge und Tritte ----------
  faust: {
    l1: { kind: 'light', s: 4, a: 3, r: 10, dmg: 4, kx: 0.8, ky: -0.6, stun: 22, stop: 3, box: [4, -36, 18, 12], poses: ['windup', 'jab', 'jab'], next: 'l2', lunge: 1.4, name: 'Schlag' },
    l2: { kind: 'light', s: 4, a: 3, r: 10, dmg: 4, kx: 0.8, ky: -0.6, stun: 22, stop: 3, box: [4, -36, 18, 12], poses: ['windup', 'cross', 'cross'], next: 'l3', lunge: 1.4, name: 'Schlag' },
    l3: { kind: 'light', s: 6, a: 4, r: 16, dmg: 7, kx: 2.2, ky: -1.8, stun: 26, stop: 6, box: [2, -28, 22, 12], poses: ['windup', 'kick', 'kick'], lunge: 2, name: 'Tritt' },
    heavy: { kind: 'heavy', s: 9, a: 4, r: 18, dmg: 11, kx: 4.8, ky: -2.2, stun: 30, stop: 8, box: [4, -38, 27, 16], poses: ['windup', 'palm', 'palm'], lunge: 3.4, name: 'Palmstoss' },
    upper: { kind: 'heavy', s: 6, a: 6, r: 16, dmg: 8, kx: 0.2, ky: -5.4, stun: 46, stop: 6, box: [0, -58, 18, 46], poses: ['upper', 'upper', 'upper'], launch: true, rise: -3.6, name: 'Uppercut' },
    a1: { kind: 'light', air: true, s: 3, a: 4, r: 8, dmg: 4, kx: 0.6, ky: -2.4, stun: 26, stop: 3, box: [2, -34, 20, 20], poses: ['jump', 'airkick', 'airkick'], next: 'a2', name: 'Luftschlag' },
    a2: { kind: 'light', air: true, s: 4, a: 4, r: 10, dmg: 5, kx: 1.0, ky: -1.8, stun: 28, stop: 4, box: [2, -42, 20, 22], poses: ['jump', 'airkick2', 'airkick2'], name: 'Luftschlag' },
    aheavy: { kind: 'heavy', air: true, s: 7, a: 5, r: 14, dmg: 9, kx: 3.5, ky: 3, stun: 32, stop: 7, box: [2, -22, 20, 22], poses: ['jump', 'dive', 'dive'], name: 'Sturzkick' },
  },

  // ---------- Tantō: sehr schnell, 4er-Kette, Wirbelklinge ----------
  tanto: {
    l1: { kind: 'light', s: 3, a: 2, r: 7, dmg: 3, kx: 0.6, ky: -0.5, stun: 20, stop: 2, box: [4, -36, 22, 12], poses: W_THRUST, next: 'l2', lunge: 1.6, name: 'Stich' },
    l2: { kind: 'light', s: 3, a: 3, r: 8, dmg: 3, kx: 0.6, ky: -0.5, stun: 20, stop: 2, box: [0, -42, 24, 22], poses: W_SWING, next: 'l3', lunge: 1.2, name: 'Schnitt' },
    l3: { kind: 'light', s: 3, a: 2, r: 7, dmg: 3, kx: 0.6, ky: -0.5, stun: 20, stop: 2, box: [4, -36, 22, 12], poses: W_THRUST, next: 'l4', lunge: 1.6, name: 'Stich' },
    l4: { kind: 'light', s: 5, a: 9, r: 12, dmg: 2, kx: 1.4, ky: -1.4, stun: 24, stop: 2, box: [-18, -42, 42, 30], poses: 'spin', multi: 3, lunge: 1, name: 'Wirbelklinge' },
    heavy: { kind: 'heavy', s: 6, a: 6, r: 16, dmg: 9, kx: 2.5, ky: -1.5, stun: 30, stop: 6, box: [0, -36, 26, 14], poses: W_THRUST, lunge: 6, name: 'Schattenstich' },
    upper: { kind: 'heavy', s: 5, a: 6, r: 14, dmg: 6, kx: 0.2, ky: -5.4, stun: 46, stop: 5, box: [0, -58, 20, 46], poses: W_RISE, launch: true, rise: -4, name: 'Mondsichel' },
    a1: { kind: 'light', air: true, s: 2, a: 3, r: 6, dmg: 3, kx: 0.4, ky: -2.4, stun: 24, stop: 2, box: [2, -42, 24, 26], poses: W_AIRSWING, next: 'a2', name: 'Luftschnitt' },
    a2: { kind: 'light', air: true, s: 2, a: 3, r: 6, dmg: 3, kx: 0.4, ky: -2.4, stun: 24, stop: 2, box: [2, -42, 24, 26], poses: W_AIRCHOP, next: 'a3', name: 'Luftschnitt' },
    a3: { kind: 'light', air: true, s: 3, a: 3, r: 8, dmg: 4, kx: 1, ky: -2, stun: 26, stop: 3, box: [2, -42, 24, 26], poses: W_AIRSWING, name: 'Luftschnitt' },
    aheavy: { kind: 'heavy', air: true, s: 5, a: 6, r: 12, dmg: 8, kx: 2.5, ky: 3, stun: 30, stop: 6, box: [0, -22, 24, 28], poses: W_AIRCHOP, name: 'Sturzstich' },
  },

  // ---------- Bō-Stab: Reichweite, Rundschläge treffen auch hinter dir ----------
  bo: {
    l1: { kind: 'light', s: 5, a: 3, r: 10, dmg: 4, kx: 1, ky: -0.6, stun: 22, stop: 3, box: [4, -36, 32, 10], poses: W_THRUST, next: 'l2', lunge: 1.2, name: 'Stockstoss' },
    l2: { kind: 'light', s: 6, a: 4, r: 12, dmg: 5, kx: 1.6, ky: -1.2, stun: 24, stop: 4, box: [-26, -44, 60, 24], poses: W_SWING, next: 'l3', name: 'Rundschlag' },
    l3: { kind: 'light', s: 6, a: 4, r: 16, dmg: 6, kx: 1.2, ky: -3.4, stun: 32, stop: 5, box: [-28, -16, 64, 16], poses: ['wpUp', 'wpSweep', 'wpSweep'], name: 'Fegen' },
    heavy: { kind: 'heavy', s: 8, a: 14, r: 18, dmg: 3, kx: 1.2, ky: -1.2, stun: 24, stop: 2, box: [-30, -50, 64, 42], poses: 'spin', multi: 4, lunge: 0.6, name: 'Wirbelstab' },
    upper: { kind: 'heavy', s: 6, a: 6, r: 16, dmg: 7, kx: 0.2, ky: -5.6, stun: 48, stop: 6, box: [0, -62, 26, 50], poses: W_RISE, launch: true, rise: -5, name: 'Stabsprung' },
    a1: { kind: 'light', air: true, s: 3, a: 4, r: 8, dmg: 4, kx: 0.5, ky: -2.4, stun: 26, stop: 3, box: [2, -40, 32, 16], poses: ['wpAirBack', 'wpAirFwd', 'wpAirFwd'], next: 'a2', name: 'Luftstoss' },
    a2: { kind: 'light', air: true, s: 4, a: 8, r: 10, dmg: 3, kx: 0.6, ky: -2, stun: 26, stop: 2, box: [-26, -50, 60, 44], poses: 'spin', multi: 4, name: 'Luftrad' },
    aheavy: { kind: 'heavy', air: true, s: 6, a: 6, r: 12, dmg: 9, kx: 1.5, ky: 3.2, stun: 32, stop: 7, box: [-6, -18, 30, 32], poses: ['wpAirUp', 'wpAirDown', 'wpAirDown'], name: 'Pfahlsturz' },
  },

  // ---------- Jian: ausgewogen, elegante Schwerthiebe ----------
  jian: {
    l1: { kind: 'light', s: 4, a: 3, r: 9, dmg: 5, kx: 0.8, ky: -0.6, stun: 22, stop: 3, box: [0, -46, 30, 24], poses: W_SWING, next: 'l2', lunge: 1.4, name: 'Hieb' },
    l2: { kind: 'light', s: 4, a: 3, r: 9, dmg: 5, kx: 0.8, ky: -0.6, stun: 22, stop: 3, box: [0, -46, 30, 30], poses: ['wpCrossBack', 'wpDownFwd', 'wpDownFwd'], next: 'l3', lunge: 1.4, name: 'Rueckhand' },
    l3: { kind: 'light', s: 6, a: 4, r: 14, dmg: 8, kx: 3, ky: -1.5, stun: 26, stop: 6, box: [4, -36, 34, 12], poses: W_THRUST, lunge: 3, name: 'Durchstoss' },
    heavy: { kind: 'heavy', s: 9, a: 5, r: 18, dmg: 13, kx: 4.5, ky: -2.5, stun: 32, stop: 8, box: [0, -56, 36, 56], poses: W_CHOP, lunge: 2.5, name: 'Himmelsschnitt' },
    upper: { kind: 'heavy', s: 6, a: 6, r: 16, dmg: 8, kx: 0.2, ky: -5.4, stun: 46, stop: 6, box: [0, -60, 26, 48], poses: W_RISE, launch: true, rise: -3.6, name: 'Drachenaufstieg' },
    a1: { kind: 'light', air: true, s: 3, a: 4, r: 8, dmg: 5, kx: 0.5, ky: -2.4, stun: 26, stop: 3, box: [0, -46, 30, 30], poses: W_AIRSWING, next: 'a2', name: 'Luftschnitt' },
    a2: { kind: 'light', air: true, s: 4, a: 4, r: 10, dmg: 5, kx: 1, ky: -1.8, stun: 28, stop: 4, box: [0, -46, 30, 34], poses: W_AIRCHOP, name: 'Luftschnitt' },
    aheavy: { kind: 'heavy', air: true, s: 7, a: 5, r: 14, dmg: 10, kx: 3, ky: 3, stun: 32, stop: 7, box: [0, -30, 30, 34], poses: W_AIRCHOP, name: 'Fallender Stern' },
  },

  // ---------- Kanabō: langsam, unaufhaltsam, gewaltiger Schaden ----------
  kanabo: {
    l1: { kind: 'light', s: 9, a: 4, r: 16, dmg: 9, kx: 2.5, ky: -1.2, stun: 30, stop: 6, box: [0, -48, 36, 32], poses: W_SWING, next: 'l2', lunge: 1.5, armor: true, name: 'Keulenschwung' },
    l2: { kind: 'light', s: 12, a: 4, r: 22, dmg: 14, kx: 1.5, ky: -3.5, stun: 36, stop: 9, box: [4, -54, 36, 54], poses: W_CHOP, armor: true, quake: true, name: 'Erdbrecher' },
    heavy: { kind: 'heavy', s: 16, a: 5, r: 24, dmg: 20, kx: 6, ky: -3, stun: 40, stop: 12, box: [0, -50, 40, 40], poses: W_SWING, lunge: 2, armor: true, name: 'Oni-Hammer' },
    upper: { kind: 'heavy', s: 10, a: 5, r: 20, dmg: 12, kx: 0.6, ky: -5.6, stun: 46, stop: 8, box: [0, -62, 32, 52], poses: W_RISE, launch: true, rise: -2, armor: true, name: 'Himmelskeule' },
    a1: { kind: 'light', air: true, s: 6, a: 5, r: 12, dmg: 9, kx: 2, ky: -2, stun: 30, stop: 6, box: [0, -48, 36, 34], poses: W_AIRSWING, name: 'Luftkeule' },
    aheavy: { kind: 'heavy', air: true, s: 8, a: 6, r: 14, dmg: 14, kx: 1, ky: 5, stun: 36, stop: 9, box: [-4, -28, 36, 40], poses: ['wpAirUp', 'wpAirDown', 'wpAirDown'], name: 'Meteorkeule' },
  },

  // ---------- Guandao: riesige Reichweite, weite Bögen ----------
  guandao: {
    l1: { kind: 'light', s: 6, a: 3, r: 12, dmg: 6, kx: 1.2, ky: -0.6, stun: 24, stop: 3, box: [4, -38, 42, 12], poses: W_THRUST, next: 'l2', lunge: 1.2, name: 'Speerstoss' },
    l2: { kind: 'light', s: 8, a: 5, r: 14, dmg: 8, kx: 2, ky: -1.2, stun: 26, stop: 5, box: [-30, -48, 74, 32], poses: W_SWING, next: 'l3', name: 'Sichelschwung' },
    l3: { kind: 'light', s: 10, a: 4, r: 18, dmg: 11, kx: 3, ky: -2, stun: 30, stop: 8, box: [4, -58, 44, 58], poses: W_CHOP, armor: true, name: 'Spaltender Hieb' },
    heavy: { kind: 'heavy', s: 10, a: 16, r: 20, dmg: 4, kx: 1.6, ky: -1.6, stun: 26, stop: 3, box: [-40, -52, 84, 46], poses: 'spin', multi: 4, armor: true, name: 'Drachenwirbel' },
    upper: { kind: 'heavy', s: 7, a: 6, r: 18, dmg: 9, kx: -1.2, ky: -5.4, stun: 46, stop: 6, box: [4, -64, 40, 54], poses: W_RISE, launch: true, rise: -2.5, name: 'Hakenzug' },
    a1: { kind: 'light', air: true, s: 5, a: 5, r: 10, dmg: 7, kx: 0.8, ky: -2.2, stun: 28, stop: 4, box: [-26, -52, 70, 42], poses: W_AIRSWING, name: 'Luftsichel' },
    aheavy: { kind: 'heavy', air: true, s: 8, a: 6, r: 14, dmg: 12, kx: 2, ky: 4, stun: 34, stop: 8, box: [0, -34, 42, 40], poses: W_AIRCHOP, name: 'Absturzspalter' },
  },
};
