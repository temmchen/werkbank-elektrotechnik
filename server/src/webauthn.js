// Passkey-Prüfung (WebAuthn) von Hand, nur mit WebCrypto: kein Paket nötig.
// Unterstützt ES256 (ECDSA P-256, iPhone/iPad/Mac) und RS256 (manche Windows-Geräte).
// Attestierung wird nicht ausgewertet (Wunsch "none"): Vertrauensanker ist der Einrichtungscode bzw. die Anmeldung.
import { dekodiere, gleichBytes, kodiere, sha256, utf8 } from './hilfe.js';

// ---------------------------------------------------------------- CBOR (nur, was WebAuthn braucht)

/** Liest einen CBOR-Wert ab Position o. Liefert { wert, ende }. Wirft bei unbekannten oder zu großen Formen. */
export function cborLesen(bytes, o = 0, tiefe = 0) {
  if (tiefe > 8) throw new Error('cbor_tiefe');
  if (o >= bytes.length) throw new Error('cbor_ende');
  const erstes = bytes[o++];
  const typ = erstes >> 5;
  const info = erstes & 31;
  let n;
  if (info < 24) n = info;
  else if (info === 24) { n = bytes[o]; o += 1; }
  else if (info === 25) { n = (bytes[o] << 8) | bytes[o + 1]; o += 2; }
  else if (info === 26) { n = ((bytes[o] << 24) >>> 0) + (bytes[o + 1] << 16) + (bytes[o + 2] << 8) + bytes[o + 3]; o += 4; }
  else throw new Error('cbor_laenge');
  if (o > bytes.length) throw new Error('cbor_ende');
  switch (typ) {
    case 0: return { wert: n, ende: o };
    case 1: return { wert: -1 - n, ende: o };
    case 2:
      if (o + n > bytes.length) throw new Error('cbor_ende');
      return { wert: bytes.slice(o, o + n), ende: o + n };
    case 3:
      if (o + n > bytes.length) throw new Error('cbor_ende');
      return { wert: new TextDecoder('utf-8', { fatal: true }).decode(bytes.slice(o, o + n)), ende: o + n };
    case 4: {
      if (n > 64) throw new Error('cbor_gross');
      const liste = [];
      for (let i = 0; i < n; i++) { const r = cborLesen(bytes, o, tiefe + 1); liste.push(r.wert); o = r.ende; }
      return { wert: liste, ende: o };
    }
    case 5: {
      if (n > 64) throw new Error('cbor_gross');
      const karte = new Map();
      for (let i = 0; i < n; i++) {
        const k = cborLesen(bytes, o, tiefe + 1);
        const v = cborLesen(bytes, k.ende, tiefe + 1);
        karte.set(k.wert, v.wert);
        o = v.ende;
      }
      return { wert: karte, ende: o };
    }
    case 7:
      if (info === 20) return { wert: false, ende: o };
      if (info === 21) return { wert: true, ende: o };
      if (info === 22) return { wert: null, ende: o };
      throw new Error('cbor_einfach');
    default:
      throw new Error('cbor_typ');
  }
}

// ---------------------------------------------------------------- Authenticator-Daten

const UP = 0x01; // Benutzer anwesend
const UV = 0x04; // Benutzer geprüft (Face ID, Touch ID, Code)
const AT = 0x40; // Schlüssel angehängt

function leseAuthDaten(bytes) {
  if (bytes.length < 37) throw new Error('authdaten');
  const daten = {
    rpIdHash: bytes.slice(0, 32),
    flags: bytes[32],
    zaehler: ((bytes[33] << 24) >>> 0) + (bytes[34] << 16) + (bytes[35] << 8) + bytes[36],
  };
  if (daten.flags & AT) {
    let o = 37 + 16; // AAGUID überspringen
    if (bytes.length < o + 2) throw new Error('authdaten');
    const laenge = (bytes[o] << 8) | bytes[o + 1];
    o += 2;
    if (laenge < 16 || laenge > 1023 || bytes.length < o + laenge) throw new Error('authdaten');
    daten.credId = bytes.slice(o, o + laenge);
    o += laenge;
    const cose = cborLesen(bytes, o);
    daten.cose = cose.wert;
  }
  return daten;
}

/** COSE-Schlüssel → { alg, jwk } (nur ES256 und RS256). */
function coseNachJwk(cose) {
  if (!(cose instanceof Map)) throw new Error('cose');
  const kty = cose.get(1);
  const alg = cose.get(3);
  if (kty === 2 && alg === -7 && cose.get(-1) === 1) {
    const x = cose.get(-2), y = cose.get(-3);
    if (!(x instanceof Uint8Array) || !(y instanceof Uint8Array) || x.length !== 32 || y.length !== 32) throw new Error('cose');
    return { alg: -7, jwk: { kty: 'EC', crv: 'P-256', x: kodiere(x), y: kodiere(y) } };
  }
  if (kty === 3 && alg === -257) {
    const n = cose.get(-1), e = cose.get(-2);
    if (!(n instanceof Uint8Array) || !(e instanceof Uint8Array) || n.length < 256) throw new Error('cose');
    return { alg: -257, jwk: { kty: 'RSA', n: kodiere(n), e: kodiere(e), alg: 'RS256' } };
  }
  throw new Error('cose_alg');
}

/** ECDSA-Signatur in DER (wie WebAuthn sie liefert) → roh r‖s (wie WebCrypto sie erwartet). */
function derNachRoh(der) {
  let o = 0;
  if (der[o++] !== 0x30) throw new Error('der');
  let laenge = der[o++];
  if (laenge & 0x80) { if (laenge !== 0x81) throw new Error('der'); laenge = der[o++]; }
  if (o + laenge !== der.length) throw new Error('der');
  const ganz = () => {
    if (der[o++] !== 0x02) throw new Error('der');
    const l = der[o++];
    let wert = der.slice(o, o + l);
    o += l;
    while (wert.length > 32 && wert[0] === 0) wert = wert.slice(1);
    if (wert.length > 32) throw new Error('der');
    const aus = new Uint8Array(32);
    aus.set(wert, 32 - wert.length);
    return aus;
  };
  const r = ganz();
  const s = ganz();
  const roh = new Uint8Array(64);
  roh.set(r, 0); roh.set(s, 32);
  return roh;
}

function leseClientDaten(text, art, challenge, ursprung) {
  let cd;
  try { cd = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(dekodiere(text))); } catch { throw new Error('clientdaten'); }
  if (!cd || cd.type !== art) throw new Error('clientdaten_typ');
  if (typeof cd.challenge !== 'string' || cd.challenge !== challenge) throw new Error('clientdaten_challenge');
  if (cd.origin !== ursprung) throw new Error('clientdaten_ursprung');
  if (cd.crossOrigin === true) throw new Error('clientdaten_ursprung');
}

async function pruefeRpUndFlags(auth, rpId) {
  if (!gleichBytes(auth.rpIdHash, await sha256(utf8(rpId)))) throw new Error('rpid');
  if (!(auth.flags & UP)) throw new Error('anwesend');
  if (!(auth.flags & UV)) throw new Error('geprueft');
}

// ---------------------------------------------------------------- öffentliche Prüfungen

/**
 * Prüft die Antwort auf navigator.credentials.create().
 * @returns {Promise<{id: string, jwk: object, alg: number, zaehler: number}>}  wirft bei jedem Fehler
 */
export async function registrierungPruefen(antwort, { challenge, ursprung, rpId }) {
  const r = antwort && antwort.response;
  if (!r || typeof r.clientDataJSON !== 'string' || typeof r.attestationObject !== 'string') throw new Error('eingabe');
  if (antwort.type !== 'public-key') throw new Error('eingabe');
  leseClientDaten(r.clientDataJSON, 'webauthn.create', challenge, ursprung);
  const att = cborLesen(dekodiere(r.attestationObject)).wert;
  if (!(att instanceof Map) || !(att.get('authData') instanceof Uint8Array)) throw new Error('attestierung');
  const auth = leseAuthDaten(att.get('authData'));
  await pruefeRpUndFlags(auth, rpId);
  if (!auth.credId || !auth.cose) throw new Error('schluessel_fehlt');
  const id = kodiere(auth.credId);
  if (antwort.id !== id) throw new Error('kennung');
  const { alg, jwk } = coseNachJwk(auth.cose);
  // Schlüssel einmal importieren: so fällt ein unbrauchbarer Schlüssel schon jetzt auf.
  await importiere(jwk, alg);
  return { id, jwk, alg, zaehler: auth.zaehler };
}

async function importiere(jwk, alg) {
  if (alg === -7) return crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  if (alg === -257) return crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  throw new Error('alg');
}

/**
 * Prüft die Antwort auf navigator.credentials.get() gegen einen gespeicherten Passkey.
 * @param passkey {jwk, alg, zaehler}
 * @returns {Promise<{zaehler: number}>}  wirft bei jedem Fehler
 */
export async function anmeldungPruefen(antwort, passkey, { challenge, ursprung, rpId }) {
  const r = antwort && antwort.response;
  if (!r || typeof r.clientDataJSON !== 'string' || typeof r.authenticatorData !== 'string' || typeof r.signature !== 'string') {
    throw new Error('eingabe');
  }
  leseClientDaten(r.clientDataJSON, 'webauthn.get', challenge, ursprung);
  const authBytes = dekodiere(r.authenticatorData);
  const auth = leseAuthDaten(authBytes);
  await pruefeRpUndFlags(auth, rpId);
  const cdHash = await sha256(dekodiere(r.clientDataJSON));
  const signiert = new Uint8Array(authBytes.length + cdHash.length);
  signiert.set(authBytes, 0);
  signiert.set(cdHash, authBytes.length);
  const sig = dekodiere(r.signature);
  const key = await importiere(passkey.jwk, passkey.alg);
  const gut = passkey.alg === -7
    ? await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, derNachRoh(sig), signiert)
    : await crypto.subtle.verify({ name: 'RSASSA-PKCS1-v1_5' }, key, sig, signiert);
  if (!gut) throw new Error('signatur');
  // Zähler: Synchronisierte Passkeys (iCloud-Schlüsselbund) melden immer 0; sonst muss er steigen.
  if ((auth.zaehler !== 0 || passkey.zaehler !== 0) && auth.zaehler <= passkey.zaehler) throw new Error('zaehler');
  return { zaehler: auth.zaehler };
}
