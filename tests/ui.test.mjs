// Reine Logik der Oberfläche: Drahtführung, Nachziehen, Verbindungspunkte, Rückgängig, Formelsatz, Messwerte.
import test from 'node:test'; import assert from 'node:assert/strict';
import { fuehre, vereinfache, istRechtwinklig, ziehNach, verbindungspunkte, offenePins, naechsterPin, naechsterDraht, weltBox, raste, gedreht } from '../js/ui/geometrie.js';
import { Verlauf, bereinigt } from '../js/ui/verlauf.js';
import { formel, schuetze } from '../js/ui/formel.js';
import { zeile, leistung, normWinkel } from '../js/ui/messwerte.js';
import { schaltungSvg, wertText, svgDatei } from '../js/ui/zeichnen.js';
import { TEXTE } from '../js/ui/texte.js';
import { PROBE } from '../js/ui/probe.js';
import { katalog } from '../js/bereiche/index.js';
import { Simulation } from '../js/core/simulation.js';

test('ui: Raster und Drehung', () => {
  assert.equal(raste(29), 20); assert.equal(raste(31), 40); assert.equal(raste(-11), -20);
  assert.equal(gedreht(270), 0); assert.equal(gedreht(0), 90);
});

test('ui: rechtwinklige Drahtführung', () => {
  assert.deepEqual(fuehre([0, 0], [40, 0]), [[0, 0], [40, 0]]);
  assert.deepEqual(fuehre([0, 0], [40, 60], true), [[0, 0], [40, 0], [40, 60]]);
  assert.deepEqual(fuehre([0, 0], [40, 60], false), [[0, 0], [0, 60], [40, 60]]);
  assert.deepEqual(vereinfache([[0, 0], [0, 0], [20, 0], [40, 0], [40, 20]]), [[0, 0], [40, 0], [40, 20]]);
  assert.ok(istRechtwinklig(fuehre([3, 7], [100, -20])));
});

test('ui: Drahtenden ziehen nach und bleiben rechtwinklig', () => {
  // waagrechter Draht, rechtes Ende wandert nach unten → Knick einfügen
  let d = ziehNach([{ id: 'd', punkte: [[0, 0], [100, 0]] }], new Map([['100,0', [100, 40]]]));
  assert.ok(istRechtwinklig(d[0].punkte)); assert.deepEqual(d[0].punkte[0], [0, 0]); assert.deepEqual(d[0].punkte.at(-1), [100, 40]);
  // beide Enden gleich verschoben, Draht als Ganzes mitbewegt
  d = ziehNach([{ id: 'd', punkte: [[0, 0], [0, 40], [60, 40]] }], new Map(), new Set(['d']), 20, 20);
  assert.deepEqual(d[0].punkte, [[20, 20], [20, 60], [80, 60]]);
  // beide Enden bewegt, Draht nicht mitbewegt
  d = ziehNach([{ id: 'd', punkte: [[0, 0], [60, 0]] }], new Map([['0,0', [0, 20]], ['60,0', [60, 40]]]));
  assert.ok(istRechtwinklig(d[0].punkte)); assert.deepEqual(d[0].punkte[0], [0, 20]); assert.deepEqual(d[0].punkte.at(-1), [60, 40]);
  // fremde Drähte bleiben unverändert
  d = ziehNach([{ id: 'x', punkte: [[0, 0], [20, 0]] }], new Map([['99,99', [0, 0]]]));
  assert.deepEqual(d[0].punkte, [[0, 0], [20, 0]]);
});

test('ui: Verbindungspunkte und offene Anschlüsse', () => {
  const s = structuredClone(PROBE.schaltung);
  const vp = verbindungspunkte(s, katalog).map((p) => p.join(','));
  assert.ok(vp.includes('100,240'), 'Knoten unten links (G1.b, zwei Drähte)');
  assert.ok(!vp.includes('160,160'), 'einfacher Anschluss ist kein Verbindungspunkt');
  assert.deepEqual(offenePins(s, katalog), []);
  s.draehte = s.draehte.filter((d) => d.id !== 'pd2');
  assert.deepEqual(offenePins(s, katalog).sort(), ['pC1.a', 'pR1.b']);
  // Drahtende mitten auf einem anderen Draht zählt als Verbindung (T-Stück)
  const t = { bauteile: [], draehte: [{ id: 'a', punkte: [[0, 0], [100, 0]] }, { id: 'b', punkte: [[40, 0], [40, 60]] }] };
  assert.deepEqual(verbindungspunkte(t, katalog), [[40, 0]]);
});

test('ui: Treffer auf Anschluss und Draht', () => {
  const s = structuredClone(PROBE.schaltung);
  assert.equal(naechsterPin(s, katalog, [158, 163], 10)?.key, 'pR1.a');
  assert.equal(naechsterPin(s, katalog, [130, 130], 10), null);
  const dr = naechsterDraht(s, [207, 243], 8); assert.equal(dr.draht.id, 'pd3'); assert.deepEqual(dr.punkt, [200, 240]);
  assert.deepEqual(weltBox(s.bauteile[2], katalog.C), [284, 160, 316, 240]);
});

test('ui: Rückgängig und Wiederholen', () => {
  const v = new Verlauf(); let s = { format: 'wbe', version: 1, titel: 'a', bauteile: [], draehte: [] };
  v.merke(s); s.bauteile.push({ id: 'b1', typ: 'R', x: 0, y: 0, p: { R: 1 }, z: { betaetigt: true } });
  v.merke(s); s.bauteile[0].x = 40;
  s = v.zurueck(s); assert.equal(s.bauteile[0].x, 0); assert.equal(s.bauteile[0].z, undefined, 'Laufzeitzustand wird nicht gemerkt');
  s = v.zurueck(s); assert.equal(s.bauteile.length, 0);
  assert.equal(v.zurueck(s), null);
  s = v.vor(s); assert.equal(s.bauteile.length, 1);
  s = v.vor(s); assert.equal(s.bauteile[0].x, 40);
  assert.equal(v.kannVor, false);
  v.merke(s); assert.equal(v.kannVor, false);
  assert.equal(bereinigt({ bauteile: [{ id: 'x', z: { a: 1 } }], draehte: [] }).bauteile[0].z, undefined);
});

test('ui: Formelsatz', () => {
  assert.equal(formel('X_L = 2·π·f·L'), 'X<sub>L</sub> = 2·π·f·L');
  assert.equal(formel('U_{R1} + U_C'), 'U<sub>R1</sub> + U<sub>C</sub>');
  assert.equal(formel('P = I^2·R'), 'P = I<sup>2</sup>·R');
  assert.equal(formel('<b>'), '&lt;b&gt;');
  assert.equal(schuetze('a&"'), 'a&amp;&quot;');
});

test('ui: Messwerte der Probeschaltung (Wechselstrom, von Hand gerechnet)', () => {
  // X_C = 1/(2·π·50·3,3e-6) = 964,6 Ω; Z = √(1000² + 964,6²) = 1389 Ω; I = 10 V / 1389 Ω = 7,20 mA
  // U_R = 7,20 V, U_C = 6,94 V, φ_Quelle = −arctan(964,6/1000) = −43,97°, P = I²·R = 51,8 mW
  const s = structuredClone(PROBE.schaltung), sim = new Simulation(s, katalog, PROBE.sim);
  assert.equal(sim.modus, 'wechsel');
  const b = (n) => s.bauteile.find((x) => x.name === n);
  const g = zeile(sim, b('G1'), katalog.UW), r = zeile(sim, b('R1'), katalog.R), c = zeile(sim, b('C1'), katalog.C);
  assert.ok(Math.abs(g.I - 7.20e-3) < 0.02e-3, 'I ' + g.I);
  assert.ok(Math.abs(r.U - 7.20) < 0.02 && Math.abs(c.U - 6.94) < 0.02);
  assert.ok(Math.abs(g.P - 0.0518) < 0.0005 && g.P > 0, 'Quelle gibt Leistung ab: ' + g.P);
  assert.ok(Math.abs(g.phi + 43.97) < 0.2, 'φ ' + g.phi);
  const l = leistung(sim, s, katalog); assert.ok(Math.abs(l.P - 0.0518) < 0.0005 && l.Q < 0);
  assert.equal(normWinkel(190), -170); assert.equal(normWinkel(-190), 170);
});

test('ui: Zeichnung und Wert neben dem Zeichen', () => {
  const s = structuredClone(PROBE.schaltung);
  assert.equal(wertText(s.bauteile[1], katalog.R), '1,00 kΩ');
  assert.equal(wertText(s.bauteile[0], katalog.UW, 'fr'), '10,0 V · 50,0 Hz');
  const z = schaltungSvg(s, katalog, { pins: true });
  assert.ok(z.bauteile.includes('data-id="pR1"') && z.draehte.includes('data-draht="pd1"') && z.punkte.includes('class="knoten"'));
  const datei = svgDatei(s, katalog, [0, 0, 400, 300]);
  assert.ok(datei.startsWith('<svg xmlns="http://www.w3.org/2000/svg"') && !datei.includes('treffer'));
});

test('ui: Texte in beiden Sprachen vollständig', () => {
  for (const k of Object.keys(TEXTE.de)) assert.ok(TEXTE.fr[k], 'fr fehlt: ' + k);
  for (const k of Object.keys(TEXTE.fr)) assert.ok(TEXTE.de[k], 'de fehlt: ' + k);
});

test('ui: Texte in gedrehten Zeichen bleiben aufrecht', async () => {
  const { aufrecht } = await import('../js/ui/zeichnen.js');
  const svg = '<text x="0" y="5" text-anchor="middle" font-size="15" class="tx">V</text><text x="4" y="0" class="bez">x</text>';
  assert.equal(aufrecht(svg, { dreh: 0 }), svg, 'ungedreht unverändert');
  const r = aufrecht(svg, { dreh: 90 });
  assert.ok(r.includes('rotate(-90)') && r.includes('translate(0 -0.25)'), r);
  assert.ok(r.includes('<text x="4" y="0" class="bez">x</text>'), 'nur Klasse tx wird gegengedreht');
  const g = aufrecht('<text x="10" y="0" text-anchor="start" font-size="10" class="tx">L1</text>', { dreh: 0, spiegel: true });
  assert.ok(g.includes('scale(-1 1)') && g.includes('text-anchor="end"'), g);
});

test('ui: Beschriftung weicht Drähten aus, Rechenreste werden 0', async () => {
  const { anzeigeOhneRest } = await import('../js/ui/zeichnen.js');
  // senkrechter Widerstand, rechts daneben läuft ein Draht durch die übliche Schriftlage → Schrift links
  const s = { format: 'wbe', version: 1, bauteile: [{ id: 'r', typ: 'R', x: 100, y: 100, dreh: 90, name: 'R1', p: { R: 1000 } }],
    draehte: [{ id: 'd', punkte: [[100, 140], [100, 160]] }, { id: 'q', punkte: [[110, 70], [200, 70], [200, 130], [110, 130]] }, { id: 'w', punkte: [[110, 100], [200, 100]] }] };
  const z = schaltungSvg(s, katalog, {});
  const m = z.bauteile.match(/class="bez name" x="([-\d.]+)"[^>]*text-anchor="(\w+)"/);
  assert.ok(m && +m[1] < 100 && m[2] === 'end', 'Name links vom Zeichen: ' + (m && m.slice(1).join(' ')));
  assert.ok(z.rahmen && z.rahmen[0] < 90, 'Rahmen der Beschriftung');
  const max = { U: 12, I: 2.3, P: 30 };
  assert.equal(anzeigeOhneRest('0,00 pA', max), '0 A');
  assert.equal(anzeigeOhneRest('1,00 fA', max), '0 A');
  assert.equal(anzeigeOhneRest('23,0 µA', max), '23,0 µA');
  assert.equal(anzeigeOhneRest('1,99', max), '1,99');
});
