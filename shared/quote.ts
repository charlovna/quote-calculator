export const MAX_QUANTITY = 100_000;
export const MAX_CUSTOMER_NAME_LENGTH = 100;

export type Product = { id: string; name: string; unitPrice: number };

export type QuoteRequest = {
  id: string;
  customerName?: string;
  lines: { productId: string; quantity: number }[];
};

export type SavedLine = {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  discount: number;
  total: number;
};

export type SavedQuote = {
  id: string;
  customerName: string | null;
  lines: SavedLine[];
  total: number;
  createdAt: string;
};
