import { describe, expect, it } from 'vitest';
import { auditContrast } from '../../scripts/check-contrast.js';
import { ICON_MAP } from '../../src/ui/icons.js';

describe('P2 design system tokens & icons', () => {
  it('passes WCAG 4.5:1 / 3:1 contrast in both dark and light themes', () => {
    const { ok, results } = auditContrast();
    expect(ok).toBe(true);
    expect(results.length).toBeGreaterThanOrEqual(20);
    expect(results.every((r) => r.pass)).toBe(true);
  });

  it('ships valid Iconoir SVG strings for core UI icons', () => {
    for (const key of ['play', 'check-circle', 'notes', 'sun-light', 'half-moon', 'terminal']) {
      expect(typeof ICON_MAP[key]).toBe('string');
      expect(ICON_MAP[key]).toContain('<svg');
    }
  });
});
