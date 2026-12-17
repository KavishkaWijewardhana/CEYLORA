export const formatUSD = (amount) => {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return 'Price on request';
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Number(amount));
};

export const formatRating = (rating) => {
  const num = Number(rating);
  if (!num || Number.isNaN(num)) return 'New';
  return num.toFixed(1);
};

export const pluralize = (count, singular, plural = `${singular}s`) =>
  `${count} ${count === 1 ? singular : plural}`;
