// Aufklappmenü (für Leiste und Kontextmenü der Arbeitsfläche). Bedienbar mit Maus, Finger, Stift und Tastatur.
// eintraege: [{ text, aktion, an?: bool (Häkchen), aus?: bool (gesperrt), trenner?: true, titel?: true }]
import { schuetze } from './formel.js';

let offen = null;
export function schliesseMenue() { if (offen) { offen.remove(); offen = null; document.removeEventListener('pointerdown', aussen, true); } }
function aussen(e) { if (offen && !offen.contains(e.target)) schliesseMenue(); }

export function zeigeMenue(x, y, eintraege, { anker = null } = {}) {
  schliesseMenue();
  const m = document.createElement('div');
  m.className = 'menue'; m.setAttribute('role', 'menu');
  for (const e of eintraege) {
    if (e.trenner) { m.insertAdjacentHTML('beforeend', '<hr>'); continue; }
    if (e.titel) { m.insertAdjacentHTML('beforeend', `<div class="menue-titel">${schuetze(e.text)}</div>`); continue; }
    const k = document.createElement('button');
    k.type = 'button'; k.setAttribute('role', e.an === undefined ? 'menuitem' : 'menuitemcheckbox');
    if (e.an !== undefined) k.setAttribute('aria-checked', e.an ? 'true' : 'false');
    k.innerHTML = `<span class="haken">${e.an ? '✓' : ''}</span><span>${schuetze(e.text)}</span>${e.kuerzel ? `<kbd>${schuetze(e.kuerzel)}</kbd>` : ''}`;
    k.disabled = !!e.aus;
    k.addEventListener('click', () => { schliesseMenue(); e.aktion?.(); });
    m.appendChild(k);
  }
  m.addEventListener('keydown', (ev) => {
    const kn = [...m.querySelectorAll('button:not(:disabled)')], i = kn.indexOf(document.activeElement);
    if (ev.key === 'Escape') { schliesseMenue(); anker?.focus(); ev.preventDefault(); }
    else if (ev.key === 'ArrowDown') { kn[(i + 1) % kn.length]?.focus(); ev.preventDefault(); }
    else if (ev.key === 'ArrowUp') { kn[(i - 1 + kn.length) % kn.length]?.focus(); ev.preventDefault(); }
  });
  document.body.appendChild(m);
  if (anker) { const r = anker.getBoundingClientRect(); x = r.left; y = r.bottom + 4; }
  const w = m.offsetWidth, h = m.offsetHeight;
  m.style.left = Math.max(4, Math.min(x, innerWidth - w - 4)) + 'px';
  m.style.top = Math.max(4, Math.min(y, innerHeight - h - 4)) + 'px';
  offen = m;
  setTimeout(() => document.addEventListener('pointerdown', aussen, true), 0);
  m.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
  return m;
}
