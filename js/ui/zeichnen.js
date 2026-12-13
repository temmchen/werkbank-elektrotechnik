// SVG-Text der Schaltung (Bauteile, Drähte, Verbindungspunkte, Beschriftung). Kein DOM – auch für Export und Druck.
import { fmt } from '../core/einheit.js';
import { pinLage } from '../core/schaltung.js';
import { weltBox, verbindungspunkte } from './geometrie.js';
import { schuetze } from './formel.js';

// Wert, der neben dem Zeichen steht: erster Zahlenparameter mit Einheit (bei Quellen zusätzlich die Frequenz)
export function wertText(b, def, sprache = 'de') {
  const zahl = (def.param ?? []).filter((p) => (p.art ?? 'zahl') === 'zahl' && p.einheit && p.einheit !== '°');
  if (!zahl.length) return '';
  const v = (p) => fmt(b.p?.[p.id] ?? p.std, p.einheit, 3, sprache);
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

// Beschriftung: waagrechte Zeichen oben/unten, senkrechte rechts daneben
function beschriftung(b, def, bx, zeilen) {
  if (!zeilen.length) return '';
  // Lage aus den Anschlüssen: liegen sie übereinander (senkrechtes Zeichen), steht die Schrift rechts daneben
  const pl = pinLage(b, def);
  let breit = bx[2] - bx[0] >= bx[3] - bx[1];
  if (pl.length >= 2) { const xs = pl.map((p) => p.x), ys = pl.map((p) => p.y); breit = Math.max(...xs) - Math.min(...xs) >= Math.max(...ys) - Math.min(...ys); }
  let r = '';
  if (breit) {
    const cx = (bx[0] + bx[2]) / 2;
    if (zeilen[0]) r += `<text class="bez name" x="${cx}" y="${bx[1] - 6}" text-anchor="middle">${zeilen[0].text}</text>`;
    zeilen.slice(1).forEach((z, k) => { r += `<text class="bez ${z.kl}" x="${cx}" y="${bx[3] + 15 + k * 15}" text-anchor="middle">${z.text}</text>`; });
  } else {
    const x = bx[2] + 6, cy = (bx[1] + bx[3]) / 2, n = zeilen.filter(Boolean).length;
    zeilen.filter(Boolean).forEach((z, k) => { r += `<text class="bez ${z.kl}" x="${x}" y="${cy + 4 + (k - (n - 1) / 2) * 15}" text-anchor="start">${z.text}</text>`; });
  }
  return r;
}

// opt: { sim, sprache, auswahl:Set, aktivB:Set(bid), aktivD:Set(did), farbeD:Map(did→Farbe), offen:Set('bid.pin'), pins:bool, exportiert:bool }
export function schaltungSvg(s, katalog, opt = {}) {
  const { sim = null, sprache = 'de', auswahl = new Set(), aktivB = new Set(), aktivD = new Set(), farbeD = new Map(), offen = new Set() } = opt;
  let draehte = '', bauteile = '', punkte = '', pins = '';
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
    try { inhalt = def.zeichne(b, sim ? { w: sim.wert(b.id), sim } : null) ?? ''; } catch { inhalt = ''; }
    const box = def.box ?? [-20, -20, 20, 20], bx = weltBox(b, def);
    const kl = 'bt' + (auswahl.has(b.id) ? ' gewaehlt' : '') + (aktivB.has(b.id) ? ' aktiv' : '') + (def.bedien ? ' bedienbar' : '') + (def.deko ? ' deko' : '');
    const zeilen = [];
    zeilen.push(def.ohneName ? null : { text: schuetze(b.name ?? ''), kl: 'name' });
    if (sim && def.anzeige) {
      let a = ''; try { a = def.anzeige(b, sim, sprache) ?? ''; } catch { a = ''; }
      if (a) zeilen.push({ text: schuetze(a), kl: 'anzeige' });
    } else if (!def.messgeraet && !def.deko) { const w = wertText(b, def, sprache); if (w) zeilen.push({ text: schuetze(w), kl: 'wert' }); }
    const pad = 6;
    bauteile += `<g class="${kl}" data-id="${b.id}"><g class="zeichen" transform="${transform(b)}">`
      + (opt.exportiert ? '' : `<rect class="treffer" x="${box[0] - pad}" y="${box[1] - pad}" width="${box[2] - box[0] + 2 * pad}" height="${box[3] - box[1] + 2 * pad}"/>`)
      + inhalt + `</g>${beschriftung(b, def, bx, zeilen)}</g>`;
    if (opt.pins) for (const p of pinLage(b, def)) pins += `<circle class="pin${offen.has(b.id + '.' + p.id) ? ' offen' : ''}" cx="${p.x}" cy="${p.y}" r="${offen.has(b.id + '.' + p.id) ? 4 : 2.5}"/>`;
  }
  for (const [x, y] of verbindungspunkte(s, katalog)) punkte += `<circle class="knoten" cx="${x}" cy="${y}" r="4"/>`;
  return { draehte, bauteile, punkte, pins };
}

// Eigenständige SVG-Datei (feste Farben, ohne Treffer- und Auswahlflächen)
export function svgDatei(s, katalog, grenzen, opt = {}) {
  const [x1, y1, x2, y2] = grenzen, w = x2 - x1, h = y2 - y1;
  const teile = schaltungSvg(s, katalog, { ...opt, exportiert: true, auswahl: new Set() });
  const farbe = opt.farbe ?? '#000', grund = opt.grund ?? '#fff';
  const stil = `svg{color:${farbe}}line,rect,circle,path,polyline,polygon,ellipse{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}`
    + `.fl{fill:currentColor}.tx,text{fill:currentColor;stroke:none;font-family:Helvetica,Arial,sans-serif}.bez{font-size:13px}.name{font-weight:600}.anzeige{font-weight:700}`
    + `.knoten{fill:currentColor;stroke:none}.draht{stroke-width:2}.leucht{fill:rgba(255,200,0,calc(var(--hell,0)))}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x1} ${y1} ${w} ${h}" width="${w}" height="${h}">`
    + `<style>${stil}</style><rect x="${x1}" y="${y1}" width="${w}" height="${h}" style="fill:${grund};stroke:none"/>`
    + `<g>${teile.draehte}</g><g>${teile.bauteile}</g><g>${teile.punkte}</g></svg>`;
}
