import { describe, it, expect } from 'vitest';

// Smoke test: verify the scaffold is correctly set up
describe('Project scaffold', () => {
  it('runs tests with vitest', () => {
    expect(true).toBe(true);
  });

  it('fast-check is available', async () => {
    const fc = await import('fast-check');
    expect(typeof fc.assert).toBe('function');
    expect(typeof fc.property).toBe('function');
  });
});
