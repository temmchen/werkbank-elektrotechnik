// Untere Leiste (einklappbar, Höhe ziehbar): Oszilloskop | Zeigerdiagramm | Taktplan | Sprungantwort | Bode-Diagramm | Ortskurve.
// Mehrere Ansichten zugleich möglich (Oszilloskop und Zeiger nebeneinander).
import { Z, an, setzeEinst, melde } from './zustand.js';
import { t } from './texte.js';
import { symbol } from './symbole.js';
import { baueOszi } from './oszi.js';
import { baueZeiger } from './zeigerbild.js';
import { baueTaktplan } from './taktplan.js';
import { baueSprung } from './sprung.js';
import { baueBode } from './bode.js';
import { baueOrtskurve } from './ortskurve.js';

export const ANSICHTEN = [['oszi', 'oszi'], ['zeiger', 'zeigerdiagramm'], ['takt', 'taktplan'], ['sprung', 'sprung'], ['bode', 'bode'], ['ortskurve', 'ortskurve']];

export function baueUnten(wurzel) {
  wurzel.innerHTML = `<div class="griff" role="separator" aria-orientation="horizontal" tabindex="0"></div>
    <div class="unten-kopf"><div class="unten-reiter">${ANSICHTEN.map(([id, k]) => `<button type="button" class="knopf klein" data-ansicht="${id}" aria-pressed="false">${t(k)}</button>`).join('')}</div>
    <button type="button" class="knopf klein klapp" aria-expanded="true"></button></div>
    <div class="unten-inhalt">${ANSICHTEN.map(([id]) => `<div class="ansicht" data-flaeche="${id}" hidden></div>`).join('')}</div>`;
  baueOszi(wurzel.querySelector('[data-flaeche="oszi"]'));
  baueZeiger(wurzel.querySelector('[data-flaeche="zeiger"]'));
  baueTaktplan(wurzel.querySelector('[data-flaeche="takt"]'));
  baueSprung(wurzel.querySelector('[data-flaeche="sprung"]'));
  baueBode(wurzel.querySelector('[data-flaeche="bode"]'));
  baueOrtskurve(wurzel.querySelector('[data-flaeche="ortskurve"]'));
  wurzel.querySelectorAll('[data-ansicht]').forEach((k) => k.addEventListener('click', () => {
    const id = k.dataset.ansicht, a = new Set(Z.einst.ansichten);
    if (a.has(id) && a.size > 1) a.delete(id); else a.add(id);
    setzeEinst({ ansichten: ANSICHTEN.map(([x]) => x).filter((x) => a.has(x)), unten: true });
  }));
  wurzel.querySelector('.klapp').addEventListener('click', () => setzeEinst({ unten: !Z.einst.unten }));
  // Höhe ziehen
  const griff = wurzel.querySelector('.griff');
  griff.addEventListener('pointerdown', (e) => {
    griff.setPointerCapture(e.pointerId); const y0 = e.clientY, h0 = Z.einst.untenHoehe;
    const mv = (ev) => { const hn = Math.max(140, Math.min(innerHeight * 0.75, h0 + y0 - ev.clientY)); document.documentElement.style.setProperty('--unten-h', hn + 'px'); Z.einst.untenHoehe = hn; };
    const up = () => { griff.removeEventListener('pointermove', mv); griff.removeEventListener('pointerup', up); setzeEinst({ untenHoehe: Z.einst.untenHoehe }); };
    griff.addEventListener('pointermove', mv); griff.addEventListener('pointerup', up);
  });
  griff.addEventListener('keydown', (e) => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); setzeEinst({ untenHoehe: Math.max(140, Z.einst.untenHoehe + (e.key === 'ArrowUp' ? 30 : -30)) }); } });
  const auffrischen = () => {
    document.documentElement.style.setProperty('--unten-h', Z.einst.untenHoehe + 'px');
    document.documentElement.toggleAttribute('data-unten-zu', !Z.einst.unten);
    const k = wurzel.querySelector('.klapp'); k.innerHTML = symbol(Z.einst.unten ? 'ab' : 'auf'); k.setAttribute('aria-expanded', Z.einst.unten ? 'true' : 'false');
    k.setAttribute('aria-label', t(Z.einst.unten ? 'einklappen' : 'ausklappen')); k.title = k.getAttribute('aria-label');
    wurzel.querySelectorAll('[data-ansicht]').forEach((b) => b.setAttribute('aria-pressed', Z.einst.ansichten.includes(b.dataset.ansicht) ? 'true' : 'false'));
    wurzel.querySelectorAll('[data-flaeche]').forEach((f) => { f.hidden = !Z.einst.ansichten.includes(f.dataset.flaeche); });
    wurzel.querySelector('.unten-inhalt').dataset.zahl = Z.einst.ansichten.length;
    requestAnimationFrame(() => melde('bild'));
  };
  an('einst', auffrischen);
  an('sprache', () => { wurzel.querySelectorAll('[data-ansicht]').forEach((b) => { b.textContent = t(ANSICHTEN.find(([x]) => x === b.dataset.ansicht)[1]); }); auffrischen(); });
  auffrischen();
}
