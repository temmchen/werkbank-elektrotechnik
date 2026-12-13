// Bibliothek (Suche, Filter, Gliederung), Seitenplanung und Einpassen, PDF-Aufbau und Textkodierung, Dateien (.wbe).
import test from 'node:test'; import assert from 'node:assert/strict';
import { bereiche, katalog } from '../js/bereiche/index.js';
import { normal, eintraege, filtere, sortiere, gliedere, bauteilListe } from '../js/ui/bibliothek-logik.js';
import { plane, einpassen, seitenGroesse, seitenGroessePt, RAND, MIN_K, MAX_K, EINHEIT_MM } from '../js/ui/seite.js';
import { PdfDokument, pruefePdf } from '../js/ui/pdf.js';
import { textLaeufe, pdfText, formelStuecke, umbrechen } from '../js/ui/schrift.js';
import { liesPfad, svgZuPdf, svgFlach, EINS } from '../js/ui/svgbaum.js';
import { planeBlatt, blattInsPdf, blattAlsSvg } from '../js/ui/blatt.js';
import { schreibeDatei, liesDatei, liesSammlung, DateiFehler, legeEigene, eigene, loescheEigene, benenneEigene, sammelDatei, importiereEigene, merkeZuletzt, zuletzt, ZULETZT_MAX, schalteFavorit, favoriten } from '../js/ui/wbe.js';
import { ablaufPlan } from '../js/ui/ablauf.js';

const latin = (b) => Buffer.from(b).toString('latin1');
const speicher = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const alle = eintraege(bereiche, katalog, 'de');

// ------------------------------------------------------------ Bibliothek
test('Bibliothek: Vereinheitlichung (Umlaute, Akzente, ß, Satzzeichen)', () => {
  assert.equal(normal('Schütz'), normal('Schuetz'));
  assert.equal(normal('Étoile-Triangle'), 'etoile triangle');
  assert.equal(normal('Maß'), 'mass');
});

test('Bibliothek: jedes Beispiel ein Eintrag, Schlüssel eindeutig, ohne thema → Allgemein', () => {
  const n = bereiche.reduce((s, b) => s + b.beispiele.length, 0);
  assert.equal(alle.length, n);
  assert.equal(new Set(alle.map((e) => e.schluessel)).size, n);
  const ohne = eintraege([{ id: 'x', name: { de: 'X', fr: 'X' }, beispiele: [{ id: 'a', titel: { de: 'A', fr: 'A' }, schaltung: { bauteile: [], draehte: [] } }] }], katalog);
  assert.equal(ohne[0].thema, 'Allgemein'); assert.equal(ohne[0].stufe, null);
  assert.equal(eintraege(ohne.map((e) => e.ber), katalog, 'fr')[0].thema, 'Général');
});

test('Bibliothek: Suche „stern dreieck“ = UND, Reihenfolge der Wörter egal, beide Sprachen', () => {
  const a = filtere(alle, { frage: 'stern dreieck' });
  assert.ok(a.length > 0);
  assert.ok(a.some((e) => e.schluessel === 'f2/stern-dreieck'));
  assert.ok(a.every((e) => e.such.includes('stern') && e.such.includes('dreieck')));
  assert.deepEqual(filtere(alle, { frage: 'dreieck stern' }).map((e) => e.schluessel), a.map((e) => e.schluessel));
  assert.ok(filtere(alle, { frage: 'étoile triangle' }).some((e) => e.schluessel === 'f2/stern-dreieck'));
  assert.equal(filtere(alle, { frage: 'stern qqqxyz' }).length, 0);
});

test('Bibliothek: kurze Suchwörter („rc“) nur am Wortanfang, Bauteilnamen werden gefunden', () => {
  const rc = filtere(alle, { frage: 'rc' });
  assert.ok(rc.some((e) => e.schluessel === 'f4/rc-reihe'));
  assert.ok(rc.length < alle.length / 4, `zu viele Treffer: ${rc.length}`);
  assert.ok(filtere(alle, { frage: 'kondensator' }).length > 5);
});

test('Bibliothek: Filter Stufe, Bereich, Favoriten; Sortierung; Gliederung mit Zählern', () => {
  const liste = [...alle.slice(0, 3).map((e, i) => ({ ...e, stufe: i + 1 }))];
  assert.equal(filtere(liste, { stufen: [2] }).length, 1);
  assert.equal(filtere(liste, { stufen: [1, 3] }).length, 2);
  assert.equal(filtere(alle, { bereich: 'f4' }).length, bereiche.find((b) => b.id === 'f4').beispiele.length);
  assert.deepEqual(filtere(alle, { nurFavoriten: true, favoriten: new Set(['f4/rc-reihe']) }).map((e) => e.schluessel), ['f4/rc-reihe']);
  const name = sortiere(alle, 'name');
  for (let i = 1; i < name.length; i++) assert.ok(name[i - 1].titel.localeCompare(name[i].titel, 'de', { sensitivity: 'base', numeric: true }) <= 0);
  assert.deepEqual(sortiere(name, 'reihe').map((e) => e.nr), alle.map((e) => e.nr));
  const g = gliedere(alle);
  assert.equal(g.reduce((s, x) => s + x.zahl, 0), alle.length);
  for (const x of g) assert.equal(x.themen.reduce((s, th) => s + th.zahl, 0), x.zahl);
});

test('Bibliothek: Bauteilliste fasst gleiche Arten zusammen', () => {
  const b = bereiche.find((x) => x.id === 'f4').beispiele.find((x) => x.id === 'rc-reihe');
  const l = bauteilListe(b.schaltung, katalog, 'de');
  assert.ok(l.length >= 3);
  assert.equal(l.reduce((s, x) => s + x.namen.length, 0), b.schaltung.bauteile.length);
});

// ------------------------------------------------------------ Seitenplanung
test('Seite: Größen in mm und pt', () => {
  assert.deepEqual(seitenGroesse('A4', 'hoch'), [210, 297]);
  assert.deepEqual(seitenGroesse('A3', 'quer'), [420, 297]);
  const [w, h] = seitenGroessePt('A4', 'hoch');
  assert.ok(Math.abs(w - 595.276) < 0.01 && Math.abs(h - 841.89) < 0.01);
});

test('Seite: Einpassen begrenzt auf 35–200 %', () => {
  assert.equal(einpassen(10, 10, 1000, 1000), MAX_K);
  const k = einpassen(600, 300, 186, 120);
  assert.ok(k > MIN_K && k < MAX_K);
  assert.ok(600 * EINHEIT_MM * k <= 186 + 1e-6 && 300 * EINHEIT_MM * k <= 120 + 1e-6);
});

test('Seite: alle Blöcke innerhalb der Ränder (12 mm), Schaltung nicht über das Schriftfeld', () => {
  for (const [p, l] of [['A4', 'hoch'], ['A4', 'quer'], ['A3', 'hoch'], ['A3', 'quer']]) {
    const plan = plane({ papier: p, lage: l, kopf: { titel: 'Titel', text: 'Kurzer Text' }, schriftfeld: true, grenzen: [0, 0, 600, 400],
      extras: [{ id: 'tabelle', breit: true, hoehe: () => 30 }, { id: 'oszi', hoehe: (b) => b * 0.5 }, { id: 'steckbrief', hoehe: () => 40 }] });
    assert.equal(plan.seiten.length >= 1, true);
    for (const s of plan.seiten) {
      for (const b of s.bloecke) {
        assert.ok(b.x >= RAND - 1e-6 && b.y >= RAND - 1e-6, `${p} ${l} ${b.art} links/oben`);
        assert.ok(b.x + b.b <= plan.breite - RAND + 1e-6 && b.y + b.h <= plan.hoehe - RAND + 1e-6, `${p} ${l} ${b.art} rechts/unten`);
      }
      const sf = s.bloecke.find((b) => b.art === 'schriftfeld'), sch = s.bloecke.find((b) => b.art === 'schaltung');
      if (sf && sch) assert.ok(sch.y + sch.h <= sf.y + 1e-6 || sch.x + sch.b <= sf.x + 1e-6);
    }
  }
});

test('Seite: zu große Schaltung → zwei Seiten (Teile) oder Hinweis; eineSeite teilt nie', () => {
  const plan = plane({ papier: 'A4', lage: 'hoch', kopf: {}, schriftfeld: false, grenzen: [0, 0, 4000, 300], extras: [] });
  assert.ok(plan.stufe === 'geteilt' || plan.hinweis === 'klein');
  if (plan.stufe === 'geteilt') assert.ok(plan.seiten.length >= 2);
  const eine = plane({ papier: 'A4', lage: 'hoch', kopf: {}, schriftfeld: false, grenzen: [0, 0, 4000, 300], extras: [], eineSeite: true });
  assert.equal(eine.seiten.length, 1);
});

// ------------------------------------------------------------ PDF
test('PDF: Seitengröße in pt, Seitenzahl, Querverweistabelle', async () => {
  const pdf = new PdfDokument({ titel: 'Probe' });
  pdf.neueSeite(...seitenGroessePt('A4', 'hoch')); pdf.neueSeite(...seitenGroessePt('A3', 'quer'));
  const b = await pdf.bytes();
  const r = pruefePdf(b);
  assert.ok(r.ok, r.fehler.join('; '));
  const s = latin(b);
  assert.match(s, /\/MediaBox \[0 0 595\.27\d* 841\.89\d*\]/);
  assert.match(s, /\/MediaBox \[0 0 1190\.55\d* 841\.89\d*\]/);
  assert.match(s, /\/Count 2/);
  assert.match(s, /^%PDF-1\.\d/);
  assert.match(s, /startxref\s+\d+\s+%%EOF\s*$/);
});

test('PDF: Textkodierung – µ, ä in WinAnsi, Griechisch über Symbol, Indizes tiefer', () => {
  const l = textLaeufe('10 µF Ω φ τ');
  const helv = l.filter((x) => x.art === 'helv').flatMap((x) => [...x.bytes]);
  const sym = l.filter((x) => x.art === 'sym').flatMap((x) => [...x.bytes]);
  assert.ok(helv.includes(0xb5), 'µ als WinAnsi 0xB5');
  assert.deepEqual(sym, [0x57, 0x6a, 0x74], 'Ω φ τ in der Symbol-Schrift');
  assert.ok(textLaeufe('ä')[0].bytes[0] === 0xe4);
  const st = formelStuecke('X_L = U_{R1}');
  assert.ok(st.some((x) => x.text === 'L' && x.lage < 0) && st.some((x) => x.text === 'R1' && x.lage < 0));
  assert.ok(textLaeufe('U₁').some((x) => x.tief));
  assert.ok(textLaeufe('A̅').some((x) => x.strich), 'Überstrich als Linie');
});

test('PDF: Textbefehle nutzen Helvetica und Symbol, Umbruch hält die Breite', async () => {
  const pdf = new PdfDokument({});
  pdf.neueSeite(210, 297);
  const r = pdfText(pdf, 'R = 220 Ω', 10, 10, { gr: 10 });
  const t = [r.befehle].flat().join('\n');
  assert.match(t, /\/F\d 1 Tf/);
  assert.match(t, /\(W\) Tj/);
  const z = umbrechen('Ein ziemlich langer Satz, der sicher umgebrochen werden muss, damit er passt.', 40, 10);
  assert.ok(z.length >= 2);
});

test('SVG → PDF: Pfadbefehle (M L H V Q C A Z, relativ) und Transform ohne NaN', () => {
  const p = liesPfad('M0 0 L10 0 H20 V10 q5 5 10 0 C30 0 40 10 50 10 A10 10 0 0 1 70 10 z m5 5 l1 1');
  assert.ok(p.length > 5);
  assert.ok(p.flat(3).every((v) => typeof v !== 'number' || Number.isFinite(v)));
  const pdf = new PdfDokument({});
  const ops = svgZuPdf(pdf, '<g transform="translate(10 20) rotate(90)"><line x1="0" y1="0" x2="5" y2="0"/><circle cx="0" cy="0" r="3"/><path d="M0 0 A5 5 0 1 0 10 0"/><text x="1" y="2">R1</text></g>', EINS, {});
  const t = Array.isArray(ops) ? ops.join('\n') : String(ops);
  assert.ok(!/NaN|undefined/.test(t));
  assert.match(t, / c\b/); assert.match(t, / l\b/);
  assert.ok(!/NaN/.test(svgFlach('<rect x="1" y="1" width="3" height="2" class="fl"/>', {})));
});

test('Blatt: Beispiel als PDF in vier Formaten, gültig, eine Seite, Schriftfeld; SVG-Seite in mm', async () => {
  const b = bereiche.find((x) => x.id === 'f2').beispiele.find((x) => x.id === 'stern-dreieck');
  const q = { s: structuredClone(b.schaltung), sim: null, titel: 'Stern-Dreieck', text: 'R = 30 Ω', steckbrief: b.steckbrief, tabelle: null, diagramme: [] };
  for (const [p, l, w, h] of [['A4', 'hoch', 595.27, 841.89], ['A4', 'quer', 841.89, 595.27], ['A3', 'hoch', 841.89, 1190.55], ['A3', 'quer', 1190.55, 841.89]]) {
    const pdf = new PdfDokument({ titel: 'x' });
    const bl = planeBlatt(q, { papier: p, lage: l, titel: true, schriftfeld: true, sfName: 'Muster', steckbrief: true, werte: true, sw: true });
    blattInsPdf(pdf, bl, {});
    const bytes = await pdf.bytes();
    const r = pruefePdf(bytes);
    assert.ok(r.ok, `${p} ${l}: ${r.fehler.join('; ')}`);
    const s = latin(bytes);
    assert.ok(s.includes(`/MediaBox [0 0 ${w}`), `${p} ${l} MediaBox`);
    assert.match(s, /\/Count 1\b/);
    assert.match(s, /\/BaseFont \/Symbol/);
  }
  const svg = blattAlsSvg(planeBlatt(q, { papier: 'A3', lage: 'quer', titel: true, schriftfeld: true }));
  assert.match(svg[0], /width="420mm" height="297mm"/);
});

// ------------------------------------------------------------ Dateien
const probe = () => ({ format: 'wbe', version: 1, titel: 'Probe Ω', beschreibung: 'Text',
  bauteile: [{ id: 'b1', typ: 'R', x: 100, y: 100, dreh: 90, name: 'R1', p: { R: 220 }, z: { laufzustand: 1 } }, { id: 'b2', typ: 'UQ', x: 0, y: 100, dreh: 0, name: 'G1', p: { U: 12 }, z: {} }],
  draehte: [{ id: 'd1', punkte: [[0, 60], [100, 60]] }] });

test('Datei: Rundlauf schreiben → lesen erhält Schaltung, Kanäle, Betriebsart, Exporteinstellungen; ohne b.z', () => {
  const s = probe();
  const text = JSON.stringify(schreibeDatei({ s, oszi: [{ bid: 'b1', groesse: 'u' }], zeiger: [{ bid: 'b2', groesse: 'i' }], sim: { modus: 'wechsel', fenster: 0.04 }, exportEinst: { papier: 'A3' } }));
  assert.ok(!text.includes('laufzustand'));
  const d = liesDatei(text, katalog);
  assert.equal(d.s.titel, 'Probe Ω'); assert.equal(d.s.beschreibung, 'Text');
  assert.equal(d.s.bauteile.length, 2); assert.equal(d.s.bauteile[0].dreh, 90); assert.deepEqual(d.s.bauteile[0].p, { R: 220 });
  assert.deepEqual(d.s.draehte[0].punkte, [[0, 60], [100, 60]]);
  assert.deepEqual(d.oszi, [{ name: 'R1', groesse: 'u' }]); assert.deepEqual(d.zeiger, [{ name: 'G1', groesse: 'i' }]);
  assert.equal(d.sim.modus, 'wechsel'); assert.equal(d.export.papier, 'A3');
  assert.deepEqual(d.unbekannt, katalog.R && katalog.UQ ? [] : d.unbekannt);
});

test('Datei: kaputt, leer, fremd, Bauteiltyp nicht im Katalog, ältere Datei', () => {
  assert.throws(() => liesDatei('{kaputt'), (e) => e instanceof DateiFehler && e.art === 'json');
  assert.throws(() => liesDatei('   '), (e) => e instanceof DateiFehler && e.art === 'leer');
  assert.throws(() => liesDatei('{"format":"anders","x":1}'), (e) => e instanceof DateiFehler && e.art === 'fremd');
  assert.throws(() => liesDatei('[1,2]'), (e) => e instanceof DateiFehler && e.art === 'fremd');
  const s = probe(); s.bauteile.push({ id: 'b9', typ: 'GIBTSNICHT', x: 0, y: 0 });
  assert.deepEqual(liesDatei(JSON.stringify(s), katalog).unbekannt, ['GIBTSNICHT']);
  const alt = { format: 'wbe', bauteile: [{ typ: 'R', x: '20', y: 40 }], draehte: [{ punkte: [[0, 0]] }] };      // ohne Version, ids, Drehung
  const d = liesDatei(JSON.stringify(alt), katalog);
  assert.equal(d.s.bauteile[0].id, 'b1'); assert.equal(d.s.bauteile[0].x, 20); assert.equal(d.s.draehte.length, 0);
  assert.deepEqual(d.oszi, []); assert.equal(d.export, null);
});

test('Datei: Sammeldatei, Meine Schaltungen, Zuletzt (max. 10), Favoriten', () => {
  const sp = speicher();
  const id = legeEigene('Eins', schreibeDatei({ s: probe() }), null, sp);
  legeEigene('Zwei', schreibeDatei({ s: probe() }), null, sp);
  assert.equal(eigene(sp).length, 2);
  benenneEigene(id, 'Erste', sp);
  assert.ok(eigene(sp).some((e) => e.name === 'Erste'));
  const sammel = JSON.stringify(sammelDatei(sp));
  const l = liesSammlung(sammel, katalog);
  assert.equal(l.length, 2);
  const sp2 = speicher();
  importiereEigene(l, sp2);
  assert.equal(eigene(sp2).length, 2);
  loescheEigene(id, sp);
  assert.equal(eigene(sp).length, 1);
  for (let i = 0; i < 14; i++) merkeZuletzt({ name: 'N' + i, daten: { i } }, sp);
  assert.equal(zuletzt(sp).length, ZULETZT_MAX);
  assert.equal(zuletzt(sp)[0].name, 'N13');
  schalteFavorit('f4/rc-reihe', sp); assert.ok(favoriten(sp).has('f4/rc-reihe'));
  schalteFavorit('f4/rc-reihe', sp); assert.ok(!favoriten(sp).has('f4/rc-reihe'));
});

test('Ablauf: Schritte nach Zeit, Bauteil über den Namen', () => {
  const b = bereiche.flatMap((x) => x.beispiele).find((x) => x.ablauf?.length);
  assert.ok(b, 'mindestens ein Beispiel mit Ablauf');
  const plan = ablaufPlan([...b.ablauf].reverse(), b.schaltung);
  for (let i = 1; i < plan.length; i++) assert.ok(plan[i - 1].t <= plan[i].t);
  assert.ok(plan.every((a) => a.bid));
});
