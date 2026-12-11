import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import api from "../api/client.js";
import InvoicePreview from "../components/InvoicePreview.jsx";

const METHODS = [
  { id: "cash", label: "💵 Cash" },
  { id: "upi", label: "📱 UPI" },
  { id: "udhaar", label: "📒 Udhaar" },
];

export default function EditInvoice() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [inv, setInv] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get(`/invoices/${id}`)
      .then((r) => setInv(r.data))
      .catch(() => setError("Invoice nahi mila."));
  }, [id]);

  if (error && !inv) return <p className="text-red-600">{error}</p>;
  if (!inv) return <p className="text-black/50">Loading...</p>;

  const patch = (p) => setInv((x) => ({ ...x, ...p }));

  const save = async () => {
    const items = inv.items
      .filter((i) => String(i.name).trim() && Number(i.qty) > 0)
      .map((i) => ({ name: String(i.name).trim(), qty: Number(i.qty), price: Number(i.price) || 0 }));

    if (!items.length) {
      setError("Kam se kam ek item (naam + qty) chahiye.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await api.put(`/invoices/${id}`, {
        customerName: inv.customerName,
        customerPhone: inv.customerPhone,
        paymentMethod: inv.paymentMethod,
        discountType: inv.discountType,
        discountValue: inv.discountValue,
        items,
      });
      navigate(`/invoices/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Save nahi ho paya.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="w-full max-w-2xl flex items-center justify-between">
        <Link to={`/invoices/${id}`} className="text-sm text-brand-dark">← Cancel</Link>
        <span className="font-mono text-sm bg-sidebar text-white px-3 py-1 rounded-full">
          Editing {inv.invoiceNo}
        </span>
      </div>

      <InvoicePreview
        customerName={inv.customerName}
        customerPhone={inv.customerPhone || ""}
        items={inv.items}
        discountType={inv.discountType || "flat"}
        discountValue={inv.discountValue || 0}
        onCustomerChange={(v) => patch({ customerName: v })}
        onPhoneChange={(v) => patch({ customerPhone: v })}
        onItemChange={(idx, field, value) =>
          patch({ items: inv.items.map((it, i) => (i === idx ? { ...it, [field]: value } : it)) })
        }
        onAddItem={() => patch({ items: [...inv.items, { name: "", qty: 1, price: 0 }] })}
        onRemoveItem={(idx) => patch({ items: inv.items.filter((_, i) => i !== idx) })}
        onDiscountChange={(t, v) => patch({ discountType: t, discountValue: v })}
      />

      <div className="flex gap-2">
        {METHODS.map((m) => (
          <button
            key={m.id}
            onClick={() => patch({ paymentMethod: m.id })}
            className={`px-5 py-2 rounded-full border text-sm font-medium ${
              inv.paymentMethod === m.id ? "bg-sidebar text-white border-sidebar" : "bg-white/70 border-black/10"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <button
        onClick={save}
        disabled={saving}
        className="px-8 py-3 rounded-full bg-brand text-black font-semibold disabled:opacity-40"
      >
        {saving ? "Saving..." : "Update Invoice"}
      </button>
    </div>
  );
}