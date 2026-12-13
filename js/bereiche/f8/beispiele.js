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
function steuerAC(a, x, yNetz, yAbgriff, xn, y0, yb, xe, fname = 'F3') {
  const xf = x - 120;
  a.teil('f8.Sicherung1', fname, xf, yAbgriff - 60, { In: 2 })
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

const alt = [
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

// =================================================================== Erweiterung der Bibliothek
const L230h = { Un: 230, Pn: 5 }, H24 = { Un: 24, Pn: 5 };      // Hupe 230 V / 5 W bzw. 24 V / 5 W
const par = (...z) => ({ par: z }), parw = (dx, ...z) => ({ par: z, dx });
const O = (name) => t('Oeffner', name), S = (name) => t('Schliesser', name);
const TS = (name) => t('TasterS', name), TO = (name) => t('TasterO', name);
const QS = (name, p = DC) => t('Schuetzspule', name, p), KS = (name, p = DC) => t('Relaisspule', name, p);

// --------------------------------------------- Hauptstromkreise
// ein Motor: Netz (100), F1 (200), Q1 (280), F2 (360), M1 (460); Steuerkreis: Abgriff L1 bei y 240, N bei x 300, Pfade ab 360
function einMotor(titel, mitMotor = true) {
  const a = plan(titel), x = 140;
  a.haupt(x, 100, [t('Sicherung3', 'F1', { In: 16 }), t('Hauptkontakt', 'Q1'), t('Motorschutz', 'F2', { In: 5, T: 2 })], mitMotor ? t('Motor', 'M1') : null);
  a.teil('f8.Ruecksteller', 'F2', x + 100, 360);
  return a;
}
const ac1 = (a, yb, xe) => steuerAC(a, 140, 100, 240, 300, 40, yb, xe);
// Wendeschaltung: wie im Beispiel „wendeschuetz“; Steuerkreis: N bei x 400, Pfade ab 480
function wendeHaupt(a, mitMotor = true) {
  const x = 140, x2 = x + 160;
  a.teil('f8.Netz', 'X1', x, 100).teil('f8.Sicherung3', 'F1', x, 200, { In: 16 });
  for (const dx of LEITER) a.draht([x + dx, 140], [x + dx, 180]).draht([x + dx, 220], [x + dx, 320]);
  a.teil('f8.Hauptkontakt', 'Q1', x, 340).teil('f8.Hauptkontakt', 'Q2', x2, 340);
  LEITER.forEach((dx, n) => a.draht([x + dx, 240 + 20 * n], [x2 + dx, 240 + 20 * n], [x2 + dx, 320]));
  for (const dx of LEITER) a.draht([x + dx, 360], [x + dx, 480]);
  a.draht([x2 + 40, 360], [x2 + 40, 400], [x - 40, 400]).draht([x2, 360], [x2, 420], [x, 420]).draht([x2 - 40, 360], [x2 - 40, 440], [x + 40, 440]);
  a.teil('f8.Motorschutz', 'F2', x, 500, { In: 6, T: 2 }).teil('f8.Ruecksteller', 'F2', x + 100, 500);
  if (mitMotor) { for (const dx of LEITER) a.draht([x + dx, 520], [x + dx, 560]); a.teil('f8.Motor', 'M1', x, 600); }
}
// zwei Motoren nebeneinander (x 140 und 300) hinter F1: Q1/Q2 (340), F2/F3 (420), M1/M2 (520); Steuersicherung F4, N bei x 400
function zweiMotoren(titel) {
  const a = plan(titel), x = 140, x2 = 300;
  a.teil('f8.Netz', 'X1', x, 100).teil('f8.Sicherung3', 'F1', x, 200, { In: 25 });
  for (const dx of LEITER) a.draht([x + dx, 140], [x + dx, 180]).draht([x + dx, 220], [x + dx, 320]);
  LEITER.forEach((dx, n) => a.draht([x + dx, 240 + 20 * n], [x2 + dx, 240 + 20 * n], [x2 + dx, 320]));
  for (const [xx, q, f, m] of [[x, 'Q1', 'F2', 'M1'], [x2, 'Q2', 'F3', 'M2']]) {
    a.teil('f8.Hauptkontakt', q, xx, 340).teil('f8.Motorschutz', f, xx, 420, { In: 5, T: 2 }).teil('f8.Motor', m, xx, 520);
    for (const dx of LEITER) a.draht([xx + dx, 360], [xx + dx, 400]).draht([xx + dx, 440], [xx + dx, 480]);
  }
  return a;
}
const ac2 = (a, yb, xe) => steuerAC(a, 140, 100, 240, 400, 40, yb, xe, 'F4');
// Stern-Dreieck: wie im Beispiel „stern-dreieck“ (Q1 Netz, Q2 Dreieck, Q3 Stern); Steuerkreis: N bei x 440, Pfade ab 500
function sdHaupt(a) {
  const x = 140, ym = 540, xq = x + 200;
  a.teil('f8.Netz', 'X1', x, 100).teil('f8.Sicherung3', 'F1', x, 200, { In: 16 }).teil('f8.Hauptkontakt', 'Q1', x, 280)
    .teil('f8.Motorschutz', 'F2', x, 360, { In: 16, T: 5 }).teil('f8.Ruecksteller', 'F2', x + 100, 360);
  for (const dx of LEITER) a.draht([x + dx, 140], [x + dx, 180]).draht([x + dx, 220], [x + dx, 260]).draht([x + dx, 300], [x + dx, 340]).draht([x + dx, 380], [x + dx, ym - 40]);
  a.teil('f8.Motor6', 'M1', x, ym);
  sdUnten(a, x, ym, xq, 420, 'Q2', 'Q3');
}
// Dreieckschütz (Abgriffe bei yt, yt+20, yt+40) und Sternschütz unter dem Motor bei ym
function sdUnten(a, x, ym, xq, yt, qd, qs) {
  a.teil('f8.Hauptkontakt', qd, xq, ym);
  LEITER.forEach((dx, n) => a.draht([x + dx, yt + 20 * n], [xq + dx, yt + 20 * n], [xq + dx, ym - 20]));
  a.draht([xq - 40, ym + 20], [xq - 40, ym + 60], [x + 40, ym + 60]).draht([xq + 40, ym + 20], [xq + 40, ym + 80], [x, ym + 80]).draht([xq, ym + 20], [xq, ym + 100], [x - 40, ym + 100]);
  for (const dx of LEITER) a.draht([x + dx, ym + 40], [x + dx, ym + 140]);
  a.teil('f8.Hauptkontakt', qs, x, ym + 160).draht([x - 40, ym + 180], [x - 40, ym + 200], [x + 40, ym + 200], [x + 40, ym + 180]).draht([x, ym + 180], [x, ym + 200]);
}

// --------------------------------------------- Grundschaltungen (24 V DC)
function schuetzSchalter() {
  const a = plan('Schütz mit Schalter'); a.steuerDC(40, 40, 200, 260);
  a.pfad(140, 40, 200, [t('Rastschalter', 'S1'), QS('Q1')]);
  a.pfad(260, 40, 200, [S('Q1'), t('Leuchte', 'P1', L24)]);
  return a.s;
}
function schliesserOeffner() {
  const a = plan('Schließer und Öffner eines Relais'); a.steuerDC(40, 40, 200, 380);
  a.pfad(140, 40, 200, [TS('S1'), KS('K1')]);
  a.pfad(260, 40, 200, [S('K1'), t('Leuchte', 'P1', L24)]);
  a.pfad(380, 40, 200, [O('K1'), t('Leuchte', 'P2', L24)]);
  return a.s;
}
function undSchaltung() {
  const a = plan('UND-Verknüpfung (Reihenschaltung)'); a.steuerDC(40, 40, 280, 260);
  a.pfad(140, 40, 280, [TS('S1'), TS('S2'), KS('K1')]);
  a.pfad(260, 40, 280, [S('K1'), t('Leuchte', 'P1', L24)]);
  return a.s;
}
function oderSchaltung() {
  const a = plan('ODER-Verknüpfung (Parallelschaltung)'); a.steuerDC(40, 40, 200, 260);
  a.pfad(140, 40, 200, [par(TS('S1'), TS('S2')), KS('K1')]);
  a.pfad(260, 40, 200, [S('K1'), t('Leuchte', 'P1', L24)]);
  return a.s;
}
function meldeEinAus() {
  const a = plan('Schütz mit Meldeleuchten Ein, Aus und Störung'); a.steuerDC(40, 40, 360, 500);
  a.pfad(140, 40, 360, [t('Thermostat', 'B1', { kontakt: 'O' }), TO('S0'), par(TS('S1'), S('Q1')), QS('Q1')]);
  a.pfad(260, 40, 360, [S('Q1'), t('Leuchte', 'P1', L24)]);
  a.pfad(380, 40, 360, [O('Q1'), t('Leuchte', 'P2', L24)]);
  a.pfad(500, 40, 360, [t('Thermostat', 'B1', { kontakt: 'S' }), t('Leuchte', 'P3', L24)]);
  return a.s;
}
// --------------------------------------------- Selbsthaltung und Verriegelung (24 V DC)
function dreiStellen() {
  const a = plan('Ein und Aus von drei Stellen'); a.steuerDC(40, 40, 440, 440);
  a.pfad(140, 40, 440, [TO('S1'), TO('S2'), TO('S3'), par(TS('S4'), TS('S5'), TS('S6'), S('Q1')), QS('Q1')]);
  a.pfad(440, 40, 440, [S('Q1'), t('Leuchte', 'P1', L24)]);
  return a.s;
}
function tippenDauer() {
  const a = plan('Tippen und Dauerbetrieb'); a.steuerDC(40, 40, 360, 380);
  a.pfad(140, 40, 360, [TO('S0'), par(TS('S1'), TS('S2'), [TO('S2'), S('Q1')]), QS('Q1')]);
  a.pfad(380, 40, 360, [S('Q1'), t('Leuchte', 'P1', L24)]);
  return a.s;
}
function vorrang() {
  const a = plan('Vorrangschaltung'); a.steuerDC(40, 40, 360, 260, 140);
  a.pfad(140, 40, null, [TO('S0')]); a.draht([140, 120], [260, 120]);
  a.pfad(140, 120, 360, [par(TS('S1'), S('Q1')), QS('Q1')]);
  a.pfad(260, 120, 360, [O('Q1'), par(TS('S2'), S('Q2')), QS('Q2')]);
  return a.s;
}
function zweihand() {
  const a = plan('Zweihandbedienung (vereinfacht)'); a.steuerDC(40, 40, 360, 500);
  a.pfad(140, 40, 360, [par(TS('S1'), TS('S2')), t('ZeitAn', 'K1', { T: 0.5 })]);
  a.pfad(320, 40, 360, [TS('S1'), TS('S2'), par(t('OeffnerZ', 'K1', { art: 'an' }), S('Q1')), QS('Q1')]);
  a.pfad(500, 40, 360, [S('Q1'), t('Leuchte', 'P1', L24)]);
  return a.s;
}
// --------------------------------------------- Motorsteuerungen (Hauptstromkreis 400 V, Steuerkreis 230 V AC)
function direktanlauf() {
  const a = einMotor('Direktanlauf mit Motorschutz'); ac1(a, 360, 600);
  a.pfad(360, 40, 360, [O('F2'), TO('S0'), par(TS('S1'), S('Q1')), QS('Q1', AC)]);
  a.pfad(480, 40, 360, [S('Q1'), t('Leuchte', 'P1', L230)]);
  a.pfad(600, 40, 360, [O('Q1'), t('Leuchte', 'P2', L230)]);
  return a.s;
}
function wendeUeberAus() {
  const a = plan('Wendeschützschaltung über AUS'); wendeHaupt(a); steuerAC(a, 140, 100, 240, 400, 40, 440, 600);
  a.pfad(480, 40, null, [O('F2'), TO('S0')]); a.draht([480, 200], [600, 200]);
  a.pfad(480, 200, 440, [par(TS('S1'), S('Q1')), O('Q2'), QS('Q1', AC)]);
  a.pfad(600, 200, 440, [par(TS('S2'), S('Q2')), O('Q1'), QS('Q2', AC)]);
  return a.s;
}
function wendeTippen() {
  const a = plan('Wendeschaltung im Tippbetrieb (Einrichten)'); wendeHaupt(a); steuerAC(a, 140, 100, 240, 400, 40, 440, 600);
  a.pfad(480, 40, null, [O('F2')]); a.draht([480, 120], [600, 120]);
  a.pfad(480, 120, 440, [TS('S1'), TO('S2'), O('Q2'), QS('Q1', AC)]);
  a.pfad(600, 120, 440, [TS('S2'), TO('S1'), O('Q1'), QS('Q2', AC)]);
  return a.s;
}
function wendeEndschalter() {
  const a = plan('Torsteuerung mit Endschaltern'); wendeHaupt(a); steuerAC(a, 140, 100, 240, 400, 40, 600, 600);
  const B = (n) => t('Endschalter', n, { kontakt: 'O' });
  a.pfad(480, 40, null, [O('F2'), TO('S0')]); a.draht([480, 200], [600, 200]);
  a.pfad(480, 200, 600, [par(TS('S1'), S('Q1')), B('B1'), TO('S2'), O('Q2'), QS('Q1', AC)]);
  a.pfad(600, 200, 600, [par(TS('S2'), S('Q2')), B('B2'), TO('S1'), O('Q1'), QS('Q2', AC)]);
  return a.s;
}
function kompressor() {
  const a = einMotor('Kompressor mit Druckschalter'); ac1(a, 440, 600);
  a.pfad(360, 40, null, [O('F2'), TO('S0')]); a.draht([360, 200], [480, 200]);
  a.pfad(360, 200, 440, [par(TS('S1'), S('K1')), KS('K1', AC)]);
  a.pfad(480, 200, 440, [S('K1'), t('Druckschalter', 'B1', { kontakt: 'O' }), QS('Q1', AC)]);
  a.pfad(600, 40, 440, [S('Q1'), t('Leuchte', 'P1', L230)]);
  return a.s;
}
function pumpe() {
  const a = einMotor('Pumpensteuerung Hand/Automatik mit Niveauschaltern'); ac1(a, 500, 660);
  a.pfad(360, 40, null, [O('F2'), TO('S0')]);
  a.draht([360, 200], [360, 220]).teil('f8.Wahlschalter', 'S3', 360, 240);
  a.draht([360, 260], [360, 280]); a.pfad(360, 280, null, [par(TS('S1'), S('Q1'))]);          // Hand
  a.draht([380, 260], [480, 260]);                                                           // Automatik
  a.pfad(480, 260, null, [t('Niveauschalter', 'B1'), par(t('Niveauschalter', 'B2'), S('Q1'))]);
  a.draht([360, 360], [360, 420], [480, 420]);
  a.pfad(360, 420, 500, [QS('Q1', AC)]);
  a.pfad(660, 40, 500, [S('Q1'), t('Leuchte', 'P1', L230)]);
  return a.s;
}
function luefterNachlauf() {
  const a = zweiMotoren('Motor mit Nachlauf des Lüfters'); ac2(a, 360, 720);
  a.pfad(480, 40, 360, [O('F2'), TO('S0'), par(TS('S1'), S('Q1')), QS('Q1', AC)]);
  a.pfad(600, 40, 360, [S('Q1'), t('ZeitAb', 'K1', { ...AC, T: 3 })]);
  a.pfad(720, 40, 360, [O('F3'), t('SchliesserZ', 'K1', { art: 'ab' }), QS('Q2', AC)]);
  return a.s;
}
function foerderbandFolge() {
  const a = zweiMotoren('Förderbänder: M2 nur nach M1, Aus in umgekehrter Folge'); ac2(a, 440, 600);
  a.pfad(480, 40, 440, [O('F2'), par(TO('S0'), S('Q2')), par(TS('S1'), S('Q1')), QS('Q1', AC)]);
  a.pfad(600, 40, 440, [O('F3'), S('Q1'), TO('S3'), par(TS('S2'), S('Q2')), QS('Q2', AC)]);
  return a.s;
}
// --------------------------------------------- Anlassverfahren
function sternDreieckHand() {
  const a = plan('Stern-Dreieck-Anlauf von Hand'); sdHaupt(a); steuerAC(a, 140, 100, 240, 440, 40, 520, 740);
  a.pfad(500, 40, null, [O('F2'), TO('S0'), par(TS('S1'), S('Q1'))]); a.draht([500, 280], [740, 280]);
  a.pfad(500, 280, 520, [QS('Q1', AC)]);
  a.pfad(620, 280, 520, [TO('S2'), O('Q2'), QS('Q3', AC)]);
  a.pfad(740, 280, 520, [par(TS('S2'), S('Q2')), O('Q3'), QS('Q2', AC)]);
  return a.s;
}
function sternDreieckWende() {
  const a = plan('Stern-Dreieck-Wendeschaltung'), x = 140, ym = 680;
  wendeHaupt(a, false);
  for (const dx of LEITER) a.draht([x + dx, 520], [x + dx, ym - 40]);
  a.teil('f8.Motor6', 'M1', x, ym);
  sdUnten(a, x, ym, x + 200, 560, 'Q4', 'Q3');
  steuerAC(a, x, 100, 240, 440, 40, 520, 1000);
  a.pfad(520, 40, null, [O('F2'), TO('S0')]); a.draht([520, 200], [760, 200]);
  a.pfad(520, 200, 520, [par(TS('S1'), S('Q1')), TO('S2'), O('Q2'), QS('Q1', AC)]);
  a.pfad(640, 200, 520, [par(TS('S2'), S('Q2')), TO('S1'), O('Q1'), QS('Q2', AC)]);
  a.pfad(760, 200, null, [par(S('Q1'), S('Q2'))]); a.draht([760, 280], [1000, 280]);
  a.pfad(760, 280, 520, [t('ZeitAn', 'K1', { ...AC, T: 3 })]);
  a.pfad(880, 280, 520, [t('OeffnerZ', 'K1', { art: 'an' }), O('Q4'), QS('Q3', AC)]);
  a.pfad(1000, 280, 520, [t('SchliesserZ', 'K1', { art: 'an' }), O('Q3'), QS('Q4', AC)]);
  return a.s;
}
function stufenanlasser() {
  const a = plan('Anlassen über Vorwiderstände (zwei Stufen)'), x = 140, x2 = 300;
  a.haupt(x, 100, [t('Sicherung3', 'F1', { In: 16 }), t('Hauptkontakt', 'Q1'), t('Motorschutz', 'F2', { In: 5, T: 2 })]);
  a.teil('f8.Ruecksteller', 'F2', x + 100, 360);
  a.teil('f8.Widerstand3', 'R1', x, 480, { R: 20 }).teil('f8.Widerstand3', 'R2', x, 600, { R: 20 }).teil('f8.Motor', 'M1', x, 740);
  a.teil('f8.Hauptkontakt', 'Q3', x2, 480).teil('f8.Hauptkontakt', 'Q2', x2, 600);
  LEITER.forEach((dx, n) => {
    a.draht([x + dx, 380], [x + dx, 460]).draht([x + dx, 500], [x + dx, 580]).draht([x + dx, 620], [x + dx, 700]);
    a.draht([x + dx, 400 + 20 * n], [x2 + dx, 400 + 20 * n], [x2 + dx, 460]);            // Q3 überbrückt R1
    a.draht([x2 + dx, 500], [x2 + dx, 580]).draht([x2 + dx, 520 + 20 * n], [x + dx, 520 + 20 * n]);   // Mitte R1–R2
    a.draht([x2 + dx, 620], [x2 + dx, 640 + 20 * n], [x + dx, 640 + 20 * n]);             // Q2 überbrückt R2
  });
  steuerAC(a, x, 100, 240, 400, 40, 440, 960);
  a.pfad(480, 40, null, [O('F2'), TO('S0'), par(TS('S1'), S('Q1'))]); a.draht([480, 280], [960, 280]);
  a.pfad(480, 280, 440, [QS('Q1', AC)]);
  a.pfad(600, 280, 440, [t('ZeitAn', 'K1', { ...AC, T: 2 })]);
  a.pfad(720, 280, 440, [t('SchliesserZ', 'K1', { art: 'an' }), QS('Q2', AC)]);
  a.pfad(840, 280, 440, [S('Q2'), t('ZeitAn', 'K2', { ...AC, T: 2 })]);
  a.pfad(960, 280, 440, [t('SchliesserZ', 'K2', { art: 'an' }), QS('Q3', AC)]);
  return a.s;
}
// --------------------------------------------- Zeitschaltungen (24 V DC)
function einschaltwischer() {
  const a = plan('Einschaltwischer'); a.steuerDC(40, 40, 280, 260, 140);
  a.pfad(140, 40, null, [t('Rastschalter', 'S1')]); a.draht([140, 120], [260, 120]);
  a.pfad(140, 120, 280, [t('ZeitAn', 'K1', { T: 2 })]);
  a.pfad(260, 120, 280, [t('OeffnerZ', 'K1', { art: 'an' }), t('Leuchte', 'P1', L24)]);
  return a.s;
}
function ausschaltwischer() {
  const a = plan('Ausschaltwischer'); a.steuerDC(40, 40, 280, 380);
  a.pfad(140, 40, null, [t('Rastschalter', 'S1')]); a.draht([140, 120], [260, 120]);
  a.pfad(140, 120, 280, [KS('K2')]);
  a.pfad(260, 120, 280, [t('ZeitAb', 'K1', { T: 2 })]);
  a.pfad(380, 40, 280, [O('K2'), t('SchliesserZ', 'K1', { art: 'ab' }), t('Leuchte', 'P1', L24)]);
  return a.s;
}
function taktgeber() {
  const a = plan('Taktgeber mit Zeitrelais und Stromstoßschalter'); a.steuerDC(40, 40, 280, 380, 140);
  a.pfad(140, 40, null, [t('Rastschalter', 'S1')]); a.draht([140, 120], [380, 120]);
  a.pfad(140, 120, 280, [t('OeffnerZ', 'K1', { art: 'an' }), t('ZeitAn', 'K1', { T: 1 })]);
  a.pfad(260, 120, 280, [t('SchliesserZ', 'K1', { art: 'an' }), t('Stromstoss', 'K2', DC)]);
  a.pfad(380, 120, 280, [S('K2'), t('Leuchte', 'P1', L24)]);
  return a.s;
}
function anlaufwarnung() {
  const a = plan('Anlaufwarnung mit Hupe'); a.steuerDC(40, 40, 360, 500, 140);
  a.pfad(140, 40, null, [TO('S0'), par(TS('S1'), S('K1'))]); a.draht([140, 200], [500, 200]);
  a.pfad(140, 200, 360, [KS('K1')]);
  a.pfad(260, 200, 360, [t('ZeitAn', 'K2', { T: 3 })]);
  a.pfad(380, 200, 360, [t('OeffnerZ', 'K2', { art: 'an' }), t('Hupe', 'P2', H24)]);
  a.pfad(500, 200, 360, [t('SchliesserZ', 'K2', { art: 'an' }), QS('Q1')]);
  return a.s;
}
// --------------------------------------------- Folge- und Ablaufsteuerungen (24 V DC)
function reihenfolge() {
  const a = plan('Reihenfolgezwang für drei Schütze'); a.steuerDC(40, 40, 360, 380, 140);
  a.pfad(140, 40, null, [TO('S0')]); a.draht([140, 120], [380, 120]);
  a.pfad(140, 120, 360, [par(TS('S1'), S('Q1')), QS('Q1')]);
  a.pfad(260, 120, 360, [S('Q1'), par(TS('S2'), S('Q2')), QS('Q2')]);
  a.pfad(380, 120, 360, [S('Q2'), par(TS('S3'), S('Q3')), QS('Q3')]);
  return a.s;
}
function folgeZeit() {
  const a = plan('Drei Schütze im Zeitabstand'); a.steuerDC(40, 40, 360, 620, 140);
  a.pfad(140, 40, null, [TO('S0'), par(TS('S1'), S('Q1'))]); a.draht([140, 200], [620, 200]);
  a.pfad(140, 200, 360, [QS('Q1')]);
  a.pfad(260, 200, 360, [t('ZeitAn', 'K1', { T: 2 })]);
  a.pfad(380, 200, 360, [t('SchliesserZ', 'K1', { art: 'an' }), QS('Q2')]);
  a.pfad(500, 200, 360, [S('Q2'), t('ZeitAn', 'K2', { T: 2 })]);
  a.pfad(620, 200, 360, [t('SchliesserZ', 'K2', { art: 'an' }), QS('Q3')]);
  return a.s;
}
function foerderbandZeit() {
  const a = zweiMotoren('Förderbänder mit zeitverzögertem Start'); ac2(a, 520, 720);
  a.pfad(480, 40, null, [O('F2'), O('F3'), TO('S0'), par(TS('S1'), S('Q1'))]); a.draht([480, 360], [720, 360]);
  a.pfad(480, 360, 520, [QS('Q1', AC)]);
  a.pfad(600, 360, 520, [t('ZeitAn', 'K1', { ...AC, T: 3 })]);
  a.pfad(720, 360, 520, [t('SchliesserZ', 'K1', { art: 'an' }), QS('Q2', AC)]);
  return a.s;
}
function schrittkette() {
  const a = plan('Schrittkette mit drei Schritten'); a.steuerDC(40, 40, 360, 940);
  a.pfad(140, 40, 360, [par(TS('S1'), S('K1')), O('K2'), O('K3'), KS('K1')]);
  a.pfad(300, 40, 360, [par([S('K1'), t('Endschalter', 'B1')], S('K2')), O('K3'), KS('K2')]);
  a.pfad(460, 40, 360, [TO('S0'), par([S('K2'), t('Endschalter', 'B2')], S('K3')), KS('K3')]);
  a.pfad(620, 40, 360, [S('K1'), t('Leuchte', 'P1', L24)]);
  a.pfad(780, 40, 360, [S('K2'), t('Leuchte', 'P2', L24)]);
  a.pfad(940, 40, 360, [S('K3'), t('Leuchte', 'P3', L24)]);
  return a.s;
}
function lauflicht() {
  const a = plan('Lauflicht mit drei Zeitrelais'); a.steuerDC(40, 40, 360, 740, 140);
  const OZ = (n) => t('OeffnerZ', n, { art: 'an' }), SZ = (n) => t('SchliesserZ', n, { art: 'an' }), ZA = (n) => t('ZeitAn', n, { T: 1 });
  a.pfad(140, 40, null, [t('Rastschalter', 'S1')]); a.draht([140, 120], [740, 120]);
  a.pfad(140, 120, 360, [OZ('K3'), ZA('K1')]);
  a.pfad(260, 120, 360, [SZ('K1'), ZA('K2')]);
  a.pfad(380, 120, 360, [SZ('K2'), ZA('K3')]);
  a.pfad(500, 120, 360, [OZ('K1'), t('Leuchte', 'P1', L24)]);
  a.pfad(620, 120, 360, [SZ('K1'), OZ('K2'), t('Leuchte', 'P2', L24)]);
  a.pfad(740, 120, 360, [SZ('K2'), OZ('K3'), t('Leuchte', 'P3', L24)]);
  return a.s;
}
// --------------------------------------------- Installationsschaltungen
function zentralAus() {
  const a = plan('Stromstoßschaltung mit Zentral-Aus'); a.steuerDC(40, 40, 280, 680);
  a.pfad(140, 40, 280, [par(TS('S1'), [TS('S0'), S('K1')]), t('Stromstoss', 'K1', DC)]);
  a.pfad(320, 40, 280, [par(TS('S2'), [TS('S0'), S('K2')]), t('Stromstoss', 'K2', DC)]);
  a.pfad(500, 40, 280, [S('K1'), t('Leuchte', 'P1', L24)]);
  a.pfad(680, 40, 280, [S('K2'), t('Leuchte', 'P2', L24)]);
  return a.s;
}
function heizung() {
  const a = plan('Lastschütz für eine Heizung mit Thermostat'), x = 140;
  a.haupt(x, 100, [t('Sicherung3', 'F1', { In: 16 }), t('Hauptkontakt', 'Q1'), t('Widerstand3', 'E1', { R: 50 })]);
  a.draht([x - 40, 380], [x - 40, 400], [x + 40, 400], [x + 40, 380]).draht([x, 380], [x, 400]);   // Sternpunkt
  ac1(a, 280, 480);
  a.pfad(360, 40, 280, [t('Rastschalter', 'S1'), t('Thermostat', 'B1', { kontakt: 'O' }), QS('Q1', AC)]);
  a.pfad(480, 40, 280, [S('Q1'), t('Leuchte', 'P1', L230)]);
  return a.s;
}
function notAusSperre() {
  const a = plan('Not-Aus-Kreis mit Wiedereinschaltsperre'); a.steuerDC(40, 40, 360, 620);
  a.pfad(140, 40, 360, [t('NotHalt', 'S9'), par(TS('S2'), S('K1')), KS('K1')]);
  a.pfad(300, 40, 360, [S('K1'), TO('S0'), par(TS('S1'), S('Q1')), QS('Q1')]);
  a.pfad(460, 40, 360, [O('K1'), t('Leuchte', 'P1', L24)]);
  a.pfad(620, 40, 360, [S('Q1'), t('Leuchte', 'P2', L24)]);
  return a.s;
}
// --------------------------------------------- Schutz und Meldung
function stoermeldungHupe() {
  const a = einMotor('Störmeldung mit Hupe und Quittierung'); ac1(a, 360, 840);
  a.pfad(360, 40, 360, [O('F2'), TO('S0'), par(TS('S1'), S('Q1')), QS('Q1', AC)]);
  a.pfad(480, 40, 360, [S('Q1'), t('Leuchte', 'P1', L230)]);
  a.pfad(600, 40, null, [S('F2')]); a.draht([600, 120], [840, 120]);
  a.pfad(600, 120, 360, [t('Leuchte', 'P2', L230)]);
  a.pfad(720, 120, 360, [O('K1'), t('Hupe', 'P3', L230h)]);
  a.pfad(840, 120, 360, [par(TS('S3'), S('K1')), KS('K1', AC)]);
  return a.s;
}
function quittierung() {
  const a = plan('Quittierschaltung für eine Störmeldung'); a.steuerDC(40, 40, 280, 380, 140);
  a.pfad(140, 40, null, [t('Thermostat', 'B1')]); a.draht([140, 120], [380, 120]);
  a.pfad(140, 120, 280, [par(TS('S1'), S('K1')), KS('K1')]);
  a.pfad(260, 120, 280, [O('K1'), t('Hupe', 'P2', H24)]);
  a.pfad(380, 120, 280, [t('Leuchte', 'P1', L24)]);
  return a.s;
}
function kurzschluss() {
  const a = einMotor('Sicherung löst bei Kurzschluss aus'); ac1(a, 480, 480);
  a.draht([100, 400], [240, 400], [240, 420]).teil('f8.Fehler', 'X2', 240, 440, { art: 'kurzschluss', R: 0.5 }).draht([240, 460], [300, 460]);
  a.pfad(360, 40, 480, [O('F2'), TO('S0'), par(TS('S1'), S('Q1')), QS('Q1', AC)]);
  a.pfad(480, 40, 480, [S('Q1'), t('Leuchte', 'P1', L230)]);
  return a.s;
}
function steuersicherung() {
  const a = einMotor('Absicherung des Steuerstromkreises'); ac1(a, 360, 600);
  a.pfad(360, 40, 360, [O('F2'), TO('S0'), par(TS('S1'), S('Q1')), QS('Q1', AC)]);
  a.pfad(480, 40, 360, [S('Q1'), t('Leuchte', 'P1', L230)]);
  a.pfad(600, 40, 360, [t('Fehler', 'X2', { art: 'kurzschluss', R: 20 })]);
  return a.s;
}
function phasenausfall() {
  const a = einMotor('Phasenausfall am Motor', false), x = 140;
  a.draht([x - 40, 380], [x - 40, 420]).teil('f8.Fehler', 'X2', x - 40, 440, { art: 'unterbrechung' }).draht([x - 40, 460], [x - 40, 480]);
  a.draht([x, 380], [x, 480]).draht([x + 40, 380], [x + 40, 480]).teil('f8.Motor', 'M1', x, 520);
  ac1(a, 360, 480);
  a.pfad(360, 40, 360, [O('F2'), TO('S0'), par(TS('S1'), S('Q1')), QS('Q1', AC)]);
  a.pfad(480, 40, 360, [S('Q1'), t('Leuchte', 'P1', L230)]);
  return a.s;
}

// =================================================================== Bibliothek: Themen, Stufen, Stichworte
const TH = {
  grund: N('Grundschaltungen', 'Circuits de base'),
  halt: N('Selbsthaltung und Verriegelung', 'Auto-maintien et verrouillage'),
  motor: N('Motorsteuerungen', 'Commandes de moteurs'),
  anlass: N('Anlassverfahren', 'Procédés de démarrage'),
  zeit: N('Zeitschaltungen', 'Circuits temporisés'),
  folge: N('Folge- und Ablaufsteuerungen', 'Commandes séquentielles'),
  inst: N('Installationsschaltungen', 'Circuits d’installation'),
  schutz: N('Schutz und Meldung', 'Protection et signalisation'),
};
const THEMEN = Object.values(TH);
const B = (id, thema, stufe, stichworte, steckbrief, [de, fr], [tde, tfr], [fde, ffr], schaltung, ablauf, dauer, soll) =>
  ({ ...bsp(id, de, fr, tde, tfr, fde, ffr, schaltung, ablauf, dauer, soll), thema, stufe, stichworte, steckbrief });
const W = ['Wendeschaltung', 'Wendeschütz', 'Rechts-Links-Lauf', 'Rechtslauf', 'Linkslauf', 'Drehrichtungsumkehr', 'Drehrichtung', 'Motor'];
const YD = ['Stern-Dreieck', 'Stern-Dreieck-Anlauf', 'YΔ', 'Y-D', 'Sternschaltung', 'Dreieckschaltung', 'Anlauf', 'Anlaufstrom', 'Motor'];

// Bibliotheksfelder der Beispiele bis 0.10
const META = {
  tipp: [TH.grund, 1, ['Tippen', 'Tippbetrieb', 'Taster', 'Schütz', 'Grundschaltung'], 'f8.Taster'],
  'selbsthaltung-aus': [TH.halt, 1, ['Selbsthaltung', 'Haltekontakt', 'dominierend AUS', 'Aus-Vorrang', 'Ein-Aus'], 'f8.Selbsthaltung'],
  'selbsthaltung-ein': [TH.halt, 1, ['Selbsthaltung', 'Haltekontakt', 'dominierend EIN', 'Ein-Vorrang'], 'f8.Selbsthaltung'],
  'zwei-stellen': [TH.halt, 1, ['Selbsthaltung', 'zwei Stellen', 'mehrere Stellen', 'Ein-Aus'], 'f8.Selbsthaltung'],
  folge: [TH.folge, 1, ['Folgeschaltung', 'Reihenfolge', 'nacheinander', 'Folgesteuerung'], 'f8.Folgesteuerung'],
  verriegelung: [TH.halt, 2, ['Verriegelung', 'Schützverriegelung', 'gegenseitig', 'Hilfsöffner'], 'f8.Verriegelung'],
  wendeschuetz: [TH.motor, 2, [...W, 'Tasterverriegelung', 'Schützverriegelung', 'direkt umschalten'], 'f8.Wendeschaltung'],
  'stern-dreieck-stern': [TH.anlass, 2, [...YD, 'Zeitrelais'], 'f8.SternDreieck'],
  'stern-dreieck': [TH.anlass, 2, [...YD, 'Zeitrelais', 'automatisch', 'Umschaltung'], 'f8.SternDreieck'],
  anzugverzoegert: [TH.zeit, 1, ['Zeitrelais', 'anzugverzögert', 'Einschaltverzögerung', 'verzögert', 'Timer'], 'f8.ZeitAn'],
  abfallverzoegert: [TH.zeit, 1, ['Zeitrelais', 'abfallverzögert', 'Ausschaltverzögerung', 'Nachlauf', 'Lüfter', 'Bad'], 'f8.ZeitAb'],
  blink: [TH.zeit, 2, ['Blinker', 'Blinkschaltung', 'Taktgeber', 'Zeitrelais', 'Blinklicht'], 'f8.Taktgeber'],
  stromstoss: [TH.inst, 1, ['Stromstoß', 'Stromstoßschalter', 'Fernschalter', 'Licht', 'mehrere Stellen', 'Taster'], 'f8.Stromstoss'],
  treppenlicht: [TH.inst, 1, ['Treppenhaus', 'Treppenlicht', 'Treppenlichtautomat', 'Minuterie', 'Zeitrelais', 'Licht'], 'f8.ZeitAb'],
  motorschutz: [TH.schutz, 2, ['Motorschutz', 'Überlast', 'blockiert', 'Bimetall', 'Überstromrelais', 'Störung', '95-96'], 'f8.Motorschutz'],
  'not-halt': [TH.halt, 1, ['Not-Halt', 'Not-Aus', 'Pilztaster', 'Sicherheit', 'Selbsthaltung'], 'f8.NotHalt'],
  meldeleuchten: [TH.schutz, 2, ['Meldeleuchte', 'Betrieb', 'Bereit', 'Störung', 'Wechsler', '97-98'], 'f8.Leuchte'],
};
for (const b of alt) { const m = META[b.id]; Object.assign(b, { thema: m[0], stufe: m[1], stichworte: m[2], steckbrief: m[3] }); }

const neu = [
  // ------------------------------------------------- Grundschaltungen
  // S1 rastet ein → Q1 an; I_Q1 = 24 V / 480 Ω = 0,05 A; P1 über Schließer Q1 an 24 V → 2 W
  B('schuetz-schalter', TH.grund, 1, ['Schütz', 'Schalter', 'Ein-Aus', 'Grundschaltung', 'Schließer'], 'f8.Schuetzspule',
    ['Schütz mit Schalter', 'Contacteur commandé par interrupteur'],
    ['Der rastende Schalter S1 legt die Spule von Q1 an 24 V; das Schütz zieht an und bleibt angezogen, bis S1 wieder geöffnet wird. Ein Schließer von Q1 schaltet die Meldeleuchte P1.',
      'L’interrupteur à accrochage S1 met la bobine de Q1 sous 24 V ; le contacteur s’enclenche et le reste jusqu’à l’ouverture de S1. Un contact à fermeture de Q1 allume le voyant P1.'],
    ['Was passiert nach einem Spannungsausfall, wenn S1 eingeschaltet bleibt?', 'Que se passe-t-il après une coupure de tension si S1 reste enclenché ?'],
    schuetzSchalter(), [Kl(0.2, 'S1')], 0.5,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 1 }, { name: 'Q1', typ: 'f8.Schuetzspule', groesse: 'i', wert: 0.05 }, { name: 'P1', groesse: 'p', wert: 2 }]),
  // S1 gedrückt → K1 an: Schließer zu → P1 = 2 W, Öffner offen → P2 = 0 W
  B('schliesser-oeffner', TH.grund, 1, ['Schließer', 'Öffner', 'Arbeitskontakt', 'Ruhekontakt', 'NICHT', 'Relais', 'Hilfsschütz'], 'f8.Oeffner',
    ['Schließer und Öffner eines Relais', 'Contacts NO et NF d’un relais'],
    ['Das Relais K1 hat einen Schließer und einen Öffner. In Ruhe leuchtet P2 über den Öffner; solange S1 gedrückt ist, wechselt das Licht zu P1.',
      'Le relais K1 possède un contact à fermeture et un contact à ouverture. Au repos, P2 est allumé par le contact NF ; tant que S1 est maintenu, la lumière passe à P1.'],
    ['Welche Leuchte brennt, wenn die Steuerspannung ausfällt?', 'Quel voyant est allumé si la tension de commande disparaît ?'],
    schliesserOeffner(), [D(0.2, 'S1')], 0.5,
    [{ ...sp('K1', 'Relaisspule'), wert: 1 }, { name: 'P1', groesse: 'p', wert: 2 }, { name: 'P2', groesse: 'p', wert: 0, abs: 1e-6 }]),
  // S1 und S2 gedrückt → K1 an → P1 = 2 W
  B('und-verknuepfung', TH.grund, 1, ['UND', 'Reihenschaltung', 'Verknüpfung', 'Logik', 'beide Taster'], 'f8.Grundschaltungen',
    ['UND-Verknüpfung mit zwei Tastern', 'Fonction ET avec deux boutons'],
    ['S1 und S2 liegen in Reihe vor der Spule K1. K1 zieht nur an, wenn beide Taster gleichzeitig gedrückt sind.',
      'S1 et S2 sont en série devant la bobine K1. K1 ne s’enclenche que si les deux boutons sont actionnés en même temps.'],
    ['Was passiert, wenn nur S1 gedrückt wird?', 'Que se passe-t-il si l’on n’actionne que S1 ?'],
    undSchaltung(), [D(0.2, 'S1'), D(0.4, 'S2')], 0.6,
    [{ ...sp('K1', 'Relaisspule'), wert: 1 }, { name: 'P1', groesse: 'p', wert: 2 }]),
  // nur S2 gedrückt → K1 an → P1 = 2 W
  B('oder-verknuepfung', TH.grund, 1, ['ODER', 'Parallelschaltung', 'Verknüpfung', 'Logik', 'zwei Stellen'], 'f8.Grundschaltungen',
    ['ODER-Verknüpfung mit zwei Tastern', 'Fonction OU avec deux boutons'],
    ['S1 und S2 liegen parallel. Schon ein gedrückter Taster legt K1 an Spannung, und P1 leuchtet.',
      'S1 et S2 sont en parallèle. Un seul bouton actionné suffit pour alimenter K1, et P1 s’allume.'],
    ['Wie viele Taster könnte man parallel schalten?', 'Combien de boutons pourrait-on mettre en parallèle ?'],
    oderSchaltung(), [D(0.2, 'S2')], 0.5,
    [{ ...sp('K1', 'Relaisspule'), wert: 1 }, { name: 'P1', groesse: 'p', wert: 2 }]),
  // S1 → Q1 an (P1 Ein); Thermostat B1 schaltet um: Öffner trennt Q1, Schließer → P3 Störung 2 W; Öffner Q1 zu → P2 Aus 2 W
  B('melde-ein-aus-stoerung', TH.grund, 2, ['Meldeleuchte', 'Ein', 'Aus', 'Störung', 'Thermostat', 'Selbsthaltung'], 'f8.Leuchte',
    ['Schütz mit Meldeleuchten Ein, Aus und Störung', 'Contacteur avec voyants marche, arrêt et défaut'],
    ['P1 meldet „Ein“ über einen Schließer von Q1, P2 „Aus“ über einen Öffner. Spricht der Thermostat B1 an, trennt sein Öffner die Selbsthaltung und sein Schließer schaltet die Störmeldung P3.',
      'P1 signale « marche » par un contact NO de Q1, P2 « arrêt » par un contact NF. Si le thermostat B1 réagit, son contact NF coupe l’auto-maintien et son contact NO allume le voyant de défaut P3.'],
    ['Läuft das Schütz wieder an, wenn B1 abgekühlt ist?', 'Le contacteur redémarre-t-il quand B1 a refroidi ?'],
    meldeEinAus(), [D(0.2, 'S1'), Lo(0.4, 'S1'), Kl(1.0, 'B1')], 1.3,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 0 }, { name: 'P3', groesse: 'p', wert: 2 }, { name: 'P2', groesse: 'p', wert: 2 }, { name: 'P1', groesse: 'p', wert: 0, abs: 1e-6 }]),

  // ------------------------------------------------- Selbsthaltung und Verriegelung
  // Ein an Stelle 3 (S6), Aus an Stelle 2 (S2), Ein an Stelle 2 (S5) → Q1 an, P1 = 2 W
  B('drei-stellen', TH.halt, 2, ['Selbsthaltung', 'drei Stellen', 'mehrere Stellen', 'Ein-Aus', 'Reihe', 'parallel'], 'f8.Selbsthaltung',
    ['Ein und Aus von drei Stellen', 'Marche et arrêt depuis trois endroits'],
    ['Die drei Aus-Taster S1 bis S3 liegen in Reihe, die drei Ein-Taster S4 bis S6 parallel zum Haltekontakt Q1. Jede Stelle kann ein- und ausschalten.',
      'Les trois boutons d’arrêt S1 à S3 sont en série, les trois boutons de marche S4 à S6 en parallèle sur le contact de maintien Q1. Chaque poste peut mettre en marche et arrêter.'],
    ['Wie wird eine vierte Bedienstelle angeschlossen?', 'Comment raccorder un quatrième poste de commande ?'],
    dreiStellen(), [D(0.2, 'S6'), Lo(0.4, 'S6'), D(0.8, 'S2'), Lo(1.0, 'S2'), D(1.3, 'S5'), Lo(1.5, 'S5')], 1.8,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 1 }, { name: 'P1', groesse: 'p', wert: 2 }]),
  // S2 (Tippen): Q1 nur während des Drückens; danach S1 (Dauer) → Q1 hält sich, P1 = 2 W
  B('tippen-dauer', TH.halt, 2, ['Tippen', 'Tippbetrieb', 'Dauerbetrieb', 'Einrichten', 'Selbsthaltung', 'umschaltbar'], 'f8.Selbsthaltung',
    ['Tippen und Dauerbetrieb', 'Marche par impulsions et marche continue'],
    ['S1 schaltet Dauerbetrieb mit Selbsthaltung. Der Tipptaster S2 hat einen Schließer parallel zu S1 und einen Öffner im Haltezweig: Solange er gedrückt ist, läuft Q1, beim Loslassen fällt es ab.',
      'S1 commande la marche continue avec auto-maintien. Le bouton S2 possède un contact NO en parallèle sur S1 et un contact NF dans la branche de maintien : Q1 ne fonctionne que tant qu’il est maintenu.'],
    ['Was passiert, wenn S2 im Dauerbetrieb gedrückt und losgelassen wird?', 'Que se passe-t-il si l’on actionne puis relâche S2 en marche continue ?'],
    tippenDauer(), [D(0.2, 'S2'), Lo(0.4, 'S2'), D(0.8, 'S1'), Lo(1.0, 'S1')], 1.3,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 1 }, { name: 'P1', groesse: 'p', wert: 2 }]),
  // S2 → Q2 an; S1 → Q1 an, Öffner Q1 trennt Q2 → Q2 aus; S2 erneut ohne Wirkung
  B('vorrang', TH.halt, 2, ['Vorrang', 'Vorrangschaltung', 'Priorität', 'Verriegelung', 'einseitig'], 'f8.Verriegelung',
    ['Vorrangschaltung', 'Commande prioritaire'],
    ['Nur Q2 enthält einen Öffner von Q1. Schaltet Q1 ein, wird Q2 abgeworfen und kann erst wieder einschalten, wenn Q1 aus ist.',
      'Seul le circuit de Q2 contient un contact NF de Q1. Quand Q1 s’enclenche, Q2 est déclenché et ne peut redémarrer qu’après l’arrêt de Q1.'],
    ['Was ändert sich gegenüber der gegenseitigen Verriegelung?', 'Qu’est-ce qui change par rapport au verrouillage mutuel ?'],
    vorrang(), [D(0.2, 'S2'), Lo(0.4, 'S2'), D(0.8, 'S1'), Lo(1.0, 'S1'), D(1.3, 'S2'), Lo(1.5, 'S2')], 1.8,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 1 }, { ...sp('Q2', 'Schuetzspule'), wert: 0 }]),
  // S1 bei 0,2 s, S2 bei 0,4 s (innerhalb T = 0,5 s) → Q1 an (hält über eigenen Schließer, solange beide gedrückt), P1 = 2 W
  B('zweihand', TH.halt, 3, ['Zweihand', 'Zweihandbedienung', 'Presse', 'beide Hände', 'Sicherheit', 'Zeitfenster'], 'f8.Zweihand',
    ['Zweihandbedienung (vereinfacht)', 'Commande bimanuelle (simplifiée)'],
    ['Q1 zieht nur an, wenn S1 und S2 gedrückt sind. Das Zeitrelais K1 startet mit dem ersten Taster und öffnet nach 0,5 s; danach ist kein Start mehr möglich.',
      'Q1 ne s’enclenche que si S1 et S2 sont actionnés. Le relais temporisé K1 démarre avec le premier bouton et s’ouvre après 0,5 s ; ensuite plus aucun démarrage n’est possible.'],
    ['Was passiert, wenn ein Taster losgelassen wird?', 'Que se passe-t-il si l’on relâche un bouton ?'],
    zweihand(), [D(0.2, 'S1'), D(0.4, 'S2')], 1.2,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 1 }, { ...sp('K1', 'ZeitAn'), wert: 1 }, { name: 'P1', groesse: 'p', wert: 2 }]),
  // S2 erst bei 1,0 s: K1 hat bei 0,7 s geöffnet → Q1 bleibt aus, P1 = 0 W
  B('zweihand-zu-spaet', TH.halt, 3, ['Zweihand', 'Zweihandbedienung', 'Zeitfenster', 'zu spät', 'Presse'], 'f8.Zweihand',
    ['Zweihandbedienung: zweiter Taster zu spät', 'Commande bimanuelle : second bouton trop tard'],
    ['Hier wird S2 erst 0,8 s nach S1 gedrückt. Der verzögerte Öffner von K1 ist dann schon offen, und Q1 bleibt aus.',
      'Ici, S2 n’est actionné que 0,8 s après S1. Le contact temporisé de K1 est alors déjà ouvert et Q1 reste déclenché.'],
    ['Was muss der Bediener tun, um die Presse doch zu starten?', 'Que doit faire l’opérateur pour démarrer quand même la presse ?'],
    zweihand(), [D(0.2, 'S1'), D(1.0, 'S2')], 1.3,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 0 }, { ...sp('K1', 'ZeitAn'), wert: 1 }, { name: 'P1', groesse: 'p', wert: 0, abs: 1e-6 }]),

  // ------------------------------------------------- Motorsteuerungen
  // S1 → Q1 an; Motor in Stern (Klemmen U, V, W): I = 230 V / 50 Ω = 4,6 A < 1,2 · 5 A; P1 Betrieb 2 W, P2 Aus 0 W
  B('direktanlauf', TH.motor, 1, ['Direktanlauf', 'Motor', 'Drehstrommotor', 'Motorschutz', 'Selbsthaltung', 'Hauptstromkreis', 'Steuerstromkreis', 'Ein-Aus'], 'f8.Hauptstromkreis',
    ['Drehstrommotor im Direktanlauf mit Motorschutz', 'Moteur triphasé en démarrage direct avec relais thermique'],
    ['Der Hauptstromkreis führt von F1 über die Hauptkontakte Q1 und das Motorschutzrelais F2 zum Motor. Im Steuerstromkreis (230 V aus L1–N über F3) liegen der Öffner F2, die Taster S0 und S1 und die Selbsthaltung; P1 meldet Betrieb, P2 Aus.',
      'Le circuit de puissance va de F1 par les contacts principaux Q1 et le relais thermique F2 au moteur. Le circuit de commande (230 V entre L1 et N via F3) comprend le contact NF de F2, les boutons S0 et S1 et l’auto-maintien ; P1 signale la marche, P2 l’arrêt.'],
    ['Warum liegt der Öffner F2 im Steuerstromkreis und nicht im Hauptstromkreis?', 'Pourquoi le contact NF de F2 est-il dans le circuit de commande et non dans le circuit de puissance ?'],
    direktanlauf(), [D(0.2, 'S1'), Lo(0.4, 'S1')], 0.8,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 1 }, { name: 'M1', groesse: 'i', wert: 4.6 }, { name: 'M1', groesse: 'z.richtung', wert: 1 }, { name: 'P1', groesse: 'p', wert: 2 }, { name: 'P2', groesse: 'p', wert: 0, abs: 1e-6 }]),
  // nur Schützverriegelung: S1 → Rechtslauf; S2 ohne Wirkung (Öffner Q1 offen) → Q1 = 1, Q2 = 0, richtung +1, I = 4,6 A
  B('wende-ueber-aus', TH.motor, 2, [...W, 'über AUS', 'Schützverriegelung'], 'f8.Wendeschaltung',
    ['Wendeschützschaltung über AUS', 'Inversion du sens de marche par l’arrêt'],
    ['Q1 schaltet Rechtslauf, Q2 tauscht L1 und L3 für Linkslauf. Hier gibt es nur die Schützverriegelung: Zum Umsteuern muss zuerst S0 gedrückt werden.',
      'Q1 commande la marche à droite, Q2 permute L1 et L3 pour la marche à gauche. Il n’y a ici que le verrouillage par contacteurs : pour inverser, il faut d’abord appuyer sur S0.'],
    ['Was passiert, wenn bei Rechtslauf S2 gedrückt wird?', 'Que se passe-t-il si l’on appuie sur S2 en marche à droite ?'],
    wendeUeberAus(), [D(0.2, 'S1'), Lo(0.4, 'S1'), D(0.8, 'S2'), Lo(1.0, 'S2')], 1.2,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 1 }, { ...sp('Q2', 'Schuetzspule'), wert: 0 }, { name: 'M1', groesse: 'z.richtung', wert: 1 }, { name: 'M1', groesse: 'i', wert: 4.6 }]),
  // ohne Selbsthaltung: S1 rechts nur beim Drücken; S2 gehalten → Q2 an, Linkslauf (−1), I = 4,6 A
  B('wende-tippen', TH.motor, 2, [...W, 'Tippen', 'Tippbetrieb', 'Einrichtbetrieb', 'Einrichten'], 'f8.Wendeschaltung',
    ['Wendeschaltung im Tippbetrieb (Einrichten)', 'Inverseur en marche par impulsions (réglage)'],
    ['Ohne Haltekontakte läuft der Motor nur, solange S1 (rechts) oder S2 (links) gedrückt ist. So lässt sich eine Maschine beim Einrichten schrittweise verfahren; Taster- und Schützverriegelung bleiben wirksam.',
      'Sans contacts de maintien, le moteur ne tourne que tant que S1 (droite) ou S2 (gauche) est maintenu. On peut ainsi déplacer une machine pas à pas pendant le réglage ; les verrouillages par boutons et par contacteurs restent actifs.'],
    ['Was passiert, wenn S1 und S2 gleichzeitig gedrückt werden?', 'Que se passe-t-il si l’on appuie simultanément sur S1 et S2 ?'],
    wendeTippen(), [D(0.2, 'S1'), Lo(0.5, 'S1'), D(0.8, 'S2')], 1.1,
    [{ ...sp('Q2', 'Schuetzspule'), wert: 1 }, { ...sp('Q1', 'Schuetzspule'), wert: 0 }, { name: 'M1', groesse: 'z.richtung', wert: -1 }, { name: 'M1', groesse: 'i', wert: 4.6 }]),
  // S1 → Auf (Q1); B1 Endlage Auf → Q1 aus; S1 erneut ohne Wirkung (B1 offen); S2 → Zu (Q2), Tor verlässt B1 → links, I = 4,6 A
  B('wende-endschalter', TH.motor, 3, [...W, 'Endschalter', 'Endlage', 'Tor', 'Torsteuerung', 'Garagentor', 'Auf-Zu', 'Positionsschalter'], 'f8.Endschalter',
    ['Torsteuerung mit Endschaltern', 'Commande de portail avec fins de course'],
    ['Q1 fährt das Tor auf, Q2 zu. Die Endschalter B1 (offen) und B2 (zu) liegen als Öffner im jeweiligen Pfad und schalten den Motor in der Endlage selbst ab; S0 hält das Tor jederzeit an.',
      'Q1 ouvre le portail, Q2 le ferme. Les fins de course B1 (ouvert) et B2 (fermé) sont des contacts NF dans chaque circuit et arrêtent le moteur en fin de course ; S0 arrête le portail à tout moment.'],
    ['Warum lässt sich das Tor in der Endlage „Auf“ nicht weiter öffnen?', 'Pourquoi le portail ne peut-il plus s’ouvrir en position « ouvert » ?'],
    wendeEndschalter(), [D(0.2, 'S1'), Lo(0.4, 'S1'), D(1.0, 'B1'), D(1.3, 'S1'), Lo(1.5, 'S1'), D(1.8, 'S2'), Lo(2.0, 'S2'), Lo(2.1, 'B1')], 2.5,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 0 }, { ...sp('Q2', 'Schuetzspule'), wert: 1 }, { name: 'M1', groesse: 'z.richtung', wert: -1 }, { name: 'B1', groesse: 'z.betaetigt', wert: 0 }]),
  // S1 → K1 (Anlage ein) → Q1 über B1; Druck erreicht (B1 öffnet) → Q1 aus; Druck sinkt (B1 schließt) → Q1 an, I = 4,6 A
  B('kompressor', TH.motor, 2, ['Kompressor', 'Druckschalter', 'Druckwächter', 'Druckluft', 'automatisch', 'Motor', 'Hilfsschütz'], 'f8.Druckschalter',
    ['Kompressor mit Druckschalter', 'Compresseur avec pressostat'],
    ['S1 schaltet das Hilfsschütz K1 (Anlage ein). Der Druckschalter B1 öffnet beim Höchstdruck und schaltet Q1 ab; sinkt der Druck, schließt er und der Kompressor läuft von selbst wieder an.',
      'S1 enclenche le contacteur auxiliaire K1 (installation en service). Le pressostat B1 s’ouvre à la pression maximale et déclenche Q1 ; quand la pression baisse, il se referme et le compresseur redémarre seul.'],
    ['Was passiert, wenn S0 gedrückt wird, während B1 offen ist?', 'Que se passe-t-il si l’on appuie sur S0 pendant que B1 est ouvert ?'],
    kompressor(), [D(0.2, 'S1'), Lo(0.4, 'S1'), Kl(1.0, 'B1'), Kl(1.5, 'B1')], 2,
    [{ ...sp('K1', 'Relaisspule'), wert: 1 }, { ...sp('Q1', 'Schuetzspule'), wert: 1 }, { name: 'M1', groesse: 'i', wert: 4.6 }, { name: 'P1', groesse: 'p', wert: 2 }]),
  // Automatik (S3): B1 (über Minimum) und B2 (Maximum) → Q1 an; Wasser sinkt unter B2 → Q1 hält über Schließer bis B1 öffnet
  B('pumpe-niveau', TH.motor, 3, ['Pumpe', 'Pumpensteuerung', 'Niveauschalter', 'Schwimmerschalter', 'Füllstand', 'Hand', 'Automatik', 'Wahlschalter', 'Behälter'], 'f8.Niveauschalter',
    ['Pumpensteuerung Hand/Automatik mit zwei Niveauschaltern', 'Commande de pompe manuel/automatique à deux interrupteurs de niveau'],
    ['Mit dem Wahlschalter S3 in „Hand“ wird die Pumpe über S1 und S0 geschaltet. In „Automatik“ startet sie, wenn der Wasserstand den oberen Niveauschalter B2 erreicht, und läuft über den Haltekontakt Q1, bis der untere Niveauschalter B1 öffnet.',
      'Avec le sélecteur S3 sur « manuel », la pompe est commandée par S1 et S0. Sur « automatique », elle démarre quand le niveau atteint l’interrupteur haut B2 et fonctionne grâce au contact de maintien Q1 jusqu’à l’ouverture de l’interrupteur bas B1.'],
    ['Warum braucht man zwei Niveauschalter und nicht nur einen?', 'Pourquoi faut-il deux interrupteurs de niveau et pas un seul ?'],
    pumpe(), [Kl(0.2, 'S3'), Kl(0.4, 'B1'), Kl(0.6, 'B2'), Kl(1.0, 'B2')], 1.3,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 1 }, { name: 'M1', groesse: 'i', wert: 4.6 }, { name: 'B2', groesse: 'z.betaetigt', wert: 0 }, { name: 'S3', groesse: 'z.betaetigt', wert: 1 }]),
  // S1 → Q1 (M1) und K1 → Q2 (Lüfter M2); S0 bei 1,0 s: Q1 aus, K1 fällt erst bei 4,0 s ab → bei 2,5 s: M2 läuft (4,6 A), M1 steht
  B('luefter-nachlauf', TH.motor, 2, ['Lüfter', 'Nachlauf', 'Nachlaufzeit', 'abfallverzögert', 'zwei Motoren', 'Kühlung', 'Motor'], 'f8.ZeitAb',
    ['Motor mit Nachlauf des Lüfters', 'Moteur avec post-ventilation'],
    ['Mit Q1 läuft auch der Lüfter M2 über Q2. Das abfallverzögerte Zeitrelais K1 hält den Lüfter nach dem Ausschalten des Motors noch 3 s in Betrieb, damit die Maschine abkühlt.',
      'Avec Q1, le ventilateur M2 tourne aussi par Q2. Le relais temporisé au repos K1 maintient le ventilateur encore 3 s après l’arrêt du moteur pour refroidir la machine.'],
    ['Wann bleibt der Lüfter stehen, wenn S0 bei 1 s gedrückt wird?', 'Quand le ventilateur s’arrête-t-il si l’on appuie sur S0 à 1 s ?'],
    luefterNachlauf(), [D(0.2, 'S1'), Lo(0.4, 'S1'), D(1.0, 'S0'), Lo(1.2, 'S0')], 2.5,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 0 }, { ...sp('Q2', 'Schuetzspule'), wert: 1 }, { name: 'M2', groesse: 'z.richtung', wert: 1 }, { name: 'M1', groesse: 'z.richtung', wert: 0 }, { name: 'M2', groesse: 'i', wert: 4.6 }]),
  // S2 allein ohne Wirkung; S1 → M1; S2 → M2; S0 ohne Wirkung, weil Schließer Q2 parallel zu S0 → beide laufen, I = 4,6 A
  B('foerderband-folge', TH.motor, 3, ['Förderband', 'Förderbänder', 'zwei Motoren', 'Folgeschaltung', 'Reihenfolge', 'Abschalten umgekehrt', 'Motor'], 'f8.Folgesteuerung',
    ['Förderbänder: M2 nur nach M1, Aus in umgekehrter Folge', 'Convoyeurs : M2 seulement après M1, arrêt dans l’ordre inverse'],
    ['Das abgebende Band M2 darf nur laufen, wenn das aufnehmende Band M1 läuft (Schließer Q1 im Pfad von Q2). Der Schließer Q2 parallel zu S0 verhindert, dass M1 vor M2 abgeschaltet wird; sonst würde sich Fördergut stauen.',
      'Le convoyeur amont M2 ne peut tourner que si le convoyeur aval M1 tourne (contact NO de Q1 dans le circuit de Q2). Le contact NO de Q2 en parallèle sur S0 empêche d’arrêter M1 avant M2 ; sinon la matière s’accumulerait.'],
    ['In welcher Reihenfolge müssen S3 und S0 gedrückt werden, um alles abzuschalten?', 'Dans quel ordre faut-il appuyer sur S3 et S0 pour tout arrêter ?'],
    foerderbandFolge(), [D(0.2, 'S2'), Lo(0.4, 'S2'), D(0.6, 'S1'), Lo(0.8, 'S1'), D(1.0, 'S2'), Lo(1.2, 'S2'), D(1.4, 'S0'), Lo(1.6, 'S0')], 1.8,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 1 }, { ...sp('Q2', 'Schuetzspule'), wert: 1 }, { name: 'M2', groesse: 'z.richtung', wert: 1 }, { name: 'M1', groesse: 'i', wert: 4.6 }]),

  // ------------------------------------------------- Anlassverfahren
  // S1 → Q1 + Q3 (Stern); S2 → Öffner S2 trennt Q3, nach Abfall von Q3 zieht Q2 an und hält sich (Dreieck):
  // I_Str = 400 V / 50 Ω = 8 A, I_L = √3 · 8 A = 13,86 A
  B('stern-dreieck-hand', TH.anlass, 2, [...YD, 'von Hand', 'Taster', 'handbetätigt'], 'f8.SternDreieck',
    ['Stern-Dreieck-Anlauf von Hand', 'Démarrage étoile-triangle manuel'],
    ['S1 schaltet Netzschütz Q1 und Sternschütz Q3 ein. Mit S2 schaltet der Bediener auf Dreieck um: Der Öffner von S2 trennt Q3, danach zieht das Dreieckschütz Q2 an und hält sich selbst.',
      'S1 enclenche le contacteur de ligne Q1 et le contacteur étoile Q3. Avec S2, l’opérateur passe en triangle : le contact NF de S2 coupe Q3, puis le contacteur triangle Q2 s’enclenche et s’auto-maintient.'],
    ['Was passiert, wenn S2 schon vor S1 gedrückt wird?', 'Que se passe-t-il si l’on appuie sur S2 avant S1 ?'],
    sternDreieckHand(), [D(0.2, 'S1'), Lo(0.4, 'S1'), D(1.0, 'S2'), Lo(1.3, 'S2')], 1.6,
    [{ ...sp('Q2', 'Schuetzspule'), wert: 1 }, { ...sp('Q3', 'Schuetzspule'), wert: 0 }, { name: 'F2', typ: 'f8.Motorschutz', groesse: 'i', wert: 13.86 }, { name: 'M1', groesse: 'i', wert: 8 }]),
  // Rechts: Q1 + Q3, nach 3 s Q4 (Dreieck); S0, dann S2 → Q2 + Q3 (Stern links): I_L = 230 V / 50 Ω = 4,6 A, richtung −1
  B('stern-dreieck-wende', TH.anlass, 3, [...YD, ...W.slice(0, 6), 'Stern-Dreieck-Wendeschaltung'], 'f8.SternDreieck',
    ['Stern-Dreieck-Wendeschaltung', 'Démarrage étoile-triangle avec inversion du sens de marche'],
    ['Q1 (rechts) oder Q2 (links) schalten das Netz an, Q3 bildet den Sternpunkt, Q4 schaltet Dreieck. Das Zeitrelais K1 startet, sobald eines der Netzschütze angezogen ist, und schaltet nach 3 s von Stern auf Dreieck um.',
      'Q1 (droite) ou Q2 (gauche) appliquent le réseau, Q3 forme le point étoile, Q4 commande le triangle. Le relais temporisé K1 démarre dès qu’un des contacteurs de ligne est enclenché et passe d’étoile en triangle après 3 s.'],
    ['Warum beginnt nach dem Umsteuern wieder die Sternstufe?', 'Pourquoi l’étoile recommence-t-elle après l’inversion ?'],
    sternDreieckWende(), [D(0.2, 'S1'), Lo(0.4, 'S1'), D(4.0, 'S0'), Lo(4.2, 'S0'), D(4.5, 'S2'), Lo(4.7, 'S2')], 5.5,
    [{ ...sp('Q2', 'Schuetzspule'), wert: 1 }, { ...sp('Q3', 'Schuetzspule'), wert: 1 }, { ...sp('Q4', 'Schuetzspule'), wert: 0 }, { name: 'M1', groesse: 'z.richtung', wert: -1 }, { name: 'F2', typ: 'f8.Motorschutz', groesse: 'i', wert: 4.6 }]),
  // Stufe 1 (beide Widerstände): R = 20 + 20 + 40 = 80 Ω, X_L = 30 Ω → Z = √(80² + 30²) = 85,44 Ω → I = 230 V / 85,44 Ω = 2,692 A
  B('stufenanlasser-stufe1', TH.anlass, 3, ['Anlasser', 'Anlasswiderstand', 'Vorwiderstand', 'Sanftanlauf', 'Stufenanlasser', 'Anlauf', 'Anlaufstrom', 'Motor'], 'f8.Widerstand3',
    ['Anlassen über Vorwiderstände: erste Stufe', 'Démarrage par résistances : premier cran'],
    ['Nach dem Einschalten fließt der Motorstrom über die Vorwiderstände R1 und R2 je Strang. Der Strom ist dadurch kleiner als im Direktanlauf; das Zeitrelais K1 läuft.',
      'Après l’enclenchement, le courant du moteur traverse les résistances R1 et R2 de chaque phase. Le courant est ainsi plus faible qu’en démarrage direct ; le relais temporisé K1 démarre.'],
    ['Wie groß wäre der Strom ohne Vorwiderstände?', 'Quel serait le courant sans résistances ?'],
    stufenanlasser(), [D(0.2, 'S1'), Lo(0.4, 'S1')], 1,
    [{ name: 'M1', groesse: 'i', wert: 2.692 }, { ...sp('Q2', 'Schuetzspule'), wert: 0 }, { ...sp('Q1', 'Schuetzspule'), wert: 1 }]),
  // K1 nach 2 s → Q2 überbrückt R2 (Z = √(60² + 30²) = 67,08 Ω, I = 3,429 A); K2 nach weiteren 2 s → Q3 überbrückt R1: I = 230 V / 50 Ω = 4,6 A
  B('stufenanlasser', TH.anlass, 3, ['Anlasser', 'Anlasswiderstand', 'Vorwiderstand', 'Sanftanlauf', 'Stufenanlasser', 'Zeitstufen', 'Zeitrelais', 'Motor'], 'f8.Widerstand3',
    ['Anlassen über Vorwiderstände mit zwei Zeitstufen', 'Démarrage par résistances à deux temporisations'],
    ['Nach 2 s überbrückt Q2 die Widerstände R2, nach weiteren 2 s überbrückt Q3 auch R1. Der Strom steigt in Stufen von 2,7 A über 3,4 A auf 4,6 A an.',
      'Après 2 s, Q2 court-circuite les résistances R2, après 2 s de plus, Q3 court-circuite aussi R1. Le courant augmente par paliers de 2,7 A à 3,4 A puis 4,6 A.'],
    ['Wie groß ist der Strom zwischen 2 s und 4 s?', 'Quel est le courant entre 2 s et 4 s ?'],
    stufenanlasser(), [D(0.2, 'S1'), Lo(0.4, 'S1')], 5,
    [{ name: 'M1', groesse: 'i', wert: 4.6 }, { ...sp('Q2', 'Schuetzspule'), wert: 1 }, { ...sp('Q3', 'Schuetzspule'), wert: 1 }]),

  // ------------------------------------------------- Zeitschaltungen
  // S1 bei 0,2 s: P1 sofort an (Öffner K1 noch zu), K1 zieht bei 2,2 s an → bei 3 s: P1 = 0 W
  B('einschaltwischer', TH.zeit, 2, ['Wischer', 'Einschaltwischer', 'Impuls', 'Zeitrelais', 'kurz einschalten'], 'f8.Wischer',
    ['Einschaltwischer', 'Impulsion à l’enclenchement'],
    ['Beim Einschalten von S1 leuchtet P1 sofort über den noch geschlossenen verzögerten Öffner von K1. Nach T = 2 s öffnet K1, P1 erlischt, obwohl S1 eingeschaltet bleibt.',
      'À l’enclenchement de S1, P1 s’allume aussitôt par le contact temporisé encore fermé de K1. Après T = 2 s, K1 s’ouvre et P1 s’éteint, bien que S1 reste enclenché.'],
    ['Wie lang ist der Impuls, wenn S1 schon nach 1 s ausgeschaltet wird?', 'Quelle est la durée de l’impulsion si S1 est coupé après 1 s ?'],
    einschaltwischer(), [Kl(0.2, 'S1')], 3,
    [{ name: 'P1', groesse: 'p', wert: 0, abs: 1e-6 }, { ...sp('K1', 'ZeitAn'), wert: 1 }, { name: 'S1', groesse: 'z.betaetigt', wert: 1 }]),
  // S1 aus bei 1,0 s: K2 fällt sofort ab (Öffner zu), K1 hält bis 3,0 s → bei 2 s: P1 = 2 W
  B('ausschaltwischer', TH.zeit, 2, ['Wischer', 'Ausschaltwischer', 'Impuls', 'Zeitrelais', 'nach dem Ausschalten'], 'f8.Wischer',
    ['Ausschaltwischer', 'Impulsion au déclenchement'],
    ['Solange S1 eingeschaltet ist, hält der Öffner von K2 die Leuchte dunkel. Nach dem Ausschalten fällt K2 sofort ab, das abfallverzögerte K1 aber erst nach T = 2 s: In dieser Zeit leuchtet P1.',
      'Tant que S1 est enclenché, le contact NF de K2 maintient le voyant éteint. Après la coupure, K2 retombe aussitôt, mais K1 temporisé au repos seulement après T = 2 s : pendant ce temps, P1 est allumé.'],
    ['Leuchtet P1 beim Einschalten von S1?', 'P1 s’allume-t-il à l’enclenchement de S1 ?'],
    ausschaltwischer(), [Kl(0.2, 'S1'), Kl(1.0, 'S1')], 2,
    [{ name: 'P1', groesse: 'p', wert: 2 }, { ...sp('K2', 'Relaisspule'), wert: 0 }, { ...sp('K1', 'ZeitAb'), wert: 1 }]),
  // K1 schaltet sich nach T = 1 s mit dem eigenen verzögerten Öffner ab → Impuls alle ≈ 1 s; K2 wechselt bei 1,11 s auf Ein, bei 2,12 s auf Aus
  // bei 1,6 s: K2 = 1, P1 = 2 W
  B('taktgeber', TH.zeit, 3, ['Taktgeber', 'Takt', 'Impulsgeber', 'Blinker', 'Stromstoß', 'Zeitrelais'], 'f8.Taktgeber',
    ['Taktgeber mit Zeitrelais und Stromstoßschalter', 'Générateur d’impulsions avec relais temporisé et télérupteur'],
    ['Das Zeitrelais K1 unterbricht sich nach jeder Zeit T mit seinem eigenen verzögerten Öffner und gibt so alle 1 s einen kurzen Impuls. Der Stromstoßschalter K2 wechselt bei jedem Impuls: P1 ist 1 s an und 1 s aus.',
      'Le relais temporisé K1 se coupe lui-même après chaque temporisation T par son propre contact temporisé et délivre ainsi une brève impulsion toutes les secondes. Le télérupteur K2 bascule à chaque impulsion : P1 est allumé 1 s et éteint 1 s.'],
    ['Wie ändert sich die Blinkfrequenz, wenn T halbiert wird?', 'Comment la fréquence du clignotement change-t-elle si T est divisé par deux ?'],
    taktgeber(), [Kl(0.1, 'S1')], 1.6,
    [{ ...sp('K2', 'Stromstoss'), wert: 1 }, { name: 'P1', groesse: 'p', wert: 2 }]),
  // S1 → K1 hält sich, K2 läuft (T = 3 s): Hupe P2 0,2 … 3,2 s; danach Q1 an → bei 4 s: Q1 = 1, P2 = 0 W
  B('anlaufwarnung', TH.zeit, 2, ['Anlaufwarnung', 'Warnung', 'Hupe', 'Summer', 'Zeitrelais', 'Anlauf', 'Förderband'], 'f8.Hupe',
    ['Anlaufwarnung mit Hupe', 'Avertissement de démarrage par klaxon'],
    ['Nach dem Druck auf S1 ertönt zuerst die Hupe P2 über den verzögerten Öffner von K2. Erst nach T = 3 s schaltet der verzögerte Schließer das Motorschütz Q1 ein und die Hupe verstummt.',
      'Après l’appui sur S1, le klaxon P2 retentit d’abord par le contact NF temporisé de K2. Ce n’est qu’après T = 3 s que le contact NO temporisé enclenche le contacteur moteur Q1 et que le klaxon se tait.'],
    ['Warum braucht man das Hilfsschütz K1?', 'Pourquoi faut-il le contacteur auxiliaire K1 ?'],
    anlaufwarnung(), [D(0.2, 'S1'), Lo(0.4, 'S1')], 4,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 1 }, { name: 'P2', groesse: 'p', wert: 0, abs: 1e-6 }, { ...sp('K1', 'Relaisspule'), wert: 1 }]),

  // ------------------------------------------------- Folge- und Ablaufsteuerungen
  // S3 zuerst: ohne Wirkung (Q2 aus); S1 → Q1; S3 erneut ohne Wirkung; S2 → Q2 ⇒ Q1 = 1, Q2 = 1, Q3 = 0
  B('reihenfolgezwang', TH.folge, 2, ['Reihenfolge', 'Reihenfolgezwang', 'Folgeschaltung', 'nacheinander', 'drei Schütze'], 'f8.Folgesteuerung',
    ['Reihenfolgezwang für drei Schütze', 'Ordre imposé pour trois contacteurs'],
    ['Q2 lässt sich nur nach Q1 und Q3 nur nach Q2 einschalten, weil der Schließer des Vorgängers im Pfad liegt. S0 schaltet alle drei gemeinsam aus.',
      'Q2 ne peut être enclenché qu’après Q1 et Q3 qu’après Q2, car le contact NO du précédent se trouve dans le circuit. S0 déclenche les trois ensemble.'],
    ['Was passiert mit Q2 und Q3, wenn Q1 abfällt?', 'Que deviennent Q2 et Q3 si Q1 retombe ?'],
    reihenfolge(), [D(0.2, 'S3'), Lo(0.4, 'S3'), D(0.6, 'S1'), Lo(0.8, 'S1'), D(1.0, 'S3'), Lo(1.2, 'S3'), D(1.4, 'S2'), Lo(1.6, 'S2')], 1.8,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 1 }, { ...sp('Q2', 'Schuetzspule'), wert: 1 }, { ...sp('Q3', 'Schuetzspule'), wert: 0 }]),
  // S1 bei 0,2 s: Q1 sofort, K1 nach 2 s → Q2 bei 2,21 s, K2 nach weiteren 2 s → Q3 bei 4,22 s; bei 3 s: Q1 = Q2 = 1, Q3 = 0
  B('folge-zeit-drei', TH.folge, 2, ['Folgeschaltung', 'Zeitabstand', 'zeitverzögert', 'nacheinander', 'drei Schütze', 'Zeitrelais'], 'f8.Folgesteuerung',
    ['Drei Schütze im Zeitabstand', 'Trois contacteurs décalés dans le temps'],
    ['Ein Druck auf S1 schaltet Q1 sofort ein. Die Zeitrelais K1 und K2 schalten Q2 und Q3 jeweils 2 s später zu, damit die Anlaufströme nicht zusammenfallen.',
      'Une impulsion sur S1 enclenche Q1 aussitôt. Les relais temporisés K1 et K2 enclenchent Q2 puis Q3 chacun 2 s plus tard, pour que les courants de démarrage ne s’additionnent pas.'],
    ['Wann zieht Q3 an?', 'Quand Q3 s’enclenche-t-il ?'],
    folgeZeit(), [D(0.2, 'S1'), Lo(0.4, 'S1')], 3,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 1 }, { ...sp('Q2', 'Schuetzspule'), wert: 1 }, { ...sp('Q3', 'Schuetzspule'), wert: 0 }]),
  // S1 → Q1 (M1) sofort, K1 nach 3 s → Q2 (M2); bei 4 s beide Motoren, I = 4,6 A
  B('foerderband-zeit', TH.folge, 2, ['Förderband', 'Förderbänder', 'zeitverzögert', 'Start', 'zwei Motoren', 'Folgeschaltung', 'Zeitrelais', 'Motor'], 'f8.Folgesteuerung',
    ['Förderbänder mit zeitverzögertem Start', 'Convoyeurs à démarrage temporisé'],
    ['S1 startet das Band M1 sofort und das Zeitrelais K1. Nach 3 s schaltet K1 das zweite Band M2 zu; die Öffner beider Motorschutzrelais schalten bei Überlast alles ab.',
      'S1 démarre aussitôt le convoyeur M1 et le relais temporisé K1. Après 3 s, K1 enclenche le second convoyeur M2 ; les contacts NF des deux relais thermiques arrêtent tout en cas de surcharge.'],
    ['Was passiert mit M1, wenn das Motorschutzrelais F3 von M2 auslöst?', 'Que devient M1 si le relais thermique F3 de M2 déclenche ?'],
    foerderbandZeit(), [D(0.2, 'S1'), Lo(0.4, 'S1')], 4,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 1 }, { ...sp('Q2', 'Schuetzspule'), wert: 1 }, { ...sp('K1', 'ZeitAn'), wert: 1 }, { name: 'M2', groesse: 'i', wert: 4.6 }]),
  // S1 → Schritt 1 (K1); B1 → Schritt 2 (K2, löscht K1); B2 → Schritt 3 (K3, löscht K2) ⇒ K3 = 1, P3 = 2 W
  B('schrittkette', TH.folge, 3, ['Schrittkette', 'Ablaufsteuerung', 'Schritt', 'Weiterschalten', 'Endschalter', 'Hilfsschütz', 'GRAFCET'], 'f8.Schrittkette',
    ['Schrittkette mit drei Schritten', 'Séquence à trois étapes'],
    ['Jeder Schritt ist ein Hilfsschütz mit Selbsthaltung. Ein Schritt wird gesetzt, wenn der vorige aktiv ist und die Weiterschaltbedingung (S1, B1, B2) erfüllt ist, und löscht dabei seinen Vorgänger; S0 beendet den letzten Schritt.',
      'Chaque étape est un contacteur auxiliaire avec auto-maintien. Une étape est activée quand la précédente est active et que la condition de transition (S1, B1, B2) est remplie, et elle désactive alors la précédente ; S0 termine la dernière étape.'],
    ['Was passiert, wenn B2 schon in Schritt 1 betätigt wird?', 'Que se passe-t-il si B2 est actionné dès l’étape 1 ?'],
    schrittkette(), [D(0.2, 'S1'), Lo(0.4, 'S1'), D(0.6, 'B1'), Lo(0.8, 'B1'), D(1.0, 'B2'), Lo(1.2, 'B2')], 1.4,
    [{ ...sp('K1', 'Relaisspule'), wert: 0 }, { ...sp('K2', 'Relaisspule'), wert: 0 }, { ...sp('K3', 'Relaisspule'), wert: 1 }, { name: 'P3', groesse: 'p', wert: 2 }]),
  // T = 1 s: K1 an bei 1,1 s, K2 bei 2,1 s, K3 bei 3,1 s (setzt die Kette zurück) → bei 2,5 s leuchtet nur P3
  B('lauflicht', TH.folge, 3, ['Lauflicht', 'Ampel', 'Zeitrelais', 'Ablauf', 'nacheinander', 'zyklisch'], 'f8.Schrittkette',
    ['Lauflicht mit drei Zeitrelais', 'Chenillard à trois relais temporisés'],
    ['Die Zeitrelais K1 bis K3 starten nacheinander, jedes mit T = 1 s. Die Leuchten P1, P2 und P3 brennen jeweils zwischen zwei Zeitrelais; K3 setzt die Kette zurück, und der Ablauf beginnt von vorn.',
      'Les relais temporisés K1 à K3 démarrent l’un après l’autre, chacun avec T = 1 s. Les voyants P1, P2 et P3 s’allument chacun entre deux relais ; K3 remet la chaîne à zéro et le cycle recommence.'],
    ['Wie lange dauert ein ganzer Umlauf?', 'Combien de temps dure un cycle complet ?'],
    lauflicht(), [Kl(0.1, 'S1')], 2.5,
    [{ name: 'P3', groesse: 'p', wert: 2 }, { name: 'P1', groesse: 'p', wert: 0, abs: 1e-6 }, { name: 'P2', groesse: 'p', wert: 0, abs: 1e-6 }]),

  // ------------------------------------------------- Installationsschaltungen
  // S1 → K1 ein, S2 → K2 ein; Zentral-Aus S0: Impuls nur an eingeschaltete Stromstoßschalter → beide aus
  B('stromstoss-zentral-aus', TH.inst, 2, ['Stromstoß', 'Stromstoßschalter', 'Zentral-Aus', 'Zentralaus', 'alles aus', 'Licht', 'Fernschalter'], 'f8.Stromstoss',
    ['Stromstoßschaltung mit Zentral-Aus', 'Télérupteurs avec extinction centralisée'],
    ['Zwei Stromstoßschalter K1 und K2 schalten je eine Leuchte. Der Zentral-Aus-Taster S0 gibt seinen Impuls über einen Schließer des jeweiligen Stromstoßschalters: Nur eingeschaltete Leuchten werden umgeschaltet, also ausgeschaltet.',
      'Deux télérupteurs K1 et K2 commandent chacun un voyant. Le bouton d’extinction S0 envoie son impulsion par un contact NO de chaque télérupteur : seuls les éclairages allumés basculent, donc s’éteignent.'],
    ['Warum würde S0 ohne die Schließer K1 und K2 dunkle Leuchten einschalten?', 'Pourquoi S0 allumerait-il les éclairages éteints sans les contacts K1 et K2 ?'],
    zentralAus(), [D(0.2, 'S1'), Lo(0.4, 'S1'), D(0.6, 'S2'), Lo(0.8, 'S2'), D(1.0, 'S0'), Lo(1.2, 'S0')], 1.5,
    [{ ...sp('K1', 'Stromstoss'), wert: 0 }, { ...sp('K2', 'Stromstoss'), wert: 0 }, { name: 'P1', groesse: 'p', wert: 0, abs: 1e-6 }]),
  // Heizung in Stern, R = 50 Ω je Strang: I = 230 V / 50 Ω = 4,6 A, P_Strang = 230² / 50 = 1058 W (gesamt 3174 W)
  B('lastschuetz-heizung', TH.inst, 2, ['Heizung', 'Lastschütz', 'Thermostat', 'Temperatur', 'Speicherheizung', 'Drehstrom', 'Heizstab'], 'f8.Thermostat',
    ['Lastschütz für eine Heizung mit Thermostat', 'Contacteur de puissance pour un chauffage avec thermostat'],
    ['Die drei Heizstränge E1 (je 50 Ω in Stern) werden über das Lastschütz Q1 geschaltet. Schalter S1 und Thermostat B1 liegen in Reihe; erreicht der Raum die Solltemperatur, öffnet B1 und Q1 fällt ab.',
      'Les trois résistances chauffantes E1 (50 Ω chacune en étoile) sont commandées par le contacteur Q1. L’interrupteur S1 et le thermostat B1 sont en série ; à la température de consigne, B1 s’ouvre et Q1 retombe.'],
    ['Wie groß ist die Heizleistung insgesamt?', 'Quelle est la puissance de chauffage totale ?'],
    heizung(), [Kl(0.2, 'S1'), Kl(0.6, 'B1'), Kl(1.0, 'B1')], 1.3,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 1 }, { name: 'E1', groesse: 'p', wert: 1058 }, { name: 'E1', groesse: 'i', wert: 4.6 }, { name: 'P1', groesse: 'p', wert: 2 }]),
  // S2 setzt K1 (bereit); S1 → Q1; Not-Halt S9 → K1 und Q1 aus; S9 entriegelt; S1 ohne Wirkung, solange K1 nicht neu gesetzt ⇒ P1 = 2 W
  B('not-aus-wiedereinschaltsperre', TH.inst, 3, ['Not-Aus', 'Not-Halt', 'Wiedereinschaltsperre', 'Quittieren', 'Entriegeln', 'Sicherheit', 'Selbsthaltung'], 'f8.NotHalt',
    ['Not-Aus-Kreis mit Wiedereinschaltsperre', 'Circuit d’arrêt d’urgence avec verrouillage du réenclenchement'],
    ['Das Not-Aus-Relais K1 wird mit S2 gesetzt und hält sich über den Not-Halt S9. Nach einem Not-Halt bleibt K1 auch nach dem Entriegeln aus, bis S2 erneut gedrückt wird; erst dann lässt sich Q1 wieder mit S1 einschalten.',
      'Le relais d’arrêt d’urgence K1 est activé par S2 et s’auto-maintient par l’arrêt d’urgence S9. Après un arrêt d’urgence, K1 reste déclenché même après le déverrouillage, jusqu’à un nouvel appui sur S2 ; ce n’est qu’alors que Q1 peut être réenclenché par S1.'],
    ['Warum genügt es nicht, den Not-Halt zu entriegeln?', 'Pourquoi ne suffit-il pas de déverrouiller l’arrêt d’urgence ?'],
    notAusSperre(), [D(0.2, 'S2'), Lo(0.4, 'S2'), D(0.6, 'S1'), Lo(0.8, 'S1'), Kl(1.0, 'S9'), Kl(1.4, 'S9'), D(1.6, 'S1'), Lo(1.8, 'S1')], 2,
    [{ ...sp('K1', 'Relaisspule'), wert: 0 }, { ...sp('Q1', 'Schuetzspule'), wert: 0 }, { name: 'P1', groesse: 'p', wert: 2 }, { name: 'S9', groesse: 'z.betaetigt', wert: 0 }]),

  // ------------------------------------------------- Schutz und Meldung
  // Welle blockiert bei 1 s: I = 3 · 4,6 A = 13,8 A > 6 A → F2 löst bei 3 s aus; Hupe P3 und Leuchte P2;
  // Quittieren S3 → K1 hält sich über F2-Schließer → Hupe aus, P2 = 2 W bleibt
  B('stoermeldung-hupe', TH.schutz, 3, ['Störmeldung', 'Hupe', 'Quittieren', 'Quittiertaster', 'Motorschutz', '95-96', '97-98', 'Überlast'], 'f8.Quittierung',
    ['Störmeldung mit Hupe und Quittierung', 'Signalisation de défaut avec klaxon et acquittement'],
    ['Löst das Motorschutzrelais F2 aus, öffnet 95-96 den Steuerkreis von Q1 und 97-98 schaltet Leuchte P2 und Hupe P3 ein. Mit dem Quittiertaster S3 zieht K1 an und schaltet die Hupe ab; die Leuchte bleibt, bis F2 zurückgestellt ist.',
      'Quand le relais thermique F2 déclenche, 95-96 ouvre le circuit de Q1 et 97-98 allume le voyant P2 et le klaxon P3. Avec le bouton d’acquittement S3, K1 s’enclenche et coupe le klaxon ; le voyant reste allumé jusqu’au réarmement de F2.'],
    ['Was passiert mit K1, wenn F2 zurückgestellt wird?', 'Que devient K1 quand F2 est réarmé ?'],
    stoermeldungHupe(), [D(0.2, 'S1'), Lo(0.4, 'S1'), Kl(1.0, 'M1'), D(3.4, 'S3'), Lo(3.6, 'S3')], 4,
    [{ name: 'F2', typ: 'f8.Motorschutz', groesse: 'an', wert: 1 }, { ...sp('Q1', 'Schuetzspule'), wert: 0 }, { name: 'P2', groesse: 'p', wert: 2 }, { name: 'P3', groesse: 'p', wert: 0, abs: 1e-6 }, { ...sp('K1', 'Relaisspule'), wert: 1 }]),
  // Störung B1 → P1 und Hupe P2 (24 V / 5 W); Quittieren S1 → K1 hält über B1 → Hupe aus, P1 = 2 W bleibt
  B('quittierschaltung', TH.schutz, 2, ['Quittieren', 'Quittierschaltung', 'Störmeldung', 'Hupe', 'Summer', 'Alarm'], 'f8.Quittierung',
    ['Quittierschaltung für eine Störmeldung', 'Circuit d’acquittement d’un défaut'],
    ['Meldet der Störmelder B1 einen Fehler, leuchtet P1 und die Hupe P2 ertönt. Der Quittiertaster S1 setzt K1, dessen Öffner die Hupe abschaltet; die Leuchte brennt weiter, bis die Störung behoben ist.',
      'Quand le détecteur B1 signale un défaut, P1 s’allume et le klaxon P2 retentit. Le bouton d’acquittement S1 active K1, dont le contact NF coupe le klaxon ; le voyant reste allumé jusqu’à la suppression du défaut.'],
    ['Was passiert bei der nächsten Störung, wenn B1 dazwischen zurückgeschaltet hat?', 'Que se passe-t-il au défaut suivant si B1 est revenu entre-temps ?'],
    quittierung(), [Kl(0.2, 'B1'), D(0.6, 'S1'), Lo(0.8, 'S1')], 1,
    [{ ...sp('K1', 'Relaisspule'), wert: 1 }, { name: 'P2', groesse: 'p', wert: 0, abs: 1e-6 }, { name: 'P1', groesse: 'p', wert: 2 }]),
  // Kurzschluss L1–N über 0,5 Ω: I = 230 V / 0,5 Ω = 460 A > 1,45 · 16 A → F1 nach 0,1 s; Steuerkreis ohne Spannung → Q1 aus, Motor steht
  B('kurzschluss-sicherung', TH.schutz, 2, ['Kurzschluss', 'Sicherung', 'Leitungsschutzschalter', 'LS-Schalter', 'Überstrom', 'Fehler'], 'f8.Sicherung',
    ['Sicherung löst bei Kurzschluss aus', 'Le fusible coupe en cas de court-circuit'],
    ['Ein Klick auf die Fehlerstelle X2 erzeugt am Motoranschluss einen Kurzschluss zwischen L1 und N. Der Strom steigt auf mehrere hundert Ampere, die Sicherung F1 trennt nach kurzer Zeit alle drei Außenleiter.',
      'Un clic sur le défaut X2 provoque un court-circuit entre L1 et N au raccordement du moteur. Le courant monte à plusieurs centaines d’ampères et le fusible F1 coupe les trois phases après un bref instant.'],
    ['Warum fällt dabei auch das Schütz Q1 ab?', 'Pourquoi le contacteur Q1 retombe-t-il aussi ?'],
    kurzschluss(), [D(0.2, 'S1'), Lo(0.4, 'S1'), Kl(1.0, 'X2')], 1.5,
    [{ name: 'F1', groesse: 'an', wert: 1 }, { name: 'F2', typ: 'f8.Motorschutz', groesse: 'an', wert: 0 }, { ...sp('Q1', 'Schuetzspule'), wert: 0 }, { name: 'M1', groesse: 'z.richtung', wert: 0 }]),
  // Fehler im Steuerkreis über 20 Ω: I = 230 V / 20 Ω = 11,5 A > 1,45 · 2 A → F3 löst aus; in L1 höchstens 11,5 A + 4,6 A < 1,45 · 16 A → F1 bleibt
  B('steuersicherung', TH.schutz, 2, ['Steuersicherung', 'Steuerstromkreis', 'Absicherung', 'Sicherung', 'Kurzschluss', 'Selektivität'], 'f8.Steuerstromkreis',
    ['Absicherung des Steuerstromkreises', 'Protection du circuit de commande'],
    ['Der Steuerstromkreis hat eine eigene kleine Sicherung F3 (2 A). Ein Fehler im Steuerkreis (X2) lässt nur F3 auslösen: Q1 fällt ab, der Motor bleibt stehen, die Hauptsicherung F1 bleibt eingeschaltet.',
      'Le circuit de commande a son propre petit fusible F3 (2 A). Un défaut dans ce circuit (X2) ne fait déclencher que F3 : Q1 retombe, le moteur s’arrête, le fusible principal F1 reste enclenché.'],
    ['Warum ist die Steuersicherung kleiner als die Hauptsicherung?', 'Pourquoi le fusible de commande est-il plus petit que le fusible principal ?'],
    steuersicherung(), [D(0.2, 'S1'), Lo(0.4, 'S1'), Kl(1.0, 'X2')], 1.5,
    [{ name: 'F3', groesse: 'an', wert: 1 }, { name: 'F1', groesse: 'an', wert: 0 }, { ...sp('Q1', 'Schuetzspule'), wert: 0 }, { name: 'M1', groesse: 'z.richtung', wert: 0 }]),
  // L1 unterbrochen: Stränge V und W in Reihe an U_L2L3 = 400 V: I = 400 V / (2 · 50 Ω) = 4 A, Strang U stromlos; kein Drehfeld → richtung 0
  B('phasenausfall', TH.schutz, 3, ['Phasenausfall', 'Phase fehlt', 'Leiterunterbrechung', 'Zweiphasenlauf', 'Sicherung durchgebrannt', 'Motor brummt', 'Motorschutz'], 'f8.Motor',
    ['Phasenausfall am Motor', 'Coupure d’une phase au moteur'],
    ['Ein Klick auf X2 unterbricht den Leiter L1 vor dem Motor, wie bei einer durchgebrannten Sicherung. Die Stränge V und W liegen dann in Reihe an 400 V, es entsteht kein Drehfeld: Der Motor brummt nur; unter Last würden die Ströme steigen und F2 auslösen.',
      'Un clic sur X2 coupe le conducteur L1 avant le moteur, comme un fusible fondu. Les enroulements V et W sont alors en série sous 400 V, sans champ tournant : le moteur ne fait que ronronner ; en charge, les courants augmenteraient et F2 déclencherait.'],
    ['Wie groß ist der Strom in L2 und L3 im Vergleich zum Normalbetrieb?', 'Quel est le courant dans L2 et L3 par rapport au fonctionnement normal ?'],
    phasenausfall(), [D(0.2, 'S1'), Lo(0.4, 'S1'), Kl(1.0, 'X2')], 1.5,
    [{ name: 'M1', groesse: 'i', wert: 0, abs: 1e-3 }, { name: 'M1', el: 'v', groesse: 'i', wert: 4 }, { name: 'M1', groesse: 'z.richtung', wert: 0 }, { ...sp('Q1', 'Schuetzspule'), wert: 1 }]),
];

// =================================================================== Erweiterung: Anlaufstrom, Dahlander, Wischrelais, Wahlschalter …
// Motor mit Hochlauf (Parameter TA > 0): stehend Strangimpedanz Z/k → Anlaufstrom I_A = k · I_n, nach TA hochgelaufen → Z.
// Hier k = 6: Stern I_A = 6 · 4,6 A = 27,6 A (Z/6 = 8,333 Ω); Sicherung F1 25 A (Auslösung ab 1,45 · 25 A = 36,25 A).
const MA = (TA, extra = {}) => ({ k: 6, TA, ...extra });
// ein Motor wie einMotor, aber mit eigenen Werten für F1, F2 und M1; mitMotor = false: Motor setzt der Aufrufer
function einMotor2(titel, pF1, pF2, pM, mitMotor = true) {
  const a = plan(titel), x = 140;
  a.haupt(x, 100, [t('Sicherung3', 'F1', pF1), t('Hauptkontakt', 'Q1'), t('Motorschutz', 'F2', pF2)], mitMotor ? t('Motor', 'M1', pM) : null);
  a.teil('f8.Ruecksteller', 'F2', x + 100, 360);
  return a;
}
// Direktanlauf-Steuerkreis (Pfade bei 360 und 480): Öffner F2, S0, Selbsthaltung S1/Q1, Meldeleuchte P1
function direktSteuer(a) {
  ac1(a, 360, 480);
  a.pfad(360, 40, 360, [O('F2'), TO('S0'), par(TS('S1'), S('Q1')), QS('Q1', AC)]);
  a.pfad(480, 40, 360, [S('Q1'), t('Leuchte', 'P1', L230)]);
  return a.s;
}
function direktAnlaufstrom() { return direktSteuer(einMotor2('Direktanlauf mit Anlaufstrom', { In: 25 }, { In: 5, T: 3 }, MA(2))); }
function schweranlauf() { return direktSteuer(einMotor2('Schweranlauf: Motorschutz löst aus', { In: 25 }, { In: 5, T: 2 }, MA(4))); }
// Phasenausfall: Fehlerstelle X2 in L1 zwischen F2 und Motor (wie Beispiel „phasenausfall“)
function phasenausfallMotor(titel, pM) {
  const a = einMotor2(titel, { In: 25 }, { In: 5, T: 2 }, null, false), x = 140;
  a.draht([x - 40, 380], [x - 40, 420]).teil('f8.Fehler', 'X2', x - 40, 440, { art: 'unterbrechung' }).draht([x - 40, 460], [x - 40, 480]);
  a.draht([x, 380], [x, 480]).draht([x + 40, 380], [x + 40, 480]).teil('f8.Motor', 'M1', x, 520, pM);
  return direktSteuer(a);
}
// Stern-Dreieck-Hauptstromkreis wie sdHaupt, mit eigenen Werten für F1, F2 und M1
function sdHauptP(a, pF1, pF2, pM) {
  const x = 140, ym = 540, xq = x + 200;
  a.teil('f8.Netz', 'X1', x, 100).teil('f8.Sicherung3', 'F1', x, 200, pF1).teil('f8.Hauptkontakt', 'Q1', x, 280)
    .teil('f8.Motorschutz', 'F2', x, 360, pF2).teil('f8.Ruecksteller', 'F2', x + 100, 360);
  for (const dx of LEITER) a.draht([x + dx, 140], [x + dx, 180]).draht([x + dx, 220], [x + dx, 260]).draht([x + dx, 300], [x + dx, 340]).draht([x + dx, 380], [x + dx, ym - 40]);
  a.teil('f8.Motor6', 'M1', x, ym, pM);
  sdUnten(a, x, ym, xq, 420, 'Q2', 'Q3');
}
function sternDreieckAnlaufstrom() {
  const a = plan('Stern-Dreieck-Anlauf: Anlaufstrom'); sdHauptP(a, { In: 25 }, { In: 14, T: 5 }, MA(2));
  const y0 = 40, yb = 780, xs = 500;
  steuerAC(a, 140, 100, 240, 440, y0, yb, xs + 360);
  a.pfad(xs, y0, null, [O('F2'), TO('S0'), par(TS('S1'), S('Q1'))]); a.draht([xs, 280], [xs + 360, 280]);
  a.pfad(xs, 280, yb, [QS('Q1', AC)]);
  a.pfad(xs + 120, 280, yb, [t('ZeitAn', 'K1', { ...AC, T: 3 })]);
  a.pfad(xs + 240, 280, yb, [t('OeffnerZ', 'K1', { art: 'an' }), O('Q2'), QS('Q3', AC)]);
  a.pfad(xs + 360, 280, yb, [t('SchliesserZ', 'K1', { art: 'an' }), O('Q3'), QS('Q2', AC)]);
  return a.s;
}
// Umschaltpause: K1 beendet die Sternstufe, K2 (0,1 s) gibt das Dreieckschütz erst nach der Pause frei
function sternDreieckPause() {
  const a = plan('Stern-Dreieck-Anlauf mit Umschaltpause'); sdHaupt(a);
  const y0 = 40, yb = 780, xs = 500;
  steuerAC(a, 140, 100, 240, 440, y0, yb, xs + 480);
  a.pfad(xs, y0, null, [O('F2'), TO('S0'), par(TS('S1'), S('Q1'))]); a.draht([xs, 280], [xs + 480, 280]);
  a.pfad(xs, 280, yb, [QS('Q1', AC)]);
  a.pfad(xs + 120, 280, yb, [t('ZeitAn', 'K1', { ...AC, T: 3 })]);
  a.pfad(xs + 240, 280, yb, [t('OeffnerZ', 'K1', { art: 'an' }), O('Q2'), QS('Q3', AC)]);
  a.pfad(xs + 360, 280, yb, [t('SchliesserZ', 'K1', { art: 'an' }), t('ZeitAn', 'K2', { ...AC, T: 0.1 })]);
  a.pfad(xs + 480, 280, yb, [t('SchliesserZ', 'K2', { art: 'an' }), O('Q3'), QS('Q2', AC)]);
  return a.s;
}
// Anlaufüberbrückung: Q2 liegt parallel zum Motorschutzrelais F2 (Heizleiter Rh = 10 mΩ je Pol)
function anlaufUeberbrueckung() {
  const a = plan('Anlaufüberbrückung des Motorschutzes'), x = 140, x2 = 300;
  a.haupt(x, 100, [t('Sicherung3', 'F1', { In: 25 }), t('Hauptkontakt', 'Q1')]);
  a.teil('f8.Motorschutz', 'F2', x, 420, { In: 5, T: 2, Rh: 0.01 }).teil('f8.Ruecksteller', 'F2', 40, 420).teil('f8.Hauptkontakt', 'Q2', x2, 420).teil('f8.Motor', 'M1', x, 600, MA(4));
  LEITER.forEach((dx, n) => {
    a.draht([x + dx, 300], [x + dx, 400]).draht([x + dx, 440], [x + dx, 560]);
    a.draht([x + dx, 320 + 20 * n], [x2 + dx, 320 + 20 * n], [x2 + dx, 400]);                 // Abgriff vor F2
    a.draht([x2 + dx, 440], [x2 + dx, 460 + 20 * n], [x + dx, 460 + 20 * n]);                 // zurück hinter F2
  });
  steuerAC(a, x, 100, 240, 400, 40, 520, 720);
  a.pfad(480, 40, null, [O('F2'), TO('S0'), par(TS('S1'), S('Q1'))]); a.draht([480, 280], [720, 280]);
  a.pfad(480, 280, 520, [QS('Q1', AC)]);
  a.pfad(600, 280, 520, [t('ZeitAn', 'K1', { ...AC, T: 5 })]);
  a.pfad(720, 280, 520, [t('OeffnerZ', 'K1', { art: 'an' }), QS('Q2', AC)]);
  return a.s;
}
// Dahlander: Q2 (schnell, 2U-2V-2W) und F3 gerade über dem Motor, Q1 (langsam) und F2 rechts zu 1U-1V-1W,
// Sternschütz Q3 rechts neben dem Motor verbindet 1U-1V-1W. Steuerkreis: N bei x 560, Pfade ab 620.
function dahlanderHaupt(a) {
  const x = 140, xr = 460, x3 = 300, ym = 560;
  a.teil('f8.Netz', 'X1', x, 100).teil('f8.Sicherung3', 'F1', x, 200, { In: 16 });
  a.teil('f8.Hauptkontakt', 'Q1', x, 340).teil('f8.Motorschutz', 'F2', x, 420, { In: 9, T: 2 }).teil('f8.Ruecksteller', 'F2', 40, 420);
  a.teil('f8.Hauptkontakt', 'Q2', xr, 340).teil('f8.Motorschutz', 'F3', xr, 420, { In: 12, T: 2 }).teil('f8.Ruecksteller', 'F3', xr + 100, 420);
  a.teil('f8.Dahlander', 'M1', x, ym).teil('f8.Hauptkontakt', 'Q3', x3, 540);
  LEITER.forEach((dx, n) => {
    a.draht([x + dx, 140], [x + dx, 180]).draht([x + dx, 220], [x + dx, 320]).draht([x + dx, 360], [x + dx, 400]).draht([x + dx, 440], [x + dx, ym - 40]);
    a.draht([x + dx, 240 + 20 * n], [xr + dx, 240 + 20 * n], [xr + dx, 320]).draht([xr + dx, 360], [xr + dx, 400]);
    a.draht([x + dx, 460 + 20 * n], [x3 + dx, 460 + 20 * n], [x3 + dx, 520]);               // 1U-1V-1W zum Sternschütz
  });
  a.draht([x3 - 40, 560], [x3 - 40, 580], [x3 + 40, 580], [x3 + 40, 560]).draht([x3, 560], [x3, 580]);     // Sternbrücke
  // F3 → 2U (L1), 2V (L2), 2W (L3) unter dem Motor
  a.draht([xr - 40, 440], [xr - 40, 680], [x - 40, 680], [x - 40, ym + 40]).draht([xr, 440], [xr, 660], [x, 660], [x, ym + 40]).draht([xr + 40, 440], [xr + 40, 640], [x + 40, 640], [x + 40, ym + 40]);
}
const ac3 = (a, yb, xe) => steuerAC(a, 140, 100, 240, 620, 40, yb, xe);
function dahlander() {
  const a = plan('Dahlanderschaltung (Umschalten über AUS)'); dahlanderHaupt(a); ac3(a, 600, 920);
  a.pfad(680, 40, null, [O('F2'), O('F3'), TO('S0')]); a.draht([680, 280], [920, 280]);
  a.pfad(680, 280, 600, [par(TS('S1'), S('Q1')), O('Q2'), O('Q3'), QS('Q1', AC)]);
  a.pfad(800, 280, 600, [par(TS('S2'), S('Q3')), O('Q1'), QS('Q3', AC)]);
  a.pfad(920, 280, 600, [S('Q3'), QS('Q2', AC)]);
  return a.s;
}
function dahlanderZeit() {
  const a = plan('Dahlanderschaltung: langsam anfahren, nach Zeit schnell'); dahlanderHaupt(a); ac3(a, 680, 1160);
  a.pfad(680, 40, null, [O('F2'), O('F3'), TO('S0'), par(TS('S1'), S('K1'))]); a.draht([680, 360], [1160, 360]);
  a.pfad(680, 360, 680, [KS('K1', AC)]);
  a.pfad(800, 360, 680, [t('ZeitAn', 'K2', { ...AC, T: 3 })]);
  a.pfad(920, 360, 680, [t('OeffnerZ', 'K2', { art: 'an' }), O('Q3'), QS('Q1', AC)]);
  a.pfad(1040, 360, 680, [t('SchliesserZ', 'K2', { art: 'an' }), O('Q1'), QS('Q3', AC)]);
  a.pfad(1160, 360, 680, [S('Q3'), QS('Q2', AC)]);
  return a.s;
}
// Wischrelais 24 V DC: S1 → K1 (Wischrelais); Wischkontakt K1 → P1
function wischrelais(art) {
  const a = plan(art === 'ein' ? 'Wischrelais: Einschaltwischer' : 'Wischrelais: Ausschaltwischer'); a.steuerDC(40, 40, 280, 260);
  a.pfad(140, 40, 280, [t('Rastschalter', 'S1'), t('Wischrelais', 'K1', { T: 2, art })]);
  a.pfad(260, 40, 280, [t('Wischkontakt', 'K1'), t('Leuchte', 'P1', L24)]);
  return a.s;
}
// Ein- und ausschaltverzögert: K1 (anzugverzögert) startet K2 (abfallverzögert), K2 schaltet P1
function einAusVerzoegert() {
  const a = plan('Ein- und ausschaltverzögerte Leuchte'); a.steuerDC(40, 40, 280, 380);
  a.pfad(140, 40, 280, [t('Rastschalter', 'S1'), t('ZeitAn', 'K1', { T: 2 })]);
  a.pfad(260, 40, 280, [t('SchliesserZ', 'K1', { art: 'an' }), t('ZeitAb', 'K2', { T: 3 })]);
  a.pfad(380, 40, 280, [t('SchliesserZ', 'K2', { art: 'ab' }), t('Leuchte', 'P1', L24)]);
  return a.s;
}
// Behälter füllen mit Wahlschalter Hand – 0 – Automatik: Hand über S1/S0, Automatik über B1 (unten) und B2 (oben)
function handNullAuto() {
  const a = einMotor('Pumpe füllt Behälter: Wahlschalter Hand – 0 – Automatik'); ac1(a, 500, 700);
  const NV = (n) => t('Niveauschalter', n, { kontakt: 'O' });
  a.pfad(360, 40, null, [O('F2')]);
  a.draht([360, 120], [360, 140]).teil('f8.Wahlschalter3', 'S3', 360, 160);
  a.pfad(360, 180, null, [TO('S0'), par(TS('S1'), S('Q1'))]);                               // Hand
  a.draht([400, 180], [520, 180]);                                                           // Automatik
  a.pfad(520, 180, null, [par(NV('B1'), S('Q1')), NV('B2')]);
  a.draht([420, 340], [520, 340]);
  a.pfad(360, 340, 500, [QS('Q1', AC)]);
  a.pfad(700, 40, 500, [S('Q1'), t('Leuchte', 'P1', L230)]);
  return a.s;
}
// Pendelsteuerung: Endschalter B1 (rechts) und B2 (links) mit je Öffner und Schließer
function pendel() {
  const a = plan('Pendelsteuerung mit Endschaltern'); wendeHaupt(a); steuerAC(a, 140, 100, 240, 400, 40, 600, 920);
  const ES = (n, k) => t('Endschalter', n, { kontakt: k });
  a.pfad(480, 40, null, [O('F2'), TO('S0')]); a.draht([480, 200], [760, 200]);
  a.pfad(480, 200, 600, [parw(80, TS('S1'), S('Q1'), ES('B2', 'S')), ES('B1', 'O'), O('Q2'), QS('Q1', AC)]);
  a.pfad(760, 200, 600, [parw(80, TS('S2'), S('Q2'), ES('B1', 'S')), ES('B2', 'O'), O('Q1'), QS('Q2', AC)]);
  return a.s;
}
// Pumpenwechsel: K1 = Bedarf (B2 oben setzt, B1 unten löscht); Stromstoßschalter K2 wechselt beim Abfall von K1
function pumpenwechsel() {
  const a = zweiMotoren('Zwei Pumpen im Wechsel (Pumpenwechsel)'); ac2(a, 520, 840);
  const NV = (n) => t('Niveauschalter', n, { kontakt: 'S' });
  a.pfad(480, 40, null, [O('F2'), O('F3')]); a.draht([480, 200], [840, 200]);
  a.pfad(480, 200, 520, [par(NV('B2'), S('K1')), NV('B1'), KS('K1', AC)]);
  a.pfad(600, 200, 520, [O('K1'), t('Stromstoss', 'K2', AC)]);
  a.pfad(720, 200, 520, [S('K1'), S('K2'), QS('Q1', AC)]);
  a.pfad(840, 200, 520, [S('K1'), O('K2'), QS('Q2', AC)]);
  return a.s;
}
// Einzelkompensation: Kondensatorbatterie C1 (Dreieck) an den Motorklemmen hinter F2, schaltet mit Q1
function kompensationMotor() {
  const a = plan('Motor mit Einzelkompensation'), x = 140;
  a.haupt(x, 100, [t('Sicherung3', 'F1', { In: 16 }), t('Hauptkontakt', 'Q1'), t('Motorschutz', 'F2', { In: 5, T: 2 })]);
  a.teil('f8.Ruecksteller', 'F2', x + 100, 360).teil('f8.Motor', 'M1', x, 580).teil('f5.Kompensation', 'C1', 340, 540, { C: 7.152e-6, schaltung: 'D' });
  LEITER.forEach((dx, n) => a.draht([x + dx, 380], [x + dx, 540]).draht([x + dx, 420 + 20 * n], [340 + dx, 420 + 20 * n], [340 + dx, 480]));
  return direktSteuer(a);
}

const DAHL = ['Dahlander', 'Dahlanderschaltung', 'polumschaltbar', 'Polumschaltung', 'zwei Drehzahlen', 'Drehzahl', 'Doppelstern', 'YY', 'Motor'];
const neu2 = [
  // ------------------------------------------------- Motorsteuerungen
  // Langsam (Δ): je Strang zwei Hälften in Reihe, Z_Str = 2 · √(32² + 24²) = 80 Ω an U_L = √3 · 230 V = 398,4 V
  //   I_Str = 398,4 V / 80 Ω = 4,980 A, I_L = √3 · 4,980 A = 8,625 A; n = 60 · 50 Hz / 2 · (1 − 0,04) = 1440 1/min
  // Schnell (YY): je Außenleiter zwei Hälften parallel, Z = 40 Ω / 2 = 20 Ω an 230 V → I_L = 11,5 A (je Hälfte 5,75 A);
  //   n = 60 · 50 Hz / 1 · (1 − 0,04) = 2880 1/min
  { ...B('dahlander', TH.motor, 3, [...DAHL, 'über AUS', 'Verriegelung'], 'f8.Dahlander',
    ['Dahlanderschaltung: zwei Drehzahlen, Umschalten über AUS', 'Moteur Dahlander : deux vitesses, inversion par l’arrêt'],
    ['S1 schaltet Q1: Der Motor liegt mit 1U-1V-1W am Netz und läuft in Dreieck langsam. Nach S0 schaltet S2 zuerst das Sternschütz Q3 (verbindet 1U-1V-1W) und über dessen Schließer Q2 (Netz an 2U-2V-2W): Doppelstern, doppelte Drehzahl. Q1 und Q3 sind gegenseitig verriegelt.',
      'S1 enclenche Q1 : le moteur est alimenté par 1U-1V-1W et tourne lentement en triangle. Après S0, S2 enclenche d’abord le contacteur étoile Q3 (relie 1U-1V-1W) puis, par son contact NO, Q2 (réseau sur 2U-2V-2W) : double étoile, vitesse doublée. Q1 et Q3 sont verrouillés mutuellement.'],
    ['Warum darf Q2 erst einschalten, wenn Q3 angezogen ist?', 'Pourquoi Q2 ne doit-il s’enclencher qu’après Q3 ?'],
    dahlander(), [D(0.2, 'S1'), Lo(0.4, 'S1'), D(1.0, 'S2'), Lo(1.2, 'S2'), D(1.4, 'S0'), Lo(1.6, 'S0'), D(1.8, 'S2'), Lo(2.0, 'S2')], 2.3,
    [{ name: 'M1', groesse: 'z.n', wert: 2880 }, { name: 'F3', groesse: 'i', wert: 11.5 }, { name: 'M1', groesse: 'i', wert: 5.75 }, { ...sp('Q1', 'Schuetzspule'), wert: 0 }, { ...sp('Q3', 'Schuetzspule'), wert: 1 }]),
    oszi: [{ name: 'F2', groesse: 'i' }, { name: 'F3', groesse: 'i' }] },
  // wie oben: K2 nach 3 s → Q1 ab, Q3 und Q2 an (Doppelstern): I_L = 11,5 A, n = 2880 1/min; vorher (Δ) I_L = 8,625 A, n = 1440 1/min
  { ...B('dahlander-zeit', TH.motor, 3, [...DAHL, 'Zeitrelais', 'automatisch', 'langsam anfahren'], 'f8.Dahlander',
    ['Dahlanderschaltung: langsam anfahren, nach Zeit schnell', 'Moteur Dahlander : démarrage en petite vitesse, puis grande vitesse temporisée'],
    ['S1 setzt das Hilfsschütz K1; der Motor läuft zuerst langsam (Q1, Dreieck). Nach 3 s öffnet der verzögerte Öffner von K2 den Pfad von Q1, der verzögerte Schließer schaltet Q3 und danach Q2: Der Motor läuft schnell im Doppelstern.',
      'S1 enclenche le contacteur auxiliaire K1 ; le moteur tourne d’abord lentement (Q1, triangle). Après 3 s, le contact NF temporisé de K2 ouvre le circuit de Q1, le contact NO temporisé enclenche Q3 puis Q2 : le moteur tourne vite en double étoile.'],
    ['Welche Drehzahl hat der Motor nach 2 s, welche nach 4 s?', 'Quelle est la vitesse après 2 s, et après 4 s ?'],
    dahlanderZeit(), [D(0.2, 'S1'), Lo(0.4, 'S1')], 4,
    [{ name: 'M1', groesse: 'z.n', wert: 2880 }, { name: 'M1', groesse: 'z.stufe', wert: 2 }, { name: 'F3', groesse: 'i', wert: 11.5 }, { ...sp('Q1', 'Schuetzspule'), wert: 0 }, { ...sp('Q2', 'Schuetzspule'), wert: 1 }]),
    oszi: [{ name: 'F2', groesse: 'i' }, { name: 'F3', groesse: 'i' }] },
  // H: S1 → Q1 (I = 4,6 A); S0 → aus; über 0 nach A: B1 (unten) nicht erreicht → Öffner B1 zu → Q1 füllt;
  // B1 erreicht → Q1 hält sich; B2 (oben) erreicht → Q1 aus; Wasser sinkt unter B2: bleibt aus; unter B1: Q1 wieder an
  B('hand-0-automatik', TH.motor, 2, ['Wahlschalter', 'Hand-0-Automatik', 'Hand', 'Automatik', 'drei Stellungen', 'Pumpe', 'Behälter füllen', 'Niveauschalter', 'Füllstand', 'Zweipunktregelung'], 'f8.Wahlschalter3',
    ['Behälter füllen: Wahlschalter Hand – 0 – Automatik', 'Remplissage d’un réservoir : sélecteur manuel – 0 – automatique'],
    ['Der Wahlschalter S3 hat drei Rastungen; jeder Klick dreht ihn eine Stellung weiter (0 → H → 0 → A). In „Hand“ wird die Pumpe mit S1 und S0 geschaltet, in „Automatik“ füllt sie den Behälter, sobald der Wasserstand unter den unteren Niveauschalter B1 fällt, bis der obere B2 erreicht ist.',
      'Le sélecteur S3 a trois positions ; chaque clic le tourne d’une position (0 → H → 0 → A). En « manuel », la pompe est commandée par S1 et S0 ; en « automatique », elle remplit le réservoir dès que le niveau descend sous l’interrupteur bas B1, jusqu’à ce que l’interrupteur haut B2 soit atteint.'],
    ['Warum liegt der Öffner F2 vor dem Wahlschalter und nicht im Automatikzweig?', 'Pourquoi le contact NF de F2 est-il placé avant le sélecteur et non dans la branche automatique ?'],
    handNullAuto(), [Kl(0.2, 'S3'), D(0.4, 'S1'), Lo(0.6, 'S1'), D(1.0, 'S0'), Lo(1.2, 'S0'), Kl(1.4, 'S3'), Kl(1.6, 'S3'), Kl(2.0, 'B1'), Kl(2.4, 'B2'), Kl(2.8, 'B2'), Kl(3.2, 'B1')], 3.5,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 1 }, { name: 'S3', groesse: 'z.stufe', wert: 2 }, { name: 'M1', groesse: 'i', wert: 4.6 }, { name: 'B1', groesse: 'z.betaetigt', wert: 0 }]),
  // S1 → rechts (Q1); B1 betätigt → Öffner B1 trennt Q1, Schließer B1 startet Q2 (links); B2 betätigt → wieder rechts:
  // Q1 = 1, Q2 = 0, I = 230 V / 50 Ω = 4,6 A
  B('pendelsteuerung', TH.motor, 3, [...W, 'Pendelsteuerung', 'Endschalter', 'hin und her', 'automatische Umkehr', 'Wendeschaltung automatisch'], 'f8.Pendelsteuerung',
    ['Pendelsteuerung mit Endschaltern', 'Commande en va-et-vient par fins de course'],
    ['Der Schlitten fährt mit Q1 nach rechts. Erreicht er den Endschalter B1, trennt dessen Öffner Q1 und sein Schließer schaltet Q2 ein: Der Motor kehrt um, bis B2 wieder auf Rechtslauf schaltet. S0 hält die Bewegung an.',
      'Le chariot se déplace vers la droite avec Q1. Lorsqu’il atteint la fin de course B1, le contact NF de celle-ci coupe Q1 et son contact NO enclenche Q2 : le moteur s’inverse jusqu’à ce que B2 repasse en marche à droite. S0 arrête le mouvement.'],
    ['Was passiert, wenn B1 klemmt und betätigt bleibt?', 'Que se passe-t-il si B1 reste coincé en position actionnée ?'],
    pendel(), [D(0.2, 'S1'), Lo(0.4, 'S1'), D(1.0, 'B1'), Lo(1.2, 'B1'), D(2.0, 'B2'), Lo(2.2, 'B2')], 2.5,
    [{ ...sp('Q1', 'Schuetzspule'), wert: 1 }, { ...sp('Q2', 'Schuetzspule'), wert: 0 }, { name: 'M1', groesse: 'z.richtung', wert: 1 }, { name: 'M1', groesse: 'i', wert: 4.6 }]),
  // K2 wechselt bei jedem Abfall von K1 (am Anfang ist K1 aus → K2 = 1): 1. Pumpvorgang mit Q1 (K2 = 1), danach K2 = 0,
  // 2. Pumpvorgang mit Q2: Q2 = 1, Q1 = 0, M2: I = 4,6 A
  B('pumpenwechsel', TH.motor, 3, ['Pumpe', 'zwei Pumpen', 'Pumpenwechsel', 'Wechselbetrieb', 'Stromstoßschalter', 'Niveauschalter', 'Behälter leeren', 'Hebeanlage', 'Betriebsstunden'], 'f8.Pumpenwechsel',
    ['Zwei Pumpen im Wechsel (Behälter leeren)', 'Deux pompes en alternance (vidange d’un réservoir)'],
    ['Erreicht das Wasser den oberen Niveauschalter B2, zieht K1 an und hält sich, bis der untere B1 öffnet. Der Stromstoßschalter K2 wechselt jedes Mal, wenn K1 abfällt; so pumpt einmal M1 (Q1) und beim nächsten Mal M2 (Q2).',
      'Quand l’eau atteint l’interrupteur de niveau haut B2, K1 s’enclenche et s’auto-maintient jusqu’à l’ouverture de l’interrupteur bas B1. Le télérupteur K2 change d’état à chaque retombée de K1 ; ainsi M1 (Q1) pompe une fois et M2 (Q2) la fois suivante.'],
    ['Welche Pumpe läuft beim dritten Pumpvorgang?', 'Quelle pompe fonctionne au troisième cycle de pompage ?'],
    pumpenwechsel(), [Kl(0.2, 'B1'), Kl(0.4, 'B2'), Kl(0.6, 'B2'), Kl(1.0, 'B1'), Kl(1.4, 'B1'), Kl(1.6, 'B2')], 1.9,
    [{ ...sp('Q2', 'Schuetzspule'), wert: 1 }, { ...sp('Q1', 'Schuetzspule'), wert: 0 }, { name: 'K2', typ: 'f8.Stromstoss', groesse: 'an', wert: 0 }, { name: 'M2', groesse: 'i', wert: 4.6 }]),
  // Motor allein: P = 3 · 4,6² · 40 Ω = 2539 W, Q_L = 3 · 4,6² · 30 Ω = 1904 var (cos φ = 0,8)
  // Ziel cos φ = 0,95: Q_C = 1904 − 2539 · tan(arccos 0,95) = 1904 − 834,6 = 1070 var;
  // Δ: C = Q_C / (3 · ω · U_L²) = 1070 / (3 · 314,16 · 398,4²) = 7,152 µF; I_C = ω · C · U_L = 0,8951 A;
  // Netzstrom (F2) I = P / (√3 · 398,4 V · 0,95) = 3,874 A statt 4,6 A
  { ...B('kompensation-motor', TH.motor, 3, ['Kompensation', 'Einzelkompensation', 'Blindstromkompensation', 'Kondensatorbatterie', 'cos phi', 'Leistungsfaktor', 'Motor', 'Blindleistung'], 'f5.kompensation',
    ['Motor mit Einzelkompensation', 'Moteur avec compensation individuelle'],
    ['Die Kondensatorbatterie C1 (Dreieck) liegt an den Motorklemmen und wird mit Q1 zugeschaltet. Sie liefert einen Teil der Blindleistung des Motors: Der Motorstrom bleibt 4,6 A, der Strom durch F2 sinkt auf 3,9 A.',
      'La batterie de condensateurs C1 (triangle) est raccordée aux bornes du moteur et mise en service avec Q1. Elle fournit une partie de la puissance réactive du moteur : le courant du moteur reste 4,6 A, le courant dans F2 descend à 3,9 A.'],
    ['Warum muss der Einstellstrom von F2 hier kleiner gewählt werden als der Motorstrom?', 'Pourquoi faut-il régler F2 à un courant plus faible que celui du moteur ?'],
    kompensationMotor(), [D(0.2, 'S1'), Lo(0.4, 'S1')], 0.8,
    [{ name: 'F2', groesse: 'i', wert: 3.874 }, { name: 'M1', groesse: 'i', wert: 4.6 }, { name: 'C1', groesse: 'i', wert: 0.8951 }]),
    zeiger: [{ name: 'F2', groesse: 'i' }, { name: 'M1', groesse: 'i' }, { name: 'C1', groesse: 'i' }] },

  // ------------------------------------------------- Anlassverfahren
  // Anlauf: I_A = 230 V / (50 Ω / 6) = 27,6 A (= 6 · 4,6 A) für TA = 2 s; danach I = 230 V / 50 Ω = 4,6 A.
  // F2: 27,6 A > 1,2 · 5 A, aber nur 2 s < 3 s Auslösezeit → löst nicht aus; F1: 27,6 A < 1,45 · 25 A = 36,25 A
  B('direktanlauf-anlaufstrom', TH.anlass, 2, ['Direktanlauf', 'Anlaufstrom', 'Einschaltstrom', 'Hochlauf', 'Hochlaufzeit', 'sechsfacher Strom', 'Motor', 'Sicherung träge'], 'f8.Anlaufstrom',
    ['Direktanlauf: Anlaufstrom und Hochlauf', 'Démarrage direct : courant de démarrage et montée en vitesse'],
    ['Beim Einschalten steht der Läufer noch: Der Motor nimmt 2 s lang den sechsfachen Bemessungsstrom auf (27,6 A), danach 4,6 A. Im Oszilloskop siehst du den Strom in L1 sinken, sobald der Motor hochgelaufen ist.',
      'À l’enclenchement, le rotor est encore à l’arrêt : le moteur absorbe pendant 2 s six fois son courant assigné (27,6 A), puis 4,6 A. À l’oscilloscope, le courant dans L1 diminue dès que le moteur a atteint sa vitesse.'],
    ['Warum löst F2 beim Anlauf nicht aus, obwohl der Strom weit über dem Einstellstrom liegt?', 'Pourquoi F2 ne déclenche-t-il pas au démarrage alors que le courant dépasse largement le courant de réglage ?'],
    direktAnlaufstrom(), [D(0.2, 'S1'), Lo(0.4, 'S1')], 3,
    [{ name: 'M1', groesse: 'i', wert: 4.6 }, { name: 'M1', groesse: 'z.an', wert: 1 }, { name: 'F2', typ: 'f8.Motorschutz', groesse: 'an', wert: 0 }, { ...sp('Q1', 'Schuetzspule'), wert: 1 }]),
  // Stern: I_A,Y = 230 V / (50 Ω / 6) = 27,6 A (direkt in Dreieck wären es √3 · 398,4 V / 8,333 Ω = 82,8 A = 3 · 27,6 A)
  // nach 3 s Dreieck (hochgelaufen): I_Str = 398,4 V / 50 Ω = 7,967 A, I_L = √3 · 7,967 A = 13,80 A
  B('stern-dreieck-anlaufstrom', TH.anlass, 3, [...YD, 'Anlaufstrom', 'Einschaltstrom', 'ein Drittel', 'Hochlauf', 'Zeitrelais'], 'f8.Anlaufstrom',
    ['Stern-Dreieck-Anlauf: Anlaufstrom auf ein Drittel', 'Démarrage étoile-triangle : courant de démarrage réduit au tiers'],
    ['Der Motor läuft in Stern an: Der Anlaufstrom beträgt 27,6 A statt 82,8 A im direkten Dreieckanlauf. Nach 2 s ist er hochgelaufen (4,6 A), nach 3 s schaltet K1 auf Dreieck um und der Strom steigt auf den Betriebswert 13,8 A.',
      'Le moteur démarre en étoile : le courant de démarrage vaut 27,6 A au lieu de 82,8 A en démarrage direct en triangle. Après 2 s, il a atteint sa vitesse (4,6 A) ; après 3 s, K1 passe en triangle et le courant monte à sa valeur de service, 13,8 A.'],
    ['Was passiert, wenn K1 schon nach 1 s umschaltet?', 'Que se passe-t-il si K1 commute déjà après 1 s ?'],
    sternDreieckAnlaufstrom(), [D(0.2, 'S1'), Lo(0.4, 'S1')], 4,
    [{ name: 'F2', typ: 'f8.Motorschutz', groesse: 'i', wert: 13.80 }, { ...sp('Q2', 'Schuetzspule'), wert: 1 }, { ...sp('Q3', 'Schuetzspule'), wert: 0 }, { name: 'M1', groesse: 'z.an', wert: 1 }]),
  // K1 nach 3 s: Q3 fällt ab; K2 gibt Q2 erst 0,1 s später frei (Pause ohne Strom); Dreieck: I_Str = 398,4 V / 50 Ω = 7,967 A, I_L = 13,80 A
  B('stern-dreieck-pause', TH.anlass, 3, [...YD, 'Umschaltpause', 'Lichtbogen', 'Zeitrelais', 'zwei Zeitrelais'], 'f8.SternDreieck',
    ['Stern-Dreieck-Anlauf mit Umschaltpause', 'Démarrage étoile-triangle avec pause de commutation'],
    ['Nach 3 s öffnet K1 den Pfad des Sternschützes Q3 und startet K2. Erst 0,1 s später schaltet K2 das Dreieckschütz Q2 ein; die kurze Pause verhindert, dass der Lichtbogen am Sternschütz noch brennt, wenn Q2 schließt.',
      'Après 3 s, K1 ouvre le circuit du contacteur étoile Q3 et lance K2. Ce n’est que 0,1 s plus tard que K2 enclenche le contacteur triangle Q2 ; cette courte pause évite que l’arc du contacteur étoile brûle encore quand Q2 se ferme.'],
    ['Welchen Strom misst F2 zwischen 3,2 s und 3,3 s?', 'Quel courant F2 mesure-t-il entre 3,2 s et 3,3 s ?'],
    sternDreieckPause(), [D(0.2, 'S1'), Lo(0.4, 'S1')], 4,
    [{ ...sp('Q2', 'Schuetzspule'), wert: 1 }, { ...sp('Q3', 'Schuetzspule'), wert: 0 }, { name: 'F2', typ: 'f8.Motorschutz', groesse: 'i', wert: 13.80 }, { name: 'M1', groesse: 'i', wert: 7.967 }]),

  // ------------------------------------------------- Zeitschaltungen
  // Einschaltwischer T = 2 s: S1 bei 0,2 s → P1 von 0,21 s bis 2,21 s an; bei 3 s: P1 = 0 W, Spule weiter erregt (I = 24 V / 480 Ω = 0,05 A)
  B('wischrelais-ein', TH.zeit, 2, ['Wischrelais', 'Wischkontakt', 'Einschaltwischer', 'Impuls', 'Wischer', 'Schmierimpuls', 'Zeitrelais'], 'f8.Wischrelais',
    ['Wischrelais als Einschaltwischer', 'Relais à impulsion à l’enclenchement'],
    ['Schaltet S1 das Wischrelais K1 ein, schließt der Wischkontakt sofort und öffnet nach 2 s wieder, obwohl die Spule weiter Strom führt. P1 gibt so einen Impuls fester Länge, z. B. für eine Schmierpumpe.',
      'Quand S1 enclenche le relais à impulsion K1, le contact à impulsion se ferme aussitôt et se rouvre après 2 s, bien que la bobine reste alimentée. P1 reçoit ainsi une impulsion de durée fixe, par exemple pour une pompe de graissage.'],
    ['Was passiert, wenn S1 schon nach 1 s wieder ausgeschaltet wird?', 'Que se passe-t-il si S1 est coupé dès 1 s ?'],
    wischrelais('ein'), [Kl(0.2, 'S1')], 3,
    [{ name: 'P1', groesse: 'p', wert: 0, abs: 1e-6 }, { name: 'K1', typ: 'f8.Wischrelais', groesse: 'z.erregt', wert: 1 }, { name: 'K1', typ: 'f8.Wischrelais', groesse: 'i', wert: 0.05 }]),
  // Ausschaltwischer T = 2 s: S1 ein bei 0,2 s (P1 bleibt aus), aus bei 1,0 s → P1 von 1,01 s bis 3,01 s an; bei 2 s: P1 = 2 W
  B('wischrelais-aus', TH.zeit, 2, ['Wischrelais', 'Wischkontakt', 'Ausschaltwischer', 'Impuls beim Ausschalten', 'Wischer', 'Nachspülen', 'Zeitrelais'], 'f8.Wischrelais',
    ['Wischrelais als Ausschaltwischer', 'Relais à impulsion au déclenchement'],
    ['Beim Einschalten von S1 passiert am Ausgang nichts. Erst beim Ausschalten schließt der Wischkontakt von K1 für 2 s und P1 leuchtet, z. B. für einen Spülvorgang nach dem Abschalten einer Maschine.',
      'À l’enclenchement de S1, rien ne se passe en sortie. Ce n’est qu’au déclenchement que le contact à impulsion de K1 se ferme pendant 2 s et que P1 s’allume, par exemple pour un rinçage après l’arrêt d’une machine.'],
    ['Wie unterscheidet sich der Ausschaltwischer vom abfallverzögerten Zeitrelais?', 'En quoi l’impulsion au déclenchement diffère-t-elle du relais temporisé au repos ?'],
    wischrelais('aus'), [Kl(0.2, 'S1'), Kl(1.0, 'S1')], 2,
    [{ name: 'P1', groesse: 'p', wert: 2 }, { name: 'K1', typ: 'f8.Wischrelais', groesse: 'an', wert: 1 }, { name: 'S1', groesse: 'z.betaetigt', wert: 0 }]),
  // S1 ein bei 0,2 s → K1 nach 2 s (2,2 s) → K2 sofort → P1 an; S1 aus bei 3,0 s → K1 sofort ab, K2 hält 3 s → P1 aus bei 6,0 s
  // bei 4,5 s: P1 = 2 W (Nachlauf), K1 = 0, K2 = 1
  B('ein-aus-verzoegert', TH.zeit, 2, ['Zeitrelais', 'Einschaltverzögerung', 'Ausschaltverzögerung', 'anzugverzögert', 'abfallverzögert', 'ein- und ausschaltverzögert', 'Timer'], 'f8.ZeitAb',
    ['Ein- und ausschaltverzögerte Leuchte', 'Voyant temporisé à l’enclenchement et au déclenchement'],
    ['Das anzugverzögerte K1 (2 s) startet das abfallverzögerte K2 (3 s). P1 leuchtet 2 s nach dem Einschalten von S1 auf und erlischt erst 3 s nach dem Ausschalten.',
      'Le relais temporisé au travail K1 (2 s) lance le relais temporisé au repos K2 (3 s). P1 s’allume 2 s après l’enclenchement de S1 et ne s’éteint que 3 s après le déclenchement.'],
    ['Was passiert, wenn S1 nur 1 s lang eingeschaltet bleibt?', 'Que se passe-t-il si S1 ne reste enclenché que 1 s ?'],
    einAusVerzoegert(), [Kl(0.2, 'S1'), Kl(3.0, 'S1')], 4.5,
    [{ name: 'P1', groesse: 'p', wert: 2 }, { name: 'K1', typ: 'f8.ZeitAn', groesse: 'an', wert: 0 }, { name: 'K2', typ: 'f8.ZeitAb', groesse: 'an', wert: 1 }]),

  // ------------------------------------------------- Schutz und Meldung
  // Hochlaufzeit 4 s: I_A = 27,6 A > 1,2 · 5 A länger als T = 2 s → F2 löst bei 2,2 s aus, Q1 fällt ab
  B('schweranlauf', TH.schutz, 3, ['Schweranlauf', 'Anlaufstrom', 'Hochlaufzeit', 'Motorschutz', 'löst beim Anlauf aus', 'Überlast', 'Auslöseklasse'], 'f8.Anlaufueberbrueckung',
    ['Schweranlauf: Motorschutz löst beim Anlauf aus', 'Démarrage difficile : le relais thermique déclenche au démarrage'],
    ['Eine große Schwungmasse verlängert den Hochlauf auf 4 s. So lange fließt der Anlaufstrom von 27,6 A; das Motorschutzrelais F2 (Auslösezeit 2 s) löst aus, bevor der Motor seine Drehzahl erreicht hat.',
      'Une grande masse d’inertie prolonge le démarrage à 4 s. Le courant de démarrage de 27,6 A circule aussi longtemps ; le relais thermique F2 (temporisation 2 s) déclenche avant que le moteur ait atteint sa vitesse.'],
    ['Welche zwei Abhilfen gibt es, ohne den Motor ungeschützt zu lassen?', 'Quelles sont les deux solutions qui ne laissent pas le moteur sans protection ?'],
    schweranlauf(), [D(0.2, 'S1'), Lo(0.4, 'S1')], 3,
    [{ name: 'F2', typ: 'f8.Motorschutz', groesse: 'an', wert: 1 }, { ...sp('Q1', 'Schuetzspule'), wert: 0 }, { name: 'M1', groesse: 'z.an', wert: 0 }]),
  // Q2 parallel zu F2: Stromteilung 1 mΩ (Kontakt) zu 10 mΩ (Heizleiter): I_F2 = 27,6 A · 1/11 = 2,509 A < 6 A → keine Auslösung;
  // Motor nach 4,2 s hochgelaufen, K1 schaltet Q2 bei 5,2 s ab → F2 führt 4,6 A < 6 A
  B('anlaufueberbrueckung', TH.schutz, 3, ['Anlaufüberbrückung', 'Motorschutz überbrücken', 'Schweranlauf', 'Überbrückungsschütz', 'Anlaufstrom', 'Zeitrelais', 'Zentrifuge'], 'f8.Anlaufueberbrueckung',
    ['Anlaufüberbrückung des Motorschutzes', 'Shuntage du relais thermique au démarrage'],
    ['Während des Schweranlaufs überbrückt das Schütz Q2 das Motorschutzrelais F2; der Anlaufstrom fließt fast ganz über die Kontakte von Q2. Nach 5 s schaltet das Zeitrelais K1 die Überbrückung ab und F2 überwacht wieder den Betriebsstrom.',
      'Pendant le démarrage difficile, le contacteur Q2 shunte le relais thermique F2 ; le courant de démarrage passe presque entièrement par les contacts de Q2. Après 5 s, le relais temporisé K1 supprime le shuntage et F2 surveille de nouveau le courant de service.'],
    ['Wie groß ist der Strom durch F2 während der Überbrückung?', 'Quel est le courant dans F2 pendant le shuntage ?'],
    anlaufUeberbrueckung(), [D(0.2, 'S1'), Lo(0.4, 'S1')], 6,
    [{ name: 'F2', typ: 'f8.Motorschutz', groesse: 'an', wert: 0 }, { name: 'F2', typ: 'f8.Motorschutz', groesse: 'i', wert: 4.6 }, { ...sp('Q2', 'Schuetzspule'), wert: 0 }, { name: 'M1', groesse: 'i', wert: 4.6 }]),
  // Motor läuft (nach 1 s hochgelaufen). L1 bei 3 s unterbrochen: unter Last halbe Strangimpedanz (25 Ω), V und W in Reihe an 398,4 V:
  // I = 398,4 V / 50 Ω = 7,967 A = √3 · 4,6 A > 6 A → F2 löst 2 s nach dem Stromanstieg (3,2 s) bei 5,2 s aus
  B('phasenausfall-last', TH.schutz, 3, ['Phasenausfall', 'unter Last', 'Zweiphasenlauf', 'Stromanstieg', 'Motorschutz löst aus', 'Leiterunterbrechung', 'Sicherung durchgebrannt', 'Wurzel 3'], 'f8.Phasenausfall',
    ['Phasenausfall unter Last: Strom steigt, Motorschutz löst aus', 'Perte de phase en charge : le courant augmente, le relais thermique déclenche'],
    ['Der belastete Motor läuft. Ein Klick auf X2 unterbricht L1: Der Motor läuft auf zwei Phasen weiter, muss die gleiche Leistung aber über zwei Leiter beziehen. Der Strom steigt auf das √3-Fache (8 A), F2 löst nach 2 s aus.',
      'Le moteur chargé tourne. Un clic sur X2 coupe L1 : le moteur continue sur deux phases, mais doit prélever la même puissance par deux conducteurs. Le courant monte à √3 fois sa valeur (8 A), F2 déclenche après 2 s.'],
    ['Warum steigt der Strom gerade auf das 1,73-Fache?', 'Pourquoi le courant est-il multiplié précisément par 1,73 ?'],
    phasenausfallMotor('Phasenausfall unter Last', MA(1, { last: true })), [D(0.2, 'S1'), Lo(0.4, 'S1'), Kl(3.0, 'X2')], 6,
    [{ name: 'F2', typ: 'f8.Motorschutz', groesse: 'an', wert: 1 }, { ...sp('Q1', 'Schuetzspule'), wert: 0 }, { name: 'X2', groesse: 'z.betaetigt', wert: 1 }]),
  // L1 schon vor dem Einschalten unterbrochen: kein Drehfeld, Läufer bleibt stehen (Z/6 = 8,333 Ω je Strang):
  // I = 398,4 V / (2 · 8,333 Ω) = 23,90 A > 6 A → F2 löst bei 2,2 s aus
  B('phasenausfall-anlauf', TH.schutz, 3, ['Phasenausfall', 'läuft nicht an', 'brummt', 'kein Drehfeld', 'Anlauf', 'Motorschutz', 'Leiterunterbrechung'], 'f8.Phasenausfall',
    ['Anlauf mit fehlender Phase', 'Démarrage avec une phase manquante'],
    ['L1 ist schon vor dem Einschalten unterbrochen. Zwei Stränge liegen in Reihe an 400 V; ohne Drehfeld entsteht kein Anzugsmoment, der Motor brummt nur und zieht fast den Anlaufstrom, bis F2 auslöst.',
      'L1 est déjà coupé avant l’enclenchement. Deux enroulements sont en série sous 400 V ; sans champ tournant, il n’y a pas de couple de démarrage, le moteur ne fait que ronronner et absorbe presque le courant de démarrage jusqu’au déclenchement de F2.'],
    ['Warum läuft der Motor nicht an, obwohl Strom fließt?', 'Pourquoi le moteur ne démarre-t-il pas alors que du courant circule ?'],
    phasenausfallMotor('Anlauf mit fehlender Phase', MA(1)), [Kl(0.1, 'X2'), D(0.2, 'S1'), Lo(0.4, 'S1')], 3,
    [{ name: 'F2', typ: 'f8.Motorschutz', groesse: 'an', wert: 1 }, { ...sp('Q1', 'Schuetzspule'), wert: 0 }, { name: 'M1', groesse: 'z.an', wert: 0 }]),
];

// Reihenfolge der Bibliothek: nach Thema, darin nach Stufe (stabil)
export const beispiele = [...alt, ...neu, ...neu2].map((b, n) => [b, n])
  .sort((p, q) => THEMEN.indexOf(p[0].thema) - THEMEN.indexOf(q[0].thema) || p[0].stufe - q[0].stufe || p[1] - q[1]).map((p) => p[0]);
