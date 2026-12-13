// Bibliothek ohne DOM: Einträge aus den Beispielen aller Bereiche, Suche (mehrere Wörter = UND, Umlaute und Akzente
// egal, beide Sprachen), Filter (Bereich, Thema, Stufe, Favoriten, Bode-Diagramm), Sortierung, Gliederung Bereich → Thema.
// Beispiele ohne thema/stufe/stichworte sind erlaubt (Thema „Allgemein“, Stufe unbekannt).

/// Suchtext vereinheitlichen: klein, ohne Akzente, ß → ss, ä/ö/ü auch als ae/oe/ue geschrieben, Satzzeichen → Leerzeichen
export function normal(s) {
  return String(s ?? '').toLowerCase()
    .replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u')
    .replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[µμ]/g, 'u').replace(/[^a-z0-9ωΩπφτ]+/g, ' ').trim();
}
const beide = (o) => (o == null ? [] : typeof o === 'string' ? [o] : Object.values(o).filter((x) => typeof x === 'string'));
const sprachig = (o, sp) => (o == null ? '' : typeof o === 'string' ? o : o[sp] ?? o.de ?? '');

/// Einträge: [{ schluessel 'bereich/id', ber, bsp, nr (Reihenfolge), titel, thema, themaKey, stufe, bereichName, such }]
export function eintraege(bereiche, katalog, sprache = 'de', allgemein = { de: 'Allgemein', fr: 'Général' }) {
  const aus = [];
  let nr = 0;
  for (const ber of bereiche) {
    for (const bsp of ber.beispiele ?? []) {
      const themaObj = bsp.thema ?? allgemein;
      const teile = [...beide(bsp.titel), ...beide(bsp.text), ...beide(bsp.frage), ...beide(bsp.thema), ...(Array.isArray(bsp.stichworte) ? bsp.stichworte : []), ...beide(ber.name)];
      if (bsp.bode) teile.push('Bode', 'Bode-Diagramm', 'Frequenzgang', 'Ortskurve', 'Nyquist', 'diagramme de Bode', 'réponse en fréquence');
      for (const b of bsp.schaltung?.bauteile ?? []) {
        const def = katalog[b.typ];
        teile.push(b.name ?? '', b.typ, ...beide(def?.name));
      }
      aus.push({
        schluessel: `${ber.id}/${bsp.id}`, ber, bsp, nr: nr++,
        titel: sprachig(bsp.titel, sprache) || bsp.id, thema: sprachig(themaObj, sprache), themaKey: normal(sprachig(themaObj, 'de')) || 'allgemein',
        stufe: [1, 2, 3].includes(bsp.stufe) ? bsp.stufe : null, bereichName: sprachig(ber.name, sprache), bode: !!bsp.bode,
        such: ' ' + normal(teile.join(' ')) + ' ',
      });
    }
  }
  return aus;
}

/// Suchwörter (UND). Ein Wort passt, wenn es im Suchtext vorkommt (auch mitten in zusammengesetzten Wörtern:
/// „schutz“ findet „Wendeschütz“); kurze Wörter bis drei Zeichen (z. B. „rc“, „rl“) nur am Wortanfang.
export function passt(e, frage) {
  const w = normal(frage).split(' ').filter(Boolean);
  return w.every((x) => (x.length <= 3 ? e.such.includes(' ' + x) : e.such.includes(x)));
}

/// filter: { frage, bereich, thema (themaKey), stufen: Set|Array, nurFavoriten, favoriten: Set, nurBode }
export function filtere(liste, f = {}) {
  const stufen = new Set(f.stufen ?? []);
  return liste.filter((e) => (!f.frage || passt(e, f.frage))
    && (!f.bereich || e.ber.id === f.bereich)
    && (!f.thema || e.themaKey === f.thema)
    && (!stufen.size || stufen.has(e.stufe))
    && (!f.nurFavoriten || f.favoriten?.has(e.schluessel))
    && (!f.nurBode || e.bode));
}

/// sortierung: 'reihe' (Reihenfolge der Bibliothek) | 'name'
export function sortiere(liste, art = 'reihe', sprache = 'de') {
  const l = [...liste];
  if (art === 'name') l.sort((a, b) => a.titel.localeCompare(b.titel, sprache, { sensitivity: 'base', numeric: true }));
  else l.sort((a, b) => a.nr - b.nr);
  return l;
}

/// Gliederung mit Zählern: [{ id, name, zahl, themen: [{ key, name, zahl }] }] in der Reihenfolge der Bibliothek
export function gliedere(liste) {
  const ber = new Map();
  for (const e of [...liste].sort((a, b) => a.nr - b.nr)) {
    if (!ber.has(e.ber.id)) ber.set(e.ber.id, { id: e.ber.id, name: e.bereichName, zahl: 0, themen: new Map() });
    const g = ber.get(e.ber.id); g.zahl++;
    if (!g.themen.has(e.themaKey)) g.themen.set(e.themaKey, { key: e.themaKey, name: e.thema, zahl: 0 });
    g.themen.get(e.themaKey).zahl++;
  }
  return [...ber.values()].map((g) => ({ ...g, themen: [...g.themen.values()] }));
}

/// Bauteile einer Schaltung zusammengefasst: [{ name (Bauteilart), namen: ['R1', 'R2'] }]
export function bauteilListe(s, katalog, sprache = 'de') {
  const m = new Map();
  for (const b of s?.bauteile ?? []) {
    const def = katalog[b.typ];
    if (def?.masse || def?.deko) continue;
    const art = sprachig(def?.name, sprache) || b.typ;
    if (!m.has(art)) m.set(art, []);
    if (b.name && !def?.ohneName) m.get(art).push(b.name);
  }
  return [...m].map(([name, namen]) => ({ name, namen }));
}
