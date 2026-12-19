export const formatCurrency = (amount, currency = 'LKR') => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat(currency === 'LKR' ? 'en-LK' : 'en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(num);
};
