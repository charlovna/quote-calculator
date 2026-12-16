import type { Product } from './quote.ts';

// The products on sale. Prices are in centavos, so 1250 means ₱12.50.
// To change a product or a price, edit this list, then build and start the app again.
// Saved quotes keep the prices they were saved with.
export const PRODUCTS: Product[] = [
  { id: 'ballpen', name: 'Ballpen', unitPrice: 1250 },
  { id: 'bond-paper', name: 'Bond paper (ream)', unitPrice: 24500 },
  { id: 'folder', name: 'Folder', unitPrice: 825 },
  { id: 'notebook', name: 'Notebook', unitPrice: 4500 },
  { id: 'stapler', name: 'Stapler', unitPrice: 18975 },
];
