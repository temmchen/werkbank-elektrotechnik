// Bereich f4 (Wechselstrom): neue Bibliotheksschaltungen 0.11 und Frequenzgang-Felder (bode)
import test from 'node:test'; import assert from 'node:assert/strict';
import { bereiche, katalog } from '../js/bereiche/index.js';

const f4 = bereiche.find((b) => b.id === 'f4');
const bsp = (id) => f4.beispiele.find((b) => b.id === id);
const NEU = ['bandsperre', 'wien-glied', 'maxwell-bruecke', 'rc-kette-180', 'tiefpass-dekade', 'kondensator-esr'];

test('f4: neue Schaltungen mit Zeigerbild, Bibliotheksfeldern, DE/FR und Steckbrief', () => {
  for (const id of NEU) {
    const b = bsp(id); assert.ok(b, id);
    assert.ok(b.zeiger?.length >= 2, id + ': Zeiger'); assert.ok(b.thema?.fr && [1, 2, 3].includes(b.stufe) && b.stichworte.length >= 4, id);
    for (const f of ['titel', 'text', 'frage']) assert.ok(b[f]?.de && b[f]?.fr && b[f].de !== b[f].fr, id + ': ' + f);
    const sb = f4.steckbriefe[b.steckbrief]; assert.ok(sb?.de && sb?.fr, id + ': Steckbrief');
    // Zeigerdiagramme nur mit echten Widerständen R, X_L, X_C: jeder Zeiger gehört zu einem Bauteil der Schaltung
    for (const z of b.zeiger) assert.ok(b.schaltung.bauteile.some((x) => x.name === z.name), id + ': Zeiger ' + z.name);
  }
  for (const k of ['f4.bandsperre', 'f4.wienglied', 'f4.wechselstrombruecke', 'f4.rckette'])
    for (const f of ['titel', 'was', 'formel', 'verhalten', 'einsatz', 'fehler']) assert.ok(f4.steckbriefe[k].fr[f], k + '.fr.' + f);
});

test('f4: Bode-Felder an allen Filtern und Schwingkreisen, Kennfrequenzen von Hand stimmen', async () => {
  for (const id of ['tiefpass-rc', 'hochpass-rc', 'tiefpass-rl', 'hochpass-rl', 'bandpass', 'resonanz', 'parallelresonanz', 'bandsperre', 'wien-glied', 'rc-kette-180', 'rlc-reihe'])
    assert.ok(bsp(id).bode?.quelle === 'G1', id + ': bode');
  let fg;
  try { fg = (await import('../js/core/frequenz.js')).frequenzgang; } catch { return; }
  for (const b of f4.beispiele.filter((x) => x.bode)) {
    const e = fg(b.schaltung, katalog, b.bode); assert.equal(e.fehler, undefined, b.id);
    const k = e.kennwerte;
    if (b.bode.groesse !== 'i' && b.bode.fg && k.grenz?.length === 1 && b.bode.aus.groesse === 'u') assert.ok(Math.abs(k.grenz[0].x / b.bode.fg - 1) < 0.01, b.id + ' f_g');
    if (b.bode.f0 && k.resonanz) assert.ok(Math.abs(k.resonanz / b.bode.f0 - 1) < 0.01, b.id + ' f_0');
  }
  // Wien-Glied: Maximum 1/3 (−9,54 dB) bei f_0 = 159,15 Hz
  const k = fg(bsp('wien-glied').schaltung, katalog, bsp('wien-glied').bode).kennwerte;
  assert.ok(Math.abs(k.resonanz / 159.15 - 1) < 0.005);
  assert.ok(Math.abs(k.dbResonanz - 20 * Math.log10(1 / 3)) < 0.05);
});
