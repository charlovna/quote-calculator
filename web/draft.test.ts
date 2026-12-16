import { afterEach, describe, expect, test, vi } from 'vitest';
import { loadDraft, parseQuantity } from './draft.ts';

describe('parseQuantity', () => {
  test.each([
    ['', 0],
    [' 12 ', 12],
    ['1000', 1000],
    ['1,000', 1000],
    ['100,000', 100_000],
  ])('accepts "%s"', (text, quantity) => {
    expect(parseQuantity(text)).toBe(quantity);
  });

  test.each(['100001', '100,001', '1,00', '10,00,0', ',100', '1.5', '-5', '1e3', 'abc'])(
    'rejects "%s"',
    (text) => {
      expect(parseQuantity(text)).toBeNull();
    },
  );
});

describe('loadDraft', () => {
  afterEach(() => vi.unstubAllGlobals());

  const store = (text: string | null) => vi.stubGlobal('localStorage', { getItem: () => text });

  test('restores a stored draft', () => {
    const draft = { id: 'a', customerName: 'Jo', quantities: { ballpen: '5' } };
    store(JSON.stringify(draft));
    expect(loadDraft()).toEqual(draft);
  });

  test.each([null, '{not json', 'null', '{}', '{"id":"a","customerName":"","quantities":{"x":5}}'])(
    'starts a new draft when the stored one is %s',
    (text) => {
      store(text);
      expect(loadDraft()).toMatchObject({ customerName: '', quantities: {} });
    },
  );
});
