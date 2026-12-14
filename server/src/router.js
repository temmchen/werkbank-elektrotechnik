// Router des Zugangs-Servers: CORS, Eingabegrößen, Begrenzer, Weitergabe an die Zugangs-Logik.
// Ohne Cloudflare-Abhängigkeit, damit die Tests ihn unter Node mit einer nachgebildeten Ablage aufrufen können.
// Vertrag der Pfade: docs/ZUGANG.md und docs/LIZENZEN.md.
import { VERSION, ursprungErlaubt, zahl } from './hilfe.js';

const MAX_KOERPER = 16 * 1024;

/** Namen, die der Router an die Logik weiterreicht (alles andere wird verweigert). */
export const AUFRUFE = new Set([
  'begrenzen', 'anfrage', 'status', 'zeichenPruefen', 'registrierenOptionen', 'registrieren',
  'anmeldenOptionen', 'anmelden', 'abmelden', 'verwaltung', 'lizenzAnmelden', 'koppeln', 'lage', 'antragStellen',
  'antragStatus',
]);

/** Pfade, die auch ohne Origin-Kopf gehen (iPhone-App): durch Koppel-Code bzw. Bearer geschützt. */
function ohneUrsprungErlaubt(pfad) {
  return pfad === '/api/app/koppeln' || /^\/api\/verwaltung\/[a-z-]{3,30}$/.test(pfad);
}

class Abbruch extends Error {
  constructor(status, fehler) { super(fehler); this.status = status; this.fehler = fehler; }
}

function corsKoepfe(ursprung) {
  return {
    'access-control-allow-origin': ursprung,
    'access-control-allow-headers': 'authorization, content-type',
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-max-age': '600',
    vary: 'Origin',
  };
}

function antwort(status, daten, ursprung, extra = {}) {
  return new Response(JSON.stringify(daten), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      ...(ursprung ? corsKoepfe(ursprung) : {}),
      ...extra,
    },
  });
}

async function leseJson(request) {
  const laenge = Number(request.headers.get('content-length') || 0);
  if (laenge > MAX_KOERPER) throw new Abbruch(413, 'zu_gross');
  const text = await request.text();
  if (text.length > MAX_KOERPER) throw new Abbruch(413, 'zu_gross');
  if (!text.trim()) return {};
  let daten;
  try { daten = JSON.parse(text); } catch { throw new Abbruch(400, 'eingabe'); }
  if (!daten || typeof daten !== 'object' || Array.isArray(daten)) throw new Abbruch(400, 'eingabe');
  return daten;
}

function bearer(request) {
  const m = /^Bearer ([A-Za-z0-9_-]{20,100})$/.exec(request.headers.get('authorization') || '');
  return m ? m[1] : null;
}

function ergebnis(r, cors) {
  if (r && r.fehler) {
    return antwort(r.status || 400, { fehler: r.fehler }, cors, r.status === 429 ? { 'retry-after': '60' } : {});
  }
  return antwort(200, r, cors);
}

/** Passkeys nur für Web-Ursprünge (https oder lokale Entwicklung über http). */
function webUrsprung(ursprung) {
  if (!/^https?:\/\//.test(ursprung || '')) throw new Abbruch(403, 'ursprung');
  return ursprung;
}

/**
 * @param request  Fetch-Request
 * @param env      Umgebung (ORIGINS, Grenzen …)
 * @param zugang   Objekt mit `aufruf(name, daten)` (im Worker das Durable Object, in Tests die Logik direkt)
 */
export async function bearbeite(request, env, zugang) {
  const ursprung = request.headers.get('Origin');
  const cors = ursprungErlaubt(ursprung, env) ? ursprung : null;
  try {
    return await verarbeite(request, env, zugang, ursprung, cors);
  } catch (e) {
    if (e instanceof Abbruch) {
      return antwort(e.status, { fehler: e.fehler }, cors, e.status === 429 ? { 'retry-after': '60' } : {});
    }
    // Nichts über die Anfrage ausgeben: nur eine neutrale Fehlerantwort.
    return antwort(500, { fehler: 'intern' }, cors);
  }
}

async function verarbeite(request, env, zugang, ursprung, cors) {
  const url = new URL(request.url);
  const pfad = url.pathname.replace(/\/+$/, '') || '/';
  if (!pfad.startsWith('/api/')) throw new Abbruch(404, 'nicht_gefunden');

  // Gesundheitsprüfung darf ohne Ursprung abgefragt werden (z. B. vom Terminal).
  if (request.method === 'GET' && pfad === '/api/status') return antwort(200, { ok: true, version: VERSION }, cors);
  // Ohne Origin-Kopf (kein Browser, z. B. die iPhone-App) nur Koppeln und Verwaltung; kommt ein Origin mit,
  // gilt die Ursprungsliste wie bisher.
  const ohneUrsprung = ursprung === null && ohneUrsprungErlaubt(pfad);
  if (!cors && !ohneUrsprung) return antwort(403, { fehler: 'ursprung' }, null); // absichtlich ohne CORS-Köpfe
  if (request.method === 'OPTIONS' && cors) return new Response(null, { status: 204, headers: corsKoepfe(ursprung) });
  if (request.method !== 'POST') throw new Abbruch(405, 'eingabe');

  // Die IP dient nur dem Begrenzer (Arbeitsspeicher, 1 Minute) und wird nie gespeichert.
  const ip = request.headers.get('CF-Connecting-IP') || 'lokal';
  const begrenzen = async (kategorie, standard, name) => {
    const grenze = zahl(env[name], standard);
    if (!(await zugang.aufruf('begrenzen', [kategorie, ip, grenze]))) throw new Abbruch(429, 'zu_viele');
  };
  const rufe = async (name, daten) => ergebnis(await zugang.aufruf(name, daten), cors);
  const k = await leseJson(request);

  // Grenzen je Minute und IP. Eine ganze Klasse teilt sich im Schulnetz oft eine IP: darum großzügig.
  switch (pfad) {
    case '/api/gast/anfrage':
      await begrenzen('anfrage', 60, 'LIMIT_ANFRAGE');
      return rufe('anfrage', { einladung: k.einladung, name: k.name, geraet: k.geraet, software: k.software });
    case '/api/gast/status':
      await begrenzen('status', 1200, 'LIMIT_STATUS');
      return rufe('status', { gast: k.gast, schluessel: k.schluessel, software: k.software });
    case '/api/zeichen/pruefen':
      await begrenzen('pruefen', 1200, 'LIMIT_PRUEFEN');
      return rufe('zeichenPruefen', { zeichen: k.zeichen, software: k.software });
    case '/api/passkey/registrieren/optionen':
      await begrenzen('passkey', 30, 'LIMIT_PASSKEY');
      return rufe('registrierenOptionen', { einrichtung: k.einrichtung, sitzung: bearer(request) });
    case '/api/passkey/registrieren':
      await begrenzen('passkey', 30, 'LIMIT_PASSKEY');
      return rufe('registrieren', { vorgang: k.vorgang, antwort: k.antwort, ursprung: webUrsprung(ursprung) });
    case '/api/passkey/anmelden/optionen':
      await begrenzen('passkey', 30, 'LIMIT_PASSKEY');
      return rufe('anmeldenOptionen', {});
    case '/api/passkey/anmelden':
      await begrenzen('passkey', 30, 'LIMIT_PASSKEY');
      return rufe('anmelden', { vorgang: k.vorgang, antwort: k.antwort, ursprung: webUrsprung(ursprung) });
    case '/api/lizenz/anmelden':
      await begrenzen('lizenz', 30, 'LIMIT_LIZENZ');
      return rufe('lizenzAnmelden', { kennung: k.kennung, passwort: k.passwort, software: k.software });
    case '/api/lage':
      await begrenzen('pruefen', 1200, 'LIMIT_PRUEFEN');
      return rufe('lage', {});
    case '/api/antrag/stellen':
      await begrenzen('antrag', 10, 'LIMIT_ANTRAG');
      return rufe('antragStellen', { name: k.name, passwort: k.passwort, notiz: k.notiz, software: k.software });
    case '/api/antrag/status':
      await begrenzen('status', 1200, 'LIMIT_STATUS');
      return rufe('antragStatus', { antrag: k.antrag, schluessel: k.schluessel, software: k.software });
    case '/api/app/koppeln':
      await begrenzen('koppeln', 10, 'LIMIT_KOPPELN');
      return rufe('koppeln', { code: k.code, geraet: k.geraet });
    case '/api/abmelden':
      await begrenzen('verwaltung', 300, 'LIMIT_VERWALTUNG');
      return rufe('abmelden', { sitzung: bearer(request) });
    default: {
      const m = /^\/api\/verwaltung\/([a-z-]{3,30})$/.exec(pfad);
      if (!m) throw new Abbruch(404, 'nicht_gefunden');
      await begrenzen('verwaltung', 300, 'LIMIT_VERWALTUNG');
      const sitzung = bearer(request);
      if (!sitzung) throw new Abbruch(401, 'sitzung');
      return rufe('verwaltung', { sitzung, aktion: m[1], daten: k });
    }
  }
}

/** Verteiler für das Durable Object bzw. die Tests: ruft nur erlaubte Methoden der Logik auf. */
export async function aufrufAn(logik, name, daten) {
  if (!AUFRUFE.has(name)) return { fehler: 'nicht_gefunden', status: 404 };
  if (name === 'begrenzen') return logik.begrenzen(...daten);
  return logik[name](daten);
}
