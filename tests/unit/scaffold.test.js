import { describe, expect, it } from 'vitest';
import { normalizeRoute } from '../../src/core/index.js';
import { createRouter } from '../../src/app/router.js';
import { checkAllBoundaries } from '../../scripts/check-boundaries.js';
import { validateContent } from '../../scripts/validate-content.js';

describe('P0 scaffold', () => {
  it('normalizes hash routes cleanly', () => {
    expect(normalizeRoute('')).toBe('landing');
    expect(normalizeRoute('#/Tracker')).toBe('tracker');
    expect(normalizeRoute('#labs')).toBe('labs');
  });

  it('resolves known routes and falls back to landing', () => {
    const router = createRouter({
      landing: { mount() {}, unmount() {} },
      tracker: { mount() {}, unmount() {} },
    });
    expect(router.resolve('#/tracker')).toBe('tracker');
    expect(router.resolve('#/unknown')).toBe('landing');
  });

  it('passes architecture import boundary checks', () => {
    expect(checkAllBoundaries()).toEqual([]);
  });

  it('validates content/labs/index.json', async () => {
    const result = await validateContent();
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
  });
});
