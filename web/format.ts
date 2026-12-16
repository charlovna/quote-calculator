const pesos = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' });

export const formatMoney = (centavos: number) => pesos.format(centavos / 100);

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' });
