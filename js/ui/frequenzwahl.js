// Auswahl für Bode-Diagramm und Ortskurve ohne DOM: Vorgabe aus dem bode-Feld eines Beispiels oder geraten
// aus der Schaltung, Kandidaten für Eingang und Ausgang, Rechnung mit Fehlerschutz.
//   Netzwerk:  { quelle, aus: { name, groesse: 'u' | 'i' }, fmin, fmax }   (Hz)
//   Regelung:  { ein, aus, offen, wmin, wmax }                            (rad/s)
import { frequenzgang, bereichNetz, bereichRegel, blockplan } from '../core/frequenz.js';
import { fmt } from '../core/einheit.js';
import { t, aktuelleSprache } from './texte.js';

const istRegel = (s, katalog) => s.bauteile.some((b) => katalog[b.typ]?.signal) && !s.bauteile.some((b) => katalog[b.typ]?.netz && !katalog[b.typ]?.masse);

/// Mögliche Eingänge und Ausgänge
export function kandidaten(s, katalog) {
  if (istRegel(s, katalog)) {
    const bl = s.bauteile.filter((b) => katalog[b.typ]?.signal && b.name);
    return { art: 'regel', ein: bl.map((b) => b.name), aus: bl.filter((b) => katalog[b.typ].signal.ein.length).map((b) => b.name) };
  }
  const netz = s.bauteile.filter((b) => katalog[b.typ]?.netz && b.name && !katalog[b.typ]?.masse);
  return { art: 'netz', ein: netz.filter((b) => katalog[b.typ].quelle).map((b) => b.name), aus: netz.filter((b) => !katalog[b.typ].quelle || katalog[b.typ].klemmen).map((b) => b.name) };
}

/// Vorgabe: bode-Feld des Beispiels (fehlende Bereiche ergänzt), sonst aus der Schaltung geraten
export function vorgabeWahl(s, katalog, bode = null) {
  const k = kandidaten(s, katalog);
  if (bode) {
    if (bode.ein != null) return { offen: false, ...bereichRegel(s, katalog), ...structuredClone(bode), art: 'regel' };
    return { ...bereichNetz(s, katalog), ...structuredClone(bode), aus: { groesse: 'u', ...bode.aus }, art: 'netz' };
  }
  if (k.art === 'regel') {
    if (!k.ein.length) return null;
    const plan = blockplan(s, katalog), bl = plan.bl;
    const quelle = bl.find((x) => katalog[x.b.typ].typ === 'f10.Sollwert') ?? bl.find((x) => x.art?.art === 'quelle');
    // Ausgang: was in eine Anzeige führt, sonst der letzte Block mit Eingang
    const anz = bl.findIndex((x) => x.def.messgeraet);
    const vorAnz = anz >= 0 ? plan.kanten.find((e) => e.nach === anz)?.von : undefined;
    const aus = vorAnz !== undefined ? bl[vorAnz] : [...bl].reverse().find((x) => x.ein.length);
    const kreis = plan.kanten.some((e) => bl[e.nach].ein.length > 1 && plan.kanten.some((f) => f.von === e.nach));
    return { art: 'regel', ein: quelle?.b.name ?? k.ein[0], aus: aus?.b.name ?? k.aus.at(-1), offen: kreis, ...bereichRegel(s, katalog) };
  }
  if (!k.ein.length || !k.aus.length) return null;
  const netz = s.bauteile.filter((b) => katalog[b.typ]?.netz);
  const quelle = netz.find((b) => ['UW', 'FG'].includes(b.typ)) ?? netz.find((b) => katalog[b.typ].quelle);
  // Ausgang: Messpunkt oder Spannungsmesser, sonst das letzte passive Bauteil
  const mess = netz.find((b) => ['Tastkopf', 'VM'].includes(b.typ) && b.name);
  const aus = mess ?? [...netz].reverse().find((b) => b.name && !katalog[b.typ].quelle && !katalog[b.typ].masse && !katalog[b.typ].messgeraet);
  return { art: 'netz', quelle: quelle?.name, aus: { name: aus?.name ?? k.aus.at(-1), groesse: 'u' }, ...bereichNetz(s, katalog) };
}

/// Gilt die Auswahl noch für die Schaltung (Namen vorhanden, Art passt)?
export function wahlPasst(s, katalog, w) {
  if (!w) return false;
  const k = kandidaten(s, katalog);
  if (w.art !== k.art) return false;
  return k.art === 'regel' ? k.ein.includes(w.ein) && k.aus.includes(w.aus) : k.ein.includes(w.quelle) && k.aus.includes(w.aus?.name);
}

/// Frequenzgang zur Auswahl; Fehler als Ergebnis mit fehler-Feld
export function rechneWahl(s, katalog, w) {
  if (!w) return null;
  try {
    const bode = w.art === 'regel' ? { ein: w.ein, aus: w.aus, offen: !!w.offen, wmin: w.wmin, wmax: w.wmax } : { quelle: w.quelle, aus: w.aus, fmin: w.fmin, fmax: w.fmax };
    return frequenzgang(structuredClone(s), katalog, bode);
  } catch (e) {
    return { art: w.art, fehler: 'unbekannt', wer: e.message, x: [], re: [], im: [], db: [], phi: [] };
  }
}

// ------------------------------------------------------------ Texte der Kennwerte
/// Frequenz bzw. Kreisfrequenz als Text
export const xText = (erg, x, sp) => fmt(x, erg.achse === 'w' ? 's⁻¹' : 'Hz', 3, sp);
export const dbText = (v, sp) => (v === Infinity ? '∞' : fmt(Math.abs(v) < 5e-3 ? 0 : v, '', 3, sp) + ' dB');
export const gradText = (v, sp) => fmt(v, '°', 3, sp);
const steigText = (v) => `${Math.round(v) || 0} ${t('fqDek')}`;

/// Fehlermeldung zu einem Ergebnis (oder '')
export function fehlerText(erg) {
  if (!erg?.fehler) return '';
  const wer = Array.isArray(erg.wer) ? erg.wer.join(', ') : erg.wer ?? '';
  return t('fq_' + erg.fehler, wer) === 'fq_' + erg.fehler ? t('fq_unbekannt', erg.fehler) : t('fq_' + erg.fehler, wer);
}

/// Zeilen der Kennwerttabelle: [[Bezeichnung (mit _Index), Wert]] und Hinweise
export function kennwertZeilen(erg, sp = aktuelleSprache()) {
  const k = erg?.kennwerte; if (!k) return { zeilen: [], hinweise: [] };
  const z = [], v = erg.achse === 'w' ? 'ω' : 'f', hinweise = [];
  if (erg.offen) {
    if (k.durchtritt != null) z.push([`${t('durchtritt')} ${v}_D`, xText(erg, k.durchtritt, sp)], [`${t('phasenreserve')} φ_R`, gradText(k.phasenreserve, sp)]);
    if (k.phasenschnitt != null) z.push([`${t('phasenschnitt')} ${v}_{π}`, xText(erg, k.phasenschnitt, sp)]);
    z.push([`${t('amplitudenreserve')} A_R`, dbText(k.amplitudenreserve, sp)]);
    if (k.durchtritt != null) hinweise.push(t(k.stabil ? 'fqStabil' : 'fqInstabil'));
  } else {
    if (Math.abs(k.steigungAnfang) < 3) z.push([t('verstaerkungUnten'), dbText(k.dbAnfang, sp)]);
    const zwei = k.grenz.length === 2;
    k.grenz.slice(0, 4).forEach((g, i) => z.push([`${t('grenzfrequenz')} ${v}_{g${zwei ? (i ? 'o' : 'u') : k.grenz.length > 2 ? i + 1 : ''}}`, `${xText(erg, g.x, sp)} (${gradText(g.phi, sp)})`]));
    if (k.resonanz != null) z.push([`${t('resonanz')} ${v}_0`, xText(erg, k.resonanz, sp)]);
    if (k.sperre) z.push([t('minimum'), dbText(k.dbResonanz, sp)]);
    if (k.ueberhoehung != null) z.push([t('ueberhoehung'), dbText(k.ueberhoehung, sp)]);
    if (k.guete != null) z.push([`${t('guete')} Q`, fmt(k.guete, '', 3, sp)], [`${t('bandbreite')} B`, xText(erg, k.bandbreite, sp)]);
  }
  z.push([t('steigungUnten'), steigText(k.steigungAnfang, sp)], [t('steigungOben'), steigText(k.steigungEnde, sp)]);
  const lin = erg.linearisiert?.filter(Boolean) ?? [];
  if (lin.length) hinweise.push(t('fqArbeitspunkt', lin.map((x) => `${x.name} (${x.zust})`).join(', ')));
  for (const m of erg.meldungen ?? []) hinweise.push(t('fq_' + m.art));
  return { zeilen: z, hinweise };
}

/// Werte bei einer Frequenz (logarithmisch zwischen den Punkten): { x, db, phi, re, im } oder null
export function wertBei(erg, x) {
  const X = erg?.x; if (!X?.length || !(x > 0)) return null;
  let i = 0; while (i < X.length - 2 && X[i + 1] < x) i++;
  const u = Math.max(0, Math.min(1, (Math.log10(x) - Math.log10(X[i])) / (Math.log10(X[i + 1]) - Math.log10(X[i]) || 1)));
  const m = (a) => a[i] + u * (a[i + 1] - a[i]);
  const db = m(erg.db), phi = m(erg.phi), b = 10 ** (db / 20);
  return { x: 10 ** (Math.log10(X[i]) + u * (Math.log10(X[i + 1]) - Math.log10(X[i]))), db, phi, re: b * Math.cos(phi * Math.PI / 180), im: b * Math.sin(phi * Math.PI / 180) };
}
/// Formelzeichen der Übertragungsfunktion: H (Netzwerk), G_0 (offener Kreis), G (Regelstrecke/geschlossen)
export const fnName = (erg) => (erg?.art === 'netz' ? 'H' : erg?.offen ? 'G_0' : 'G');
