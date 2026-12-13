// Fest eingebaute Probeschaltung (?probe=1): RC-Reihenschaltung an Wechselspannung, nur Grundbauteile.
// U = 10 V, f = 50 Hz, R = 1 kΩ, C = 3,3 µF → X_C = 1/(2·π·50 Hz·3,3 µF) ≈ 965 Ω, Z ≈ 1,39 kΩ, I ≈ 7,20 mA, φ ≈ −44°.
export const PROBE = {
  schaltung: {
    format: 'wbe', version: 1, titel: 'Probe: RC an Wechselspannung',
    bauteile: [
      { id: 'pG1', typ: 'UW', x: 100, y: 200, dreh: 0, name: 'G1', p: { U: 10, f: 50, phi: 0, Ri: 0 } },
      { id: 'pR1', typ: 'R', x: 200, y: 160, dreh: 0, name: 'R1', p: { R: 1000 } },
      { id: 'pC1', typ: 'C', x: 300, y: 200, dreh: 90, name: 'C1', p: { C: 3.3e-6, u0: 0 } },
      { id: 'pM', typ: 'Masse', x: 100, y: 280, dreh: 0, name: '', p: {} },
    ],
    draehte: [
      { id: 'pd1', punkte: [[100, 160], [160, 160]] },
      { id: 'pd2', punkte: [[240, 160], [300, 160]] },
      { id: 'pd3', punkte: [[100, 240], [300, 240]] },
      { id: 'pd4', punkte: [[100, 240], [100, 260]] },
    ],
  },
  oszi: [{ name: 'G1', groesse: 'u' }, { name: 'C1', groesse: 'u' }, { name: 'R1', groesse: 'i' }],
  zeiger: [{ name: 'G1', groesse: 'u' }, { name: 'R1', groesse: 'u' }, { name: 'C1', groesse: 'u' }, { name: 'R1', groesse: 'i' }],
  sim: { modus: 'wechsel' },
};
