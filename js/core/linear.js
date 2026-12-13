// Lineares Gleichungssystem: Gauß mit Spaltenpivot. A: Array von Float64Array-Zeilen, z: rechte Seite.
// Verändert A und z. Liefert Lösungsvektor oder null (singulär).
export function loese(A, z) {
  const n = z.length;
  for (let k = 0; k < n; k++) {
    let p = k, max = Math.abs(A[k][k]);
    for (let r = k + 1; r < n; r++) { const v = Math.abs(A[r][k]); if (v > max) { max = v; p = r; } }
    if (max < 1e-300) return null;
    if (p !== k) { const t = A[p]; A[p] = A[k]; A[k] = t; const tz = z[p]; z[p] = z[k]; z[k] = tz; }
    const Ak = A[k], piv = Ak[k];
    for (let r = k + 1; r < n; r++) {
      const Ar = A[r], f = Ar[k] / piv;
      if (f === 0) continue;
      for (let c = k; c < n; c++) Ar[c] -= f * Ak[c];
      z[r] -= f * z[k];
    }
  }
  const x = new Float64Array(n);
  for (let k = n - 1; k >= 0; k--) {
    let s = z[k]; const Ak = A[k];
    for (let c = k + 1; c < n; c++) s -= Ak[c] * x[c];
    x[k] = s / Ak[k];
  }
  for (let k = 0; k < n; k++) if (!Number.isFinite(x[k])) return null;
  return x;
}
