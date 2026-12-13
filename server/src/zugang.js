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
import {
  CODE, KENNUNG, gleichText, hash, pruefeBezeichnung, pruefeName, schuljahresende, tagesende, zahl, zufall,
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

const f = (fehler, status = 400) => ({ fehler, status });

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
  async zeichenPruefen({ zeichen }) {
    if (!this.signaturDa) return f('nicht_eingerichtet', 503);
    const inhalt = await zeichenLesen(this.signatur, zeichen);
    if (!inhalt) return { gueltig: false, grund: 'form' };
    if (inhalt.bis <= this.uhr()) return { gueltig: false, grund: 'abgelaufen' };
    if (inhalt.a === 'l') {
      const konto = KENNUNG.test(inhalt.k) ? await this.ablage.get(`konto:${inhalt.k}`) : null;
      if (!konto) return { gueltig: false, grund: 'widerrufen' };
      return { gueltig: true, art: 'lehrer', name: '', ...(await this.lehrerZeichen(inhalt.k)) };
    }
    const gast = KENNUNG.test(inhalt.k) ? await this.ablage.get(`gast:${inhalt.k}`) : null;
    if (!gast || gast.einladung !== inhalt.e || gast.zustand !== 'frei') return { gueltig: false, grund: 'widerrufen' };
    const einladung = await this.ablage.get(`einladung:${gast.einladung}`);
    if (!einladung) return { gueltig: false, grund: 'widerrufen' };
    const ez = this.einladungsZustand(einladung);
    if (ez === 'beendet' || ez === 'abgelaufen') return { gueltig: false, grund: 'einladung' };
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
  async anfrage({ einladung: code, name, geraet }) {
    if (!this.signaturDa) return f('nicht_eingerichtet', 503);
    await this.wartung();
    const e = await this.einladungZumCode(code);
    if (!e) return f('einladung', 404);
    const ez = this.einladungsZustand(e);
    if (ez === 'beendet') return f('einladung_beendet', 410);
    if (ez === 'abgelaufen') return f('einladung_abgelaufen', 410);
    if (ez === 'geschlossen') return f('einladung_geschlossen', 403);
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
      zustand: 'wartet', erstellt: jetzt, geaendert: jetzt,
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
  async status({ gast: id, schluessel }) {
    if (!this.signaturDa) return f('nicht_eingerichtet', 503);
    if (typeof id !== 'string' || !KENNUNG.test(id) || typeof schluessel !== 'string' || schluessel.length > 100) return f('eingabe');
    const gast = await this.ablage.get(`gast:${id}`);
    if (!gast || !gleichText(gast.schluessel, await hash(schluessel))) return f('unbekannt', 404);
    const e = await this.ablage.get(`einladung:${gast.einladung}`);
    if (!e) return f('unbekannt', 404);
    const ez = this.einladungsZustand(e);
    if (ez === 'beendet') return f('einladung_beendet', 410);
    if (ez === 'abgelaufen') return f('einladung_abgelaufen', 410);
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

  /** Einstieg für alle Verwaltungsaufrufe: prüft die Sitzung, dann die Aktion. */
  async verwaltung({ sitzung, aktion, daten }) {
    if (!(await this.sitzungPruefen(sitzung))) return f('sitzung', 401);
    await this.wartung();
    const d = daten && typeof daten === 'object' ? daten : {};
    switch (aktion) {
      case 'uebersicht': return this.uebersicht();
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
        erstellt: e.erstellt, zustand: this.einladungsZustand(e),
        gaeste: gaeste.filter((g) => g.einladung === e.id).sort((a, b) => a.erstellt - b.erstellt)
          .map((g) => ({ id: g.id, name: g.name, zustand: g.zustand, erstellt: g.erstellt, geaendert: g.geaendert })),
      }));
    const offen = einladungen.reduce((s, e) => s + (e.zustand === 'offen' || e.zustand === 'geschlossen'
      ? e.gaeste.filter((g) => g.zustand === 'wartet').length : 0), 0);
    return { jetzt, schuljahresende: schuljahresende(jetzt), einladungen, offen };
  }

  async einladungNeu({ bezeichnung, bis, hoechst }) {
    const b = pruefeBezeichnung(bezeichnung);
    if (!b) return f('bezeichnung');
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
    const e = { id: zufall(16), code: zufall(16), bezeichnung: b, bis: ende, hoechst: h, offen: true, beendet: 0, erstellt: jetzt };
    await this.ablage.put(`einladung:${e.id}`, e);
    await this.ablage.put(`code:${e.code}`, e.id);
    return { einladung: { id: e.id, code: e.code, bezeichnung: b, bis: ende, hoechst: h, zustand: 'offen' } };
  }

  async einladungHolen(id) {
    if (typeof id !== 'string' || !KENNUNG.test(id)) return null;
    return this.ablage.get(`einladung:${id}`);
  }

  async einladungAendern({ einladung, aktion }) {
    const e = await this.einladungHolen(einladung);
    if (!e) return f('unbekannt', 404);
    if (aktion === 'schliessen') e.offen = false;
    else if (aktion === 'oeffnen') { if (e.beendet) return f('einladung_beendet', 409); e.offen = true; }
    else if (aktion === 'beenden') { e.offen = false; e.beendet = e.beendet || this.uhr(); }
    else return f('eingabe');
    await this.ablage.put(`einladung:${e.id}`, e);
    return { ok: true, zustand: this.einladungsZustand(e) };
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
}
