// Formelsatz für Steckbriefe und Beschriftungen. Kein DOM.
// 'X_L = 2·π·f·L' → 'X<sub>L</sub> = 2·π·f·L'; Gruppe 'U_{R1}' → 'U<sub>R1</sub>'; Hochstellen '^2' bzw. '^{-1}'.
// Ein Index ohne Klammern reicht über Buchstaben und Ziffern (U_R1 → U<sub>R1</sub>).

export const schuetze = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function formel(text) {
  let s = schuetze(text);
  s = s.replace(/_\{([^{}]*)\}/g, '<sub>$1</sub>').replace(/\^\{([^{}]*)\}/g, '<sup>$1</sup>');
  s = s.replace(/_([A-Za-z0-9µαβγδεηθλμνπρστφωΩ]+)/g, '<sub>$1</sub>').replace(/\^([A-Za-z0-9+−-])/g, '<sup>$1</sup>');
  return s;
}

// Für SVG-Text: Index als <tspan> (baseline-shift)
export function formelSvg(text) {
  let s = schuetze(text);
  const sub = (_, x) => `<tspan baseline-shift="sub" font-size="75%">${x}</tspan>`;
  s = s.replace(/_\{([^{}]*)\}/g, sub).replace(/_([A-Za-z0-9µαβγδεηθλμνπρστφωΩ]+)/g, sub);
  return s;
}
