// Rohübersetzung der Steckbriefe DE → FR über den lokalen Sprachdienst (127.0.0.1:11434). Ergebnis wird gegengelesen.
// Aufruf: node werkzeug/uebersetze.mjs <modell> [--alle]   – schreibt js/bereiche/steckbriefe.fr.js
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { steckbriefe } from '../js/bereiche/index.js';
import alt from '../js/bereiche/steckbriefe.fr.js';
const modell = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : null, alle = process.argv.includes('--alle');
if (!modell) { console.log('Modellname fehlt'); process.exit(1); }
const glossar = existsSync('docs/GLOSSAR.md') ? readFileSync('docs/GLOSSAR.md', 'utf8') : '';
const fr = { ...alt }; let n = 0, fehl = 0;
const speichere = () => writeFileSync('js/bereiche/steckbriefe.fr.js', '// Französische Steckbriefe (Schlüssel → {titel, was, formel, verhalten, einsatz, fehler}); wird mit werkzeug/uebersetze.mjs ergänzt.\nexport default ' + JSON.stringify(fr, null, 1) + ';\n');
for (const [k, s] of Object.entries(steckbriefe)) {
  if (!s.de || (fr[k] && !alle)) continue;
  const prompt = `Traduis cette fiche d'électrotechnique de l'allemand vers le français (enseignement technique, Luxembourg). Garde exactement les mêmes clés JSON. Ne traduis pas les formules ni les symboles (U, I, R, X_L, X_C, φ, τ, K_P, T_n …), garde les indices avec "_". Phrases courtes et correctes. Réponds uniquement en JSON.\n\nGlossaire obligatoire:\n${glossar}\n\nFiche:\n${JSON.stringify(s.de)}`;
  try {
    const r = await fetch('http://127.0.0.1:11434/api/generate', { method: 'POST', body: JSON.stringify({ model: modell, prompt, stream: false, format: 'json', think: false, options: { temperature: 0.1 } }) });
    const o = JSON.parse((await r.json()).response);
    if (Object.keys(s.de).every((f) => typeof o[f] === 'string')) { fr[k] = Object.fromEntries(Object.keys(s.de).map((f) => [f, o[f]])); n++; if (n % 10 === 0) speichere(); } else fehl++;
  } catch (e) { fehl++; }
}
speichere(); console.log(`übersetzt: ${n}, fehlgeschlagen: ${fehl}, gesamt fr: ${Object.keys(fr).length}`);
