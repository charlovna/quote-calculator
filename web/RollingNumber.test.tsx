import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { formatMoney } from './format.ts';
import { RollingNumber } from './RollingNumber.tsx';

const render = (centavos: number) =>
  renderToStaticMarkup(<RollingNumber text={formatMoney(centavos)} />);

// Reads the amount the way it is drawn: digits from --digit, symbols from the text.
function drawnAmount(html: string) {
  const drawn = html.split('aria-hidden="true">')[1];
  return drawn.replace(/<span[^>]*--digit:(\d)[^>]*>/g, '$1').replace(/<[^>]+>/g, '');
}

describe('RollingNumber', () => {
  test.each([
    [0, '₱0.00'],
    [1250, '₱12.50'],
    [112500, '₱1,125.00'],
    [1707750000, '₱17,077,500.00'],
  ])('draws %i centavos as %s', (centavos, amount) => {
    expect(drawnAmount(render(centavos))).toBe(amount);
  });

  test('gives screen readers the whole amount once', () => {
    const html = render(112500);
    expect(html).toContain('<span class="visually-hidden">₱1,125.00</span>');
    expect(html.match(/₱1,125\.00/g)).toHaveLength(1);
  });

  test('does not roll in on page load', () => {
    expect(render(112500)).not.toContain('rolls-in');
  });
});
