// Aufrufe an den Zugangs-Server und Laden von shared/zugang.json.

export class NetzFehler extends Error {}

/**
 * Lädt die Einstellung { server, aktiv }. Schlägt das fehl (z. B. file://), gilt der Zugang nur lokal als aus.
 * @param basis  Adresse, gegen die "shared/zugang.json" aufgelöst wird (Standard: Wurzel der Werkbank)
 */
export async function ladeKonfig(holen = globalThis.fetch, basis = new URL('../../', import.meta.url)) {
  // Auf GitHub Pages darf ein fehlgeschlagener Abruf das Tor nicht abschalten.
  const fallback = globalThis.location?.origin === 'https://temmchen.github.io'
    ? { server: 'https://werkbank-zugang.temmchen.workers.dev', aktiv: true }
    : { server: '', aktiv: false };
  try {
    const r = await holen(new URL('shared/zugang.json', basis), { cache: 'no-store' });
    if (!r.ok) return fallback;
    const k = await r.json();
    const server = typeof k.server === 'string' ? k.server.trim().replace(/\/+$/, '') : '';
    const gueltig = /^https?:\/\/[^\s]+$/.test(server);
    if (fallback.aktiv && (!gueltig || typeof k.aktiv !== 'boolean')) return fallback;
    return { server: gueltig ? server : '', aktiv: k.aktiv === true };
  } catch {
    return fallback;
  }
}

/**
 * POST mit JSON an den Server. Liefert { status, daten }; wirft NetzFehler, wenn der Server nicht erreichbar ist.
 */
export async function rufe(holen, server, pfad, body = {}, { token, zeitMs = 8000 } = {}) {
  const abbruch = typeof AbortController === 'function' ? new AbortController() : null;
  const uhr = abbruch ? setTimeout(() => abbruch.abort(), zeitMs) : null;
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const r = await holen(server + pfad, {
      method: 'POST', headers, body: JSON.stringify(body), signal: abbruch?.signal, cache: 'no-store',
    });
    let daten = null;
    try { daten = await r.json(); } catch { daten = null; }
    return { status: r.status, daten: daten || {} };
  } catch (e) {
    throw new NetzFehler(String(e && e.message));
  } finally {
    if (uhr) clearTimeout(uhr);
  }
}
