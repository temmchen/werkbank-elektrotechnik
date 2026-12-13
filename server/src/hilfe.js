// Kleine Helfer des Zugangs-Servers. Läuft im Worker und unter Node (Tests): nur Web-Standards, keine Pakete.
// Nie Codes, Zeichen, Schlüssel oder IP-Adressen protokollieren.

export const VERSION = '1.2.0';

const kodierer = new TextEncoder();

/** Bytes → base64url (ohne Füllzeichen). */
export function kodiere(bytes) {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

/** base64url → Bytes; wirft bei ungültiger Eingabe. */
export function dekodiere(text) {
  if (typeof text !== 'string' || !/^[A-Za-z0-9_-]*$/.test(text)) throw new Error('base64url');
  const s = text.replaceAll('-', '+').replaceAll('_', '/');
  const roh = atob(s + '='.repeat((4 - (s.length % 4)) % 4));
  return Uint8Array.from(roh, (c) => c.charCodeAt(0));
}

export const utf8 = (text) => kodierer.encode(String(text));

/** n Zufallsbytes als base64url (16 Bytes = 128 Bit). */
export function zufall(n) {
  const b = new Uint8Array(n);
  crypto.getRandomValues(b);
  return kodiere(b);
}

export async function sha256(bytes) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
}

/** SHA-256 eines Textes als base64url (Geheimnisse liegen nur als Hash im Speicher). */
export async function hash(text) {
  return kodiere(await sha256(utf8(text)));
}

/** Vergleich in gleichbleibender Zeit (zwei Texte gleicher Länge, z. B. Hashes). */
export function gleichText(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export function gleichBytes(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a[i] ^ b[i];
  return r === 0;
}

/** Zahl aus einer Umgebungsvariablen, sonst Standardwert. */
export function zahl(wert, standard) {
  if (wert === undefined || wert === null || wert === '') return standard;
  const n = Number(wert);
  return Number.isFinite(n) && n > 0 ? n : standard;
}

/** Kennungen und Codes: base64url mit fester Länge (22 Zeichen = 128 Bit). */
export const KENNUNG = /^[A-Za-z0-9_-]{22}$/;
export const CODE = /^[A-Za-z0-9_-]{22,64}$/;

/** Prüft einen Ursprung gegen die erlaubte Liste (`http://127.0.0.1:*` = beliebiger Port). */
export function ursprungErlaubt(ursprung, env) {
  if (!ursprung) return false;
  const liste = String(env.ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  for (const eintrag of liste) {
    if (eintrag === ursprung) return true;
    if (eintrag.endsWith(':*')) {
      const kopf = eintrag.slice(0, -1);
      if (ursprung.startsWith(kopf) && /^\d{1,5}$/.test(ursprung.slice(kopf.length))) return true;
    }
  }
  return false;
}

/** Ende des laufenden Schuljahres: 15.07., 23:59:59 (UTC). Nach dem 15.07. gilt der 15.07. des Folgejahres. */
export function schuljahresende(jetzt) {
  const d = new Date(jetzt);
  const jahr = d.getUTCFullYear();
  const diesesJahr = Date.UTC(jahr, 6, 15, 23, 59, 59, 999);
  return jetzt <= diesesJahr ? diesesJahr : Date.UTC(jahr + 1, 6, 15, 23, 59, 59, 999);
}

/** "JJJJ-MM-TT" → Ende dieses Tages (UTC) in ms, sonst null. */
export function tagesende(text) {
  const m = typeof text === 'string' ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(text) : null;
  if (!m) return null;
  const [j, mo, t] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const ms = Date.UTC(j, mo - 1, t, 23, 59, 59, 999);
  const d = new Date(ms);
  if (d.getUTCFullYear() !== j || d.getUTCMonth() !== mo - 1 || d.getUTCDate() !== t) return null;
  return ms;
}

/**
 * Anzeigename prüfen und vereinheitlichen: 2–24 Zeichen (Lizenzen 2–40, Gerätenamen 1–40), nur Buchstaben, Ziffern,
 * Leerzeichen, Punkt, Bindestrich, Apostroph. Alles andere (z. B. `<`, `>`, `&`, `"`, Steuerzeichen) wird
 * abgelehnt → null.
 */
export function pruefeName(name, hoechst = 24, mindest = 2) {
  if (typeof name !== 'string' || name.length > 200) return null;
  const n = name.normalize('NFC').replace(/\s+/g, ' ').trim();
  const laenge = [...n].length;
  if (laenge < mindest || laenge > hoechst) return null;
  if (!/^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} .'’-]*$/u.test(n)) return null;
  return n;
}

/** Bezeichnung einer Einladung (z. B. Klasse): 1–40 Zeichen, gleiche Zeichen wie beim Namen plus / ( ) + _ , */
export function pruefeBezeichnung(text) {
  if (typeof text !== 'string' || text.length > 200) return null;
  const n = text.normalize('NFC').replace(/\s+/g, ' ').trim();
  const laenge = [...n].length;
  if (laenge < 1 || laenge > 40) return null;
  if (!/^[\p{L}\p{M}\p{N} .'’/()+_,:-]+$/u.test(n)) return null;
  return n;
}

// ------------------------------------------------------------------ Lizenzen (docs/LIZENZEN.md)

/** Anmeldename: 3–24 Zeichen aus a–z 0–9 . - (Vergleich ohne Groß/Klein, darum klein gespeichert). */
export const ANMELDENAME = /^[a-z0-9.-]{3,24}$/;

/** Anmeldename vereinheitlichen (Rand weg, klein) und prüfen → Text oder null. */
export function pruefeAnmeldename(text) {
  if (typeof text !== 'string' || text.length > 100) return null;
  const k = text.trim().toLowerCase();
  return ANMELDENAME.test(k) ? k : null;
}

/** Vorschlag für einen Anmeldenamen aus dem Anzeigenamen: „Marc Weber“ → „marc.weber“ (höchstens `laenge` Zeichen). */
export function anmeldenameAusName(name, laenge = 24) {
  const k = String(name).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
    .replaceAll('ß', 'ss').replaceAll('æ', 'ae').replaceAll('œ', 'oe').replaceAll('ø', 'o')
    .replace(/[\s'’]+/g, '.').replace(/[^a-z0-9.-]/g, '').replace(/[.-]{2,}/g, '.')
    .slice(0, laenge).replace(/^[.-]+|[.-]+$/g, '');
  return k.length >= 3 ? k : 'zugang';
}

/** Passwort für den Vergleich vereinheitlichen: Groß/Klein und Leerzeichen am Rand zählen nicht. */
export function passwortNormal(text) {
  return String(text).normalize('NFC').trim().toLowerCase();
}

const PASSWORT_ZEICHEN = 'abcdefghjkmnpqrstuvwxyz23456789';

/** Erzeugtes Passwort: drei Gruppen zu vier Zeichen, z. B. „kfm3-t7xw-9hpa“ (gleichverteilt, rund 59 Bit). */
export function passwortErzeugen() {
  const n = PASSWORT_ZEICHEN.length;
  const grenze = 256 - (256 % n); // Bytes darüber verwerfen, sonst wären die ersten Zeichen häufiger
  let aus = '';
  while (aus.length < 12) {
    const b = new Uint8Array(32);
    crypto.getRandomValues(b);
    for (const x of b) if (x < grenze && aus.length < 12) aus += PASSWORT_ZEICHEN[x % n];
  }
  return `${aus.slice(0, 4)}-${aus.slice(4, 8)}-${aus.slice(8, 12)}`;
}

/** Koppel-Code: 8 Ziffern, gleichverteilt. */
export function zifferncode() {
  const grenze = Math.floor(2 ** 32 / 1e8) * 1e8;
  const b = new Uint32Array(1);
  do crypto.getRandomValues(b); while (b[0] >= grenze);
  return String(b[0] % 1e8).padStart(8, '0');
}

export const PBKDF2_RUNDEN = 100_000;

/** PBKDF2-HMAC-SHA-256 (100 000 Runden, 32 Byte) eines Passworts; Salz und Ergebnis als base64url. */
export async function passwortHash(passwort, salz) {
  const schluessel = await crypto.subtle.importKey('raw', utf8(passwort), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: dekodiere(salz), iterations: PBKDF2_RUNDEN }, schluessel, 256);
  return kodiere(new Uint8Array(bits));
}
