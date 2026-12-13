// Test des QR-Erzeugers der Freigabeseite (js/zugang/qr.js): Der Einladungslink wird als PNG geschrieben und mit einem
// UNABHÄNGIGEN Dekodierer gelesen (macOS CoreImage über server/tests/hilfe/qr-dekodieren.swift). Ohne swift wird
// dieser Teil übersprungen; die Grundprüfungen laufen immer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { qrMatrix, qrSvg } from '../js/zugang/qr.js';
import { schreibePng } from '../server/tests/hilfe/qr-png.mjs';

const LINK = 'https://temmchen.github.io/werkbank-elektrotechnik/index.html?einladung=Ab3_x-Zz9QwErTyUiOpAsD';

test('QR: Einladungslink passt, Suchmuster an drei Ecken, SVG ohne fremde Zeichen', () => {
  const m = qrMatrix(LINK);
  assert.ok(m.version >= 4 && m.version <= 7, `Version ${m.version}`);
  for (const [x, y] of [[0, 0], [m.groesse - 7, 0], [0, m.groesse - 7]]) {
    assert.ok(m.modul(x, y) && m.modul(x + 6, y + 6) && m.modul(x + 3, y + 3) && !m.modul(x + 1, y + 1), `Suchmuster bei ${x},${y}`);
  }
  const svg = qrSvg(m, { beschriftung: '"><script>' });
  assert.ok(svg.startsWith('<svg') && !svg.includes('<script'));
});

const swiftVorhanden = process.platform === 'darwin' && spawnSync('swift', ['--version'], { encoding: 'utf8' }).status === 0;

test('QR: Einladungslinks werden von CoreImage gelesen (alle acht Masken)', { skip: !swiftVorhanden && 'swift nicht vorhanden' }, () => {
  const ordner = mkdtempSync(join(tmpdir(), 'zugang-qr-'));
  try {
    const soll = new Map();
    for (let mk = 0; mk < 8; mk++) {
      const pfad = join(ordner, `m${mk}.png`);
      schreibePng(qrMatrix(LINK, { maske: mk }), pfad);
      soll.set(`m${mk}.png`, LINK);
    }
    const lang = `http://127.0.0.1:8000/index.html?einladung=${'q'.repeat(22)}`;
    schreibePng(qrMatrix(lang), join(ordner, 'lokal.png'));
    soll.set('lokal.png', lang);
    const dekodierer = fileURLToPath(new URL('../server/tests/hilfe/qr-dekodieren.swift', import.meta.url));
    const aus = execFileSync('swift', [dekodierer, ...[...soll.keys()].map((d) => join(ordner, d))], { encoding: 'utf8', timeout: 180000 });
    const gelesen = new Map(aus.split('\n').filter((z) => z.includes('\t')).map((z) => z.split('\t')));
    for (const [datei, text] of soll) assert.equal(gelesen.get(datei), text, datei);
  } finally {
    rmSync(ordner, { recursive: true, force: true });
  }
});
