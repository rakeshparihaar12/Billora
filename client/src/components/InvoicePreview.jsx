import { calcTotals } from "../utils/totals.js";

const inr = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n || 0);

export default function InvoicePreview({
  customerName,
  customerPhone,
  items,
  warnings = [],
  discountType,
  discountValue,
  onCustomerChange,
  onPhoneChange,
  onItemChange,
  onAddItem,
  onRemoveItem,
  onDiscountChange, // (type, value)
}) {
  const { subtotal, discountAmount, total } = calcTotals(items, discountType, discountValue);
  const input = "w-full bg-transparent outline-none border-b border-transparent focus:border-brand";

  return (
    <div className="w-full max-w-2xl bg-white/80 rounded-2xl border border-black/10 p-5">
      <label className="text-xs tracking-widest text-black/50">CUSTOMER</label>
      <input
        value={customerName}
        onChange={(e) => onCustomerChange(e.target.value)}
        placeholder="Customer name"
        className={`${input} text-xl font-semibold mb-1`}
      />
      <input
        value={customerPhone}
        onChange={(e) => onPhoneChange(e.target.value)}
        placeholder="Mobile number (optional)"
        inputMode="numeric"
        maxLength={10}
        className={`${input} text-sm mb-4`}
      />

      {warnings.length > 0 && (
        <div className="mb-3 rounded-lg bg-amber-100 text-amber-900 text-sm p-2">
          {warnings.map((w, i) => (
            <p key={i}>⚠ {w}</p>
          ))}
        </div>
      )}

      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-black/50 text-xs">
            <th className="pb-2">Item</th>
            <th className="pb-2 w-16">Qty</th>
            <th className="pb-2 w-20">Price</th>
            <th className="pb-2 w-24 text-right">Amount</th>
            <th className="w-6"></th>
          </tr>
        </thead>
        <tbody>
          {items.map((it, idx) => (
            <tr key={idx} className="border-t border-black/5">
              <td className="py-2 pr-2">
                <input value={it.name} onChange={(e) => onItemChange(idx, "name", e.target.value)} className={input} />
                {it.unit && <span className="text-xs text-black/40">{it.unit}</span>}
              </td>
              <td className="pr-2">
                <input type="number" min="0" value={it.qty} onChange={(e) => onItemChange(idx, "qty", e.target.value)} className={input} />
              </td>
              <td className="pr-2">
                <input type="number" min="0" value={it.price} onChange={(e) => onItemChange(idx, "price", e.target.value)} className={input} />
              </td>
              <td className="text-right">{inr((Number(it.qty) || 0) * (Number(it.price) || 0))}</td>
              <td>
                <button onClick={() => onRemoveItem(idx)} className="text-red-500 pl-2">✕</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button onClick={onAddItem} className="mt-3 text-sm text-brand-dark">+ Add item</button>

      <div className="border-t border-black/10 mt-4 pt-3 flex flex-col gap-2">
        <div className="flex justify-between text-sm">
          <span className="text-black/60">Subtotal</span>
          <span>{inr(subtotal)}</span>
        </div>

        <div className="flex items-center justify-between gap-2 text-sm">
          <span className="text-black/60">Discount</span>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-full border border-black/10 overflow-hidden">
              {[
                { id: "flat", label: "₹" },
                { id: "percent", label: "%" },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => onDiscountChange(t.id, discountValue)}
                  className={`px-3 py-1 ${discountType === t.id ? "bg-sidebar text-white" : "bg-white"}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <input
              type="number"
              min="0"
              value={discountValue}
              onChange={(e) => onDiscountChange(discountType, e.target.value)}
              className="w-20 rounded-lg border border-black/10 bg-white px-2 py-1 text-right outline-none focus:border-brand"
            />
            <span className="w-20 text-right text-red-600">
              {discountAmount > 0 ? `- ${inr(discountAmount)}` : "—"}
            </span>
          </div>
        </div>

        <div className="flex justify-between items-center border-t border-black/10 pt-3">
          <span className="font-semibold">Total</span>
          <span className="text-2xl font-bold">{inr(total)}</span>
        </div>
      </div>
    </div>
  );
}