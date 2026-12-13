// Schaltung (.wbe) → Verbindungen → Netzliste. Kein DOM.
// Schaltung: { format:'wbe', version:1, titel, bauteile:[{id,typ,x,y,dreh,spiegel,name,p:{},z:{}}], draehte:[{id,punkte:[[x,y],...]}] }

export function drehe(x, y, dreh = 0, spiegel = false) {
  if (spiegel) x = -x;
  switch (((dreh % 360) + 360) % 360) { case 90: return [-y, x]; case 180: return [-x, -y]; case 270: return [y, -x]; default: return [x, y]; }
}
export function pinLage(b, def) {
  return def.pins.map((p) => { const [x, y] = drehe(p.x, p.y, b.dreh, b.spiegel); return { id: p.id, x: b.x + x, y: b.y + y, d: p.d ?? (def.netz ? 'a' : def.digital ? 'd' : 's') }; });
}
const aufStrecke = (p, a, b) => (b[0] - a[0]) * (p[1] - a[1]) === (b[1] - a[1]) * (p[0] - a[0])
  && p[0] >= Math.min(a[0], b[0]) && p[0] <= Math.max(a[0], b[0]) && p[1] >= Math.min(a[1], b[1]) && p[1] <= Math.max(a[1], b[1]);

// Liefert { gruppe: Map 'bid.pin' → Gruppennummer, art: ['a'|'d'|'s'|'-' je Gruppe], punkte: Map 'x,y' → Gruppe, zahl }
export function verbinde(s, katalog) {
  const idx = new Map(), eltern = [], pkt = [];
  const nr = (x, y) => { const k = x + ',' + y; let i = idx.get(k); if (i === undefined) { i = eltern.length; idx.set(k, i); eltern.push(i); pkt.push([x, y]); } return i; };
  const find = (i) => { while (eltern[i] !== i) { eltern[i] = eltern[eltern[i]]; i = eltern[i]; } return i; };
  const union = (a, b) => { a = find(a); b = find(b); if (a !== b) eltern[b] = a; };
  const pins = [];
  for (const b of s.bauteile) {
    const def = katalog[b.typ]; if (!def) continue;
    for (const p of pinLage(b, def)) pins.push({ key: b.id + '.' + p.id, i: nr(p.x, p.y), d: p.d });
  }
  for (const d of s.draehte ?? []) for (let k = 0; k < d.punkte.length; k++) { const i = nr(...d.punkte[k]); if (k) union(i, nr(...d.punkte[k - 1])); }
  const n0 = pkt.length;
  for (const d of s.draehte ?? []) for (let k = 1; k < d.punkte.length; k++) {
    const A = d.punkte[k - 1], B = d.punkte[k], ia = nr(...A);
    for (let i = 0; i < n0; i++) if (aufStrecke(pkt[i], A, B)) union(i, ia);
  }
  const num = new Map(), art = [];
  const g = (i) => { const r = find(i); if (!num.has(r)) { num.set(r, num.size); art.push('-'); } return num.get(r); };
  const gruppe = new Map();
  for (const p of pins) { const q = g(p.i); gruppe.set(p.key, q); if (art[q] === '-' || p.d === 'a') art[q] = p.d; }
  const punkte = new Map(); for (const [k, i] of idx) punkte.set(k, g(i));
  return { gruppe, art, punkte, zahl: num.size };
}

// Analoge Knotennummern: Bezug (0) = Masse-Bauteil, sonst Minuspol der ersten Quelle, sonst erster analoger Anschluss.
export function knotenplan(s, katalog, verb = verbinde(s, katalog)) {
  let bezug = null;
  const erste = (filter) => { for (const b of s.bauteile) { const def = katalog[b.typ]; if (def?.netz && filter(def)) return verb.gruppe.get(b.id + '.' + (def.bezugPin ?? def.pins[def.pins.length - 1].id)); } return null; };
  bezug = erste((d) => d.masse) ?? erste((d) => d.quelle) ?? erste(() => true);
  const nr = new Map(); if (bezug != null) nr.set(bezug, 0);
  // alle Masse-Bauteile liegen auf dem Bezug
  for (const b of s.bauteile) { const def = katalog[b.typ]; if (def?.masse) { const g = verb.gruppe.get(b.id + '.' + (def.bezugPin ?? def.pins[def.pins.length - 1].id)); if (g != null) nr.set(g, 0); } }
  const knoten = new Map();
  for (const [key, g] of verb.gruppe) {
    if (verb.art[g] !== 'a') continue;
    if (!nr.has(g)) nr.set(g, Math.max(0, ...nr.values()) + 1);
    knoten.set(key, nr.get(g));
  }
  const n = Math.max(0, ...nr.values()) + 1;
  return { knoten, n, verb, gruppeZuKnoten: nr };
}

// Netzliste aus den Bauteil-Definitionen. Das erste Grundelement ohne eigene id erhält die Bauteil-id (Hauptelement),
// weitere heißen 'bid.<id>' bzw. 'bid.<nr>'.
export function netzliste(s, katalog, plan = knotenplan(s, katalog)) {
  const el = []; let n = plan.n;
  for (const b of s.bauteile) {
    const def = katalog[b.typ]; if (!def?.netz) continue;
    b.p ??= {}; b.z ??= {};
    for (const pd of def.param ?? []) if (b.p[pd.id] === undefined) b.p[pd.id] = pd.std;
    const k = (pin) => { const v = plan.knoten.get(b.id + '.' + pin); if (v === undefined) throw new Error(`Anschluss ${b.typ}.${pin} fehlt`); return v; };
    k.intern = () => n++;                       // innerer Knoten; je Bauteil immer gleich viele anfordern (zustandsunabhängig)
    const prim = def.netz(b, k) ?? []; let haupt = false, nr = 0;
    for (const e of prim) {
      if (e.id === undefined && !haupt) { e.id = b.id; haupt = true; } else e.id = b.id + '.' + (e.id ?? ++nr);
      e.von = b.id; el.push(e);
    }
  }
  return { n, el };
}

let zaehler = 0;
export const neueId = (vor = 'b') => vor + Date.now().toString(36) + (zaehler++).toString(36);

// Nächster freier Name zu einem Kennbuchstaben (R1, R2, …)
export function freierName(s, kb) {
  let n = 1; const namen = new Set(s.bauteile.map((b) => b.name));
  while (namen.has(kb + n)) n++;
  return kb + n;
}
export function leer(titel = '') { return { format: 'wbe', version: 1, titel, bauteile: [], draehte: [] }; }
export function pruefeFormat(s) {
  if (!s || s.format !== 'wbe' || !Array.isArray(s.bauteile)) throw new Error('Keine Werkbank-Datei');
  s.draehte ??= []; for (const b of s.bauteile) { b.p ??= {}; b.z ??= {}; b.dreh ??= 0; }
  return s;
}
