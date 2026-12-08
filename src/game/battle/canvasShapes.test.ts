import { describe, expect, it } from 'vitest';
import { css, ellipsePath, roundRectPath } from './canvasShapes';

/** Records the path calls a shape makes. */
function recorder() {
  const calls: string[] = [];
  const rec =
    (name: string) =>
    (...a: number[]) =>
      calls.push(`${name}(${a.map((x) => Math.round(x * 100) / 100).join(',')})`);
  const ctx = {
    beginPath: rec('beginPath'),
    closePath: rec('closePath'),
    moveTo: rec('moveTo'),
    lineTo: rec('lineTo'),
    arcTo: rec('arcTo'),
    ellipse: rec('ellipse'),
  } as unknown as CanvasRenderingContext2D;
  return { ctx, calls };
}

describe('battle canvas shapes (PERFBAL)', () => {
  it('css writes a 6-digit hex colour', () => {
    expect(css(0xc4b48d)).toBe('#c4b48d');
    expect(css(0x1b1712)).toBe('#1b1712');
    expect(css(0)).toBe('#000000');
  });

  it('an ellipse path takes half the width and height as radii', () => {
    const { ctx, calls } = recorder();
    ellipsePath(ctx, 50, 20, 80, 10);
    expect(calls).toEqual(['beginPath()', `ellipse(50,20,40,5,0,0,${Math.round(Math.PI * 200) / 100})`]);
  });

  it('a rounded rectangle rounds each corner it is given and stays square where the radius is 0', () => {
    const { ctx, calls } = recorder();
    roundRectPath(ctx, 0, 0, 100, 40, [0, 0, 8, 8]);
    expect(calls[0]).toBe('beginPath()');
    expect(calls[1]).toBe('moveTo(0,0)');
    expect(calls).toContain('arcTo(100,40,92,40,8)');
    expect(calls).toContain('arcTo(0,40,0,32,8)');
    expect(calls).toContain('arcTo(0,0,0,0,0)');
    expect(calls.at(-1)).toBe('closePath()');
  });
});
