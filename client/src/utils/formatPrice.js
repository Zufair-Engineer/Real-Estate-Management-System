// src/utils/formatPrice.js

// Rs 16,500,000 (PKR format)
export const formatPrice = (price) => {
  const amount = Number(price);
  if (!Number.isFinite(amount)) return "Rs 0";

  return `Rs ${new Intl.NumberFormat("en-PK", {
    maximumFractionDigits: 0,
  }).format(amount)}`;
};

// Short format: Rs 1.65 Crore, Rs 56 Lakh, Rs 10 K (used in the price range slider)
export const formatPriceShort = (price) => {
  const amount = Number(price);
  if (!Number.isFinite(amount)) return "Rs 0";

  if (amount >= 10000000) return `Rs ${(amount / 10000000).toFixed(2).replace(/\.00$/, "")} Crore`;
  if (amount >= 100000) return `Rs ${(amount / 100000).toFixed(2).replace(/\.00$/, "")} Lakh`;
  if (amount >= 1000) return `Rs ${(amount / 1000).toFixed(1).replace(/\.0$/, "")} K`;

  return `Rs ${amount}`;
};