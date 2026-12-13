// Zugangszeichen: kleiner, mit HMAC-SHA-256 signierter Ausweis. Form: "z1.<Inhalt base64url>.<Signatur base64url>".
// Inhalt (JSON): { a: "g" (Gast) | "l" (Lehrer) | "z" (Zugang mit Passwort, docs/LIZENZEN.md),
//                  k: Kennung (Gast, Konto oder Lizenz), e: Einladung (nur Gast), pv: Passwort-Fassung (nur Zugang),
//                  bis: Ablauf in ms, ab: Ausstellung in ms }
// Das Geheimnis SIGNATUR kennt nur der Worker. Der Browser liest den Inhalt (für den Offline-Betrieb), kann ihn aber
// nicht fälschen: jede Änderung macht die Signatur ungültig.
import { dekodiere, gleichBytes, kodiere, utf8 } from './hilfe.js';

const VORSATZ = 'z1';
const schluesselSpeicher = new Map();

async function schluessel(geheimnis) {
  let k = schluesselSpeicher.get(geheimnis);
  if (!k) {
    k = await crypto.subtle.importKey('raw', utf8(geheimnis), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    schluesselSpeicher.set(geheimnis, k);
  }
  return k;
}

async function signatur(geheimnis, text) {
  return new Uint8Array(await crypto.subtle.sign('HMAC', await schluessel(geheimnis), utf8(text)));
}

/** Signiert einen Inhalt. Wirft, wenn das Geheimnis fehlt oder zu kurz ist. */
export async function zeichenAusstellen(geheimnis, inhalt) {
  if (typeof geheimnis !== 'string' || geheimnis.length < 16) throw new Error('signatur_fehlt');
  const teil = kodiere(utf8(JSON.stringify(inhalt)));
  const kopf = `${VORSATZ}.${teil}`;
  return `${kopf}.${kodiere(await signatur(geheimnis, kopf))}`;
}

/** Prüft Form und Signatur (nicht den Ablauf). Liefert den Inhalt oder null. */
export async function zeichenLesen(geheimnis, zeichen) {
  if (typeof geheimnis !== 'string' || geheimnis.length < 16) return null;
  if (typeof zeichen !== 'string' || zeichen.length > 1000) return null;
  const teile = zeichen.split('.');
  if (teile.length !== 3 || teile[0] !== VORSATZ) return null;
  let soll, ist, inhalt;
  try {
    ist = dekodiere(teile[2]);
    soll = await signatur(geheimnis, `${teile[0]}.${teile[1]}`);
    if (!gleichBytes(soll, ist)) return null;
    inhalt = JSON.parse(new TextDecoder().decode(dekodiere(teile[1])));
  } catch {
    return null;
  }
  if (!inhalt || typeof inhalt !== 'object' || !['g', 'l', 'z'].includes(inhalt.a)) return null;
  if (typeof inhalt.k !== 'string' || !Number.isFinite(inhalt.bis)) return null;
  if (inhalt.a === 'z' && !(Number.isInteger(inhalt.pv) && inhalt.pv >= 1)) return null;
  return inhalt;
}
