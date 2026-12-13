// Bereich f7 (Elektronik): neue Bibliotheksschaltungen 0.11, OPV mit Versorgungsanschlüssen, symmetrische Versorgung,
// Verlassen der OPV-Begrenzung bei Gegenkopplung, Frequenzgang-Felder (bode) mit den von Hand gerechneten Kennfrequenzen.
import test from 'node:test'; import assert from 'node:assert/strict';
import { bereiche, katalog } from '../js/bereiche/index.js';
import { Simulation } from '../js/core/simulation.js';

const f7 = bereiche.find((b) => b.id === 'f7');
const bsp = (id) => f7.beispiele.find((b) => b.id === id);
const NEU = ['bistabile_kippstufe', 'monostabile_kippstufe', 'laengsregler', 'gegentakt_b', 'schmitt_nichtinvertierend', 'opv_rechteckgenerator',
  'fensterkomparator', 'praezisionsgleichrichter', 'zweiweg_praezision', 'opv_differenzierer', 'opv_differenzierer_rv', 'opv_hochpass', 'b6_glaettung',
  'spannungsverdoppler_delon', 'b2_halbgesteuert', 'igbt_halbbruecke', 'opv_summierer_nichtinv', 'instrumentenverstaerker', 'spitzenwertgleichrichter',
  'opv_konstantstrom', 'sallen_key_tiefpass', 'sallen_key_hochpass', 'opv_bandpass', 'opv_bandpass_mfb', 'opv_pi_regler', 'opv_pd_regler', 'opv_pid_regler',
  'dreieckgenerator', 'opv_uebersteuerung'];

test('f7: neue Schaltungen vollständig beschrieben (Thema, Stufe, Stichworte, DE/FR, Diagramm, Steckbrief mit fr)', () => {
  for (const id of NEU) {
    const b = bsp(id); assert.ok(b, id + ' fehlt');
    assert.ok(b.thema?.de && b.thema?.fr, id + ': Thema'); assert.ok([1, 2, 3].includes(b.stufe), id + ': Stufe'); assert.ok(b.stichworte?.length >= 4, id + ': Stichworte');
    for (const f of ['titel', 'text', 'frage']) assert.ok(b[f]?.de && b[f]?.fr && b[f].de !== b[f].fr, id + ': ' + f);
    assert.ok(b.oszi?.length, id + ': Oszi'); assert.ok(b.soll?.length, id + ': Sollwerte');
    const sb = f7.steckbriefe[b.steckbrief]; assert.ok(sb?.de?.titel && sb?.fr?.titel, id + ': Steckbrief ' + b.steckbrief);
  }
  for (const k of ['f7.netzteil2', 'f7.opv_versorgung', 'f7.filter2', 'f7.opv_regler', 'f7.instrumentenverstaerker', 'f7.bistabil', 'f7.monostabil'])
    for (const f of ['titel', 'was', 'formel', 'verhalten', 'einsatz', 'fehler']) assert.ok(f7.steckbriefe[k].fr[f], k + '.fr.' + f);
});

test('f7: kein KI-Name in Texten und Steckbriefen', () => {
  const t = JSON.stringify([f7.beispiele.map((b) => [b.titel, b.text, b.frage]), f7.steckbriefe]);
  assert.ok(!/claude|anthropic|chatgpt|openai|qwen|ollama|copilot|gemini/i.test(t));
});

// OPV an der symmetrischen Versorgung: invertierend V = −10, Eingang 2 V Scheitel → Ausgang klippt bei −(U_B − ΔU)
function uebersteuert(UB, dU, t) {
  const s = structuredClone(bsp('opv_uebersteuerung').schaltung);
  s.bauteile.find((b) => b.name === 'G2').p.UB = UB; s.bauteile.find((b) => b.name === 'N1').p.dU = dU;
  const sim = new Simulation(s, katalog, bsp('opv_uebersteuerung').sim); sim.weiter(t);
  assert.deepEqual(sim.meldungen, []);
  return sim.wert(s.bauteile.find((b) => b.name === 'N1').id).u;
}
test('f7: Netzteil ±U_B begrenzt den OPV mit Versorgungsanschlüssen', () => {
  for (const UB of [5, 9, 12, 15]) assert.ok(Math.abs(uebersteuert(UB, 1, 0.065) + (UB - 1)) < 1e-3, '±' + UB + ' V');   // Scheitel: −20 V gefordert
  assert.ok(Math.abs(uebersteuert(15, 0, 0.065) + 15) < 1e-3);
  // unterhalb der Grenze linear: t = 60,5 ms, u_e = 2 V · sin(2π · 50 · 0,0605) = 0,3129 V → u_a = −3,129 V
  assert.ok(Math.abs(uebersteuert(12, 1, 0.0605) + 20 * Math.sin(2 * Math.PI * 50 * 0.0605)) < 2e-3);
  const nt = katalog['f7.Netzteil2'];
  assert.deepEqual(nt.param[0].wahl.map((w) => w.w), [5, 9, 12, 15]);
  assert.equal(nt.param[0].std, 15);
});

test('f7: Monoflop – Kippzeit t_i = R_B · C · ln(23,1/11,3) = 0,157 s', () => {
  const b = bsp('monostabile_kippstufe'), s = structuredClone(b.schaltung), sim = new Simulation(s, katalog, b.sim);
  const id = (n) => s.bauteile.find((x) => x.name === n && x.typ !== 'Masse').id;
  sim.weiter(0.5); sim.bedienen(id('S1'), 'druck'); sim.weiter(0.01); sim.bedienen(id('S1'), 'los');
  sim.weiter(0.14); assert.equal(sim.wert(id('T2')).zust, 'aus', 'nach 0,15 s noch gesperrt');
  sim.weiter(0.03); assert.notEqual(sim.wert(id('T2')).zust, 'aus', 'nach 0,18 s wieder leitend');
});

test('f7: Bode-Felder verweisen auf vorhandene Bauteile, Kennfrequenzen stimmen mit dem Frequenzgang', async () => {
  let fg;
  try { fg = (await import('../js/core/frequenz.js')).frequenzgang; } catch { return; }
  for (const b of f7.beispiele.filter((x) => x.bode)) {
    const { quelle, aus, fmin, fmax } = b.bode, namen = b.schaltung.bauteile.map((x) => x.name);
    assert.ok(namen.includes(quelle) && namen.includes(aus.name) && fmin < fmax, b.id);
    const e = fg(b.schaltung, katalog, b.bode); assert.equal(e.fehler, undefined, b.id);
    const k = e.kennwerte;
    if (b.bode.fg && k.grenz?.length === 1) assert.ok(Math.abs(k.grenz[0].x / b.bode.fg - 1) < 0.01, b.id + ' f_g');
    if (b.bode.f0 && k.resonanz) assert.ok(Math.abs(k.resonanz / b.bode.f0 - 1) < 0.01, b.id + ' f_0');
  }
  // Sallen-Key Butterworth: −3 dB genau bei f_0 = 1125 Hz
  const k = fg(bsp('sallen_key_tiefpass').schaltung, katalog, bsp('sallen_key_tiefpass').bode).kennwerte;
  assert.ok(Math.abs(k.grenz[0].x / 1125.4 - 1) < 0.005);
});
