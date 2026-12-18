// stick.mjs – baut die Stick-Fassung der Werkbank Elektrotechnik: EINE Datei stick/Werkbank-Elektrotechnik.html,
// die per Doppelklick (file://) ohne Internet, ohne Server, ohne Installation und ohne Anmeldung läuft.
// Browser laden von file:// keine Modul-Skripte; darum werden alle Module ab js/ui/app.js in ein klassisches
// <script> gebündelt, jedes in einer eigenen Funktion mit eigenem Namensraum. CSS steht inline (Verweise url(…) auf
// eigene Dateien als data:-URL), das Symbol als data:-URL; Manifest und Service Worker entfallen.
// Das Bündel setzt globalThis.__WERKBANK_STICK = true: js/zugang/tor.js gibt dann sofort frei (kein Netzaufruf,
// keine Anmeldemaske). Eigene Dateien, die die App per fetch lädt, stehen in globalThis.__WERKBANK_DATEN (Pfad →
// Text); derzeit lädt die Werkbank außer shared/zugang.json (entfällt auf dem Stick) nichts nach – Bibliothek,
// Steckbriefe und Texte sind Module und stehen damit schon im Bündel. Web Worker gibt es keine.
// Node ≥ 20, ohne fremde Pakete.
//   node werkzeug/stick.mjs                 prüfen: ist stick/Werkbank-Elektrotechnik.html aktuell? (Exit-Code 1, wenn nicht)
//   node werkzeug/stick.mjs --schreiben     stick/Werkbank-Elektrotechnik.html erzeugen
//   node werkzeug/stick.mjs --ziel <Ordner> zusätzlich nach <Ordner>/Werkbank Elektrotechnik/ kopieren
//                                           (Werkbank-Elektrotechnik.html, LIESMICH.txt mit CRLF und BOM)
//   --wurzel <Ordner>                       anderer Stand der App (Standard: der Ordner über werkzeug/)
//
// Umschreiben der Module (nur Anweisungen am Zeilenanfang, so wie der Code geschrieben ist):
//   import { a, b as c } from './x.js'   → const { a, b: c } = __hole('js/x.js');
//   import x from './x.js'               → const x = __hole('js/x.js').default;
//   import * as x from './x.js'          → const x = __hole('js/x.js');
//   import './x.js'                      → __hole('js/x.js');
//   import('./x.js')                     → Promise.resolve().then(() => __hole('js/x.js'))
//   import.meta.url                      → Adresse des Moduls relativ zur Seite (wie im Browser)
//   export function|class|const|let|var name …, export default …, export { a, b as c }
//                                        → Getter auf dem Namensraum (lebendige Bindung, auch für export let)
//   export { a, b as c } from './x.js'   → Import unter verborgenem Namen, Getter darauf
// Die Getter stehen vor den Importen eines Moduls; zusammen mit dem Hochziehen von Funktionen sind zirkuläre
// Importe von Funktionen damit sicher. Zirkuläre Importe von Konstanten lehnt das Werkzeug ab.
// Oberstes await ist nur im Einstiegsmodul erlaubt (es wird als async-Funktion ausgeführt).
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, readdirSync } from 'node:fs';
import { join, dirname, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const argumente = process.argv.slice(2);
const wert = (name) => { const i = argumente.indexOf(name); return i >= 0 ? argumente[i + 1] : null; };
const WURZEL = resolve(wert('--wurzel') || join(dirname(fileURLToPath(import.meta.url)), '..'));
const EINSTIEG = 'js/ui/app.js';
const NAME = 'Werkbank-Elektrotechnik.html';
const ZIEL_HTML = 'stick/' + NAME;
const ZIEL_ORDNER = 'Werkbank Elektrotechnik';
// eigene Dateien, die die App per fetch lädt und die auf dem Stick eingebettet werden (Pfad relativ zur Wurzel)
const DATEN = [];
const LIESMICH = 'stick/LIESMICH.txt';

const lies = (p) => readFileSync(join(WURZEL, p), 'utf8');
const leseBytes = (p) => readFileSync(join(WURZEL, p));

class Fehler extends Error {}
const fehler = (text) => { throw new Fehler(text); };

// MARK: Module lesen und umschreiben

const BEZ = '[A-Za-z_$][\\w$]*';
const PFAD = `['"]([^'"\\n]+)['"]`;   // Gruppe: Pfad

/// Pfad eines Imports relativ zum importierenden Modul → Kennung (relativ zur Wurzel)
function aufloesen(von, spez) {
  if (!spez.startsWith('./') && !spez.startsWith('../')) fehler(`${von}: nur relative Importe möglich ('${spez}')`);
  const id = posix.normalize(posix.join(posix.dirname(von), spez));
  if (id.startsWith('..')) fehler(`${von}: Import außerhalb der App ('${spez}')`);
  if (!existsSync(join(WURZEL, id))) fehler(`${von}: Datei fehlt ('${spez}' → ${id})`);
  return id;
}

/// „a, b as c“ → [{ name: 'a', als: 'a' }, { name: 'b', als: 'c' }]
function namensliste(text, wo) {
  return text.split(',').map((s) => s.trim()).filter(Boolean).map((s) => {
    const m = new RegExp(`^(${BEZ}|default)(?:\\s+as\\s+(${BEZ}))?$`).exec(s);
    if (!m) fehler(`${wo}: unbekannte Schreibweise '${s}'`);
    return { name: m[1], als: m[2] || m[1] };
  });
}

/// Namen einer Deklaration ab Position `ab` (nach „const “) bis zum „;“ auf oberster Ebene. Klammern, Zeichenketten,
/// Vorlagen mit ${…}, Kommentare und reguläre Ausdrücke werden übersprungen.
function deklarierteNamen(q, ab, id) {
  const namen = [];
  let i = ab, tiefe = 0, erwarteName = true, vorher = '=';
  const bez = new RegExp(`^${BEZ}`);
  const ueberspringeText = (z) => { i++; while (i < q.length && q[i] !== z) { if (q[i] === '\\') i++; i++; } i++; };
  const ueberspringeVorlage = () => {
    i++;
    while (i < q.length && q[i] !== '`') {
      if (q[i] === '\\') { i += 2; continue; }
      if (q[i] === '$' && q[i + 1] === '{') { i += 2; let t = 1; while (i < q.length && t > 0) { const c = q[i]; if (c === '`') { ueberspringeVorlage(); continue; } if (c === "'" || c === '"') { ueberspringeText(c); continue; } if (c === '{') t++; if (c === '}') t--; i++; } continue; }
      i++;
    }
    i++;
  };
  while (i < q.length) {
    const c = q[i];
    if (erwarteName && tiefe === 0) {
      const w = /^\s*/.exec(q.slice(i))[0].length; i += w;
      const m = bez.exec(q.slice(i));
      if (!m) fehler(`${id}: Export mit Zerlegung wird nicht unterstützt (${q.slice(i, i + 40)})`);
      namen.push(m[0]); i += m[0].length; erwarteName = false; vorher = 'a'; continue;
    }
    if (c === '/' && q[i + 1] === '/') { i = q.indexOf('\n', i); if (i < 0) break; continue; }
    if (c === '/' && q[i + 1] === '*') { i = q.indexOf('*/', i) + 2; continue; }
    if (c === "'" || c === '"') { ueberspringeText(c); vorher = 'a'; continue; }
    if (c === '`') { ueberspringeVorlage(); vorher = 'a'; continue; }
    if (c === '/' && /[(,=:[!&|?{};+\-*%<>~^]/.test(vorher)) {   // regulärer Ausdruck
      i++; let klasse = false;
      while (i < q.length && (q[i] !== '/' || klasse)) { if (q[i] === '\\') i++; else if (q[i] === '[') klasse = true; else if (q[i] === ']') klasse = false; i++; }
      i++; vorher = 'a'; continue;
    }
    if ('([{'.includes(c)) tiefe++;
    else if (')]}'.includes(c)) tiefe--;
    else if (tiefe === 0 && c === ',') erwarteName = true;
    else if (tiefe === 0 && c === ';') break;
    if (!/\s/.test(c)) vorher = c;
    i++;
  }
  return namen;
}

/// liest ein Modul und schreibt Importe und Exporte um
function verarbeite(id) {
  let q = lies(id).replace(/\r\n/g, '\n');
  const importe = [];      // { ziel, namen: [{ name, als }] | null, art }
  const dynamisch = [];
  const exporte = new Map(); // außen → innen (Bezeichner im Modul)
  const konstant = new Set(); // Exporte, die keine Funktion sind (wichtig bei zirkulären Importen)

  const merkeImport = (spez, art, namen = null) => {
    const ziel = aufloesen(id, spez);
    importe.push({ ziel, art, namen });
    return ziel;
  };

  // mehrere Importe in einer Zeile („import a from './a.js'; import b from './b.js';“) → je eine Zeile
  q = q.replace(/^import\b.*$/gm, (zeile) => zeile.replace(/;[ \t]*(?=import[\s{*'"])/g, ';\n'));

  // Importe
  q = q.replace(new RegExp(`^import\\s*\\{([^}]*)\\}\\s*from\\s*${PFAD}\\s*;?`, 'gm'), (_, liste, spez) => {
    const namen = namensliste(liste.replace(/\n/g, ' '), id);
    const ziel = merkeImport(spez, 'namen', namen);
    const teile = namen.map((n) => (n.name === n.als ? n.name : `${n.name}: ${n.als}`));
    // Zeilenzahl erhalten (mehrzeilige Importe)
    const zeilen = (liste.match(/\n/g) || []).length;
    return `const { ${teile.join(', ')} } = __hole('${ziel}');` + '\n'.repeat(zeilen);
  });
  q = q.replace(new RegExp(`^import\\s+\\*\\s+as\\s+(${BEZ})\\s+from\\s*${PFAD}\\s*;?`, 'gm'), (_, name, spez) => {
    const ziel = merkeImport(spez, 'alles');
    return `const ${name} = __hole('${ziel}');`;
  });
  q = q.replace(new RegExp(`^import\\s+(${BEZ})\\s+from\\s*${PFAD}\\s*;?`, 'gm'), (_, name, spez) => {
    const ziel = merkeImport(spez, 'namen', [{ name: 'default', als: name }]);
    return `const ${name} = __hole('${ziel}').default;`;
  });
  q = q.replace(new RegExp(`^import\\s*${PFAD}\\s*;?`, 'gm'), (_, spez) => {
    const ziel = merkeImport(spez, 'seiteneffekt');
    return `__hole('${ziel}');`;
  });
  q = q.replace(new RegExp(`\\bimport\\(\\s*${PFAD}\\s*\\)`, 'g'), (_, spez) => {
    const ziel = aufloesen(id, spez);
    dynamisch.push(ziel);
    return `Promise.resolve().then(() => __hole('${ziel}'))`;
  });

  // import.meta.url → Adresse des Moduls, aufgelöst gegen die Seite (die Stick-Datei liegt an der Stelle von index.html)
  q = q.replace(/\bimport\.meta\.url\b/g, () => `new URL(${JSON.stringify(id)}, document.baseURI).href`);
  if (/\bimport\.meta\b/.test(q)) fehler(`${id}: import.meta wird nur als import.meta.url unterstützt`);

  // Exporte
  q = q.replace(new RegExp(`^export\\s+((?:async\\s+)?function\\s*\\*?\\s*)(${BEZ})`, 'gm'), (_, vor, name) => {
    exporte.set(name, name);
    return vor + name;
  });
  q = q.replace(new RegExp(`^export\\s+(class)\\s+(${BEZ})`, 'gm'), (_, art, name) => {
    exporte.set(name, name);
    konstant.add(name);
    return `${art} ${name}`;
  });
  // export const a = 1, b = 2; → alle Namen der Anweisung (Kommas auf oberster Ebene)
  for (let m, re = new RegExp(`^export\\s+(const|let|var)\\s+`, 'gm'); (m = re.exec(q));) {
    const namen = deklarierteNamen(q, m.index + m[0].length, id);
    for (const n of namen) { exporte.set(n, n); konstant.add(n); }
    q = q.slice(0, m.index) + m[1] + ' ' + q.slice(m.index + m[0].length);
    re.lastIndex = m.index;
  }
  q = q.replace(/^export\s+default\s+/gm, () => {
    if (exporte.has('default')) fehler(`${id}: zwei Standard-Exporte`);
    exporte.set('default', '__standard');
    konstant.add('default');
    return 'const __standard = ';
  });
  // export { a, b as c } from './x.js' → Import unter verborgenem Namen, dann Export
  q = q.replace(new RegExp(`^export\\s*\\{([^}]*)\\}\\s*from\\s*${PFAD}\\s*;?`, 'gm'), (_, liste, spez) => {
    const namen = namensliste(liste.replace(/\n/g, ' '), id);
    const intern = namen.map((n) => ({ name: n.name, als: '__weiter_' + n.als }));
    const ziel = merkeImport(spez, 'namen', intern);
    for (const n of namen) { exporte.set(n.als, '__weiter_' + n.als); konstant.add(n.als); }
    const zeilen = (liste.match(/\n/g) || []).length;
    return `const { ${intern.map((n) => `${n.name}: ${n.als}`).join(', ')} } = __hole('${ziel}');` + '\n'.repeat(zeilen);
  });
  q = q.replace(/^export\s*\{([^}]*)\}\s*(from\s*['"][^'"]*['"])?\s*;?/gm, (_, liste, von) => {
    if (von) fehler(`${id}: 'export … from' wird nicht unterstützt`);
    for (const n of namensliste(liste.replace(/\n/g, ' '), id)) { exporte.set(n.als, n.name); konstant.add(n.als); }
    return '';
  });

  const rest = q.match(/^(import|export)\b.*$/m);
  if (rest) fehler(`${id}: nicht umgeschriebene Anweisung: ${rest[0].slice(0, 80)}`);

  return { id, code: q, importe, dynamisch, exporte, konstant, async: false };
}

/// oberstes await? Probe: lässt sich der Rumpf als gewöhnliche Funktion übersetzen?
function brauchtAsync(code) {
  try { new vm.Script(`(function () {\n${code}\n})`); return false; } catch (e) {
    try { new vm.Script(`(async function () {\n${code}\n})`); } catch (x) { throw new Fehler(String(x)); }
    return true;
  }
}

// MARK: Abhängigkeiten

function sammleModule() {
  const module = new Map();
  const reihenfolge = [];         // Abhängigkeiten zuerst (wie die Auswertung von ES-Modulen)
  const zustand = new Map();      // id → 'laeuft' | 'fertig'
  const kreise = [];
  const pfad = [];
  const dynamischeZiele = new Set();

  function besuche(id) {
    if (zustand.get(id) === 'fertig') return;
    if (zustand.get(id) === 'laeuft') { kreise.push([...pfad.slice(pfad.indexOf(id)), id]); return; }
    zustand.set(id, 'laeuft');
    pfad.push(id);
    let m = module.get(id);
    if (!m) { m = verarbeite(id); module.set(id, m); }
    for (const imp of m.importe) besuche(imp.ziel);
    for (const d of m.dynamisch) dynamischeZiele.add(d);
    pfad.pop();
    zustand.set(id, 'fertig');
    reihenfolge.push(id);
  }
  besuche(EINSTIEG);
  // dynamisch geladene Module (und ihre Abhängigkeiten), die nicht schon statisch dabei sind
  for (let neu = true; neu;) {
    neu = false;
    for (const d of [...dynamischeZiele].sort()) if (!zustand.has(d)) { besuche(d); neu = true; }
  }
  return { module, reihenfolge, kreise };
}

/// prüft Importnamen, zirkuläre Importe und oberstes await
function pruefeModule({ module, reihenfolge, kreise }) {
  for (const id of reihenfolge) {
    const m = module.get(id);
    for (const imp of m.importe) {
      if (!imp.namen) continue;
      const ziel = module.get(imp.ziel);
      for (const n of imp.namen) {
        if (!ziel.exporte.has(n.name)) fehler(`${id}: '${n.name}' wird von ${imp.ziel} nicht exportiert`);
      }
    }
    m.async = brauchtAsync(m.code);
    if (m.async && id !== EINSTIEG) fehler(`${id}: oberstes await ist nur in ${EINSTIEG} möglich`);
  }
  // zirkulär: der Import zurück darf nur Funktionen nennen (die sind beim Rücksprung schon da)
  for (const kreis of kreise) {
    const [von, nach] = [kreis[kreis.length - 2], kreis[kreis.length - 1]];
    const imp = module.get(von).importe.filter((i) => i.ziel === nach);
    for (const i of imp) {
      const namen = i.namen || [];
      const konst = namen.filter((n) => module.get(nach).konstant.has(n.name));
      if (konst.length || i.art === 'alles') {
        fehler(`zirkulärer Import ${kreis.join(' → ')}: ${konst.map((n) => n.name).join(', ') || '*'} ist keine Funktion`);
      }
    }
  }
}

// MARK: Bündel

function modulText(m) {
  const getter = [...m.exporte].map(([aussen, innen]) => `${JSON.stringify(aussen)}: () => ${innen}`);
  const kopf = getter.length ? `__exportiere(__ns, { ${getter.join(', ')} });\n` : '';
  return `// ── ${m.id} ──\n__def[${JSON.stringify(m.id)}] = ${m.async ? 'async ' : ''}function (__ns, __hole) {\n'use strict';\n` +
    kopf + m.code.replace(/\s+$/, '') + '\n};\n';
}

function buendel(stand) {
  const teile = stand.reihenfolge.map((id) => modulText(stand.module.get(id)));
  return [
    '(function () {',
    "'use strict';",
    '// Stick-Fassung: Zugangstor gibt sofort frei (js/zugang/tor.js)',
    'globalThis.__WERKBANK_STICK = true;',
    'const __def = Object.create(null);',
    'const __m = Object.create(null);',
    'function __exportiere(ns, getter) {',
    '  for (const name of Object.keys(getter)) Object.defineProperty(ns, name, { get: getter[name], enumerable: true });',
    '}',
    '/// liefert den Namensraum eines Moduls und führt es beim ersten Bedarf aus',
    'function __hole(id) {',
    '  if (id in __m) return __m[id];',
    '  const ns = Object.create(null);',
    "  Object.defineProperty(ns, Symbol.toStringTag, { value: 'Module' });",
    '  __m[id] = ns;',
    '  const r = __def[id](ns, __hole);',
    "  if (r && typeof r.then === 'function') r.catch((e) => { console.error(e); });",
    '  return ns;',
    '}',
    ...teile,
    '// Namensräume für die Prüfung im Browser',
    "Object.defineProperty(window, 'werkbankModule', { value: __m });",
    `__hole(${JSON.stringify(EINSTIEG)});`,
    '})();',
  ].join('\n');
}

/// Inhalt für ein Inline-Element: Folgen, die das HTML-Element vorzeitig schließen würden, entschärfen
function sicherFuerHtml(text, tag) {
  if (tag === 'script') return text.replace(/<\/script/gi, '\\x3C/script').replace(/<!--/g, '\\x3C!--').replace(/<script/gi, '\\x3Cscript');
  return text.replace(/<\/style/gi, '<\\/style');
}

const MIME = { svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf' };
const dataUrl = (p) => `data:${MIME[p.split('.').pop()] || 'application/octet-stream'};base64,${leseBytes(p).toString('base64')}`;

/// Verweise url(…) eines Stylesheets auf Dateien der App (z. B. die Schriften von KaTeX) → data:-URL
function cssMitDaten(text, pfad) {
  return text.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (ganz, _, ziel) => {
    if (/^(data:|#|[a-z]+:)/i.test(ziel)) return ganz;
    const id = posix.normalize(posix.join(posix.dirname(pfad), ziel.split(/[?#]/)[0]));
    if (id.startsWith('..') || !existsSync(join(WURZEL, id))) fehler(`${pfad}: Datei fehlt ('${ziel}')`);
    return `url(${dataUrl(id)})`;
  });
}

/// Version aus shared/version.json, Datum aus CHANGELOG.md („## 0.11.0 – 13.12.2026“) – unabhängig von der Uhrzeit
function versionUndDatum() {
  let v = null;
  try { v = JSON.parse(lies('shared/version.json')).version; } catch { /* unten */ }
  if (!v) fehler('shared/version.json: version fehlt');
  let datum = 'ohne Datum';
  if (existsSync(join(WURZEL, 'CHANGELOG.md'))) {
    const esc = v.replace(/\./g, '\\.');
    const m = new RegExp(`^##\\s*${esc}\\s*[–-]\\s*(.+)$`, 'm').exec(lies('CHANGELOG.md'));
    if (m) datum = m[1].trim();
  }
  return { v, datum };
}

/// eingebettete Dateien: eigenes klassisches Skript vor dem Bündel (leer, solange die App nichts per fetch lädt)
function datenSkript() {
  const obj = Object.fromEntries(DATEN.map((p) => [p, lies(p)]));
  return `globalThis.__WERKBANK_DATEN = ${JSON.stringify(obj)};`;
}

function baueHtml() {
  const stand = sammleModule();
  pruefeModule(stand);
  const { v, datum } = versionUndDatum();
  let html = lies('index.html').replace(/\r\n/g, '\n');

  // Manifest, Service Worker und Symbole für den Startbildschirm entfallen
  html = html.replace(/^[ \t]*<link rel="manifest"[^>]*>\n/m, '');
  html = html.replace(/^[ \t]*<link rel="apple-touch-icon"[^>]*>\n/m, '');
  // Symbole des Tabs als data:-URL
  html = html.replace(/(<link rel="icon"[^>]*href=")([^"]+)(")/g, (_, a, p, b) => a + dataUrl(p) + b);
  // Stylesheets inline
  html = html.replace(/^([ \t]*)<link rel="stylesheet" href="([^"]+)">\n/gm, (_, einzug, p) =>
    `${einzug}<style>/* ${p} */\n${sicherFuerHtml(cssMitDaten(lies(p).replace(/\r\n/g, '\n').replace(/\s+$/, ''), p), 'style')}\n${einzug}</style>\n`);
  // Modul-Skript → klassisches Skript am Ende von <body> (dann steht das DOM schon)
  // Die Stick-Fassung erhält keine Anmeldedaten aus dem Browser.
  html = html.replace(/^[ \t]*<script data-voltjournal>[\s\S]*?<\/script>\n/m, '');
  const skriptTag = /^[ \t]*<script type="module" src="([^"]+)"><\/script>\n/m;
  const m = skriptTag.exec(html);
  if (!m || m[1] !== EINSTIEG) fehler(`index.html: <script type="module" src="${EINSTIEG}"> fehlt`);
  html = html.replace(skriptTag, '');
  const skript = sicherFuerHtml(buendel(stand), 'script');
  if (!html.includes('</body>')) fehler('index.html: </body> fehlt');
  const daten = sicherFuerHtml(datenSkript(), 'script');
  html = html.replace('</body>', () => `<script>\n${daten}\n${skript}\n</script>\n</body>`);
  html = html.replace(/^<!doctype html>\n/i, (d) => `${d}<!-- Werkbank Elektrotechnik ${v} · Stick-Fassung ohne Anmeldung · ${datum} -->\n`);
  return { html, stand, v, datum };
}

// MARK: Prüfung des Ergebnisses

function pruefeHtml(html, stand) {
  const probleme = [];
  if (/type="module"/.test(html)) probleme.push('type="module" ist noch enthalten');
  if (/<link[^>]+rel="(manifest|stylesheet)"/.test(html)) probleme.push('Manifest- oder Stylesheet-Verweis ist noch enthalten');
  for (const m of html.matchAll(/<(?:link|script|img)\b[^>]*\b(?:href|src)="([^"]+)"/g)) {
    if (!m[1].startsWith('data:')) probleme.push(`Verweis auf eine Datei: ${m[1]}`);
  }
  if (/\bhttps?:\/\/(?!www\.w3\.org\/)/.test(html.replace(/<script>[\s\S]*<\/script>/, ''))) probleme.push('Adresse ins Internet im HTML');
  // das ganze Skript muss sich übersetzen lassen
  const skript = /<script>\n([\s\S]*)\n<\/script>/.exec(html);
  if (!skript) probleme.push('Skript fehlt');
  else {
    try { new vm.Script(skript[1]); } catch (e) { probleme.push('Skript lässt sich nicht übersetzen: ' + e.message); }
  }
  if ((html.match(/<\/script>/g) || []).length !== 1) probleme.push('mehr als ein </script>');
  const fehlend = stand.reihenfolge.filter((id) => !html.includes(`__def[${JSON.stringify(id)}]`));
  if (fehlend.length) probleme.push('Module fehlen: ' + fehlend.join(', '));
  return probleme;
}

// MARK: Ablauf

function kopiereNach(ordner, html) {
  const ziel = join(resolve(ordner), ZIEL_ORDNER);
  mkdirSync(ziel, { recursive: true });
  writeFileSync(join(ziel, NAME), html);
  // LIESMICH für Windows-Editoren: Zeilenenden CRLF, UTF-8 mit BOM
  if (existsSync(join(WURZEL, LIESMICH))) {
    const text = lies(LIESMICH).replace(/\r\n/g, '\n').replace(/\n/g, '\r\n');
    writeFileSync(join(ziel, 'LIESMICH.txt'), '\uFEFF' + text);
  }
  // Handbücher liegen neben der Werkbank, damit sie mit auf den Stick kommen
  const hb = join(WURZEL, 'handbuch');
  let n = 0;
  if (existsSync(hb)) for (const f of readdirSync(hb)) if (f.toLowerCase().endsWith('.pdf')) { copyFileSync(join(hb, f), join(ziel, f)); n++; }
  console.log(`kopiert nach ${ziel}` + (n ? ` (mit ${n} Handbuch-PDF)` : ''));
}

try {
  const { html, stand, v, datum } = baueHtml();
  const probleme = pruefeHtml(html, stand);
  if (probleme.length) { console.log('Stick-Fassung fehlerhaft:\n  ' + probleme.join('\n  ')); process.exit(1); }
  const groesse = `${(Buffer.byteLength(html) / 1024).toFixed(0)} KiB`;
  const info = `${stand.reihenfolge.length} Module, ${groesse}, Version ${v} (${datum})`;
  const pfad = join(WURZEL, ZIEL_HTML);

  if (argumente.includes('--schreiben')) {
    mkdirSync(dirname(pfad), { recursive: true });
    writeFileSync(pfad, html);
    console.log(`${ZIEL_HTML} geschrieben: ${info}`);
  } else if (!existsSync(pfad) || readFileSync(pfad, 'utf8') !== html) {
    console.log(`${ZIEL_HTML} ist nicht aktuell – neu erzeugen mit: node werkzeug/stick.mjs --schreiben`);
    process.exit(1);
  } else {
    console.log(`${ZIEL_HTML}: aktuell – ${info}`);
  }
  if (stand.kreise.length) console.log('zirkuläre Importe (nur Funktionen, sicher):\n  ' + stand.kreise.map((k) => k.join(' → ')).join('\n  '));

  const ziel = wert('--ziel');
  if (ziel) kopiereNach(ziel, html);
} catch (e) {
  if (e instanceof Fehler) { console.log('Stick-Fassung: ' + e.message); process.exit(1); }
  throw e;
}
