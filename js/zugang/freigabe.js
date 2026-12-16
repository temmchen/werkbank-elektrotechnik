// Freigabeseite (zugang/index.html): Lehrkraft meldet sich mit Passkey an, legt Einladungen mit QR-Code an,
// lässt Gäste zu oder lehnt sie ab, sperrt und löscht, koppelt die iPhone-App (docs/LIZENZEN.md).
// Alle Namen gehen nur über textContent in die Seite.
import { NetzFehler, ladeKonfig, rufe } from './api.js';
import { entfernen, lesen, schreiben } from './ablage.js';
import { passkeyAnmelden, passkeyEinrichten, passkeysMoeglich } from './passkey.js';
import { qrMatrix, qrSvg } from './qr.js';
import { sprache, spracheWechseln, t } from './texte.js';

const SITZUNG = 'sitzung';
const AKTUALISIEREN_MS = 4000;
const holen = (...a) => globalThis.fetch(...a);
const $ = (id) => document.getElementById(id);

let server = '';
let daten = null;          // letzte Übersicht
let bekannteWartende = null; // Kennungen der wartenden Gäste (für den Hinweis auf neue Anfragen)
let uhr = null;
let ton = null;            // AudioContext, erst nach einer Berührung erlaubt (iOS)
let qrEinladung = null;
let letzterStand = '';     // zuletzt gezeichneter Stand (unverändert → nicht neu zeichnen)
let serverVersatz = 0;     // Uhr des Dienstes minus eigene Uhr (für die Restzeit des Koppel-Codes)
let appCode = null;        // { code, ende (eigene Uhr), bekannt: Set der App-Kennungen beim Erzeugen }
let appUhr = null;         // Sekundentakt der Restzeit

// ------------------------------------------------------------------ kleine Helfer

function el(tag, eig = {}, ...kinder) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(eig)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kinder.filter(Boolean));
  return e;
}

function melde(text, fehler = false) {
  const m = $('meldung');
  m.textContent = text || '';
  m.className = 'meldung' + (fehler ? ' fehler' : '');
}

const datum = (ms) => new Date(ms).toLocaleDateString(sprache() === 'fr' ? 'fr-LU' : 'de-LU', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }); // Abläufe sind Tagesenden in UTC
const zeit = (ms) => new Date(ms).toLocaleTimeString(sprache() === 'fr' ? 'fr-LU' : 'de-LU', { hour: '2-digit', minute: '2-digit' });
const isoTag = (ms) => new Date(ms).toISOString().slice(0, 10);
const ortsDatum = (ms) => new Date(ms).toLocaleDateString(sprache() === 'fr' ? 'fr-LU' : 'de-LU', { day: '2-digit', month: '2-digit', year: 'numeric' });
const ortsZeit = (ms) => new Date(ms).toLocaleString(sprache() === 'fr' ? 'fr-LU' : 'de-LU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

function sitzung() {
  const s = lesen(SITZUNG);
  return s && s.server === server && s.bis > Date.now() ? s.sitzung : null;
}

/** Seiten der anderen Softwaren (gleicher Ursprung temmchen.github.io). */
const WERKSTATT = 'https://temmchen.github.io/smarthome-werkstatt/';
const DIGITAL = 'https://temmchen.github.io/digital-werkstatt-schueler/';

/** Software einer Einladung (Dienst 1.3.0); ohne Feld (älterer Dienst) Elektrotechnik. */
function softwareVon(e) {
  const s = e && Array.isArray(e.software) ? e.software : [];
  return s.length ? s : ['elektrotechnik'];
}

/**
 * Adresse der Einladung: Werkbank …/index.html?einladung=<code> (neben dem Ordner zugang/); gilt die Einladung nur
 * nicht für die Werkbank, die Seite der ersten genannten Software (…/smarthome-werkstatt/ bzw.
 * …/digital-werkstatt-schueler/) mit ?einladung=<code>.
 */
function einladungsAdresse(code, software = ['elektrotechnik']) {
  const u = new URL(software.includes('elektrotechnik') ? new URL('../index.html', location.href) : software[0] === 'digital' ? DIGITAL : WERKSTATT);
  u.search = '';
  u.hash = '';
  u.searchParams.set('einladung', code);
  return u.href;
}

async function verwaltung(aktion, body = {}) {
  const token = sitzung();
  if (!token) { abgemeldet(); return null; }
  let r;
  try {
    r = await rufe(holen, server, `/api/verwaltung/${aktion}`, body, { token });
  } catch (e) {
    if (e instanceof NetzFehler) { melde(t('keinNetz'), true); return null; }
    throw e;
  }
  if (r.status === 401) { abgemeldet(t('sitzung')); return null; }
  if (r.status !== 200) { melde(t(r.daten.fehler), true); return null; }
  return r.daten;
}

// ------------------------------------------------------------------ Ton und Vibration

function tonFreigeben() {
  if (ton) return;
  try {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (AC) ton = new AC();
  } catch { ton = null; }
}

function signal() {
  try { navigator.vibrate?.([180, 80, 180]); } catch { /* nicht überall vorhanden */ }
  if (!ton) return;
  try {
    if (ton.state === 'suspended') ton.resume();
    const jetzt = ton.currentTime;
    for (const [ab, hz] of [[0, 880], [0.18, 1175]]) {
      const o = ton.createOscillator();
      const g = ton.createGain();
      o.frequency.value = hz;
      g.gain.setValueAtTime(0.0001, jetzt + ab);
      g.gain.exponentialRampToValueAtTime(0.25, jetzt + ab + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, jetzt + ab + 0.16);
      o.connect(g).connect(ton.destination);
      o.start(jetzt + ab);
      o.stop(jetzt + ab + 0.18);
    }
  } catch { /* Ton ist nur Zugabe */ }
}

// ------------------------------------------------------------------ Anmelden

function abgemeldet(hinweis = '') {
  entfernen(SITZUNG);
  stoppen();
  appCodeWeg();
  daten = null;
  letzterStand = '';
  bekannteWartende = null;
  $('abmelden').hidden = true;
  $('alarm').hidden = true;
  document.title = `${t('freigabeTitel')} – ${t('titel')}`;
  zeichneAnmeldung(hinweis);
}

function angemeldet(r) {
  schreiben(SITZUNG, { server, sitzung: r.sitzung, bis: r.sitzungBis });
  // Dieses Gerät ist damit auch in der Werkbank selbst frei (gleiche Ablage wie js/zugang/tor.js).
  if (r.zeichen) schreiben('zeichen', { server, zeichen: r.zeichen, bis: r.bis, name: '', art: 'lehrer', bestaetigt: Date.now() });
  $('abmelden').hidden = false;
  melde('');
  aktualisieren();
}

function zeichneAnmeldung(hinweis = '') {
  const inhalt = $('inhalt');
  inhalt.replaceChildren();
  if (!server) { inhalt.append(el('div', { class: 'karte' }, el('p', { text: t('keinServer') }))); return; }
  if (!passkeysMoeglich()) { inhalt.append(el('div', { class: 'karte' }, el('p', { text: t('passkeyFehlt') }))); return; }

  const anmelden = el('button', { class: 'haupt', type: 'button', text: t('anmelden') });
  anmelden.addEventListener('click', async () => {
    tonFreigeben();
    anmelden.disabled = true;
    melde('');
    try {
      const r = await passkeyAnmelden(holen, server);
      if (r.fehler) melde(t(r.fehler), true); else angemeldet(r);
    } catch { melde(t('keinNetz'), true); }
    anmelden.disabled = false;
  });

  const code = el('input', { id: 'einrichtungscode', type: 'password', autocomplete: 'off' });
  const einrichten = el('button', { type: 'button', text: t('einrichten') });
  einrichten.addEventListener('click', async () => {
    tonFreigeben();
    if (!code.value) return;
    einrichten.disabled = true;
    try {
      const r = await passkeyEinrichten(holen, server, { einrichtung: code.value });
      if (r.fehler) melde(t(r.fehler), true); else { code.value = ''; angemeldet(r); }
    } catch { melde(t('keinNetz'), true); }
    einrichten.disabled = false;
  });

  inhalt.append(
    el('div', { class: 'karte' }, anmelden),
    el('details', { class: 'karte' },
      el('summary', { text: t('einrichtenTitel') }),
      el('p', { class: 'hinweis', text: t('einrichtenHinweis') }),
      el('label', { for: 'einrichtungscode', text: t('einrichtungscode') }), code,
      el('div', { class: 'zeile' }, einrichten)),
  );
  if (hinweis) melde(hinweis, true);
}

// ------------------------------------------------------------------ Übersicht

function stoppen() { if (uhr) { clearTimeout(uhr); uhr = null; } }

async function aktualisieren() {
  stoppen();
  if (!sitzung()) return abgemeldet();
  const neu = await verwaltung('uebersicht');
  if (neu) {
    daten = neu;
    if (Number.isFinite(neu.jetzt)) serverVersatz = neu.jetzt - Date.now();
    pruefeNeueAnfragen();
    zeichneUebersicht();
  }
  if (sitzung() && document.visibilityState !== 'hidden') uhr = setTimeout(aktualisieren, AKTUALISIEREN_MS);
}

function wartende() {
  const liste = [];
  for (const e of daten?.einladungen || []) {
    if (e.zustand !== 'offen' && e.zustand !== 'geschlossen') continue;
    for (const g of e.gaeste) if (g.zustand === 'wartet') liste.push({ ...g, einladung: e });
  }
  return liste;
}

function pruefeNeueAnfragen() {
  const jetzt = wartende();
  const ids = new Set(jetzt.map((g) => g.id));
  const neue = bekannteWartende ? jetzt.filter((g) => !bekannteWartende.has(g.id)) : [];
  bekannteWartende = ids;
  const alarm = $('alarm');
  if (jetzt.length) {
    alarm.hidden = false;
    alarm.textContent = `${t('offeneAnfragen')}: ${jetzt.length}`;
    document.title = `(${jetzt.length}) ${t('freigabeTitel')}`;
  } else {
    alarm.hidden = true;
    document.title = `${t('freigabeTitel')} – ${t('titel')}`;
  }
  if (neue.length) {
    alarm.classList.remove('blinken');
    void alarm.offsetWidth; // Animation neu starten
    alarm.classList.add('blinken');
    signal();
  }
}

async function gastSetzen(gast, zustand) {
  if (await verwaltung('gast-setzen', { gast, zustand })) aktualisieren();
}

/** Zeichnet die Übersicht. Das Formular entsteht nur einmal (Eingaben und Tastatur bleiben beim Aktualisieren). */
function zeichneUebersicht(erzwingen = false) {
  const inhalt = $('inhalt');
  if (!$('abschnitt-anfragen')) {
    inhalt.replaceChildren(
      el('section', { class: 'karte', id: 'abschnitt-anfragen' }),
      neuesFormular(),
      el('section', { class: 'karte', id: 'abschnitt-liste' }),
      appAbschnitt(),
      weitererPasskey(),
    );
    erzwingen = true;
  }
  appCodeEingeloest();
  const stand = JSON.stringify([sprache(), daten.einladungen, daten.apps || []]);
  if (!erzwingen && stand === letzterStand) return;
  letzterStand = stand;
  const ende = daten.schuljahresende;
  $('bis').max = isoTag(ende);
  $('ende-hinweis').textContent = `${t('bis')} ${datum(ende)} max.`;

  // offene Anfragen (oben, große Knöpfe)
  const w = wartende();
  const anfragen = $('abschnitt-anfragen');
  anfragen.replaceChildren(el('h2', { text: t('offeneAnfragen') }));
  if (!w.length) anfragen.append(el('p', { class: 'hinweis', text: t('keineAnfragen') }));
  for (const g of w) {
    anfragen.append(el('div', { class: 'anfrage' },
      el('span', { class: 'name', text: g.name }),
      el('span', { class: 'klasse', text: `${g.einladung.bezeichnung} · ${zeit(g.erstellt)}` }),
      el('button', { class: 'ja', type: 'button', text: t('zulassen'), onclick: () => gastSetzen(g.id, 'frei') }),
      el('button', { class: 'nein', type: 'button', text: t('ablehnen'), onclick: () => gastSetzen(g.id, 'abgelehnt') }),
    ));
  }

  // Einladungen mit Gästen (aufgeklappte Listen bleiben offen)
  const liste = $('abschnitt-liste');
  const offenesDetails = new Set([...liste.querySelectorAll('details[open][data-id]')].map((d) => d.dataset.id));
  liste.replaceChildren(el('h2', { text: t('einladungen') }));
  if (!daten.einladungen.length) liste.append(el('p', { class: 'hinweis', text: t('keineEinladungen') }));
  for (const e of daten.einladungen) liste.append(zeichneEinladung(e, offenesDetails.has(e.id)));
  zeichneApps();
}

// ------------------------------------------------------------------ iPhone-App koppeln

/** Abschnitt „iPhone-App koppeln“ (entsteht einmal; Code und Liste werden darin erneuert). */
function appAbschnitt() {
  const knopf = el('button', { class: 'haupt', type: 'button', id: 'app-knopf', text: t('appCodeKnopf') });
  knopf.addEventListener('click', async () => {
    tonFreigeben();
    knopf.disabled = true;
    const r = await verwaltung('app-code');
    knopf.disabled = false;
    if (!r || typeof r.code !== 'string' || !/^\d{8}$/.test(r.code)) return;
    const dauer = Math.max(0, Math.min(10 * 60_000, r.bis - serverVersatz - Date.now()));
    appCode = { code: r.code, ende: Date.now() + dauer, bekannt: new Set((daten?.apps || []).map((a) => a.id)) };
    melde('');
    zeigeAppCode();
  });
  const kopieren = el('button', { type: 'button', id: 'app-kopieren', text: t('appKopieren') });
  kopieren.addEventListener('click', async () => {
    if (!appCode) return;
    try { await navigator.clipboard.writeText(appCode.code); melde(t('appKopiert')); } catch { /* ohne Zwischenablage */ }
  });
  return el('section', { class: 'karte', id: 'abschnitt-app' },
    el('h2', { id: 'app-titel', text: t('appTitel') }),
    el('p', { class: 'hinweis', id: 'app-hinweis', text: t('appHinweis') }),
    el('div', { class: 'app-code-feld', id: 'app-code-feld', hidden: true },
      el('div', { class: 'app-code', id: 'app-code', 'aria-live': 'polite' }),
      el('div', { class: 'zeile app-code-zeile' }, kopieren, el('span', { class: 'hinweis', id: 'app-restzeit' }))),
    el('div', { class: 'zeile' }, knopf),
    el('h3', { id: 'app-geraete', text: t('appGeraete') }),
    el('ul', { class: 'gaeste', id: 'app-liste' }));
}

function zeigeAppCode() {
  if (!$('app-code-feld')) return;
  if (appUhr) clearInterval(appUhr);
  const c = appCode.code;
  $('app-code').textContent = `${c.slice(0, 4)} ${c.slice(4)}`;
  $('app-code-feld').hidden = false;
  $('app-knopf').textContent = t('appCodeNeu');
  restzeit();
  appUhr = setInterval(restzeit, 1000);
}

function restzeit() {
  if (!appCode) return;
  const rest = appCode.ende - Date.now();
  if (rest <= 0) { appCodeWeg(); melde(t('appAbgelaufen'), true); return; }
  const s = Math.ceil(rest / 1000);
  $('app-restzeit').textContent = t('appRestzeit', `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
}

function appCodeWeg() {
  appCode = null;
  if (appUhr) { clearInterval(appUhr); appUhr = null; }
  if (!$('app-code-feld')) return;
  $('app-code-feld').hidden = true;
  $('app-code').textContent = '';
  $('app-restzeit').textContent = '';
  $('app-knopf').textContent = t('appCodeKnopf');
}

/** Ist seit dem Erzeugen ein neues Gerät dazugekommen, ist der Code verbraucht. */
function appCodeEingeloest() {
  if (!appCode || !daten) return;
  if ((daten.apps || []).some((a) => !appCode.bekannt.has(a.id))) { appCodeWeg(); melde(t('appGekoppelt')); }
}

function zeichneApps() {
  const liste = $('app-liste');
  if (!liste) return;
  const apps = Array.isArray(daten.apps) ? daten.apps : [];
  liste.replaceChildren();
  if (!apps.length) liste.append(el('li', {}, el('span', { class: 'hinweis', text: t('appKeine') })));
  for (const a of apps) {
    const zeiten = [t('appSeit', ortsDatum(a.erstellt)), a.zuletzt ? t('appZuletzt', ortsZeit(a.zuletzt)) : ''].filter(Boolean).join(' · ');
    liste.append(el('li', {},
      el('span', { class: 'name', text: a.geraet }),
      el('span', { class: 'hinweis', text: zeiten }),
      el('button', {
        class: 'nein', type: 'button', text: t('appEntkoppeln'),
        onclick: () => loeschen('app-entkoppeln', { app: a.id }, t('sicherEntkoppeln', a.geraet)),
      }),
    ));
  }
}

function appTexte() {
  if (!$('abschnitt-app')) return;
  $('app-titel').textContent = t('appTitel');
  $('app-hinweis').textContent = t('appHinweis');
  $('app-geraete').textContent = t('appGeraete');
  $('app-kopieren').textContent = t('appKopieren');
  $('app-knopf').textContent = t(appCode ? 'appCodeNeu' : 'appCodeKnopf');
  restzeit();
}

function neuesFormular() {
  const ende = daten.schuljahresende;
  const bezeichnung = el('input', { id: 'bezeichnung', type: 'text', maxlength: '40', placeholder: '1GIGF', autocomplete: 'off' });
  const bis = el('input', { id: 'bis', type: 'date', min: isoTag(Date.now()), max: isoTag(ende) });
  bis.value = isoTag(Math.min(Date.now() + 7 * 86_400_000, ende));
  const hoechst = el('input', { id: 'hoechst', type: 'number', min: '1', max: '300', inputmode: 'numeric' });
  const software = el('select', { id: 'software' },
    el('option', { value: 'elektrotechnik', text: t('sw_elektrotechnik'), id: 'sw-et' }),
    el('option', { value: 'smarthome', text: t('sw_smarthome'), id: 'sw-sh' }),
    el('option', { value: 'digital', text: t('sw_digital'), id: 'sw-dg' }),
    el('option', { value: 'beide', text: t('sw_beide'), id: 'sw-beide' }),
    el('option', { value: 'alle', text: t('sw_alle'), id: 'sw-alle' }));
  const anlegen = el('button', { class: 'haupt', type: 'submit', text: t('anlegen'), id: 'anlegen' });
  const formular = el('form', { class: 'karte', id: 'abschnitt-form' },
    el('h2', { text: t('neueEinladung'), id: 'form-titel' }),
    el('label', { for: 'bezeichnung', text: t('bezeichnung'), id: 'l-bezeichnung' }), bezeichnung,
    el('div', { class: 'zeile' },
      el('div', { class: 'wachsen' }, el('label', { for: 'bis', text: t('ablauf'), id: 'l-bis' }), bis),
      el('div', { class: 'wachsen' }, el('label', { for: 'hoechst', text: t('hoechst'), id: 'l-hoechst' }), hoechst)),
    el('label', { for: 'software', text: t('softwareWahl'), id: 'l-software' }), software,
    el('p', { class: 'hinweis', id: 'ende-hinweis' }),
    el('div', { class: 'zeile' }, anlegen));
  formular.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    tonFreigeben();
    const b = bezeichnung.value.trim();
    if (!b || b.length > 40) return melde(t('bezeichnungFehler'), true);
    if (!bis.value) return melde(t('bisFehler'), true);
    const h = hoechst.value.trim();
    if (h && !(Number.isInteger(Number(h)) && Number(h) >= 1 && Number(h) <= 300)) return melde(t('hoechstFehler'), true);
    anlegen.disabled = true;
    const sw = software.value === 'beide' ? ['elektrotechnik', 'smarthome'] : software.value === 'alle' ? ['elektrotechnik', 'smarthome', 'digital'] : [software.value];
    const r = await verwaltung('einladung-neu', { bezeichnung: b, bis: bis.value, hoechst: h ? Number(h) : null, software: sw });
    anlegen.disabled = false;
    if (!r) return;
    bezeichnung.value = '';
    hoechst.value = '';
    melde('');
    zeigeQr(r.einladung);
    aktualisieren();
  });
  return formular;
}

/** Texte des einmal gebauten Formulars nach einem Sprachwechsel. */
function formularTexte() {
  if (!$('abschnitt-form')) return;
  $('form-titel').textContent = t('neueEinladung');
  $('l-bezeichnung').textContent = t('bezeichnung');
  $('l-bis').textContent = t('ablauf');
  $('l-hoechst').textContent = t('hoechst');
  $('l-software').textContent = t('softwareWahl');
  $('sw-et').textContent = t('sw_elektrotechnik');
  $('sw-sh').textContent = t('sw_smarthome');
  $('sw-dg').textContent = t('sw_digital');
  $('sw-beide').textContent = t('sw_beide');
  $('sw-alle').textContent = t('sw_alle');
  $('anlegen').textContent = t('anlegen');
  $('weiter').textContent = t('weitererPasskey');
  appTexte();
}

function weitererPasskey() {
  const weiter = el('button', { class: 'leise', type: 'button', text: t('weitererPasskey'), id: 'weiter' });
  weiter.addEventListener('click', async () => {
    try {
      const r = await passkeyEinrichten(holen, server, { sitzung: sitzung() });
      melde(r.fehler ? t(r.fehler) : t('passkeyHinzugefuegt'), !!r.fehler);
    } catch { melde(t('keinNetz'), true); }
  });
  return el('div', { class: 'karte' }, weiter);
}

function zeichneEinladung(e, offen) {
  const aktiv = e.zustand === 'offen' || e.zustand === 'geschlossen';
  const zaehlung = e.gaeste.filter((g) => g.zustand === 'frei').length;
  const knoepfe = el('div', { class: 'zeile' },
    aktiv && el('button', { type: 'button', text: t('qrZeigen'), onclick: () => zeigeQr(e) }),
    e.zustand === 'offen' && el('button', { type: 'button', text: t('schliessenAnmeldung'), onclick: () => einladungAendern(e, 'schliessen') }),
    e.zustand === 'geschlossen' && el('button', { type: 'button', text: t('oeffnenAnmeldung'), onclick: () => einladungAendern(e, 'oeffnen') }),
    aktiv && el('button', { class: 'nein', type: 'button', text: t('beenden'), onclick: () => einladungAendern(e, 'beenden', t('sicherBeenden', e.bezeichnung)) }),
    e.gaeste.length > 0 && el('button', { type: 'button', text: t('alleLoeschen'), onclick: () => loeschen('gaeste-loeschen', { einladung: e.id }, t('sicherAlleLoeschen', e.bezeichnung)) }),
    el('button', { type: 'button', text: t('einladungLoeschen'), onclick: () => loeschen('einladung-loeschen', { einladung: e.id }, t('sicherEinladungLoeschen', e.bezeichnung)) }),
  );
  const gaeste = el('ul', { class: 'gaeste' });
  if (!e.gaeste.length) gaeste.append(el('li', {}, el('span', { class: 'hinweis', text: t('keineGaeste') })));
  for (const g of e.gaeste) {
    gaeste.append(el('li', {},
      el('span', { class: 'name', text: g.name }),
      el('span', { class: `marke ${g.zustand}`, text: t(`zustand_${g.zustand}`) }),
      g.zustand === 'wartet' && el('button', { class: 'ja', type: 'button', text: t('zulassen'), onclick: () => gastSetzen(g.id, 'frei') }),
      g.zustand === 'wartet' && el('button', { class: 'nein', type: 'button', text: t('ablehnen'), onclick: () => gastSetzen(g.id, 'abgelehnt') }),
      g.zustand === 'frei' && el('button', { type: 'button', text: t('sperren'), onclick: () => gastSetzen(g.id, 'gesperrt') }),
      (g.zustand === 'gesperrt' || g.zustand === 'abgelehnt') && el('button', { type: 'button', text: t(g.zustand === 'gesperrt' ? 'entsperren' : 'zulassen'), onclick: () => gastSetzen(g.id, 'frei') }),
      el('button', { type: 'button', text: t('loeschen'), onclick: () => loeschen('gast-loeschen', { gast: g.id }, t('sicherGastLoeschen', g.name)) }),
    ));
  }
  const kopf = `${e.bezeichnung}`;
  const sw = softwareVon(e);
  const swText = sw.length > 2 ? t('sw_alle') : sw.length > 1 ? sw.map(x => t(`sw_${x}`)).join(' + ') : t(`sw_${sw[0]}`);
  return el('div', { class: 'einladung' },
    el('h3', {}, document.createTextNode(kopf), el('span', { class: `marke ${e.zustand}`, text: t(`ez_${e.zustand}`) }),
      el('span', { class: 'marke software', text: swText })),
    el('p', { class: 'hinweis', text: `${t('bis')} ${datum(e.bis)} · ${zaehlung}${e.hoechst ? ` / ${e.hoechst}` : ''} ${t('zustand_frei')}` }),
    knoepfe,
    el('details', { 'data-id': e.id, open: offen }, el('summary', { text: `${t('gaeste')} (${e.gaeste.length})` }), gaeste),
  );
}

async function einladungAendern(e, aktion, frage) {
  if (frage && !confirm(frage)) return;
  if (await verwaltung('einladung-aendern', { einladung: e.id, aktion })) aktualisieren();
}

async function loeschen(aktion, body, frage) {
  if (!confirm(frage)) return;
  if (await verwaltung(aktion, body)) aktualisieren();
}

// ------------------------------------------------------------------ QR-Code (groß für den Beamer, druckbar)

function zeigeQr(e) {
  qrEinladung = e;
  const sw = softwareVon(e);
  const adresse = einladungsAdresse(e.code, sw);
  $('qr-titel').textContent = `${sw.includes('elektrotechnik') ? t('titel') : t(`sw_${sw[0]}`)} – ${e.bezeichnung}`;
  // Das SVG entsteht nur aus der eigenen Matrix (keine fremden Zeichen darin).
  $('qr-bild').innerHTML = qrSvg(qrMatrix(adresse), { beschriftung: 'QR-Code' });
  $('qr-hinweis').textContent = t('scannen');
  $('qr-adresse').textContent = adresse;
  $('qr-drucken').textContent = t('drucken');
  $('qr-kopieren').textContent = t('kopieren');
  $('qr-schliessen').textContent = t('schliessen');
  $('qr-ebene').hidden = false;
}

function qrSchliessen() {
  $('qr-ebene').hidden = true;
  qrEinladung = null;
}

// ------------------------------------------------------------------ Start

function texteSetzen() {
  document.documentElement.lang = sprache();
  $('titel').textContent = t('freigabeTitel');
  $('sprache').textContent = t('sprache');
  $('abmelden').textContent = t('abmelden');
}

async function start() {
  texteSetzen();
  $('sprache').addEventListener('click', () => {
    spracheWechseln();
    texteSetzen();
    if (daten) { pruefeNeueAnfragen(); formularTexte(); zeichneUebersicht(true); } else if (!sitzung()) zeichneAnmeldung();
    if (qrEinladung) zeigeQr(qrEinladung);
  });
  $('abmelden').addEventListener('click', async () => {
    const token = sitzung();
    if (token) { try { await rufe(holen, server, '/api/abmelden', {}, { token }); } catch { /* trotzdem lokal abmelden */ } }
    abgemeldet();
  });
  $('qr-drucken').addEventListener('click', () => window.print());
  $('qr-kopieren').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('qr-adresse').textContent); melde(t('kopiert')); } catch { /* ohne Zwischenablage */ }
  });
  $('qr-schliessen').addEventListener('click', qrSchliessen);
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') qrSchliessen(); });
  document.addEventListener('pointerdown', tonFreigeben, { once: true });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && sitzung()) aktualisieren();
    else stoppen();
  });

  ({ server } = await ladeKonfig(holen, new URL('../', location.href)));
  if (sitzung()) { $('abmelden').hidden = false; aktualisieren(); } else zeichneAnmeldung();
}

start();
