import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import api from "../api/client.js";
import UpiQr from "../components/UpiQr.jsx";
import PaymentBadge from "../components/PaymentBadge.jsx";

const inr = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n || 0);

export default function InvoiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [config, setConfig] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/invoices/${id}`)
      .then((r) => setInvoice(r.data))
      .catch(() => setError("Invoice nahi mila."));
    api.get("/config").then((r) => setConfig(r.data)).catch(() => {});
  }, [id]);

  const markPaid = async (method) => {
    try {
      const { data } = await api.patch(`/invoices/${id}/pay`, { paymentMethod: method });
      setInvoice(data);
    } catch {
      setError("Update nahi ho paya.");
    }
  };

  const remove = async () => {
    if (!window.confirm(`${invoice.invoiceNo} permanently delete karna hai? Ye wapas nahi aayega.`))
      return;
    try {
      await api.delete(`/invoices/${id}`);
      navigate("/invoices", { replace: true });
    } catch {
      setError("Delete nahi ho paya.");
    }
  };

  const waLink = () => {
    const msg =
      `Namaste ${invoice.customerName}, aapka ${inr(invoice.total)} ka udhaar ` +
      `(${invoice.invoiceNo}) baaki hai. Kripya jaldi bhugtan karein. Dhanyavaad.`;
    return `https://wa.me/91${invoice.customerPhone}?text=${encodeURIComponent(msg)}`;
  };

  if (error && !invoice) return <p className="text-red-600">{error}</p>;
  if (!invoice) return <p className="text-black/50">Loading...</p>;

  return (
    <div className="max-w-2xl mx-auto flex flex-col items-center gap-5">
      <Link to="/invoices" className="self-start text-sm text-brand-dark print:hidden">
        ← Back to invoices
      </Link>

      <div className="w-full bg-white/80 rounded-2xl border border-black/10 p-5">
        <div className="flex justify-between items-start mb-3">
          <div>
            <p className="text-xl font-semibold">{invoice.customerName}</p>
            {invoice.customerPhone && (
              <p className="text-sm text-black/60">📞 {invoice.customerPhone}</p>
            )}
            <p className="text-xs text-black/50">
              {new Date(invoice.createdAt).toLocaleString("en-IN")}
            </p>
            <div className="mt-1">
              <PaymentBadge status={invoice.status} method={invoice.paymentMethod} />
            </div>
          </div>
          <span className="font-mono text-sm bg-sidebar text-white px-3 py-1 rounded-full">
            {invoice.invoiceNo}
          </span>
        </div>

        {invoice.items.map((it, i) => (
          <div key={i} className="flex justify-between text-sm py-2 border-t border-black/5">
            <span>
              {it.name} ({it.qty} × {it.price})
            </span>
            <span>{inr(it.amount)}</span>
          </div>
        ))}

        {invoice.discountAmount > 0 && (
          <>
            <div className="flex justify-between text-sm pt-2 border-t border-black/5">
              <span>Subtotal</span>
              <span>{inr(invoice.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm text-red-600">
              <span>
                Discount
                {invoice.discountType === "percent" ? ` (${invoice.discountValue}%)` : ""}
              </span>
              <span>- {inr(invoice.discountAmount)}</span>
            </div>
          </>
        )}

        <div className="flex justify-between border-t border-black/10 mt-3 pt-3">
          <span className="font-semibold">Total</span>
          <span className="text-2xl font-bold">{inr(invoice.total)}</span>
        </div>
      </div>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      {invoice.status === "pending" && (
        <div className="w-full flex flex-col items-center gap-3 print:hidden">
          <UpiQr config={config} amount={invoice.total} invoiceNo={invoice.invoiceNo} />
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              onClick={() => markPaid("cash")}
              className="px-5 py-2 rounded-full bg-green-600 text-white text-sm"
            >
              ✔ Paid (Cash)
            </button>
            <button
              onClick={() => markPaid("upi")}
              className="px-5 py-2 rounded-full bg-green-600 text-white text-sm"
            >
              ✔ Paid (UPI)
            </button>
            {invoice.customerPhone?.length === 10 && (
              <a
                href={waLink()}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2 rounded-full bg-emerald-100 text-emerald-900 text-sm"
              >
                WhatsApp reminder
              </a>
            )}
          </div>
        </div>
      )}

      {invoice.status === "paid" && invoice.paymentMethod === "upi" && (
        <UpiQr config={config} amount={invoice.total} invoiceNo={invoice.invoiceNo} />
      )}

      {/* Edit / Delete / Print: hamesha dikhte hain, status se koi lena-dena nahi */}
      <div className="flex flex-wrap gap-2 justify-center print:hidden">
        <Link
          to={`/invoices/${id}/edit`}
          className="px-6 py-2.5 rounded-full bg-white border border-black/10 font-medium"
        >
          ✏️ Edit
        </Link>
        <button
          onClick={remove}
          className="px-6 py-2.5 rounded-full bg-red-100 text-red-700 font-medium"
        >
          🗑 Delete
        </button>
        <button
          onClick={() => window.print()}
          className="px-6 py-2.5 rounded-full bg-sidebar text-white font-medium"
        >
          Print / Save as PDF
        </button>
      </div>
    </div>
  );
}