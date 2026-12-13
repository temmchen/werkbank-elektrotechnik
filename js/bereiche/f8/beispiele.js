// Beispiele Schütztechnik: Stromlaufpläne in aufgelöster Darstellung. Sollwerte von Hand aus Schaltlogik und Formeln.
// Gemeinsame Werte:
//   Steuerspannung 24 V DC: Spule Un = 24 V, Rs = 480 Ω → I = 24 V / 480 Ω = 0,05 A
//                            Meldeleuchte 24 V / 2 W → R = 24² / 2 = 288 Ω, P = 2 W bei voller Spannung
//   Steuerspannung 230 V AC (L1–N): Spule Un = 230 V, Rs = 4600 Ω → I = 0,05 A; Meldeleuchte 230 V / 2 W → P = 2 W
//   Motorstrang: R = 40 Ω, X_L = 2·π·50 Hz·0,0955 H = 30 Ω → Z = √(40² + 30²) = 50 Ω
//   Stern: Strangspannung 230 V → I_Str = I_L = 230 V / 50 Ω = 4,6 A
//   Dreieck: Strangspannung 400 V → I_Str = 400 V / 50 Ω = 8 A, I_L = √3 · 8 A = 13,86 A = 3 · 4,6 A
//   Kontakte und Schalter haben 1 mΩ (geschlossen) → vernachlässigbar.
import { plan, t, LEITER } from './aufbau.js';

const N = (de, fr) => ({ de, fr });
const DC = {};                                             // Spulen 24 V DC: Vorgaben des Bauteils
const AC = { Un: 230, Rs: 4600, ac: true };                // Spulen 230 V AC
const L24 = { Un: 24, Pn: 2 }, L230 = { Un: 230, Pn: 2 };

// Wechselstrom-Steuerkreis aus L1 (nach F1) und N des Netzes: Steuersicherung F3 links neben dem Hauptstromkreis,
// obere Schiene y0, untere yb. x = Achse des Hauptstromkreises (L2), yAbgriff = Abgriff an L1 zwischen F1 und Q1,
// xn = senkrechter N-Leiter rechts vom Hauptstromkreis, xe = Schienenende
function steuerAC(a, x, yNetz, yAbgriff, xn, y0, yb, xe) {
  const xf = x - 120;
  a.teil('f8.Sicherung1', 'F3', xf, yAbgriff - 60, { In: 2 })
    .draht([x - 40, yAbgriff], [xf, yAbgriff], [xf, yAbgriff - 40])
    .draht([xf, yAbgriff - 80], [xf, y0], [xe, y0])
    .draht([x + 100, yNetz], [xn, yNetz], [xn, yb], [xe, yb]);
}

// ------------------------------------------------------------------ 1 Tippbetrieb
function tipp() {
  const a = plan('Tippbetrieb');
  a.steuerDC(40, 40, 280, 260);
  a.pfad(140, 40, 280, [t('TasterS', 'S1'), t('Schuetzspule', 'Q1', DC)]);
  a.pfad(260, 40, 280, [t('Schliesser', 'Q1'), t('Leuchte', 'P1', L24)]);
  return a.s;
}
// ------------------------------------------------------------------ 2/3 Selbsthaltung
function selbsthaltungAus() {
  const a = plan('Selbsthaltung, dominierend AUS');
  a.steuerDC(40, 40, 360, 320);
  a.pfad(140, 40, 360, [t('TasterO', 'S0'), { par: [t('TasterS', 'S1'), t('Schliesser', 'Q1')] }, t('Schuetzspule', 'Q1', DC)]);
  a.pfad(320, 40, 360, [t('Schliesser', 'Q1'), t('Leuchte', 'P1', L24)]);
  return a.s;
}
function selbsthaltungEin() {
  const a = plan('Selbsthaltung, dominierend EIN');
  a.steuerDC(40, 40, 360, 320);
  a.pfad(140, 40, 360, [{ par: [[t('TasterO', 'S0'), t('Schliesser', 'Q1')], t('TasterS', 'S1')] }, t('Schuetzspule', 'Q1', DC)]);
  a.pfad(320, 40, 360, [t('Schliesser', 'Q1'), t('Leuchte', 'P1', L24)]);
  return a.s;
}
// ------------------------------------------------------------------ 4 Zwei Stellen
function zweiStellen() {
  const a = plan('Ein und Aus von zwei Stellen');
  a.steuerDC(40, 40, 440, 380);
  a.pfad(140, 40, 440, [t('TasterO', 'S1'), t('TasterO', 'S2'), { par: [t('TasterS', 'S3'), t('TasterS', 'S4'), t('Schliesser', 'Q1')] }, t('Schuetzspule', 'Q1', DC)]);
  a.pfad(380, 40, 440, [t('Schliesser', 'Q1'), t('Leuchte', 'P1', L24)]);
  return a.s;
}
// ------------------------------------------------------------------ 5 Folgeschaltung
function folge() {
  const a = plan('Folgeschaltung');
  a.steuerDC(40, 40, 440, 280, 140);
  a.pfad(140, 40, null, [t('TasterO', 'S0')]); a.draht([140, 120], [280, 120]);
  a.pfad(140, 120, 440, [{ par: [t('TasterS', 'S1'), t('Schliesser', 'Q1')] }, t('Schuetzspule', 'Q1', DC)]);
  a.pfad(280, 120, 440, [t('Schliesser', 'Q1'), { par: [t('TasterS', 'S2'), t('Schliesser', 'Q2')] }, t('Schuetzspule', 'Q2', DC)]);
  return a.s;
}
// ------------------------------------------------------------------ 6 Verriegelung
function verriegelung() {
  const a = plan('Gegenseitige Schützverriegelung');
  a.steuerDC(40, 40, 440, 300, 140);
  a.pfad(140, 40, null, [t('TasterO', 'S0')]); a.draht([140, 120], [300, 120]);
  a.pfad(140, 120, 440, [{ par: [t('TasterS', 'S1'), t('Schliesser', 'Q1')] }, t('Oeffner', 'Q2'), t('Schuetzspule', 'Q1', DC)]);
  a.pfad(300, 120, 440, [{ par: [t('TasterS', 'S2'), t('Schliesser', 'Q2')] }, t('Oeffner', 'Q1'), t('Schuetzspule', 'Q2', DC)]);
  return a.s;
}
// ------------------------------------------------------------------ 7 Wendeschützschaltung
function wende() {
  const a = plan('Wendeschützschaltung mit Schütz- und Tasterverriegelung'), x = 140, x2 = x + 160;
  // Hauptstromkreis (L1 | L2 | L3 bei 100 | 140 | 180): Netz (100), F1 (200), Q1 | Q2 (340), F2 (500), M1 (600)
  a.teil('f8.Netz', 'X1', x, 100).teil('f8.Sicherung3', 'F1', x, 200, { In: 16 });
  for (const dx of LEITER) a.draht([x + dx, 140], [x + dx, 180]).draht([x + dx, 220], [x + dx, 320]);
  a.teil('f8.Hauptkontakt', 'Q1', x, 340).teil('f8.Hauptkontakt', 'Q2', x2, 340);
  // Abgriffe zu Q2: L1 → Q2.1 (y 240), L2 → Q2.3 (260), L3 → Q2.5 (280)
  LEITER.forEach((dx, n) => a.draht([x + dx, 240 + 20 * n], [x2 + dx, 240 + 20 * n], [x2 + dx, 320]));
  for (const dx of LEITER) a.draht([x + dx, 360], [x + dx, 480]);
  // Q2 tauscht L1 und L3: Q2.6 → U (y 400), Q2.4 → V (420), Q2.2 → W (440)
  a.draht([x2 + 40, 360], [x2 + 40, 400], [x - 40, 400]).draht([x2, 360], [x2, 420], [x, 420]).draht([x2 - 40, 360], [x2 - 40, 440], [x + 40, 440]);
  a.teil('f8.Motorschutz', 'F2', x, 500, { In: 6, T: 2 }).teil('f8.Ruecksteller', 'F2', x + 100, 500);
  for (const dx of LEITER) a.draht([x + dx, 520], [x + dx, 560]);
  a.teil('f8.Motor', 'M1', x, 600);
  // Steuerstromkreis 230 V AC, Strompfade bei 480 und 640
  const y0 = 40, yb = 680, xs = 480;
  steuerAC(a, x, 100, 240, 400, y0, yb, xs + 160);
  a.pfad(xs, y0, null, [t('Oeffner', 'F2'), t('TasterO', 'S0')]); a.draht([xs, 200], [xs + 160, 200]);
  a.pfad(xs, 200, yb, [{ par: [t('TasterS', 'S1'), t('Schliesser', 'Q1')] }, t('TasterO', 'S2'), t('Oeffner', 'Q2'), t('Schuetzspule', 'Q1', AC)]);
  a.pfad(xs + 160, 200, yb, [{ par: [t('TasterS', 'S2'), t('Schliesser', 'Q2')] }, t('TasterO', 'S1'), t('Oeffner', 'Q1'), t('Schuetzspule', 'Q2', AC)]);
  return a.s;
}
// ------------------------------------------------------------------ 8 Stern-Dreieck
function sternDreieck() {
  const a = plan('Stern-Dreieck-Anlauf mit Zeitrelais'), x = 140, ym = 540, xq = x + 200;
  // Netz (100), F1 (200), Q1 (280), F2 (360), Motor (540), Q2 Dreieck (340 | 540), Q3 Stern (700)
  a.teil('f8.Netz', 'X1', x, 100).teil('f8.Sicherung3', 'F1', x, 200, { In: 16 }).teil('f8.Hauptkontakt', 'Q1', x, 280)
    .teil('f8.Motorschutz', 'F2', x, 360, { In: 16, T: 5 }).teil('f8.Ruecksteller', 'F2', x + 100, 360);
  for (const dx of LEITER) a.draht([x + dx, 140], [x + dx, 180]).draht([x + dx, 220], [x + dx, 260]).draht([x + dx, 300], [x + dx, 340]).draht([x + dx, 380], [x + dx, ym - 40]);
  a.teil('f8.Motor6', 'M1', x, ym);
  // Abgriffe für Q2 (Dreieck): L1 → Q2.1 (y 420), L2 → Q2.3 (440), L3 → Q2.5 (460)
  a.teil('f8.Hauptkontakt', 'Q2', xq, ym);
  LEITER.forEach((dx, n) => a.draht([x + dx, 420 + 20 * n], [xq + dx, 420 + 20 * n], [xq + dx, ym - 20]));
  // Dreieck: L1 → W2, L2 → U2, L3 → V2 (U1–W2, V1–U2, W1–V2)
  a.draht([xq - 40, ym + 20], [xq - 40, ym + 60], [x + 40, ym + 60]).draht([xq + 40, ym + 20], [xq + 40, ym + 80], [x, ym + 80]).draht([xq, ym + 20], [xq, ym + 100], [x - 40, ym + 100]);
  // Stern: U2, V2, W2 über Q3 verbunden (Brücke unter Q3)
  for (const dx of LEITER) a.draht([x + dx, ym + 40], [x + dx, ym + 140]);
  a.teil('f8.Hauptkontakt', 'Q3', x, ym + 160).draht([x - 40, ym + 180], [x - 40, ym + 200], [x + 40, ym + 200], [x + 40, ym + 180]).draht([x, ym + 180], [x, ym + 200]);
  // Steuerstromkreis 230 V AC, Strompfade bei 500, 620, 740, 860
  const y0 = 40, yb = 780, xs = 500;
  steuerAC(a, x, 100, 240, 440, y0, yb, xs + 360);
  a.pfad(xs, y0, null, [t('Oeffner', 'F2'), t('TasterO', 'S0'), { par: [t('TasterS', 'S1'), t('Schliesser', 'Q1')] }]); a.draht([xs, 280], [xs + 360, 280]);
  a.pfad(xs, 280, yb, [t('Schuetzspule', 'Q1', AC)]);
  a.pfad(xs + 120, 280, yb, [t('ZeitAn', 'K1', { ...AC, T: 3 })]);
  a.pfad(xs + 240, 280, yb, [t('OeffnerZ', 'K1', { art: 'an' }), t('Oeffner', 'Q2'), t('Schuetzspule', 'Q3', AC)]);
  a.pfad(xs + 360, 280, yb, [t('SchliesserZ', 'K1', { art: 'an' }), t('Oeffner', 'Q3'), t('Schuetzspule', 'Q2', AC)]);
  return a.s;
}
// ------------------------------------------------------------------ 9/10 Zeitrelais
function anzug() {
  const a = plan('Anzugverzögertes Einschalten');
  a.steuerDC(40, 40, 280, 260);
  a.pfad(140, 40, 280, [t('Rastschalter', 'S1'), t('ZeitAn', 'K1', { T: 3 })]);
  a.pfad(260, 40, 280, [t('SchliesserZ', 'K1', { art: 'an' }), t('Leuchte', 'P1', L24)]);
  return a.s;
}
function abfall() {
  const a = plan('Abfallverzögertes Ausschalten (Nachlauf Lüfter)');
  a.steuerDC(40, 40, 280, 340);
  a.pfad(140, 40, null, [t('Rastschalter', 'S1')]); a.draht([140, 120], [240, 120]);
  a.pfad(140, 120, 280, [t('Leuchte', 'P1', L24)]);
  a.pfad(240, 120, 280, [t('ZeitAb', 'K1', { T: 5 })]);
  a.pfad(340, 40, 280, [t('SchliesserZ', 'K1', { art: 'ab' }), t('Leuchte', 'P2', L24)]);
  return a.s;
}
// ------------------------------------------------------------------ 11 Blinkschaltung
function blink() {
  const a = plan('Blinkschaltung mit zwei Zeitrelais');
  a.steuerDC(40, 40, 280, 380, 140);
  a.pfad(140, 40, null, [t('Rastschalter', 'S1')]); a.draht([140, 120], [380, 120]);
  a.pfad(140, 120, 280, [t('OeffnerZ', 'K2', { art: 'an' }), t('ZeitAn', 'K1', { T: 1 })]);
  a.pfad(260, 120, 280, [t('SchliesserZ', 'K1', { art: 'an' }), t('ZeitAn', 'K2', { T: 1 })]);
  a.pfad(380, 120, 280, [t('SchliesserZ', 'K1', { art: 'an' }), t('Leuchte', 'P1', L24)]);
  return a.s;
}
// ------------------------------------------------------------------ 12 Stromstoß
function stromstoss() {
  const a = plan('Stromstoßschaltung mit drei Tastern');
  a.steuerDC(40, 40, 280, 380);
  a.pfad(140, 40, 280, [{ par: [t('TasterS', 'S1'), t('TasterS', 'S2'), t('TasterS', 'S3')] }, t('Stromstoss', 'K1', DC)]);
  a.pfad(380, 40, 280, [t('Schliesser', 'K1'), t('Leuchte', 'P1', L24)]);
  return a.s;
}
// ------------------------------------------------------------------ 13 Treppenlicht
function treppe() {
  const a = plan('Treppenlicht-Zeitschaltung');
  a.steuerDC(40, 40, 280, 300);
  a.pfad(140, 40, 280, [{ par: [t('TasterS', 'S1'), t('TasterS', 'S2')] }, t('ZeitAb', 'K1', { T: 5 })]);
  a.pfad(300, 40, 280, [t('SchliesserZ', 'K1', { art: 'ab' }), t('Leuchte', 'P1', L24)]);
  return a.s;
}
// ------------------------------------------------------------------ 14 Motorschutz
function motorschutz() {
  const a = plan('Motorschutz löst bei Überlast aus'), x = 140;
  // Netz (100), F1 (200), Q1 (280), F2 (360), M1 (460); Steuerkreis mit Strompfaden bei 360, 500, 640
  a.haupt(x, 100, [t('Sicherung3', 'F1', { In: 16 }), t('Hauptkontakt', 'Q1'), t('Motorschutz', 'F2', { In: 5, T: 2 })], t('Motor', 'M1'));
  a.teil('f8.Ruecksteller', 'F2', x + 100, 360);
  const y0 = 40, yb = 520, xs = 360;
  steuerAC(a, x, 100, 240, 300, y0, yb, xs + 280);
  a.pfad(xs, y0, yb, [t('Oeffner', 'F2'), t('TasterO', 'S0'), { par: [t('TasterS', 'S1'), t('Schliesser', 'Q1')] }, t('Schuetzspule', 'Q1', AC)]);
  a.pfad(xs + 140, y0, yb, [t('Schliesser', 'Q1'), t('Leuchte', 'P1', L230)]);
  a.pfad(xs + 280, y0, yb, [t('Schliesser', 'F2'), t('Leuchte', 'P2', L230)]);
  return a.s;
}
// ------------------------------------------------------------------ 15 Not-Halt
function nothalt() {
  const a = plan('Not-Halt in der Selbsthaltung');
  a.steuerDC(40, 40, 440, 320);
  a.pfad(140, 40, 440, [t('NotHalt', 'S9'), t('TasterO', 'S0'), { par: [t('TasterS', 'S1'), t('Schliesser', 'Q1')] }, t('Schuetzspule', 'Q1', DC)]);
  a.pfad(320, 40, 440, [t('Schliesser', 'Q1'), t('Leuchte', 'P1', L24)]);
  return a.s;
}
// ------------------------------------------------------------------ 16 Meldeleuchten, gemischt 24 V DC / 400 V AC
function meldung() {
  const a = plan('Meldeleuchten Betrieb, Bereit und Störung'), x = 140;
  a.haupt(x, 100, [t('Sicherung3', 'F1', { In: 16 }), t('Hauptkontakt', 'Q1'), t('Motorschutz', 'F2', { In: 5, T: 2 })], t('Motor', 'M1'));
  a.teil('f8.Ruecksteller', 'F2', x + 100, 360);
  // Steuerkreis 24 V DC: Quelle bei 320, Strompfade bei 420 (Selbsthaltung), 560 und 640 (Wechsler Q1), 720 (Störung)
  const y0 = 40, yb = 480, xs = 420;
  a.steuerDC(320, y0, yb, xs + 300);
  a.pfad(xs, y0, yb, [t('Oeffner', 'F2'), t('TasterO', 'S0'), { par: [t('TasterS', 'S1'), t('Schliesser', 'Q1')] }, t('Schuetzspule', 'Q1', DC)]);
  // Wechsler Q1: Ruhe → P3 Bereit, Arbeit → P1 Betrieb
  const xw = xs + 140;
  a.draht([xw, y0], [xw, y0 + 20]).teil('f8.Wechsler', 'Q1', xw, y0 + 40)
    .draht([xw, y0 + 60], [xw, y0 + 100]).teil('f8.Leuchte', 'P3', xw, y0 + 120, L24).draht([xw, y0 + 140], [xw, yb])
    .draht([xw + 20, y0 + 60], [xw + 80, y0 + 60], [xw + 80, y0 + 100]).teil('f8.Leuchte', 'P1', xw + 80, y0 + 120, L24).draht([xw + 80, y0 + 140], [xw + 80, yb]);
  a.pfad(xs + 300, y0, yb, [t('Schliesser', 'F2'), t('Leuchte', 'P2', L24)]);
  return a.s;
}

// Mit Hauptstromkreis zeigt das Oszilloskop den Strom im Außenleiter L1 (Motorschutzrelais F2) und die Netzspannung
const bsp = (id, de, fr, textDe, textFr, frageDe, frageFr, schaltung, ablauf, dauer, soll) =>
  ({ id, titel: N(de, fr), text: N(textDe, textFr), frage: N(frageDe, frageFr), schaltung, ablauf, dauer, soll,
    ...(schaltung.bauteile.some((b) => b.typ === 'f8.Motorschutz') ? { oszi: [{ name: 'F2', groesse: 'i' }, { name: 'X1', groesse: 'u' }] } : {}) });
const D = (t, name) => ({ t, name, aktion: 'druck' }), Lo = (t, name) => ({ t, name, aktion: 'los' }), Kl = (t, name) => ({ t, name, aktion: 'klick' });
const sp = (name, typ) => ({ name, typ: 'f8.' + typ, groesse: 'an' });

export const beispiele = [
  // S1 gedrückt (ab 0,2 s) → Q1 angezogen (nach 10 ms); I_Q1 = 24 V / 480 Ω = 0,05 A; P1 über Q1 an 24 V → 2 W
  bsp('tipp', 'Tippbetrieb', 'Marche par impulsions',
    'Das Schütz Q1 zieht nur an, solange der Taster S1 gedrückt ist. Die Meldeleuchte P1 zeigt den Zustand über einen Schließer von Q1.',
    'Le contacteur Q1 n’est enclenché que tant que le bouton S1 est maintenu. Le voyant P1 indique l’état par un contact à fermeture de Q1.',
    'Was passiert, wenn S1 losgelassen wird?', 'Que se passe-t-il quand on relâche S1 ?',
    tipp(), [D(0.2, 'S1')], 0.5,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 1 }, { name: 'Q1', typ: 'f8.Schuetzspule', groesse: 'i', wert: 0.05 }, { name: 'P1', groesse: 'p', wert: 2 }]),
  // S1 kurz → Q1 hält sich über den eigenen Schließer; S0 und S1 gleichzeitig: S0 trennt den ganzen Pfad → Q1 aus
  bsp('selbsthaltung-aus', 'Selbsthaltung, dominierend AUS', 'Auto-maintien, arrêt prioritaire',
    'Ein kurzer Druck auf S1 schaltet Q1 ein; der Schließer Q1 parallel zu S1 hält die Spule. Der Öffner S0 liegt vor der Parallelschaltung und hat deshalb Vorrang.',
    'Une brève impulsion sur S1 enclenche Q1 ; le contact Q1 en parallèle sur S1 maintient la bobine. Le contact S0 est placé avant le parallèle et est donc prioritaire.',
    'Was passiert, wenn S0 und S1 gleichzeitig gedrückt werden?', 'Que se passe-t-il si l’on appuie simultanément sur S0 et S1 ?',
    selbsthaltungAus(), [D(0.2, 'S1'), Lo(0.4, 'S1'), D(1.0, 'S1'), D(1.0, 'S0')], 1.3,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 0 }, { name: 'P1', groesse: 'p', wert: 0, abs: 1e-6 }, { name: 'S1', groesse: 'z.betaetigt', wert: 1 }]),
  // S0 liegt nur im Haltezweig; S1 überbrückt S0 → bei beiden gedrückt bleibt Q1 an, P1 = 2 W
  bsp('selbsthaltung-ein', 'Selbsthaltung, dominierend EIN', 'Auto-maintien, marche prioritaire',
    'Hier liegt der Öffner S0 nur im Haltezweig in Reihe mit dem Schließer Q1. Der Taster S1 überbrückt beide und hat deshalb Vorrang.',
    'Ici, le contact S0 se trouve seulement dans la branche de maintien, en série avec le contact Q1. Le bouton S1 shunte les deux et est donc prioritaire.',
    'Was passiert, wenn S0 und S1 gleichzeitig gedrückt werden?', 'Que se passe-t-il si l’on appuie simultanément sur S0 et S1 ?',
    selbsthaltungEin(), [D(0.2, 'S1'), Lo(0.4, 'S1'), D(1.0, 'S1'), D(1.0, 'S0')], 1.3,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 1 }, { name: 'P1', groesse: 'p', wert: 2 }]),
  // Aus-Taster in Reihe (UND), Ein-Taster parallel (ODER): Ein an Stelle 2, Aus an Stelle 2, Ein an Stelle 1 → Q1 an
  bsp('zwei-stellen', 'Ein und Aus von zwei Stellen', 'Marche et arrêt depuis deux endroits',
    'Die Aus-Taster S1 und S2 liegen in Reihe, die Ein-Taster S3 und S4 parallel zum Haltekontakt. So lässt sich Q1 von jeder Stelle ein- und ausschalten.',
    'Les boutons d’arrêt S1 et S2 sont en série, les boutons de marche S3 et S4 en parallèle sur le contact de maintien. Q1 peut ainsi être commandé depuis chaque endroit.',
    'Warum müssen die Aus-Taster in Reihe und die Ein-Taster parallel liegen?', 'Pourquoi les boutons d’arrêt doivent-ils être en série et ceux de marche en parallèle ?',
    zweiStellen(), [D(0.2, 'S4'), Lo(0.4, 'S4'), D(1.0, 'S2'), Lo(1.2, 'S2'), D(1.5, 'S3'), Lo(1.7, 'S3')], 2,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 1 }, { name: 'P1', groesse: 'p', wert: 2 }]),
  // S2 zuerst: Q1-Schließer offen → Q2 bleibt aus; dann S1 → Q1 an; dann S2 → Q2 an. I_Q2 = 0,05 A
  bsp('folge', 'Folgeschaltung', 'Commande séquentielle',
    'Der Schließer Q1 im Pfad von Q2 sorgt dafür, dass Q2 nur nach Q1 eingeschaltet werden kann. S0 schaltet beide Schütze gemeinsam aus.',
    'Le contact Q1 dans le circuit de Q2 garantit que Q2 ne peut être enclenché qu’après Q1. S0 déclenche les deux contacteurs ensemble.',
    'Was passiert, wenn zuerst S2 gedrückt wird?', 'Que se passe-t-il si l’on appuie d’abord sur S2 ?',
    folge(), [D(0.2, 'S2'), Lo(0.4, 'S2'), D(0.6, 'S1'), Lo(0.8, 'S1'), D(1.0, 'S2'), Lo(1.2, 'S2')], 1.5,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 1 }, { ...sp('Q2', 'Schuetzspule'), wert: 1 }, { name: 'Q2', typ: 'f8.Schuetzspule', groesse: 'i', wert: 0.05 }]),
  // Q1 an → Öffner Q1 im Pfad von Q2 offen → S2 bewirkt nichts: Q1 = 1, Q2 = 0
  bsp('verriegelung', 'Gegenseitige Schützverriegelung', 'Verrouillage mutuel des contacteurs',
    'Jedes Schütz hat einen Öffner im Pfad des anderen. Solange Q1 angezogen ist, kann Q2 nicht einschalten, und umgekehrt.',
    'Chaque contacteur possède un contact à ouverture dans le circuit de l’autre. Tant que Q1 est enclenché, Q2 ne peut pas s’enclencher, et inversement.',
    'Was passiert, wenn bei laufendem Q1 der Taster S2 gedrückt wird?', 'Que se passe-t-il si l’on appuie sur S2 pendant que Q1 est enclenché ?',
    verriegelung(), [D(0.2, 'S1'), Lo(0.4, 'S1'), D(0.8, 'S2'), Lo(1.0, 'S2')], 1.3,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 1 }, { ...sp('Q2', 'Schuetzspule'), wert: 0 }, { name: 'Q2', typ: 'f8.Schuetzspule', groesse: 'i', wert: 0, abs: 1e-6 }]),
  // S1 → Q1 rechts; S0 → aus; S2 → Q2: L1 und L3 getauscht → Phasenfolge umgekehrt → links (richtung −1)
  // Strangstrom I = 230 V / 50 Ω = 4,6 A
  bsp('wendeschuetz', 'Wendeschützschaltung', 'Inversion du sens de marche',
    'Q1 schaltet den Motor mit der Phasenfolge L1-L2-L3 (Rechtslauf), Q2 tauscht L1 und L3 (Linkslauf). Schütz- und Tasterverriegelung verhindern, dass beide Schütze gleichzeitig anziehen und einen Kurzschluss verursachen.',
    'Q1 alimente le moteur dans l’ordre L1-L2-L3 (marche à droite), Q2 permute L1 et L3 (marche à gauche). Le verrouillage par contacteurs et par boutons empêche l’enclenchement simultané des deux contacteurs et donc un court-circuit.',
    'Was passiert, wenn bei Rechtslauf direkt S2 gedrückt wird?', 'Que se passe-t-il si l’on appuie directement sur S2 en marche à droite ?',
    wende(), [D(0.2, 'S1'), Lo(0.4, 'S1'), D(1.0, 'S0'), Lo(1.2, 'S0'), D(1.5, 'S2'), Lo(1.7, 'S2')], 2,
    [{ name: 'M1', groesse: 'z.richtung', wert: -1 }, { ...sp('Q2', 'Schuetzspule'), wert: 1 }, { ...sp('Q1', 'Schuetzspule'), wert: 0 }, { name: 'M1', groesse: 'i', wert: 4.6 }]),
  // Nach 2 s (vor T = 3 s): Stern (Q1 + Q3), I_L = 230 V / 50 Ω = 4,6 A (gemessen in F2, hinter dem Abgriff des Steuerkreises)
  bsp('stern-dreieck-stern', 'Stern-Dreieck-Anlauf: Sternstufe', 'Démarrage étoile-triangle : étoile',
    'S1 schaltet Netzschütz Q1 und Sternschütz Q3 ein; das Zeitrelais K1 läuft. In der Sternstufe liegen an jedem Strang nur 230 V.',
    'S1 enclenche le contacteur de ligne Q1 et le contacteur étoile Q3 ; le relais temporisé K1 démarre. En étoile, chaque enroulement ne reçoit que 230 V.',
    'Wie groß ist der Leiterstrom in Stern im Vergleich zu Dreieck?', 'Quel est le courant de ligne en étoile comparé au triangle ?',
    sternDreieck(), [D(0.2, 'S1'), Lo(0.4, 'S1')], 2,
    [{ name: 'F2', typ: 'f8.Motorschutz', groesse: 'i', wert: 4.6 }, { ...sp('Q3', 'Schuetzspule'), wert: 1 }, { ...sp('Q2', 'Schuetzspule'), wert: 0 }, { name: 'M1', groesse: 'z.richtung', wert: 1 }]),
  // Nach T = 3 s: K1-Öffner trennt Q3, danach zieht Q2 an (Dreieck). I_Str = 400 V / 50 Ω = 8 A; I_L = √3 · 8 A = 13,86 A
  // Vergleich: I_L,Stern / I_L,Dreieck = 4,6 A / 13,86 A = 1/3
  bsp('stern-dreieck', 'Stern-Dreieck-Anlauf automatisch', 'Démarrage étoile-triangle automatique',
    'Nach der eingestellten Zeit öffnet K1 den Pfad des Sternschützes Q3 und schließt den Pfad des Dreieckschützes Q2. Die Öffner Q2 und Q3 verriegeln Stern und Dreieck gegeneinander.',
    'Après la temporisation, K1 coupe le circuit du contacteur étoile Q3 et ferme celui du contacteur triangle Q2. Les contacts Q2 et Q3 verrouillent étoile et triangle l’un contre l’autre.',
    'Warum ist der Leiterstrom in Stern nur ein Drittel des Stroms in Dreieck?', 'Pourquoi le courant de ligne en étoile n’est-il que le tiers de celui en triangle ?',
    sternDreieck(), [D(0.2, 'S1'), Lo(0.4, 'S1')], 5,
    [{ name: 'F2', typ: 'f8.Motorschutz', groesse: 'i', wert: 13.86 }, { name: 'M1', groesse: 'i', wert: 8 }, { ...sp('Q2', 'Schuetzspule'), wert: 1 }, { ...sp('Q3', 'Schuetzspule'), wert: 0 }]),
  // S1 ein bei 0,5 s, T = 3 s → K1 zieht bei 3,5 s an; bei 4 s leuchtet P1 mit 2 W
  bsp('anzugverzoegert', 'Anzugverzögertes Einschalten', 'Enclenchement temporisé',
    'Mit S1 wird das Zeitrelais K1 erregt; sein verzögerter Schließer schließt erst nach der Zeit T = 3 s. Im Taktplan sieht man den Versatz zwischen S1 und P1.',
    'S1 alimente le relais temporisé K1 ; son contact temporisé ne se ferme qu’après T = 3 s. Le chronogramme montre le décalage entre S1 et P1.',
    'Was passiert, wenn S1 vor Ablauf der Zeit wieder ausgeschaltet wird?', 'Que se passe-t-il si S1 est coupé avant la fin de la temporisation ?',
    anzug(), [Kl(0.5, 'S1')], 4,
    [{ ...sp('K1', 'ZeitAn'), wert: 1 }, { name: 'P1', groesse: 'p', wert: 2 }]),
  // S1 aus bei 2 s, T = 5 s → K1 fällt erst bei 7 s ab; bei 4 s: Licht P1 aus (0 W), Lüfter P2 noch an (2 W)
  bsp('abfallverzoegert', 'Abfallverzögertes Ausschalten (Nachlauf Lüfter)', 'Déclenchement temporisé (ventilateur)',
    'S1 schaltet Licht P1 und Zeitrelais K1 gleichzeitig ein. Nach dem Ausschalten läuft der Lüfter (Meldeleuchte P2) noch T = 5 s nach.',
    'S1 allume la lumière P1 et le relais temporisé K1 en même temps. Après la coupure, le ventilateur (voyant P2) continue de tourner pendant T = 5 s.',
    'Wie lange läuft der Lüfter nach, wenn S1 nur 1 s eingeschaltet war?', 'Combien de temps le ventilateur continue-t-il si S1 n’a été enclenché que 1 s ?',
    abfall(), [Kl(0.5, 'S1'), Kl(2.0, 'S1')], 4,
    [{ name: 'P1', groesse: 'p', wert: 0, abs: 1e-6 }, { name: 'P2', groesse: 'p', wert: 2 }, { ...sp('K1', 'ZeitAb'), wert: 1 }]),
  // S1 bei 0,1 s: K1 an 1,1 s; K2 an 2,1 s → K1 ab 2,11 s → K2 ab 2,12 s → K1 an 3,12 s … bei 3,5 s: K1 = 1, K2 = 0, P1 = 2 W
  bsp('blink', 'Blinkschaltung mit zwei Zeitrelais', 'Clignotant à deux relais temporisés',
    'K1 schaltet nach T1 den Pfad von K2 ein, K2 unterbricht nach T2 mit seinem verzögerten Öffner K1. So wechseln Leuchtzeit (T2) und Pause (T1) ab.',
    'K1 enclenche après T1 le circuit de K2, K2 coupe K1 après T2 par son contact temporisé. Durée d’allumage (T2) et pause (T1) alternent ainsi.',
    'Wie ändert sich das Blinken, wenn T2 verdoppelt wird?', 'Comment le clignotement change-t-il si T2 est doublé ?',
    blink(), [Kl(0.1, 'S1')], 3.5,
    [{ ...sp('K1', 'ZeitAn'), wert: 1 }, { ...sp('K2', 'ZeitAn'), wert: 0 }, { name: 'P1', groesse: 'p', wert: 2 }]),
  // jeder Impuls schaltet K1 um: S1 → ein, S3 → aus, S2 → ein ⇒ K1 = 1, P1 = 2 W
  bsp('stromstoss', 'Stromstoßschaltung mit drei Tastern', 'Télérupteur avec trois boutons',
    'Jeder kurze Druck auf einen der parallelen Taster S1 bis S3 schaltet den Stromstoßschalter K1 um. So lässt sich eine Leuchte von beliebig vielen Stellen schalten.',
    'Chaque brève impulsion sur l’un des boutons S1 à S3 en parallèle fait basculer le télérupteur K1. On commande ainsi une lampe depuis autant d’endroits que l’on veut.',
    'Was passiert, wenn zwei Taster gleichzeitig gedrückt werden?', 'Que se passe-t-il si deux boutons sont actionnés en même temps ?',
    stromstoss(), [D(0.2, 'S1'), Lo(0.4, 'S1'), D(0.8, 'S3'), Lo(1.0, 'S3'), D(1.4, 'S2'), Lo(1.6, 'S2')], 2,
    [{ ...sp('K1', 'Stromstoss'), wert: 1 }, { name: 'P1', groesse: 'p', wert: 2 }]),
  // S2 losgelassen bei 0,7 s, T = 5 s → Licht bis 5,7 s; bei 4 s: K1 = 1, P1 = 2 W
  bsp('treppenlicht', 'Treppenlicht-Zeitschaltung', 'Minuterie d’escalier',
    'Ein Druck auf S1 oder S2 erregt das abfallverzögerte Zeitrelais K1. Das Licht bleibt nach dem Loslassen noch T = 5 s an.',
    'Une impulsion sur S1 ou S2 alimente le relais temporisé au repos K1. La lumière reste allumée encore T = 5 s après le relâchement.',
    'Was passiert, wenn während der Leuchtzeit erneut gedrückt wird?', 'Que se passe-t-il si l’on appuie de nouveau pendant la durée d’éclairage ?',
    treppe(), [D(0.5, 'S2'), Lo(0.7, 'S2')], 4,
    [{ ...sp('K1', 'ZeitAb'), wert: 1 }, { name: 'P1', groesse: 'p', wert: 2 }]),
  // Normal 4,6 A < 1,2 · 5 A = 6 A. Welle blockiert bei 1 s: I = 3 · 4,6 A = 13,8 A > 6 A → F2 löst nach T = 2 s (3 s) aus,
  // Öffner F2 trennt Q1, Schließer F2 → P2 Störung 2 W; Motor steht
  bsp('motorschutz', 'Motorschutz löst bei Überlast aus', 'Le relais thermique déclenche en surcharge',
    'Ein Klick auf den Motor blockiert die Welle; der Strom steigt auf das Dreifache. Nach der Auslösezeit öffnet F2 den Steuerkreis von Q1 und meldet die Störung über P2.',
    'Un clic sur le moteur bloque l’arbre ; le courant triple. Après le temps de déclenchement, F2 ouvre le circuit de commande de Q1 et signale le défaut par P2.',
    'Kann der Motor nach dem Auslösen sofort wieder eingeschaltet werden?', 'Peut-on redémarrer le moteur immédiatement après le déclenchement ?',
    motorschutz(), [D(0.2, 'S1'), Lo(0.4, 'S1'), Kl(1.0, 'M1')], 3.5,
    [{ name: 'F2', typ: 'f8.Motorschutz', groesse: 'an', wert: 1 }, { ...sp('Q1', 'Schuetzspule'), wert: 0 }, { name: 'P2', groesse: 'p', wert: 2 }, { name: 'M1', groesse: 'z.richtung', wert: 0 }]),
  // Q1 an, dann Not-Halt S9 (rastet) → Q1 aus; Ein-Taster S1 ohne Wirkung, solange S9 nicht entriegelt ist
  bsp('not-halt', 'Not-Halt in der Selbsthaltung', 'Arrêt d’urgence dans l’auto-maintien',
    'Der Not-Halt S9 liegt als rastender Öffner vor der Selbsthaltung. Nach dem Betätigen bleibt er offen, bis er von Hand entriegelt wird.',
    'L’arrêt d’urgence S9 est un contact à ouverture à accrochage placé avant l’auto-maintien. Une fois actionné, il reste ouvert jusqu’au déverrouillage manuel.',
    'Was passiert, wenn S1 bei betätigtem Not-Halt gedrückt wird?', 'Que se passe-t-il si l’on appuie sur S1 alors que l’arrêt d’urgence est actionné ?',
    nothalt(), [D(0.2, 'S1'), Lo(0.4, 'S1'), Kl(1.0, 'S9'), D(1.5, 'S1'), Lo(1.7, 'S1')], 2,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 0 }, { name: 'S9', groesse: 'z.betaetigt', wert: 1 }, { name: 'P1', groesse: 'p', wert: 0, abs: 1e-6 }]),
  // 24 V DC Steuerkreis + 400 V Hauptkreis: Q1 an → Wechsler: P1 Betrieb 2 W, P3 Bereit 0 W; Motor rechts, I = 4,6 A (Effektivwert)
  bsp('meldeleuchten', 'Meldeleuchten Betrieb, Bereit und Störung', 'Voyants marche, prêt et défaut',
    'Der Wechsler von Q1 schaltet von „Bereit“ (P3) auf „Betrieb“ (P1) um; der Schließer des Motorschutzrelais F2 meldet eine Störung über P2. Steuerkreis 24 V DC und Hauptstromkreis 400 V AC rechnen zusammen im Zeitverlauf.',
    'L’inverseur de Q1 passe de « prêt » (P3) à « marche » (P1) ; le contact à fermeture du relais thermique F2 signale un défaut par P2. Le circuit de commande 24 V DC et le circuit de puissance 400 V AC sont calculés ensemble en régime temporel.',
    'Welche Leuchte brennt, wenn der Motor blockiert und F2 auslöst?', 'Quel voyant s’allume si le moteur se bloque et que F2 déclenche ?',
    meldung(), [D(0.2, 'S1'), Lo(0.4, 'S1')], 1,
    [{ name: 'P1', groesse: 'p', wert: 2 }, { name: 'P3', groesse: 'p', wert: 0, abs: 1e-6 }, { name: 'M1', groesse: 'z.richtung', wert: 1 }, { name: 'M1', groesse: 'I', wert: 4.6 }]),
];
