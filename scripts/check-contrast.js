import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function parseThemeTokens(cssText) {
  const darkMatch = cssText.match(/:root,\s*\[data-theme='dark'\]\s*\{([\s\S]*?)\}/);
  const lightMatch = cssText.match(/\[data-theme='light'\],\s*body\.light\s*\{([\s\S]*?)\}/);
  const extract = (block) => {
    const map = {};
    if (!block) return map;
    for (const m of block.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) {
      map[m[1]] = m[2].toLowerCase();
    }
    return map;
  };
  return {
    dark: extract(darkMatch?.[1] || ''),
    light: extract(lightMatch?.[1] || ''),
  };
}

export function auditContrast(tokensPath = resolve(process.cwd(), 'src/ui/tokens.css')) {
  const css = readFileSync(tokensPath, 'utf8');
  const themes = parseThemeTokens(css);
  const pairs = [
    ['text on bg', 'text', 'bg', 4.5],
    ['text on surface', 'text', 'surface', 4.5],
    ['text-2 on surface', 'text-2', 'surface', 4.5],
    ['muted on bg', 'muted', 'bg', 4.5],
    ['muted on surface', 'muted', 'surface', 4.5],
    ['accent on surface', 'accent', 'surface', 4.5],
    ['on-accent on accent', 'on-accent', 'accent', 4.5],
    ['success on surface', 'success', 'surface', 4.5],
    ['error on surface', 'error', 'surface', 4.5],
    ['btn-primary-text on btn-primary-bg', 'btn-primary-text', 'btn-primary-bg', 4.5],
    ['border-strong on surface (UI 3:1)', 'border-strong', 'surface', 3.0],
  ];

  const results = [];
  let ok = true;

  for (const [themeName, vars] of Object.entries(themes)) {
    for (const [label, fgKey, bgKey, minRatio] of pairs) {
      const fg = vars[fgKey];
      const bg = vars[bgKey];
      if (!fg || !bg) {
        ok = false;
        results.push({ theme: themeName, label, ratio: 0, minRatio, pass: false });
        continue;
      }
      const ratio = Number(contrastRatio(fg, bg).toFixed(2));
      const pass = ratio >= minRatio;
      if (!pass) ok = false;
      results.push({ theme: themeName, label, fg, bg, ratio, minRatio, pass });
    }
  }
  return { ok, results };
}

const isCli = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const { ok, results } = auditContrast();
  for (const r of results) {
    const status = r.pass ? 'PASS' : 'FAIL';
    console.log(
      `[${status}] ${r.theme.padEnd(5)} | ${r.label.padEnd(35)} | ${r.fg} on ${r.bg} = ${r.ratio}:1 (min ${r.minRatio}:1)`
    );
  }
  if (!ok) process.exit(1);
}
