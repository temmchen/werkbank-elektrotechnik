// Jedes Beispiel jedes Bereichs muss ladbar und rechenbar sein; Sollwerte (bsp.soll) werden geprüft.
// soll: [{ name:'R1', groesse:'u'|'i'|'p'|'q'|'s'|'phi'|'y'|'U'|'I'|'P'|'Um'|'Im'|'an'|'leistung' (Wattmeter)|'pegel.<pin>'|'z.<feld>', wert, tol (relativ, Vorgabe 0.01), abs }]
// ablauf: [{ t, name, aktion:'druck'|'los'|'klick' }], dauer: Sekunden (Vorgabe: ein Fenster)
import test from 'node:test'; import assert from 'node:assert/strict';
import { bereiche, katalog } from '../js/bereiche/index.js';
import { Simulation } from '../js/core/simulation.js';
import { pinLage } from '../js/core/schaltung.js';
for (const ber of bereiche) {
  test(`${ber.id}: Bauteile vollständig`, () => {
    for (const d of ber.bauteile) {
      assert.ok(d.typ && d.name?.de && d.name?.fr && Array.isArray(d.pins) && typeof d.zeichne === 'function', `${d.typ}: Pflichtfelder`);
      assert.ok(d.netz || d.digital || d.signal || d.deko, `${d.typ}: netz/digital/signal fehlt`);
      for (const p of d.pins) assert.ok(p.x % 20 === 0 && p.y % 20 === 0, `${d.typ}: Anschluss ${p.id} nicht im Raster`);
      const b = { id: 'x', typ: d.typ, x: 0, y: 0, dreh: 0, name: 'X1', p: Object.fromEntries((d.param ?? []).map((q) => [q.id, q.std])), z: {} };
      assert.equal(typeof d.zeichne(b, null), 'string', `${d.typ}: zeichne`);
      if (d.steckbrief) assert.ok(ber.steckbriefe[d.steckbrief]?.de || Object.values(bereiche).some((x) => x.steckbriefe[d.steckbrief]), `${d.typ}: Steckbrief ${d.steckbrief} fehlt`);
    }
  });
  for (const bsp of ber.beispiele) test(`${ber.id}/${bsp.id}`, () => {
    assert.ok(bsp.titel?.de, 'Titel');
    const s = structuredClone(bsp.schaltung);
    for (const b of s.bauteile) assert.ok(katalog[b.typ], `Typ ${b.typ} unbekannt`);
    // jeder Anschluss muss an einem Draht oder einem anderen Anschluss liegen
    const sim = new Simulation(s, katalog, bsp.sim ?? {});
    const zahl = new Map(); for (const [k, g] of sim.verb.gruppe) zahl.set(g, (zahl.get(g) ?? 0) + 1);
    if (!bsp.offenErlaubt) for (const b of s.bauteile) for (const p of pinLage(b, katalog[b.typ])) {
      const g = sim.verb.gruppe.get(b.id + '.' + p.id); const draht = (s.draehte ?? []).some((d) => d.punkte.some((q) => sim.verb.punkte.get(q[0] + ',' + q[1]) === g));
      assert.ok(draht || zahl.get(g) > 1 || katalog[b.typ].offenErlaubt?.includes(p.id), `${b.name}.${p.id} ist nicht angeschlossen`);
    }
    for (const a of bsp.ablauf ?? []) { sim.weiter(Math.max(0, a.t - sim.t)); assert.ok(sim.bedienen((s.bauteile.find((b) => b.name === a.name && katalog[b.typ]?.bedien) ?? s.bauteile.find((b) => b.name === a.name))?.id, a.aktion), `Bedienen ${a.name}`); }
    sim.weiter(Math.max(0, (bsp.dauer ?? sim.fenster) - sim.t));
    const schlimm = sim.meldungen.filter((m) => !(bsp.meldungErlaubt ?? []).includes(m.art));
    assert.deepEqual(schlimm, [], 'Meldungen');
    for (const so of bsp.soll ?? []) {
      const b = s.bauteile.find((x) => x.name === so.name && (!so.typ || x.typ === so.typ)); assert.ok(b, `Soll: ${so.name} fehlt`);
      const w = sim.wert(so.el ? b.id + '.' + so.el : b.id) ?? {}; let ist;
      if (so.groesse === 'an') ist = b.z.an ? 1 : 0;
      else if (so.groesse === 'leistung') ist = katalog[b.typ].leistung?.(b, sim);
      else if (so.groesse.startsWith('z.')) ist = +(b.z[so.groesse.slice(2)] ?? w.z?.[so.groesse.slice(2)]) || 0;
      else if (so.groesse.startsWith('pegel.')) ist = w.pegel?.[so.groesse.slice(6)];
      else if (['U', 'I', 'P', 'Um', 'Im'].includes(so.groesse)) ist = sim.kennwerte(so.el ? b.id + '.' + so.el : b.id)?.[so.groesse];
      else ist = w[so.groesse];
      assert.ok(Number.isFinite(ist), `${so.name}.${so.groesse} nicht verfügbar`);
      assert.ok(Math.abs(ist - so.wert) <= Math.max(so.abs ?? 1e-9, (so.tol ?? 0.01) * Math.abs(so.wert)), `${so.name}.${so.groesse}: ist ${ist}, soll ${so.wert}`);
    }
  });
}
