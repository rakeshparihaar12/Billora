import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client.js";
import PaymentBadge from "../components/PaymentBadge.jsx";


const inr = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n || 0);

const fmtDate = (d) =>
  new Date(d).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all"); // all | paid | pending

  useEffect(() => {
    api
      .get("/invoices")
      .then((r) => setInvoices(r.data))
      .catch(() => setError("Invoices load nahi ho paye."))
      .finally(() => setLoading(false));
  }, []);

  const q = search.trim().toLowerCase();
  const filtered = invoices.filter(
    (i) =>
      (filter === "all" || i.status === filter) &&
      (!q ||
        i.invoiceNo.toLowerCase().includes(q) ||
        (i.customerName || "").toLowerCase().includes(q) ||
        (i.customerPhone || "").includes(q))
  );
  const pendingTotal = invoices
    .filter((i) => i.status === "pending")
    .reduce((s, i) => s + i.total, 0);

  const grandTotal = filtered.reduce((s, i) => s + i.total, 0);

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-5">
      <div className="flex items-end justify-between">
        <h2 className="text-3xl font-serif font-bold">Invoices</h2>
        {!loading && (
          <p className="text-sm text-black/60">
            {filtered.length} invoices · {inr(grandTotal)}
          </p>
        )}
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Invoice number ya customer ka naam search karo"
        className="w-full rounded-xl border border-black/10 bg-white/70 p-3 outline-none focus:border-brand"
      />

      <div className="flex items-center gap-2 flex-wrap">
        {[
          { id: "all", label: "All" },
          { id: "paid", label: "Paid" },
          { id: "pending", label: "Udhaar" },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-4 py-1.5 rounded-full text-sm border ${filter === f.id
              ? "bg-sidebar text-white border-sidebar"
              : "bg-white/70 border-black/10"
              }`}
          >
            {f.label}
          </button>
        ))}

        {pendingTotal > 0 && (
          <span className="ml-auto text-sm text-red-700">
            Total udhaar: {inr(pendingTotal)}
          </span>
        )}
      </div>

      {loading && <p className="text-black/50">Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && filtered.length === 0 && (
        <p className="text-black/50">Koi invoice nahi mila.</p>
      )}

      <div className="flex flex-col gap-2">
        {filtered.map((inv) => (
          <Link
            key={inv._id}
            to={`/invoices/${inv._id}`}
            className="flex justify-between items-center bg-white/80 rounded-xl border border-black/10 p-4 hover:border-brand transition"
          >
            <div>
              <p className="font-semibold">{inv.customerName}</p>
              <p className="text-xs text-black/50">
                {inv.invoiceNo} · {fmtDate(inv.createdAt)} · {inv.items.length} items
              </p>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold">{inr(inv.total)}</p>
              <PaymentBadge status={inv.status} method={inv.paymentMethod} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}