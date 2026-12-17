import { useEffect, useState, type FormEvent } from 'react';
import { priceLine, priceQuote } from '../shared/pricing.ts';
import { PRODUCTS } from '../shared/products.ts';
import { MAX_CUSTOMER_NAME_LENGTH, MAX_QUANTITY, type SavedQuote } from '../shared/quote.ts';
import { postQuote } from './api.ts';
import { loadDraft, newDraft, parseQuantity, storeDraft, type Draft } from './draft.ts';
import { formatMoney } from './format.ts';
import { RollingNumber } from './RollingNumber.tsx';

type Props = { onSaved: (quote: SavedQuote) => void };

export function QuoteForm({ onSaved }: Props) {
  const [draft, setDraft] = useState(loadDraft);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => storeDraft(draft), [draft]);

  const rows = PRODUCTS.map((product) => ({
    product,
    text: draft.quantities[product.id] ?? '',
    quantity: parseQuantity(draft.quantities[product.id]),
  }));
  const hasInvalid = rows.some(({ quantity }) => quantity === null);
  const lines = rows.flatMap(({ product, quantity }) =>
    quantity ? [{ productId: product.id, unitPrice: product.unitPrice, quantity }] : [],
  );

  // A new id on every edit: retrying an unchanged quote can't save it twice,
  // and an edited quote is never mistaken for the one sent before it.
  function edit(changes: Partial<Draft>) {
    setDraft({ ...draft, ...changes, id: crypto.randomUUID() });
    setMessage('');
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    setFailed(false);
    try {
      const quote = await postQuote({
        id: draft.id,
        customerName: draft.customerName,
        lines: lines.map(({ productId, quantity }) => ({ productId, quantity })),
      });
      onSaved(quote);
      setDraft(newDraft());
      setMessage('Quote saved.');
    } catch (error) {
      setFailed(true);
      setMessage(`Not saved. ${error instanceof Error ? error.message : ''}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save}>
      <p>Order 100 or more of one product to get 10% off that line.</p>
      <fieldset disabled={saving}>
        <label>
          Customer (optional){' '}
          <input
            value={draft.customerName}
            maxLength={MAX_CUSTOMER_NAME_LENGTH}
            onChange={(event) => edit({ customerName: event.target.value })}
          />
        </label>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th className="number">Unit price</th>
                <th className="number">Quantity</th>
                <th className="number">Discount</th>
                <th className="number">Line total</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ product, text, quantity }) => {
                const price = priceLine({ unitPrice: product.unitPrice, quantity: quantity ?? 0 });
                return (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td className="number">{formatMoney(product.unitPrice)}</td>
                    <td className="number">
                      <input
                        className="quantity"
                        inputMode="numeric"
                        placeholder="0"
                        aria-label={`${product.name} quantity`}
                        aria-invalid={quantity === null}
                        value={text}
                        onChange={(event) =>
                          edit({
                            quantities: { ...draft.quantities, [product.id]: event.target.value },
                          })
                        }
                      />
                    </td>
                    <td className="number">
                      {price.discount > 0 ? `−${formatMoney(price.discount)}` : '–'}
                    </td>
                    <td className="number">
                      <RollingNumber text={formatMoney(price.total)} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="quantity-error">
          {hasInvalid && (
            <p role="alert">
              Quantities must be whole numbers up to {MAX_QUANTITY.toLocaleString('en-PH')}.
            </p>
          )}
        </div>
        <div className="summary">
          <button disabled={hasInvalid || lines.length === 0}>
            {saving ? 'Saving…' : 'Save quote'}
          </button>
          <strong className="total">
            Total: {hasInvalid ? '–' : formatMoney(priceQuote(lines).total)}
          </strong>
        </div>
      </fieldset>
      <p role="status" className={failed ? 'error' : undefined}>
        {message}
      </p>
    </form>
  );
}
