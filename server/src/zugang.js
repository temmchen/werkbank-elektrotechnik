// Zugangs-Logik: Einladungen, Gäste, Zugangszeichen, Passkeys des Lehrers, Sitzungen der Freigabeseite.
// Ohne Abhängigkeit von Cloudflare: Die Ablage ist eine kleine Schnittstelle (get/put/delete/list), im Worker der
// Speicher eines Durable Objects, in den Tests eine nachgebildete Ablage im Arbeitsspeicher.
//
// Gespeichert werden nur: Anzeigename, Einladung, zufällige Gerätekennung, Zeitpunkte, Zustand (Gäste);
// Bezeichnung, Code, Ablauf, Höchstzahl (Einladungen); öffentlicher Passkey-Schlüssel und Zähler (Lehrer);
// Hashes der Sitzungen und Abholschlüssel. Keine IP-Adressen (der Begrenzer zählt nur im Arbeitsspeicher),
// keine E-Mail-Adressen, kein Tracking.
//
// Schlüssel der Ablage:
//   einladung:<id>  code:<code> → id   gast:<id>   geraet:<einladung>:<geraet> → gast
//   konto:<id>   passkey:<credId>   sitzung:<hash>   vorgang:<id>   wartung → Zeitpunkt
//   lizenz:<id>  lizenzname:<anmeldename> → id   app:<hash des App-Schlüssels>   koppeln:<hash des Codes>
//   einstellung → { antraege }   (Zugänge mit Passwort, Anträge und Koppeln der iPhone-App: docs/LIZENZEN.md)
//
// Software (Dienst 1.3.0, 'digital' seit 1.4.0, docs/LIZENZEN.md › „Software je Zugang“): Einladungen, Gäste und Lizenzen tragen
// `software` (Liste aus SOFTWARE). Fehlt das Feld (Altbestand), gilt nur 'elektrotechnik'. Die Web-Tore nennen ihre
// Software bei jeder Prüfung; ohne Angabe gilt 'elektrotechnik'. Die Lehrkraft (Passkey, Verwaltung) hat alles.
import {
  CODE, KENNUNG, anmeldenameAusName, gleichText, hash, kodiere, passwortErzeugen, passwortHash, passwortNormal,
  pruefeAnmeldename, pruefeBezeichnung, pruefeName, schuljahresende, tagesende, zahl, zifferncode, zufall,
} from './hilfe.js';
import { anmeldungPruefen, registrierungPruefen } from './webauthn.js';
import { zeichenAusstellen, zeichenLesen } from './zeichen.js';

const VORGANG_MS = 5 * 60_000;
const TAG_MS = 86_400_000;
const WARTUNG_MS = 10 * 60_000;
const ZUSTAENDE = new Set(['wartet', 'frei', 'abgelehnt', 'gesperrt']);
const MAX_EINLADUNGEN = 60;
const MAX_GAESTE_JE_EINLADUNG = 300;
const MAX_WARTENDE_JE_EINLADUNG = 80;
// Lizenzen und App
const MAX_LIZENZEN = 500;
const MAX_APPS = 5;
const KOPPELN_MS = 10 * 60_000;
const LIZENZ_ZEICHEN_TAGE = 400;
const LIZENZ_HOECHST_TAGE = 3660;       // Ablauf einer Lizenz höchstens rund 10 Jahre voraus
const FEHL_GRENZE = 8;                  // falsche Passwörter je Anmeldename …
const FEHL_FENSTER_MS = 15 * 60_000;    // … in 15 Minuten → 15 Minuten gesperrt
const FEHL_SPERRE_MS = 15 * 60_000;
const FEHL_MAX_EINTRAEGE = 20_000;
const APP_ZULETZT_MS = 60_000;          // `zuletzt` eines App-Schlüssels höchstens einmal je Minute schreiben
const LIZENZ_ARTEN = new Set(['lehrer', 'schueler']);
const MAX_ANTRAEGE = 50;                // offene Anträge („Zugang beantragen“)
const ANTRAG_TAGE = 14;                 // offene Anträge verfallen danach samt Namen
const LIZENZ_ZUSTAENDE = new Set(['aktiv', 'gesperrt']);
// Für unbekannte Anmeldenamen wird trotzdem ein Hash gerechnet (gleiche Zeit, gleiche Antwort).
const ERSATZ_SALZ = kodiere(new Uint8Array(16).fill(7));
const ERSATZ_HASH = kodiere(new Uint8Array(32));

const f = (fehler, status = 400) => ({ fehler, status });

/** Bekannte Software in fester Reihenfolge (Werkbank Elektrotechnik, Werkstatt Smarthome, Digital-Werkstatt). */
export const SOFTWARE = Object.freeze(['elektrotechnik', 'smarthome', 'digital']);
const STANDARD_SOFTWARE = 'elektrotechnik';

/** Software eines gespeicherten Eintrags (Einladung, Gast, Lizenz); ohne Feld (Altbestand) nur 'elektrotechnik'. */
export function softwareVon(eintrag) {
  const s = eintrag && Array.isArray(eintrag.software) ? eintrag.software : [];
  const liste = SOFTWARE.filter((w) => s.includes(w));
  return liste.length ? liste : [STANDARD_SOFTWARE];
}

/** Eingabe der Verwaltung (Text oder Liste) → Liste in fester Reihenfolge; fehlt sie → vorgabe; ungültig → null. */
function softwareListe(wert, vorgabe) {
  if (wert === undefined || wert === null) return vorgabe;
  const roh = typeof wert === 'string' ? [wert] : wert;
  if (!Array.isArray(roh) || !roh.length || roh.length > SOFTWARE.length * 2
    || !roh.every((w) => typeof w === 'string' && SOFTWARE.includes(w))) return null;
  return SOFTWARE.filter((w) => roh.includes(w));
}

/** Software, die ein Web-Tor nennt: fehlt sie → 'elektrotechnik' (veröffentlichte Werkbank); unbekannt → null. */
function softwareDesTors(wert) {
  if (wert === undefined || wert === null || wert === '') return STANDARD_SOFTWARE;
  return typeof wert === 'string' && SOFTWARE.includes(wert) ? wert : null;
}

/** Software eines Gasts: eigene (geerbt bei der Anfrage), sonst die seiner Einladung. */
function gastSoftware(gast, einladung) {
  return gast && Array.isArray(gast.software) ? softwareVon(gast) : softwareVon(einladung);
}

export class Zugang {
  /**
   * @param ablage {get(k), put(k, v), delete(k | k[]), list({prefix}) → Map}
   * @param env    Umgebung des Workers (RP_ID, SIGNATUR, EINRICHTUNG, Grenzen …)
   * @param uhr    () → ms (Tests können die Zeit vorstellen)
   */
  constructor(ablage, env, uhr = () => Date.now()) {
    this.ablage = ablage;
    this.env = env;
    this.uhr = uhr;
    this.zaehler = new Map(); // Begrenzer: nur im Arbeitsspeicher, Fenster 1 Minute
    this.fehlversuche = new Map(); // Anmeldename → { zeiten: [ms], gesperrtBis }: nur im Arbeitsspeicher
  }

  // ================================================================ Begrenzer

  /** Zählt einen Aufruf; true = erlaubt. Der Schlüssel (z. B. die IP) bleibt nur im Arbeitsspeicher und nur 1 Minute. */
  begrenzen(kategorie, schluessel, grenze) {
    const jetzt = this.uhr();
    const fenster = Math.floor(jetzt / 60_000);
    if (this.zaehler.size > 5000 || this.zaehlerFenster !== fenster) {
      for (const [k, z] of this.zaehler) if (z.fenster !== fenster) this.zaehler.delete(k);
      this.zaehlerFenster = fenster;
    }
    const k = `${kategorie}|${schluessel}`;
    let z = this.zaehler.get(k);
    if (!z || z.fenster !== fenster) { z = { fenster, n: 0 }; this.zaehler.set(k, z); }
    z.n += 1;
    return z.n <= grenze;
  }

  // ================================================================ Wartung

  async wartung(erzwingen = false) {
    const jetzt = this.uhr();
    const letzte = (await this.ablage.get('wartung')) || 0;
    if (!erzwingen && jetzt - letzte < WARTUNG_MS) return;
    await this.ablage.put('wartung', jetzt);
    const weg = [];
    for (const [k, v] of await this.ablage.list({ prefix: 'vorgang:' })) if (v.bis <= jetzt) weg.push(k);
    for (const [k, v] of await this.ablage.list({ prefix: 'sitzung:' })) if (v.bis <= jetzt) weg.push(k);
    for (const [k, v] of await this.ablage.list({ prefix: 'koppeln:' })) if (v.bis <= jetzt) weg.push(k);
    // Lizenzen werden nie von selbst gelöscht (auch lange nach Ablauf nicht): das entscheidet die Lehrkraft.
    // Nur offene Anträge (nie freigegeben) verfallen nach 14 Tagen samt Namen.
    for (const [k, l] of await this.ablage.list({ prefix: 'lizenz:' })) {
      if (l.zustand === 'beantragt' && l.erstellt + ANTRAG_TAGE * TAG_MS <= jetzt) {
        weg.push(k);
        if ((await this.ablage.get(`lizenzname:${l.kennung}`)) === l.id) weg.push(`lizenzname:${l.kennung}`);
      }
    }
    // Einladungen 14 Tage nach Ablauf bzw. Ende samt Gästen löschen; Anfragen, die 7 Tage warten, ebenfalls.
    const alteEinladungen = new Set();
    for (const [k, e] of await this.ablage.list({ prefix: 'einladung:' })) {
      const ende = e.beendet || e.bis;
      if (ende + 14 * TAG_MS <= jetzt) { alteEinladungen.add(e.id); weg.push(k, `code:${e.code}`); }
    }
    for (const [k, g] of await this.ablage.list({ prefix: 'gast:' })) {
      if (alteEinladungen.has(g.einladung) || (g.zustand === 'wartet' && g.erstellt + 7 * TAG_MS <= jetzt)) {
        weg.push(k, `geraet:${g.einladung}:${g.geraet}`);
      }
    }
    if (weg.length) await this.loeschen(weg);
  }

  async loeschen(schluessel) {
    for (let i = 0; i < schluessel.length; i += 128) await this.ablage.delete(schluessel.slice(i, i + 128));
  }

  // ================================================================ Zugangszeichen

  get signatur() { return this.env.SIGNATUR; }
  get signaturDa() { return typeof this.signatur === 'string' && this.signatur.length >= 16; }

  async gastZeichen(gast, einladung) {
    const bis = Math.min(einladung.bis, schuljahresende(this.uhr()));
    const zeichen = await zeichenAusstellen(this.signatur, { a: 'g', k: gast.id, e: einladung.id, bis, ab: this.uhr() });
    return { zeichen, bis };
  }

  async lehrerZeichen(konto) {
    const bis = this.uhr() + zahl(this.env.LEHRER_TAGE, 365) * TAG_MS;
    const zeichen = await zeichenAusstellen(this.signatur, { a: 'l', k: konto, bis, ab: this.uhr() });
    return { zeichen, bis };
  }

  /** Zustand einer Einladung: 'offen' | 'geschlossen' | 'beendet' | 'abgelaufen'. */
  einladungsZustand(e) {
    if (e.beendet) return 'beendet';
    if (e.bis <= this.uhr()) return 'abgelaufen';
    return e.offen ? 'offen' : 'geschlossen';
  }

  /** Prüft ein Zeichen beim Start der Werkbank. Liefert bei Erfolg ein frisches Zeichen. */
  async zeichenPruefen({ zeichen, software }) {
    if (!this.signaturDa) return f('nicht_eingerichtet', 503);
    const sw = softwareDesTors(software);
    if (!sw) return f('software');
    const inhalt = await zeichenLesen(this.signatur, zeichen);
    if (!inhalt) return { gueltig: false, grund: 'form' };
    if (inhalt.bis <= this.uhr()) return { gueltig: false, grund: 'abgelaufen' };
    if (inhalt.a === 'l') {
      const konto = KENNUNG.test(inhalt.k) ? await this.ablage.get(`konto:${inhalt.k}`) : null;
      if (!konto) return { gueltig: false, grund: 'widerrufen' };
      return { gueltig: true, art: 'lehrer', name: '', ...(await this.lehrerZeichen(inhalt.k)) };
    }
    if (inhalt.a === 'z') {
      const l = KENNUNG.test(inhalt.k) ? await this.ablage.get(`lizenz:${inhalt.k}`) : null;
      if (!l || l.zustand !== 'aktiv' || l.pv !== inhalt.pv) return { gueltig: false, grund: 'widerrufen' };
      if (l.bis <= this.uhr()) return { gueltig: false, grund: 'abgelaufen' };
      if (!softwareVon(l).includes(sw)) return { gueltig: false, grund: 'software' };
      return { gueltig: true, art: l.art, name: l.name, ...(await this.lizenzZeichen(l)) };
    }
    if (inhalt.a !== 'g') return { gueltig: false, grund: 'form' };
    const gast = KENNUNG.test(inhalt.k) ? await this.ablage.get(`gast:${inhalt.k}`) : null;
    if (!gast || gast.einladung !== inhalt.e || gast.zustand !== 'frei') return { gueltig: false, grund: 'widerrufen' };
    const einladung = await this.ablage.get(`einladung:${gast.einladung}`);
    if (!einladung) return { gueltig: false, grund: 'widerrufen' };
    const ez = this.einladungsZustand(einladung);
    if (ez === 'beendet' || ez === 'abgelaufen') return { gueltig: false, grund: 'einladung' };
    if (!gastSoftware(gast, einladung).includes(sw)) return { gueltig: false, grund: 'software' };
    return { gueltig: true, art: 'gast', name: gast.name, ...(await this.gastZeichen(gast, einladung)) };
  }

  // ================================================================ Gäste

  async einladungZumCode(code) {
    if (typeof code !== 'string' || !CODE.test(code)) return null;
    const id = await this.ablage.get(`code:${code}`);
    if (!id) return null;
    const e = await this.ablage.get(`einladung:${id}`);
    return e && gleichText(e.code, code) ? e : null;
  }

  /** Ein Gast fragt mit dem Code der Einladung, einem Anzeigenamen und seiner Gerätekennung an. */
  async anfrage({ einladung: code, name, geraet, software }) {
    if (!this.signaturDa) return f('nicht_eingerichtet', 503);
    const sw = softwareDesTors(software);
    if (!sw) return f('software');
    await this.wartung();
    const e = await this.einladungZumCode(code);
    if (!e) return f('einladung', 404);
    const ez = this.einladungsZustand(e);
    if (ez === 'beendet') return f('einladung_beendet', 410);
    if (ez === 'abgelaufen') return f('einladung_abgelaufen', 410);
    if (ez === 'geschlossen') return f('einladung_geschlossen', 403);
    if (!softwareVon(e).includes(sw)) return f('software', 403);
    if (!this.begrenzen('einladung', e.id, zahl(this.env.LIMIT_ANFRAGE_EINLADUNG, 120))) return f('zu_viele', 429);
    const sauber = pruefeName(name);
    if (!sauber) return f('name');
    if (typeof geraet !== 'string' || !KENNUNG.test(geraet)) return f('eingabe');

    const jetzt = this.uhr();
    const schluessel = zufall(32);
    const vorhandenId = await this.ablage.get(`geraet:${e.id}:${geraet}`);
    const vorhanden = vorhandenId ? await this.ablage.get(`gast:${vorhandenId}`) : null;
    if (vorhanden) {
      if (vorhanden.zustand === 'abgelehnt' || vorhanden.zustand === 'gesperrt') {
        return { zustand: vorhanden.zustand };
      }
      vorhanden.schluessel = await hash(schluessel);
      if (vorhanden.zustand === 'wartet') vorhanden.name = sauber;
      vorhanden.geaendert = jetzt;
      await this.ablage.put(`gast:${vorhanden.id}`, vorhanden);
      return this.gastAntwort(vorhanden, e, schluessel);
    }

    const gaeste = (await this.gaesteListe()).filter((g) => g.einladung === e.id);
    if (gaeste.length >= MAX_GAESTE_JE_EINLADUNG) return f('einladung_voll', 403);
    if (e.hoechst && gaeste.filter((g) => g.zustand !== 'abgelehnt').length >= e.hoechst) return f('einladung_voll', 403);
    if (gaeste.filter((g) => g.zustand === 'wartet').length >= MAX_WARTENDE_JE_EINLADUNG) return f('zu_viele', 429);

    const gast = {
      id: zufall(16), einladung: e.id, name: sauber, geraet, schluessel: await hash(schluessel),
      zustand: 'wartet', erstellt: jetzt, geaendert: jetzt, software: softwareVon(e), // erbt die Software der Einladung
    };
    await this.ablage.put(`gast:${gast.id}`, gast);
    await this.ablage.put(`geraet:${e.id}:${geraet}`, gast.id);
    return this.gastAntwort(gast, e, schluessel);
  }

  async gastAntwort(gast, einladung, schluessel) {
    const aus = { gast: gast.id, zustand: gast.zustand, name: gast.name };
    if (schluessel) aus.schluessel = schluessel;
    if (gast.zustand === 'frei') Object.assign(aus, await this.gastZeichen(gast, einladung));
    return aus;
  }

  /** Das Gerät des Gasts fragt nach, ob entschieden wurde. */
  async status({ gast: id, schluessel, software }) {
    if (!this.signaturDa) return f('nicht_eingerichtet', 503);
    const sw = softwareDesTors(software);
    if (!sw) return f('software');
    if (typeof id !== 'string' || !KENNUNG.test(id) || typeof schluessel !== 'string' || schluessel.length > 100) return f('eingabe');
    const gast = await this.ablage.get(`gast:${id}`);
    if (!gast || !gleichText(gast.schluessel, await hash(schluessel))) return f('unbekannt', 404);
    const e = await this.ablage.get(`einladung:${gast.einladung}`);
    if (!e) return f('unbekannt', 404);
    const ez = this.einladungsZustand(e);
    if (ez === 'beendet') return f('einladung_beendet', 410);
    if (ez === 'abgelaufen') return f('einladung_abgelaufen', 410);
    if (!gastSoftware(gast, e).includes(sw)) return f('software', 403);
    return this.gastAntwort(gast, e, null);
  }

  async gaesteListe() {
    return [...(await this.ablage.list({ prefix: 'gast:' })).values()];
  }

  // ================================================================ Passkeys und Sitzungen

  get rpId() { return this.env.RP_ID || 'localhost'; }

  async passkeyAnzahl() {
    return (await this.ablage.list({ prefix: 'passkey:' })).size;
  }

  async vorgangAnlegen(art, challenge, konto) {
    const id = zufall(18);
    await this.ablage.put(`vorgang:${id}`, { art, challenge, konto, bis: this.uhr() + VORGANG_MS });
    return id;
  }

  /** Holt einen Vorgang und löscht ihn sofort (einmalig, auch bei späterem Fehlschlag). */
  async vorgangNehmen(id, arten) {
    if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{24}$/.test(id)) return null;
    const v = await this.ablage.get(`vorgang:${id}`);
    if (!v) return null;
    await this.ablage.delete(`vorgang:${id}`);
    if (![].concat(arten).includes(v.art) || v.bis <= this.uhr()) return null;
    return v;
  }

  /**
   * Schritt 1 der Passkey-Einrichtung. Der erste Passkey braucht den Einrichtungscode (Geheimnis EINRICHTUNG);
   * sobald einer besteht, ist dieser Weg gesperrt: Weitere Passkeys gibt es nur mit gültiger Sitzung.
   */
  async registrierenOptionen({ einrichtung, sitzung }) {
    await this.wartung();
    let konto;
    let art;
    if ((await this.passkeyAnzahl()) === 0) {
      const soll = this.env.EINRICHTUNG;
      if (typeof soll !== 'string' || soll.length < 8 || typeof einrichtung !== 'string' || einrichtung.length > 200
        || !gleichText(await hash(einrichtung), await hash(soll))) {
        return f('einrichtung', 403);
      }
      konto = zufall(16);
      art = 'einrichtung';
    } else {
      const s = await this.sitzungPruefen(sitzung);
      if (!s) return f('einrichtung_gesperrt', 403);
      konto = s.konto;
      art = 'weiterer';
    }
    const vorhandene = [...(await this.ablage.list({ prefix: 'passkey:' })).values()]
      .filter((p) => p.konto === konto).map((p) => ({ type: 'public-key', id: p.id }));
    const optionen = {
      challenge: zufall(32),
      rp: { id: this.rpId, name: 'Werkbank Elektrotechnik' },
      user: { id: konto, name: 'werkbank-lehrer', displayName: 'Werkbank Elektrotechnik – Lehrer' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      timeout: 120_000,
      attestation: 'none',
      excludeCredentials: vorhandene,
      authenticatorSelection: { residentKey: 'required', requireResidentKey: true, userVerification: 'required' },
    };
    const vorgang = await this.vorgangAnlegen(art, optionen.challenge, konto);
    return { vorgang, optionen };
  }

  /** Schritt 2: Antwort des Geräts prüfen, Passkey speichern, anmelden. */
  async registrieren({ vorgang, antwort, ursprung }) {
    const v = await this.vorgangNehmen(vorgang, ['einrichtung', 'weiterer']);
    if (!v) return f('passkey', 401);
    // Zwei gleichzeitige Erst-Einrichtungen: nur die erste gewinnt.
    if (v.art === 'einrichtung' && (await this.passkeyAnzahl()) > 0) return f('einrichtung_gesperrt', 403);
    let p;
    try {
      p = await registrierungPruefen(antwort, { challenge: v.challenge, ursprung, rpId: this.rpId });
    } catch {
      return f('passkey', 401);
    }
    if (await this.ablage.get(`passkey:${p.id}`)) return f('passkey', 409);
    const jetzt = this.uhr();
    if (!(await this.ablage.get(`konto:${v.konto}`))) await this.ablage.put(`konto:${v.konto}`, { id: v.konto, erstellt: jetzt });
    await this.ablage.put(`passkey:${p.id}`, { id: p.id, konto: v.konto, jwk: p.jwk, alg: p.alg, zaehler: p.zaehler, erstellt: jetzt });
    return this.anmeldeErgebnis(v.konto);
  }

  async anmeldenOptionen() {
    await this.wartung();
    const optionen = { challenge: zufall(32), rpId: this.rpId, timeout: 120_000, userVerification: 'required', allowCredentials: [] };
    const vorgang = await this.vorgangAnlegen('anmelden', optionen.challenge, null);
    return { vorgang, optionen };
  }

  async anmelden({ vorgang, antwort, ursprung }) {
    const v = await this.vorgangNehmen(vorgang, 'anmelden');
    if (!v) return f('passkey', 401);
    const id = antwort && typeof antwort.id === 'string' && antwort.id.length <= 1400 ? antwort.id : null;
    const p = id ? await this.ablage.get(`passkey:${id}`) : null;
    if (!p) return f('passkey', 401);
    let r;
    try {
      r = await anmeldungPruefen(antwort, p, { challenge: v.challenge, ursprung, rpId: this.rpId });
    } catch {
      return f('passkey', 401);
    }
    p.zaehler = r.zaehler;
    p.benutzt = this.uhr();
    await this.ablage.put(`passkey:${p.id}`, p);
    return this.anmeldeErgebnis(p.konto);
  }

  async anmeldeErgebnis(konto) {
    if (!this.signaturDa) return f('nicht_eingerichtet', 503);
    const sitzung = zufall(32);
    const sitzungBis = this.uhr() + zahl(this.env.SITZUNG_STUNDEN, 12) * 3_600_000;
    await this.ablage.put(`sitzung:${await hash(sitzung)}`, { konto, bis: sitzungBis });
    return { sitzung, sitzungBis, ...(await this.lehrerZeichen(konto)) };
  }

  /**
   * Bearer der Verwaltung: Web-Sitzung (Passkey) oder App-Schlüssel der iPhone-App.
   * Liefert { konto, art: 'sitzung' | 'app', app? } oder null.
   */
  async verwalterPruefen(token) {
    if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
    const h = await hash(token);
    const s = await this.ablage.get(`sitzung:${h}`);
    if (s) {
      if (s.bis <= this.uhr() || !(await this.ablage.get(`konto:${s.konto}`))) return null;
      return { konto: s.konto, art: 'sitzung' };
    }
    const a = await this.ablage.get(`app:${h}`);
    if (!a || !(await this.ablage.get(`konto:${a.konto}`))) return null;
    const jetzt = this.uhr();
    if (!a.zuletzt || jetzt - a.zuletzt >= APP_ZULETZT_MS) {
      a.zuletzt = jetzt;
      await this.ablage.put(`app:${h}`, a);
    }
    return { konto: a.konto, art: 'app', app: a.id };
  }

  async sitzungPruefen(token) {
    if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
    const s = await this.ablage.get(`sitzung:${await hash(token)}`);
    if (!s || s.bis <= this.uhr()) return null;
    if (!(await this.ablage.get(`konto:${s.konto}`))) return null;
    return s;
  }

  async abmelden({ sitzung }) {
    if (!(await this.sitzungPruefen(sitzung))) return f('sitzung', 401);
    await this.ablage.delete(`sitzung:${await hash(sitzung)}`);
    return { ok: true };
  }

  // ================================================================ Verwaltung (nur mit Sitzung)

  /** Einstieg für alle Verwaltungsaufrufe: prüft Sitzung bzw. App-Schlüssel, dann die Aktion. */
  async verwaltung({ sitzung, aktion, daten }) {
    const v = await this.verwalterPruefen(sitzung);
    if (!v) return f('sitzung', 401);
    await this.wartung();
    const d = daten && typeof daten === 'object' && !Array.isArray(daten) ? daten : {};
    switch (aktion) {
      case 'uebersicht': return this.uebersicht();
      case 'einstellung': return this.einstellung(d);
      case 'app-code': return this.appCode(v);
      case 'app-entkoppeln': return this.appEntkoppeln(d);
      case 'lizenz-neu': return this.lizenzNeu(d);
      case 'lizenz-aendern': return this.lizenzAendern(d);
      case 'lizenz-passwort': return this.lizenzPasswort(d);
      case 'lizenz-loeschen': return this.lizenzLoeschen(d);
      case 'einladung-neu': return this.einladungNeu(d);
      case 'einladung-aendern': return this.einladungAendern(d);
      case 'einladung-loeschen': return this.einladungLoeschen(d, true);
      case 'gaeste-loeschen': return this.einladungLoeschen(d, false);
      case 'gast-setzen': return this.gastSetzen(d);
      case 'gast-loeschen': return this.gastLoeschen(d);
      default: return f('nicht_gefunden', 404);
    }
  }

  async uebersicht() {
    const jetzt = this.uhr();
    const gaeste = await this.gaesteListe();
    const einladungen = [...(await this.ablage.list({ prefix: 'einladung:' })).values()]
      .sort((a, b) => b.erstellt - a.erstellt)
      .map((e) => ({
        id: e.id, code: e.code, bezeichnung: e.bezeichnung, bis: e.bis, hoechst: e.hoechst || null,
        erstellt: e.erstellt, zustand: this.einladungsZustand(e), software: softwareVon(e),
        gaeste: gaeste.filter((g) => g.einladung === e.id).sort((a, b) => a.erstellt - b.erstellt)
          .map((g) => ({
            id: g.id, name: g.name, zustand: g.zustand, erstellt: g.erstellt, geaendert: g.geaendert,
            software: gastSoftware(g, e),
          })),
      }));
    const lizenzen = [...(await this.ablage.list({ prefix: 'lizenz:' })).values()]
      .sort((a, b) => a.name.localeCompare(b.name, 'de') || a.erstellt - b.erstellt)
      .map((l) => this.lizenzAus(l));
    const offen = einladungen.reduce((s, e) => s + (e.zustand === 'offen' || e.zustand === 'geschlossen'
      ? e.gaeste.filter((g) => g.zustand === 'wartet').length : 0), 0)
      + lizenzen.filter((l) => l.zustand === 'beantragt').length;
    const apps = [...(await this.ablage.list({ prefix: 'app:' })).values()]
      .sort((a, b) => a.erstellt - b.erstellt)
      .map((a) => ({ id: a.id, geraet: a.geraet, erstellt: a.erstellt, zuletzt: a.zuletzt || null }));
    const antraege = await this.antraegeAn();
    return { jetzt, schuljahresende: schuljahresende(jetzt), einladungen, offen, lizenzen, apps, antraege };
  }

  async einladungNeu({ bezeichnung, bis, hoechst, software }) {
    const b = pruefeBezeichnung(bezeichnung);
    if (!b) return f('bezeichnung');
    const sw = softwareListe(software, [STANDARD_SOFTWARE]);
    if (!sw) return f('software');
    let ende = tagesende(bis);
    const jetzt = this.uhr();
    if (!ende || ende <= jetzt) return f('bis');
    ende = Math.min(ende, schuljahresende(jetzt));
    let h = null;
    if (hoechst !== undefined && hoechst !== null && hoechst !== '') {
      h = Number(hoechst);
      if (!Number.isInteger(h) || h < 1 || h > MAX_GAESTE_JE_EINLADUNG) return f('hoechst');
    }
    if ((await this.ablage.list({ prefix: 'einladung:' })).size >= MAX_EINLADUNGEN) return f('zu_viele_einladungen', 409);
    const e = {
      id: zufall(16), code: zufall(16), bezeichnung: b, bis: ende, hoechst: h, offen: true, beendet: 0, erstellt: jetzt,
      software: sw,
    };
    await this.ablage.put(`einladung:${e.id}`, e);
    await this.ablage.put(`code:${e.code}`, e.id);
    return { einladung: { id: e.id, code: e.code, bezeichnung: b, bis: ende, hoechst: h, zustand: 'offen', software: sw } };
  }

  async einladungHolen(id) {
    if (typeof id !== 'string' || !KENNUNG.test(id)) return null;
    return this.ablage.get(`einladung:${id}`);
  }

  /** Aktion (schliessen | oeffnen | beenden) und/oder neue Software; die Gäste der Einladung erben die neue Software. */
  async einladungAendern({ einladung, aktion, software }) {
    const sw = softwareListe(software, null);
    if (software !== undefined && software !== null && !sw) return f('software');
    if (aktion === undefined && !sw) return f('eingabe');
    if (aktion !== undefined && !['schliessen', 'oeffnen', 'beenden'].includes(aktion)) return f('eingabe');
    const e = await this.einladungHolen(einladung);
    if (!e) return f('unbekannt', 404);
    if (aktion === 'schliessen') e.offen = false;
    else if (aktion === 'oeffnen') { if (e.beendet) return f('einladung_beendet', 409); e.offen = true; }
    else if (aktion === 'beenden') { e.offen = false; e.beendet = e.beendet || this.uhr(); }
    if (sw) {
      e.software = sw;
      for (const g of await this.gaesteListe()) {
        if (g.einladung === e.id) await this.ablage.put(`gast:${g.id}`, { ...g, software: sw });
      }
    }
    await this.ablage.put(`einladung:${e.id}`, e);
    return { ok: true, zustand: this.einladungsZustand(e), software: softwareVon(e) };
  }

  /** Alle Gäste einer Einladung löschen (mitEinladung: auch die Einladung selbst). */
  async einladungLoeschen({ einladung }, mitEinladung) {
    const e = await this.einladungHolen(einladung);
    if (!e) return f('unbekannt', 404);
    const weg = [];
    for (const g of await this.gaesteListe()) {
      if (g.einladung === e.id) weg.push(`gast:${g.id}`, `geraet:${e.id}:${g.geraet}`);
    }
    if (mitEinladung) weg.push(`einladung:${e.id}`, `code:${e.code}`);
    await this.loeschen(weg);
    return { ok: true, geloescht: weg.filter((k) => k.startsWith('gast:')).length };
  }

  async gastHolen(id) {
    if (typeof id !== 'string' || !KENNUNG.test(id)) return null;
    return this.ablage.get(`gast:${id}`);
  }

  async gastSetzen({ gast, zustand }) {
    if (!ZUSTAENDE.has(zustand) || zustand === 'wartet') return f('eingabe');
    const g = await this.gastHolen(gast);
    if (!g) return f('unbekannt', 404);
    g.zustand = zustand;
    g.geaendert = this.uhr();
    await this.ablage.put(`gast:${g.id}`, g);
    return { ok: true, zustand };
  }

  async gastLoeschen({ gast }) {
    const g = await this.gastHolen(gast);
    if (!g) return f('unbekannt', 404);
    await this.ablage.delete([`gast:${g.id}`, `geraet:${g.einladung}:${g.geraet}`]);
    return { ok: true };
  }

  // ================================================================ Zugänge mit Passwort (Lizenzen)

  /** Zustand einer Lizenz für Antworten: 'beantragt' | 'aktiv' | 'gesperrt' | 'abgelaufen'. */
  lizenzZustand(l) {
    if (l.zustand === 'beantragt') return 'beantragt';
    if (l.zustand === 'gesperrt') return 'gesperrt';
    return l.bis <= this.uhr() ? 'abgelaufen' : 'aktiv';
  }

  /** Lizenz ohne Salz, Hash und Passwort-Fassung. */
  lizenzAus(l) {
    return {
      id: l.id, name: l.name, art: l.art, kennung: l.kennung, bis: l.bis ?? null, zustand: this.lizenzZustand(l),
      erstellt: l.erstellt, geaendert: l.geaendert, zuletzt: l.zuletzt || null, anmeldungen: l.anmeldungen || 0,
      notiz: l.notiz || null, software: softwareVon(l),
    };
  }

  async lizenzZeichen(l) {
    const jetzt = this.uhr();
    const bis = Math.min(l.bis, jetzt + LIZENZ_ZEICHEN_TAGE * TAG_MS);
    const zeichen = await zeichenAusstellen(this.signatur, { a: 'z', k: l.id, pv: l.pv, bis, ab: jetzt });
    return { zeichen, bis };
  }

  /** Ablaufdatum einer Lizenz: "JJJJ-MM-TT", in der Zukunft, höchstens rund 10 Jahre voraus → ms oder null. */
  lizenzBis(text) {
    const ende = tagesende(text);
    const jetzt = this.uhr();
    return ende && ende > jetzt && ende <= jetzt + LIZENZ_HOECHST_TAGE * TAG_MS ? ende : null;
  }

  /** Neues Passwort: eigenes (8–64 Zeichen) oder erzeugt. Liefert { klar, salz, hash } oder null. */
  async passwortSetzen(passwort) {
    let klar;
    if (passwort === undefined || passwort === null || passwort === '') klar = passwortErzeugen();
    else {
      if (typeof passwort !== 'string' || passwort.length > 200) return null;
      klar = passwort.normalize('NFC').trim();
      const laenge = [...klar].length;
      if (laenge < 8 || laenge > 64 || /[\u0000-\u001f\u007f]/.test(klar)) return null;
    }
    const salz = zufall(16);
    return { klar, salz, hash: await passwortHash(passwortNormal(klar), salz) };
  }

  async lizenzHolen(id) {
    if (typeof id !== 'string' || !KENNUNG.test(id)) return null;
    return (await this.ablage.get(`lizenz:${id}`)) || null;
  }

  async lizenzNeu({ name, art, kennung, passwort, bis, software }) {
    const n = pruefeName(name, 40);
    if (!n) return f('name');
    if (!LIZENZ_ARTEN.has(art)) return f('art');
    const sw = softwareListe(software, [STANDARD_SOFTWARE]);
    if (!sw) return f('software');
    const ende = this.lizenzBis(bis);
    if (!ende) return f('bis');
    let k = null;
    if (kennung !== undefined && kennung !== null && kennung !== '') {
      k = pruefeAnmeldename(kennung);
      if (!k) return f('kennung');
    }
    const pw = await this.passwortSetzen(passwort);
    if (!pw) return f('passwort');
    // Ab hier nur noch Zugriffe auf die Ablage (keine Rechnung dazwischen): Eindeutigkeit bleibt gewahrt.
    if ((await this.ablage.list({ prefix: 'lizenz:' })).size >= MAX_LIZENZEN) return f('voll', 409);
    if (k) {
      if (await this.ablage.get(`lizenzname:${k}`)) return f('kennung_vergeben', 409);
    } else {
      k = await this.freierAnmeldename(n);
      if (!k) return f('kennung_vergeben', 409);
    }
    const jetzt = this.uhr();
    const l = {
      id: zufall(16), name: n, art, kennung: k, bis: ende, zustand: 'aktiv', erstellt: jetzt, geaendert: jetzt,
      zuletzt: null, anmeldungen: 0, salz: pw.salz, hash: pw.hash, pv: 1, software: sw,
    };
    await this.ablage.put(`lizenz:${l.id}`, l);
    await this.ablage.put(`lizenzname:${k}`, l.id);
    return { lizenz: this.lizenzAus(l), passwort: pw.klar };
  }

  /** Freier Anmeldename aus dem Anzeigenamen: „marc.weber“, bei Gleichheit „marc.weber2“ … (oder null). */
  async freierAnmeldename(name) {
    const basis = anmeldenameAusName(name, 20);
    for (let i = 1; i < 10_000; i++) {
      const versuch = i === 1 ? basis : `${basis}${i}`;
      if (!(await this.ablage.get(`lizenzname:${versuch}`))) return versuch;
    }
    return null;
  }

  async lizenzAendern({ lizenz, name, art, bis, zustand, software }) {
    let n, ende, sw;
    if (name !== undefined && !(n = pruefeName(name, 40))) return f('name');
    if (art !== undefined && !LIZENZ_ARTEN.has(art)) return f('art');
    if (bis !== undefined && !(ende = this.lizenzBis(bis))) return f('bis');
    if (zustand !== undefined && !LIZENZ_ZUSTAENDE.has(zustand)) return f('zustand');
    if (software !== undefined && !(sw = softwareListe(software, null))) return f('software');
    const l = await this.lizenzHolen(lizenz);
    if (!l) return f('unbekannt', 404);
    // Freigeben eines Antrags (beantragt → aktiv/gesperrt): Ablauf ist Pflicht.
    if (l.zustand === 'beantragt' && zustand !== undefined && !ende) return f('bis');
    if (n) l.name = n;
    if (art !== undefined) l.art = art;
    if (ende) l.bis = ende;
    if (zustand !== undefined) l.zustand = zustand;
    if (sw) l.software = sw;
    l.geaendert = this.uhr();
    await this.ablage.put(`lizenz:${l.id}`, l);
    return { lizenz: this.lizenzAus(l) };
  }

  async lizenzPasswort({ lizenz, passwort }) {
    if (!(await this.lizenzHolen(lizenz))) return f('unbekannt', 404);
    const pw = await this.passwortSetzen(passwort);
    if (!pw) return f('passwort');
    const l = await this.lizenzHolen(lizenz); // nach der Rechnung frisch lesen
    if (!l) return f('unbekannt', 404);
    Object.assign(l, { salz: pw.salz, hash: pw.hash, pv: (l.pv || 1) + 1, geaendert: this.uhr() });
    await this.ablage.put(`lizenz:${l.id}`, l);
    this.fehlversuche.delete(l.kennung);
    return { lizenz: this.lizenzAus(l), passwort: pw.klar };
  }

  async lizenzLoeschen({ lizenz }) {
    const l = await this.lizenzHolen(lizenz);
    if (!l) return f('unbekannt', 404);
    const weg = [`lizenz:${l.id}`];
    if ((await this.ablage.get(`lizenzname:${l.kennung}`)) === l.id) weg.push(`lizenzname:${l.kennung}`);
    await this.ablage.delete(weg);
    return { ok: true };
  }

  /** Fehlversuchs-Sperre: true, wenn der Anmeldename gerade gesperrt ist. */
  gesperrtWegenFehlern(schluessel) {
    const e = this.fehlversuche.get(schluessel);
    return !!e && e.gesperrtBis > this.uhr();
  }

  /** Zählt einen Fehlversuch; false, wenn kein Platz mehr ist (dann lieber ablehnen als vergessen). */
  fehlversuch(schluessel) {
    const jetzt = this.uhr();
    if (this.fehlversuche.size >= FEHL_MAX_EINTRAEGE && !this.fehlversuche.has(schluessel)) {
      for (const [k, e] of this.fehlversuche) {
        if (e.gesperrtBis <= jetzt && e.zeiten.every((t) => t <= jetzt - FEHL_FENSTER_MS)) this.fehlversuche.delete(k);
      }
      if (this.fehlversuche.size >= FEHL_MAX_EINTRAEGE) return false;
    }
    const e = this.fehlversuche.get(schluessel) || { zeiten: [], gesperrtBis: 0 };
    e.zeiten = e.zeiten.filter((t) => t > jetzt - FEHL_FENSTER_MS);
    e.zeiten.push(jetzt);
    if (e.zeiten.length >= FEHL_GRENZE) { e.gesperrtBis = jetzt + FEHL_SPERRE_MS; e.zeiten = []; }
    this.fehlversuche.set(schluessel, e);
    return true;
  }

  /** Anmeldung mit Anmeldename und Passwort (Werkbank). */
  async lizenzAnmelden({ kennung, passwort, software }) {
    if (!this.signaturDa) return f('nicht_eingerichtet', 503);
    if (typeof kennung !== 'string' || typeof passwort !== 'string' || kennung.length > 100 || passwort.length > 200) {
      return f('eingabe');
    }
    const sw = softwareDesTors(software);
    if (!sw) return f('software');
    await this.wartung();
    const schluessel = kennung.trim().toLowerCase();
    if (this.gesperrtWegenFehlern(schluessel)) return f('zu_viele', 429);
    const k = pruefeAnmeldename(kennung);
    const id = k ? await this.ablage.get(`lizenzname:${k}`) : null;
    const gefunden = id ? await this.lizenzHolen(id) : null;
    // Hash immer rechnen (auch für unbekannte Namen), Vergleich in gleichbleibender Zeit.
    const ist = await passwortHash(passwortNormal(passwort), gefunden ? gefunden.salz : ERSATZ_SALZ);
    const passt = gleichText(ist, gefunden ? gefunden.hash : ERSATZ_HASH) && !!gefunden;
    if (!passt) {
      if (!this.fehlversuch(schluessel)) return f('zu_viele', 429);
      return f('anmeldung', 401);
    }
    const l = await this.lizenzHolen(gefunden.id); // nach der Rechnung frisch lesen
    if (!l || l.pv !== gefunden.pv) return f('anmeldung', 401);
    this.fehlversuche.delete(schluessel);
    // Erst nach richtigem Passwort: Zugang gilt nicht für die Software dieses Tors.
    if (!softwareVon(l).includes(sw)) return f('software', 403);
    if (l.zustand === 'beantragt') return f('wartet', 403);
    if (l.zustand === 'gesperrt') return f('gesperrt', 403);
    if (l.bis <= this.uhr()) return f('abgelaufen', 410);
    l.zuletzt = this.uhr();
    l.anmeldungen = (l.anmeldungen || 0) + 1;
    await this.ablage.put(`lizenz:${l.id}`, l);
    return { ...(await this.lizenzZeichen(l)), name: l.name, art: l.art };
  }

  // ================================================================ iPhone-App koppeln

  /** Koppel-Code erzeugen: nur mit Web-Sitzung (ein App-Schlüssel darf keinen neuen Code holen). */
  async appCode(v) {
    if (v.art !== 'sitzung') return f('nur_sitzung', 403);
    const code = zifferncode();
    const h = await hash(code);
    // Höchstens ein gültiger Code zur Zeit: ältere verfallen.
    const alt = [...(await this.ablage.list({ prefix: 'koppeln:' })).keys()];
    if (alt.length) await this.loeschen(alt);
    const bis = this.uhr() + KOPPELN_MS;
    await this.ablage.put(`koppeln:${h}`, { konto: v.konto, bis });
    return { code, bis };
  }

  /** Die App löst den Code ein und bekommt ihren dauerhaften Schlüssel. */
  async koppeln({ code, geraet }) {
    const g = pruefeName(geraet, 40, 1);
    if (!g) return f('eingabe');
    const c = typeof code === 'string' && code.length <= 40 ? code.replace(/[\s-]/g, '') : '';
    if (!/^\d{8}$/.test(c)) return f('code', 403);
    const h = await hash(c);
    const schluessel = zufall(32);
    const sh = await hash(schluessel);
    await this.wartung();
    // Ab hier nur Zugriffe auf die Ablage: ein Code wird höchstens einmal eingelöst.
    const k = await this.ablage.get(`koppeln:${h}`);
    if (!k) {
      // Raten verhindern: nach 20 falschen Codes verfällt der gerade gültige Code (die Lehrkraft holt einen neuen).
      this.koppelFehler = (this.koppelFehler || 0) + 1;
      if (this.koppelFehler >= 20) {
        this.koppelFehler = 0;
        const alle = [...(await this.ablage.list({ prefix: 'koppeln:' })).keys()];
        if (alle.length) await this.loeschen(alle);
      }
      return f('code', 403);
    }
    this.koppelFehler = 0;
    if (k.bis <= this.uhr() || !(await this.ablage.get(`konto:${k.konto}`))) {
      await this.ablage.delete(`koppeln:${h}`);
      return f('code', 403);
    }
    if ((await this.ablage.list({ prefix: 'app:' })).size >= MAX_APPS) return f('voll', 409);
    await this.ablage.delete(`koppeln:${h}`);
    const jetzt = this.uhr();
    const id = zufall(16);
    await this.ablage.put(`app:${sh}`, { id, konto: k.konto, geraet: g, erstellt: jetzt, zuletzt: jetzt });
    return { schluessel, konto: k.konto, app: id }; // `app`: eigene Kennung (zum Selbst-Entkoppeln)
  }

  async appEntkoppeln({ app }) {
    if (typeof app !== 'string' || !KENNUNG.test(app)) return f('unbekannt', 404);
    for (const [k, a] of await this.ablage.list({ prefix: 'app:' })) {
      if (a.id === app) { await this.ablage.delete(k); return { ok: true }; }
    }
    return f('unbekannt', 404);
  }

  // ================================================================ Zugang beantragen (erst Freigabe, dann Anmeldung)

  /** Schalter „Anträge annehmen“; ohne Eintrag in der Ablage aus. */
  async antraegeAn() {
    const e = await this.ablage.get('einstellung');
    return !!(e && e.antraege === true);
  }

  /** Für die Anmeldemaske: ob „Zugang beantragen“ angeboten wird. */
  async lage() {
    return { antraege: await this.antraegeAn() };
  }

  /** Verwaltung: Schalter setzen (ohne Angabe nur lesen). */
  async einstellung({ antraege }) {
    if (antraege !== undefined) {
      if (typeof antraege !== 'boolean') return f('eingabe');
      const e = (await this.ablage.get('einstellung')) || {};
      await this.ablage.put('einstellung', { ...e, antraege });
    }
    return { antraege: await this.antraegeAn() };
  }

  /** Jemand ohne Zugang beantragt einen: Lizenz im Zustand „beantragt“ mit selbst gewähltem Passwort. */
  async antragStellen({ name, passwort, notiz, software }) {
    const sw = softwareDesTors(software);
    if (!sw) return f('software');
    if (!(await this.antraegeAn())) return f('aus', 403);
    await this.wartung();
    const n = pruefeName(name, 40);
    if (!n) return f('name');
    if (typeof passwort !== 'string' || !passwort.trim()) return f('passwort');
    let nz = null;
    if (notiz !== undefined && notiz !== null && notiz !== '') {
      nz = pruefeBezeichnung(notiz);
      if (!nz) return f('notiz');
    }
    const pw = await this.passwortSetzen(passwort);
    if (!pw) return f('passwort');
    const schluessel = zufall(32);
    const sh = await hash(schluessel);
    // Ab hier nur Zugriffe auf die Ablage: Eindeutigkeit des Anmeldenamens bleibt gewahrt.
    if (!(await this.antraegeAn())) return f('aus', 403);
    const alle = [...(await this.ablage.list({ prefix: 'lizenz:' })).values()];
    if (alle.length >= MAX_LIZENZEN || alle.filter((l) => l.zustand === 'beantragt').length >= MAX_ANTRAEGE) return f('voll', 409);
    const k = await this.freierAnmeldename(n);
    if (!k) return f('voll', 409);
    const jetzt = this.uhr();
    const l = {
      id: zufall(16), name: n, art: 'schueler', kennung: k, bis: null, zustand: 'beantragt', notiz: nz,
      erstellt: jetzt, geaendert: jetzt, zuletzt: null, anmeldungen: 0, salz: pw.salz, hash: pw.hash, pv: 1,
      schluessel: sh, software: [sw], // Antrag gilt für die Software des Tors, an dem er gestellt wurde
    };
    await this.ablage.put(`lizenz:${l.id}`, l);
    await this.ablage.put(`lizenzname:${k}`, l.id);
    return { antrag: l.id, schluessel, kennung: k, name: n };
  }

  /** Das Gerät des Antragstellers fragt nach, ob freigegeben wurde. */
  async antragStatus({ antrag, schluessel, software }) {
    if (!this.signaturDa) return f('nicht_eingerichtet', 503);
    const sw = softwareDesTors(software);
    if (!sw) return f('software');
    if (typeof antrag !== 'string' || !KENNUNG.test(antrag) || typeof schluessel !== 'string' || schluessel.length > 100) {
      return f('eingabe');
    }
    await this.wartung();
    const h = await hash(schluessel);
    const l = await this.lizenzHolen(antrag);
    if (!l) return { zustand: 'abgelehnt' }; // gelöscht (abgelehnt) oder verfallen
    if (typeof l.schluessel !== 'string' || !gleichText(l.schluessel, h)) return f('unbekannt', 404);
    const zustand = this.lizenzZustand(l);
    const aus = { zustand, kennung: l.kennung, name: l.name };
    if (zustand !== 'aktiv') return aus;
    // Freigegeben, aber nicht für diese Software: kein Zeichen, der Abholschlüssel bleibt gültig.
    if (!softwareVon(l).includes(sw)) return { ...aus, zustand: 'software' };
    l.zuletzt = this.uhr();
    l.anmeldungen = (l.anmeldungen || 0) + 1;
    // Der Abholschlüssel gilt genau einmal: danach zählen nur noch Anmeldename und Passwort
    // (sonst bliebe er nach einem neuen Passwort ein zweiter Schlüssel).
    delete l.schluessel;
    await this.ablage.put(`lizenz:${l.id}`, l);
    return { ...aus, ...(await this.lizenzZeichen(l)), art: l.art };
  }
}
