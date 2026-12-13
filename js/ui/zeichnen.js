// SVG-Text der Schaltung (Bauteile, Drähte, Verbindungspunkte, Beschriftung). Kein DOM – auch für Export und Druck.
import { fmt, lies } from '../core/einheit.js';
import { pinLage, drehe } from '../core/schaltung.js';
import { zeile } from './messwerte.js';
import { weltBox, verbindungspunkte } from './geometrie.js';
import { schuetze } from './formel.js';

// Wert, der neben dem Zeichen steht: erster Zahlenparameter mit Einheit (bei Quellen zusätzlich die Frequenz).
// Ein Bauteil kann das mit `wert: false` (kein Wert, z. B. wenn das Zeichen die Angabe schon trägt) oder
// `wert(b, sprache) → Text` selbst bestimmen.
export function wertText(b, def, sprache = 'de') {
  if (def.wert === false) return '';
  if (typeof def.wert === 'function') { try { return String(def.wert(b, sprache) ?? ''); } catch { return ''; } }
  const zahl = (def.param ?? []).filter((p) => (p.art ?? 'zahl') === 'zahl' && p.einheit && p.einheit !== '°');
  if (!zahl.length) return '';
  // Einheiten wie 1/s bekommen keinen Vorsatz („500 m1/s“ wäre unlesbar), sondern die Zahl selbst
  const ohneVorsatz = (x, e) => { const t = String(Number(x.toPrecision(3))); return (sprache === 'en' ? t : t.replace('.', ',')) + ' ' + e; };
  const v = (p) => { const x = b.p?.[p.id] ?? p.std; return /^\d/.test(p.einheit) && Number.isFinite(x) && Math.abs(x) >= 1e-3 && Math.abs(x) < 1e6 ? ohneVorsatz(x, p.einheit) : fmt(x, p.einheit, 3, sprache); };
  let s = v(zahl[0]);
  const f = zahl.find((p) => p.id === 'f' && p !== zahl[0]);
  if (def.quelle && f) s += ' · ' + v(f);
  return s;
}

function transform(b) {
  let t = `translate(${b.x} ${b.y})`;
  if (b.dreh) t += ` rotate(${b.dreh})`;
  if (b.spiegel) t += ' scale(-1 1)';
  return t;
}

// Texte im Zeichen (Klasse „tx“) bleiben bei gedrehten und gespiegelten Bauteilen aufrecht und lesbar:
// Gegendrehung um die Textmitte; der Textanker folgt der Richtung, in die der Text im Zeichen läuft.
export function aufrecht(inhalt, b) {
  const dreh = (((b.dreh ?? 0) % 360) + 360) % 360, sp = !!b.spiegel;
  if (!dreh && !sp) return inhalt;
  const [dx] = drehe(1, 0, dreh, sp);
  return inhalt.replace(/<text\b([^>]*)>/g, (m, attr) => {
    if (!/class="[^"]*\btx\b/.test(attr)) return m;
    const zahl = (re, std) => { const v = attr.match(re); return v ? +v[1] : std; };
    const x = zahl(/\sx="([-\d.e]+)"/, 0), y = zahl(/\sy="([-\d.e]+)"/, 0), gr = zahl(/font-size="([\d.]+)"/, 11), cy = +(y - gr * 0.35).toFixed(2);
    const anker = attr.match(/text-anchor="(\w+)"/)?.[1] ?? 'start';
    const neu = Math.abs(dx) < 0.5 ? 'middle' : dx < 0 && anker !== 'middle' ? (anker === 'end' ? 'start' : 'end') : anker;
    let a = attr.replace(/\stransform="[^"]*"/, '');
    a = /text-anchor=/.test(a) ? a.replace(/text-anchor="\w+"/, `text-anchor="${neu}"`) : a + ` text-anchor="${neu}"`;
    return `<text${a} transform="translate(${x} ${cy})${sp ? ' scale(-1 1)' : ''}${dreh ? ` rotate(${-dreh})` : ''} translate(${-x} ${-cy})">`;
  });
}

// ------------------------------------------------------------ Beschriftung (Name, Wert, Anzeige)
// Die Lage wird je Bauteil aus mehreren Vorschlägen gewählt: frei von Drähten, Nachbarzeichen und schon gesetzten
// Beschriftungen; bei Gleichstand gilt die übliche Lage (waagrechte Zeichen oben/unten, senkrechte rechts).
export function textBreite(s, gr, fett = false) {
  let w = 0;
  for (const c of String(s)) w += /[il1.,:;·'|!()\[\] ]/.test(c) ? 0.3 : /[mwMWΩµ%]/.test(c) ? 0.86 : /[A-ZÄÖÜ0-9]/.test(c) ? 0.64 : 0.55;
  return w * gr * (fett ? 1.06 : 1);
}
const VORZUG = { breit: ['ou', 'oben', 'unten', 'ro', 'ru', 'lo', 'lu', 'rechts', 'links'], hoch: ['rechts', 'links', 'ro', 'ru', 'lo', 'lu', 'oben', 'unten', 'ou'] };

// Zeilen an einem Vorschlag ausrichten → [{x, y (Grundlinie), anker, r:[x1,y1,x2,y2]}]
function lageZeilen(art, bx, zeilen, gr) {
  const lh = gr * 1.18, n = zeilen.length, cx = (bx[0] + bx[2]) / 2, cy = (bx[1] + bx[3]) / 2, ab = gr * 0.45;
  const oben = bx[1] - ab, unten = bx[3] + gr * 0.95 + ab * 0.3;
  const r = [];
  const setze = (k, x, y, anker) => { const w = zeilen[k].w, x1 = anker === 'start' ? x : anker === 'end' ? x - w : x - w / 2; r.push({ x, y, anker, r: [x1 - 2, y - gr * 0.86, x1 + w + 2, y + gr * 0.3] }); };
  for (let k = 0; k < n; k++) {
    switch (art) {
      case 'ou': if (k === 0) setze(k, cx, oben, 'middle'); else setze(k, cx, unten + (k - 1) * lh, 'middle'); break;
      case 'oben': setze(k, cx, oben - (n - 1 - k) * lh, 'middle'); break;
      case 'unten': setze(k, cx, unten + k * lh, 'middle'); break;
      case 'rechts': setze(k, bx[2] + ab, cy + gr * 0.35 + (k - (n - 1) / 2) * lh, 'start'); break;
      case 'links': setze(k, bx[0] - ab, cy + gr * 0.35 + (k - (n - 1) / 2) * lh, 'end'); break;
      case 'ro': setze(k, bx[2] + 2, bx[1] - gr * 0.3 - (n - 1 - k) * lh, 'start'); break;
      case 'lo': setze(k, bx[0] - 2, bx[1] - gr * 0.3 - (n - 1 - k) * lh, 'end'); break;
      case 'ru': setze(k, bx[2] + 2, bx[3] + gr * 0.95 + k * lh, 'start'); break;
      case 'lu': setze(k, bx[0] - 2, bx[3] + gr * 0.95 + k * lh, 'end'); break;
      default:
    }
  }
  return r;
}
const schneidet = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

// Hindernisse der Schaltung: Drahtabschnitte und Zeichenumrisse
function hindernisse(s, katalog) {
  const seg = [], boxen = new Map();
  for (const d of s.draehte ?? []) for (let k = 1; k < d.punkte.length; k++) {
    const [a, b] = [d.punkte[k - 1], d.punkte[k]];
    seg.push([Math.min(a[0], b[0]) - 1.5, Math.min(a[1], b[1]) - 1.5, Math.max(a[0], b[0]) + 1.5, Math.max(a[1], b[1]) + 1.5]);
  }
  for (const b of s.bauteile) { const def = katalog[b.typ]; if (def) boxen.set(b.id, weltBox(b, def)); }
  return { seg, boxen, belegt: [] };
}

function beschriftung(b, def, bx, zeilen, gr, hin) {
  zeilen = zeilen.filter(Boolean);
  if (!zeilen.length) return { svg: '', rahmen: null };
  // Lage aus den Anschlüssen: liegen sie übereinander (senkrechtes Zeichen), steht die Schrift bevorzugt rechts daneben
  const pl = pinLage(b, def);
  let breit = bx[2] - bx[0] >= bx[3] - bx[1];
  if (pl.length >= 2) { const xs = pl.map((p) => p.x), ys = pl.map((p) => p.y); breit = Math.max(...xs) - Math.min(...xs) >= Math.max(...ys) - Math.min(...ys); }
  const vorschlaege = VORZUG[breit ? 'breit' : 'hoch'];
  let best = null;
  vorschlaege.forEach((art, rang) => {
    if (art === 'ou' && zeilen.length < 2) return;
    const lage = lageZeilen(art, bx, zeilen, gr);
    let wert = rang * 0.6;
    for (const { r } of lage) {
      // Drähte: darauf schwer, knapp daneben leicht (Schrift eingeklemmt zwischen Leitern)
      const nah = [r[0] - gr * 0.3, r[1] - gr * 0.3, r[2] + gr * 0.3, r[3] + gr * 0.3];
      for (const q of hin.seg) if (schneidet(r, q)) wert += 10; else if (schneidet(nah, q)) wert += 3;
      for (const [id, q] of hin.boxen) if (schneidet(r, q)) wert += id === b.id ? 14 : 10;
      for (const q of hin.belegt) if (schneidet(r, q)) wert += 9;
    }
    if (!best || wert < best.wert) best = { wert, lage };
  });
  let svg = '', rahmen = null;
  best.lage.forEach((l, k) => {
    const z = zeilen[k];
    svg += `<text class="bez ${z.kl}" x="${+l.x.toFixed(1)}" y="${+l.y.toFixed(1)}" text-anchor="${l.anker}">${schuetze(z.text)}</text>`;
    hin.belegt.push(l.r);
    rahmen = rahmen ? [Math.min(rahmen[0], l.r[0]), Math.min(rahmen[1], l.r[1]), Math.max(rahmen[2], l.r[2]), Math.max(rahmen[3], l.r[3])] : [...l.r];
  });
  return { svg, rahmen };
}

// Sehr kleine Anzeigen (Rechenrest, z. B. „0,00 pA“) als 0: Betrag unter 1e-9 der größten gleichartigen Größe
const EINHEIT_GROESSE = { V: 'U', A: 'I', W: 'P', var: 'Q', VA: 'S' };
const VORSATZ = { '': 1, a: 1e-18, f: 1e-15, p: 1e-12, n: 1e-9, µ: 1e-6, u: 1e-6, m: 1e-3, k: 1e3, M: 1e6, G: 1e9 };
const zwischen = new WeakMap();        // je Simulation: zuletzt berechnete Größtwerte (je Zeitpunkt nur einmal rechnen)
export function groesstwerte(sim, s, katalog) {
  const m = { U: 0, I: 0, P: 0, Q: 0, S: 0 };
  if (!sim) return m;
  const z = zwischen.get(sim);
  if (z && z.t === sim.t && z.s === s && z.n === s.bauteile.length) return z.m;
  zwischen.set(sim, { t: sim.t, s, n: s.bauteile.length, m });
  for (const b of s.bauteile) {
    const def = katalog[b.typ]; let z = null; try { z = zeile(sim, b, def); } catch { z = null; }
    if (z) for (const k in m) if (typeof z[k] === 'number' && Number.isFinite(z[k])) m[k] = Math.max(m[k], Math.abs(z[k]));
  }
  // Grundelemente zusammengesetzter Bauteile (z. B. Stränge einer Sternlast) zählen mit
  const hoch = (k, v) => { if (typeof v === 'number' && Number.isFinite(v)) m[k] = Math.max(m[k], Math.abs(v)); };
  for (const id of Object.keys(sim.erg?.el ?? {})) {
    if (!id.includes('.')) continue;
    let w = null; try { w = sim.wert(id); } catch { w = null; }
    if (w) { hoch('U', w.u); hoch('I', w.i); }
  }
  return m;
}
export const istRest = (wert, groesster) => Math.abs(wert) > 0 && groesster > 0 && Math.abs(wert) < groesster * 1e-9;
export function anzeigeOhneRest(text, max, sprache = 'de') {
  const m = String(text).match(/^\s*(-?[\d.,]+(?:e-?\d+)?)\s*([afpnµumkMG]?)(V|A|W|var|VA)\s*$/);
  if (!m) return text;
  const g = EINHEIT_GROESSE[m[3]], v = lies(m[1]) * VORSATZ[m[2]];
  // gerundet null („0,00 pA“) oder winziger Rest gegenüber der größten Größe gleicher Art
  return Number.isFinite(v) && (v === 0 || istRest(v, max?.[g] ?? 0)) ? fmt(0, m[3], 3, sprache) : text;
}

// opt: { sim, sprache, ohneWerte:bool (keine Werte/Anzeigen neben den Zeichen), auswahl:Set, aktivB:Set(bid), aktivD:Set(did), farbeD:Map(did→Farbe), offen:Set('bid.pin'), pins:bool, exportiert:bool }
export function schaltungSvg(s, katalog, opt = {}) {
  const { sim = null, sprache = 'de', auswahl = new Set(), aktivB = new Set(), aktivD = new Set(), farbeD = new Map(), offen = new Set() } = opt;
  let draehte = '', bauteile = '', punkte = '', pins = '';
  const gr = opt.schrift ?? 13, hin = hindernisse(s, katalog), max = sim ? groesstwerte(sim, s, katalog) : null;
  let rahmen = null;
  for (const d of s.draehte ?? []) {
    const pts = d.punkte.map((p) => p.join(',')).join(' ');
    const kl = 'draht' + (auswahl.has(d.id) ? ' gewaehlt' : '') + (aktivD.has(d.id) ? ' aktiv' : '');
    const farbe = farbeD.get(d.id);
    draehte += `<g data-draht="${d.id}">` + (opt.exportiert ? '' : `<polyline class="draht-treffer" points="${pts}"/>`)
      + `<polyline class="${kl}" points="${pts}"${farbe ? ` style="stroke:${farbe}"` : ''}/></g>`;
  }
  for (const b of s.bauteile) {
    const def = katalog[b.typ];
    if (!def) { bauteile += `<g class="bt unbekannt" data-id="${b.id}"><rect x="${b.x - 20}" y="${b.y - 20}" width="40" height="40" class="treffer"/><text x="${b.x}" y="${b.y + 4}" text-anchor="middle" class="bez">?</text></g>`; continue; }
    let inhalt = '';
    try { inhalt = aufrecht(def.zeichne(b, sim ? { w: sim.wert(b.id), sim } : null) ?? '', b); } catch { inhalt = ''; }
    const box = def.box ?? [-20, -20, 20, 20], bx = weltBox(b, def);
    const kl = 'bt' + (auswahl.has(b.id) ? ' gewaehlt' : '') + (aktivB.has(b.id) ? ' aktiv' : '') + (def.bedien ? ' bedienbar' : '') + (def.deko ? ' deko' : '');
    const zeilen = [];
    if (!def.ohneName && b.name) zeilen.push({ text: b.name, kl: 'name', w: textBreite(b.name, gr, true) });
    if (opt.ohneWerte) { /* nur Namen */ } else if (sim && def.anzeige) {
      let a = ''; try { a = anzeigeOhneRest(def.anzeige(b, sim, sprache) ?? '', max, sprache); } catch { a = ''; }
      // Breite mit mindestens acht Zeichen schätzen, damit die Lage beim Wechsel der Ziffern nicht springt
      if (a) zeilen.push({ text: a, kl: 'anzeige', w: Math.max(textBreite(a, gr, true), textBreite('00,00 mA', gr, true)) });
    } else if (!def.messgeraet && !def.deko) { const w = wertText(b, def, sprache); if (w) zeilen.push({ text: w, kl: 'wert', w: textBreite(w, gr) }); }
    const bez = beschriftung(b, def, bx, zeilen, gr, hin);
    if (bez.rahmen) rahmen = rahmen ? [Math.min(rahmen[0], bez.rahmen[0]), Math.min(rahmen[1], bez.rahmen[1]), Math.max(rahmen[2], bez.rahmen[2]), Math.max(rahmen[3], bez.rahmen[3])] : bez.rahmen;
    const pad = 6;
    bauteile += `<g class="${kl}" data-id="${b.id}"><g class="zeichen" transform="${transform(b)}">`
      + (opt.exportiert ? '' : `<rect class="treffer" x="${box[0] - pad}" y="${box[1] - pad}" width="${box[2] - box[0] + 2 * pad}" height="${box[3] - box[1] + 2 * pad}"/>`)
      + inhalt + `</g>${bez.svg}</g>`;
    if (opt.pins) for (const p of pinLage(b, def)) pins += `<circle class="pin${offen.has(b.id + '.' + p.id) ? ' offen' : ''}" cx="${p.x}" cy="${p.y}" r="${offen.has(b.id + '.' + p.id) ? 4 : 2.5}"/>`;
  }
  for (const [x, y] of verbindungspunkte(s, katalog)) punkte += `<circle class="knoten" cx="${x}" cy="${y}" r="4"/>`;
  return { draehte, bauteile, punkte, pins, rahmen };   // rahmen: Umriss aller Beschriftungen (für Einpassen und Export)
}

// Eigenständige SVG-Datei (feste Farben, ohne Treffer- und Auswahlflächen)
export function svgDatei(s, katalog, grenzen, opt = {}) {
  const [x1, y1, x2, y2] = grenzen, w = x2 - x1, h = y2 - y1;
  const teile = schaltungSvg(s, katalog, { ...opt, exportiert: true, auswahl: new Set() });
  const farbe = opt.farbe ?? '#000', grund = opt.grund ?? '#fff';
  const stil = `svg{color:${farbe}}line,rect,circle,path,polyline,polygon,ellipse{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}`
    + `.fl{fill:currentColor}.tx,text{fill:currentColor;stroke:none;font-family:Helvetica,Arial,sans-serif}.bez{font-size:13px;paint-order:stroke;stroke:${grund};stroke-width:3px;stroke-linejoin:round}.name{font-weight:600}.anzeige{font-weight:700}`
    + `.knoten{fill:currentColor;stroke:none}.draht{stroke-width:2}.leucht{fill:rgba(255,200,0,calc(var(--hell,0)))}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x1} ${y1} ${w} ${h}" width="${w}" height="${h}">`
    + `<style>${stil}</style><rect x="${x1}" y="${y1}" width="${w}" height="${h}" style="fill:${grund};stroke:none"/>`
    + `<g>${teile.draehte}</g><g>${teile.bauteile}</g><g>${teile.punkte}</g></svg>`;
}
