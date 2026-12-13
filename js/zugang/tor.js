// Zugangstor der Werkbank: `pruefeZugang()` entscheidet, ob die Werkbank starten darf, und zeichnet sonst eine
// eigene Anmeldemaske über die Seite, bis der Zugang frei ist. Liefert { frei, name }.
//
// Ablauf (docs/ZUGANG.md):
//   - shared/zugang.json ohne Server-Adresse oder mit "aktiv": false (oder nicht ladbar, z. B. file://) → frei.
//   - Gespeichertes Zugangszeichen → beim Server prüfen (Widerruf wirkt sofort). Ohne Netz gilt ein früher
//     bestätigtes Zeichen bis zu seinem Ablauf weiter.
//   - Sonst: Mit ?einladung=<code> fragt die Maske nur einen Anzeigenamen, sendet die Anfrage und wartet auf die
//     Freigabe (regelmäßiges Nachfragen). Lehrkraft: Anmeldung mit Passkey.
import { NetzFehler, ladeKonfig, rufe } from './api.js';
import { entfernen, geraeteKennung, lesen, schreiben } from './ablage.js';
import { passkeyAnmelden, passkeysMoeglich } from './passkey.js';
import { spracheWechseln, t } from './texte.js';

const ZEICHEN = 'zeichen';
const ANFRAGE = 'anfrage';
const CODE_FORM = /^[A-Za-z0-9_-]{22,64}$/;
const NACHFRAGEN_MS = 4000;

// ------------------------------------------------------------------ Entscheidung ohne Oberfläche (getestet)

function zeichenSpeichern(umg, d) {
  schreiben(ZEICHEN, { server: umg.server, zeichen: d.zeichen, bis: d.bis, name: d.name || '', art: d.art || 'gast', bestaetigt: umg.uhr() });
}

/** Code aus ?einladung=… (oder null). */
export function einladungAusUrl(url) {
  try {
    const c = new URL(url).searchParams.get('einladung');
    return c && CODE_FORM.test(c) ? c : null;
  } catch { return null; }
}

/**
 * Entscheidet ohne Maske. Liefert { frei: true, name, art, offline? } oder { maske: { zustand, grund?, code? } }.
 * zustand: 'start' (ohne Einladung) | 'name' | 'wartet' | 'abgelehnt' | 'gesperrt' | 'offline'
 */
export async function entscheide(umg) {
  const jetzt = umg.uhr();
  const z = lesen(ZEICHEN);
  let grund = null;
  if (z && z.server === umg.server && typeof z.zeichen === 'string') {
    const offlineFrei = () => (z.bestaetigt && z.bis > jetzt
      ? { frei: true, name: z.name || '', art: z.art, offline: true } : { maske: { zustand: 'offline' } });
    let r;
    try {
      r = await rufe(umg.holen, umg.server, '/api/zeichen/pruefen', { zeichen: z.zeichen }, { zeitMs: 6000 });
    } catch (e) {
      if (e instanceof NetzFehler) return offlineFrei();
      throw e;
    }
    if (r.status === 200 && r.daten.gueltig === true) {
      zeichenSpeichern(umg, r.daten);
      return { frei: true, name: r.daten.name || '', art: r.daten.art };
    }
    if (r.status === 200 && r.daten.gueltig === false) {
      entfernen(ZEICHEN);
      grund = r.daten.grund === 'abgelaufen' ? 'abgelaufen' : 'widerrufen';
    } else {
      return offlineFrei(); // Server gestört (5xx, 429): wie ohne Netz
    }
  }

  const code = einladungAusUrl(umg.url);
  const offen = lesen(ANFRAGE);
  const passendeAnfrage = offen && offen.server === umg.server && (!code || offen.code === code);
  if (passendeAnfrage) {
    let n;
    try { n = await nachfragen(umg); } catch { return { maske: { zustand: 'offline' } }; }
    if (n.zustand === 'frei') return { frei: true, name: n.name || '', art: 'gast' };
    if (n.zustand === 'wartet') return { maske: { zustand: 'wartet', name: n.name } };
    if (n.zustand === 'abgelehnt' || n.zustand === 'gesperrt') return { maske: { zustand: n.zustand, code } };
    grund = n.fehler || grund;
  }
  if (code) return { maske: { zustand: 'name', code, grund } };
  return { maske: { zustand: 'start', grund } };
}

/** Sendet die Anfrage eines Gasts. Liefert { zustand, fehler?, name? }. Wirft NetzFehler ohne Netz. */
export async function anfrageSenden(umg, code, name) {
  const r = await rufe(umg.holen, umg.server, '/api/gast/anfrage', { einladung: code, name, geraet: geraeteKennung() });
  if (r.status !== 200) return { zustand: 'fehler', fehler: r.daten.fehler || 'fehler' };
  const d = r.daten;
  if (d.zustand === 'frei' && d.zeichen) {
    zeichenSpeichern(umg, { ...d, art: 'gast' });
    entfernen(ANFRAGE);
    return { zustand: 'frei', name: d.name };
  }
  if (d.schluessel) schreiben(ANFRAGE, { server: umg.server, code, gast: d.gast, schluessel: d.schluessel, name: d.name });
  return { zustand: d.zustand, name: d.name };
}

/** Fragt einmal nach, ob die Lehrkraft entschieden hat. Wirft NetzFehler ohne Netz. */
export async function nachfragen(umg) {
  const offen = lesen(ANFRAGE);
  if (!offen) return { zustand: 'fehler', fehler: null };
  const r = await rufe(umg.holen, umg.server, '/api/gast/status', { gast: offen.gast, schluessel: offen.schluessel });
  const d = r.daten;
  if (r.status === 200) {
    if (d.zustand === 'frei' && d.zeichen) {
      zeichenSpeichern(umg, { ...d, art: 'gast' });
      entfernen(ANFRAGE);
      return { zustand: 'frei', name: d.name };
    }
    if (d.zustand === 'abgelehnt' || d.zustand === 'gesperrt') { entfernen(ANFRAGE); return { zustand: d.zustand }; }
    return { zustand: 'wartet', name: d.name };
  }
  if (r.status === 404 || r.status === 410) {
    entfernen(ANFRAGE);
    return { zustand: 'fehler', fehler: d.fehler === 'unbekannt' ? 'widerrufen' : d.fehler };
  }
  return { zustand: 'wartet', name: offen.name, fehler: d.fehler }; // vorübergehend (z. B. 429): weiter warten
}

/** Lehrkraft meldet sich mit Passkey an: danach dauerhaft frei (auch auf weiteren Geräten). */
export async function lehrerAnmelden(umg) {
  const r = await passkeyAnmelden(umg.holen, umg.server);
  if (r.fehler) return r;
  zeichenSpeichern(umg, { zeichen: r.zeichen, bis: r.bis, name: '', art: 'lehrer' });
  entfernen(ANFRAGE);
  return { ok: true };
}

/** Anfrage verwerfen (z. B. „Abbrechen“). */
export function anfrageVerwerfen() { entfernen(ANFRAGE); }

// ------------------------------------------------------------------ Einstieg

/**
 * @param opt  nur für Tests: { fetch, konfig, url, uhr, ohneMaske }
 * @returns {Promise<{frei: boolean, name: string}>}
 */
export async function pruefeZugang(opt = {}) {
  const holen = opt.fetch ?? ((...a) => globalThis.fetch(...a));
  const konfig = opt.konfig ?? await ladeKonfig(holen);
  if (!konfig.aktiv || !konfig.server) return { frei: true, name: '' };
  const umg = {
    holen, server: konfig.server, uhr: opt.uhr ?? (() => Date.now()),
    url: opt.url ?? globalThis.location?.href ?? 'http://localhost/',
  };
  const e = await entscheide(umg);
  if (e.frei) {
    einladungAusAdresseEntfernen();
    return { frei: true, name: e.name };
  }
  if (opt.ohneMaske || !globalThis.document) return { frei: false, name: '', maske: e.maske };
  const ergebnis = await zeigeMaske(umg, e.maske);
  einladungAusAdresseEntfernen();
  return ergebnis;
}

function einladungAusAdresseEntfernen() {
  try {
    const u = new URL(globalThis.location.href);
    if (!u.searchParams.has('einladung')) return;
    u.searchParams.delete('einladung');
    globalThis.history.replaceState(globalThis.history.state, '', u.pathname + u.search + u.hash);
  } catch { /* ohne Browser nichts zu tun */ }
}

// ------------------------------------------------------------------ Maske (eigene Oberfläche im Shadow DOM)

const STIL = `
:host { all: initial; }
.flaeche { position: fixed; inset: 0; z-index: 2147483000; display: flex; align-items: center; justify-content: center;
  background: #0f2236; color: #1b1b1b; font: 16px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  padding: max(16px, env(safe-area-inset-top)) 16px max(16px, env(safe-area-inset-bottom)); box-sizing: border-box; }
.karte { background: #fff; border-radius: 16px; width: min(440px, 100%); padding: 24px 22px; box-shadow: 0 10px 40px #0006;
  box-sizing: border-box; position: relative; }
h1 { font-size: 20px; margin: 0 0 14px; padding-right: 48px; color: #0f2236; }
p { margin: 0 0 12px; }
.hinweis { color: #555; font-size: 14px; }
.fehler { color: #b00020; font-weight: 600; min-height: 1.2em; }
label { display: block; font-weight: 600; margin: 4px 0 6px; }
input { width: 100%; box-sizing: border-box; font: inherit; font-size: 18px; padding: 12px; border: 2px solid #9aa7b4;
  border-radius: 10px; }
input:focus { outline: none; border-color: #1f6feb; }
button { font: inherit; font-weight: 600; border-radius: 10px; padding: 12px 16px; border: 0; cursor: pointer; }
.haupt { background: #1f6feb; color: #fff; width: 100%; margin-top: 12px; font-size: 17px; }
.haupt:disabled { background: #8fb1ea; }
.neben { background: none; color: #1f6feb; padding: 10px 0; margin-top: 10px; text-decoration: underline; }
.sprache { position: absolute; top: 16px; right: 16px; background: #eef2f6; color: #0f2236; padding: 6px 10px; font-size: 14px; }
.kreisel { width: 36px; height: 36px; border: 4px solid #d6e2f0; border-top-color: #1f6feb; border-radius: 50%;
  animation: drehen 1s linear infinite; margin: 8px auto 16px; }
@keyframes drehen { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .kreisel { animation: none; } }
`;

/** Zeichnet die Maske, bis der Zugang frei ist. */
function zeigeMaske(umg, start) {
  return new Promise((fertig) => {
    const wirt = document.createElement('div');
    wirt.setAttribute('data-werkbank-tor', '');
    const schatten = wirt.attachShadow({ mode: 'open' });
    const stil = document.createElement('style');
    stil.textContent = STIL;
    const flaeche = document.createElement('div');
    flaeche.className = 'flaeche';
    flaeche.setAttribute('role', 'dialog');
    flaeche.setAttribute('aria-modal', 'true');
    schatten.append(stil, flaeche);
    (document.body || document.documentElement).append(wirt);

    let zustand = { ...start };
    let uhr = null;
    let beschaeftigt = false;

    const el = (tag, eig = {}, ...kinder) => {
      const e = document.createElement(tag);
      for (const [k, v] of Object.entries(eig)) {
        if (k === 'text') e.textContent = v;
        else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
        else e.setAttribute(k, v);
      }
      e.append(...kinder);
      return e;
    };

    function frei(name) {
      stopp();
      document.removeEventListener('visibilitychange', sichtbar);
      wirt.remove();
      fertig({ frei: true, name: name || '' });
    }
    function stopp() { if (uhr) { clearTimeout(uhr); uhr = null; } }
    function setze(neu) { zustand = neu; zeichne(); }

    async function nachfragenSchleife() {
      stopp();
      if (zustand.zustand !== 'wartet') return;
      try {
        const n = await nachfragen(umg);
        if (n.zustand === 'frei') return frei(n.name);
        if (n.zustand === 'wartet') {
          if (zustand.netz === false || zustand.grund !== n.fehler) setze({ ...zustand, netz: true, grund: n.fehler || null });
        } else if (n.zustand === 'abgelehnt' || n.zustand === 'gesperrt') return setze({ zustand: n.zustand });
        else return setze({ zustand: zustand.code ? 'name' : 'start', code: zustand.code, grund: n.fehler });
      } catch {
        if (zustand.netz !== false) setze({ ...zustand, netz: false });
      }
      uhr = setTimeout(nachfragenSchleife, NACHFRAGEN_MS);
    }
    function sichtbar() { if (document.visibilityState === 'visible' && zustand.zustand === 'wartet') nachfragenSchleife(); }
    document.addEventListener('visibilitychange', sichtbar);

    async function lehrer(knopf, fehlerZeile) {
      if (beschaeftigt) return;
      beschaeftigt = true;
      knopf.disabled = true;
      try {
        const r = await lehrerAnmelden(umg);
        if (r.ok) return frei('');
        fehlerZeile.textContent = t(r.fehler);
      } catch {
        fehlerZeile.textContent = t('keinNetz');
      } finally {
        beschaeftigt = false;
        knopf.disabled = false;
      }
    }

    function zeichne() {
      flaeche.replaceChildren();
      const karte = el('div', { class: 'karte' });
      karte.append(
        el('button', { class: 'sprache', type: 'button', text: t('sprache'), onclick: () => { spracheWechseln(); zeichne(); } }),
        el('h1', { text: t('titel') }),
      );
      const fehlerZeile = el('p', { class: 'fehler', 'aria-live': 'polite', text: zustand.grund ? t(zustand.grund) : '' });
      const lehrerKnopf = () => {
        if (!passkeysMoeglich()) return [];
        const k = el('button', { class: 'neben', type: 'button', text: t('lehrer') });
        k.addEventListener('click', () => lehrer(k, fehlerZeile));
        return [k];
      };

      if (zustand.zustand === 'name') {
        const eingabe = el('input', {
          id: 'name', type: 'text', maxlength: '24', minlength: '2', autocomplete: 'given-name', autocapitalize: 'words',
          enterkeyhint: 'send', placeholder: t('namePlatzhalter'), 'aria-describedby': 'hinweis',
        });
        eingabe.value = zustand.name || '';
        const senden = el('button', { class: 'haupt', type: 'submit', text: t('anfrageSenden') });
        const formular = el('form', {},
          el('label', { for: 'name', text: t('nameFrage') }), eingabe,
          el('p', { class: 'hinweis', id: 'hinweis', text: t('nameHinweis') }), fehlerZeile, senden);
        formular.addEventListener('submit', async (ev) => {
          ev.preventDefault();
          if (beschaeftigt) return;
          const name = eingabe.value.replace(/\s+/g, ' ').trim();
          if ([...name].length < 2 || [...name].length > 24) { fehlerZeile.textContent = t('name'); return; }
          beschaeftigt = true;
          senden.disabled = true;
          try {
            const r = await anfrageSenden(umg, zustand.code, name);
            beschaeftigt = false;
            if (r.zustand === 'frei') return frei(r.name);
            if (r.zustand === 'wartet') { setze({ zustand: 'wartet', code: zustand.code, name: r.name }); nachfragenSchleife(); return; }
            if (r.zustand === 'abgelehnt' || r.zustand === 'gesperrt') return setze({ zustand: r.zustand, code: zustand.code });
            fehlerZeile.textContent = t(r.fehler);
          } catch {
            beschaeftigt = false;
            fehlerZeile.textContent = t('keinNetz');
          }
          senden.disabled = false;
        });
        karte.append(formular, ...lehrerKnopf());
        flaeche.append(karte);
        setTimeout(() => eingabe.focus(), 50);
        return;
      }

      if (zustand.zustand === 'wartet') {
        karte.append(
          el('div', { class: 'kreisel', 'aria-hidden': 'true' }),
          el('p', { text: t('wartet') + (zustand.name ? ` (${zustand.name})` : ''), 'aria-live': 'polite' }),
          el('p', { class: 'hinweis', text: t('wartetHinweis') }),
          el('p', { class: 'fehler', text: zustand.netz === false ? t('keinNetz') : zustand.grund ? t(zustand.grund) : '' }),
          el('button', {
            class: 'neben', type: 'button', text: t('abbrechen'),
            onclick: () => { stopp(); anfrageVerwerfen(); setze({ zustand: zustand.code ? 'name' : 'start', code: zustand.code }); },
          }),
        );
        flaeche.append(karte);
        return;
      }

      if (zustand.zustand === 'offline') {
        const erneut = el('button', { class: 'haupt', type: 'button', text: t('erneut') });
        erneut.addEventListener('click', async () => {
          erneut.disabled = true;
          try {
            const e = await entscheide(umg);
            if (e.frei) return frei(e.name);
            setze(e.maske);
            if (e.maske.zustand === 'wartet') nachfragenSchleife();
          } catch { erneut.disabled = false; }
        });
        karte.append(el('p', { text: t('keinNetz') }), erneut, ...lehrerKnopf());
        flaeche.append(karte);
        return;
      }

      // start, abgelehnt, gesperrt
      const text = zustand.zustand === 'abgelehnt' ? t('abgelehnt') : zustand.zustand === 'gesperrt' ? t('gesperrt') : t('nurMitEinladung');
      karte.append(el('p', { text }), fehlerZeile, ...lehrerKnopf());
      flaeche.append(karte);
    }

    zeichne();
    if (zustand.zustand === 'wartet') nachfragenSchleife();
  });
}
