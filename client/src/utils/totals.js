const r = (n) => Math.round(n * 100) / 100;

export function calcTotals(items, discountType, discountValue) {
  const subtotal = items.reduce(
    (s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0),
    0
  );
  let value = Math.max(0, Number(discountValue) || 0);
  if (discountType === "percent") value = Math.min(value, 100);

  let discountAmount = discountType === "percent" ? (subtotal * value) / 100 : value;
  discountAmount = Math.min(discountAmount, subtotal);

  return {
    subtotal: r(subtotal),
    discountAmount: r(discountAmount),
    total: r(subtotal - discountAmount),
  };
}