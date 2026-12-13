// Lageprüfung aller Beispiele: überdeckte Zeichen, Drähte durch Zeichen, Drähte verschiedener Netze übereinander.
import { bereiche, katalog } from '../js/bereiche/index.js';
import { drehe, verbinde } from '../js/core/schaltung.js';
const kasten = (b) => { const d = katalog[b.typ], [x1, y1, x2, y2] = d.box ?? [-20, -20, 20, 20]; const p = [drehe(x1, y1, b.dreh, b.spiegel), drehe(x2, y2, b.dreh, b.spiegel)];
  return [b.x + Math.min(p[0][0], p[1][0]), b.y + Math.min(p[0][1], p[1][1]), b.x + Math.max(p[0][0], p[1][0]), b.y + Math.max(p[0][1], p[1][1])]; };
let zahl = 0; const nur = process.argv[2];
for (const ber of bereiche) for (const bsp of ber.beispiele) {
  if (nur && ber.id !== nur) continue;
  const s = bsp.schaltung, K = s.bauteile.filter((b) => katalog[b.typ]).map((b) => ({ b, k: kasten(b) })), mel = [];
  for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) { const a = K[i].k, c = K[j].k; if (Math.min(a[2], c[2]) - Math.max(a[0], c[0]) > 2 && Math.min(a[3], c[3]) - Math.max(a[1], c[1]) > 2) mel.push(`Zeichen ${K[i].b.name}/${K[j].b.name} überdecken sich`); }
  const seg = []; for (const d of s.draehte ?? []) for (let k = 1; k < d.punkte.length; k++) seg.push([d.punkte[k - 1], d.punkte[k]]);
  for (const [A, B] of seg) for (const { b, k } of K) { const x1 = Math.min(A[0], B[0]), x2 = Math.max(A[0], B[0]), y1 = Math.min(A[1], B[1]), y2 = Math.max(A[1], B[1]);
    if (Math.min(x2, k[2] - 4) - Math.max(x1, k[0] + 4) > 0 && y1 > k[1] + 3 && y1 < k[3] - 3 && y1 === y2) mel.push(`Draht waagrecht durch ${b.name} bei y=${y1}`);
    if (Math.min(y2, k[3] - 4) - Math.max(y1, k[1] + 4) > 0 && x1 > k[0] + 3 && x1 < k[2] - 3 && x1 === x2) mel.push(`Draht senkrecht durch ${b.name} bei x=${x1}`); }
  const v = verbinde(s, katalog), g = (p) => v.punkte.get(p[0] + ',' + p[1]);
  for (let i = 0; i < seg.length; i++) for (let j = i + 1; j < seg.length; j++) { const [A, B] = seg[i], [C, D] = seg[j]; if (g(A) === g(C)) continue;
    if (A[1] === B[1] && C[1] === D[1] && A[1] === C[1] && Math.min(Math.max(A[0], B[0]), Math.max(C[0], D[0])) - Math.max(Math.min(A[0], B[0]), Math.min(C[0], D[0])) > 0) mel.push(`Drähte verschiedener Netze übereinander bei y=${A[1]}`);
    if (A[0] === B[0] && C[0] === D[0] && A[0] === C[0] && Math.min(Math.max(A[1], B[1]), Math.max(C[1], D[1])) - Math.max(Math.min(A[1], B[1]), Math.min(C[1], D[1])) > 0) mel.push(`Drähte verschiedener Netze übereinander bei x=${A[0]}`); }
  if (mel.length) { zahl += mel.length; console.log(`${ber.id}/${bsp.id}: ` + [...new Set(mel)].slice(0, 6).join(' · ')); }
}
console.log('Befunde: ' + zahl);
