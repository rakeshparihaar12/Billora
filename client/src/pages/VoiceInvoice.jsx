import { useEffect, useState } from "react";
import useSpeech from "../hooks/useSpeech.jsx";
import api from "../api/client.js";
import LangToggle from "../components/LangToggle.jsx";
import MicButton from "../components/MicButton.jsx";
import TranscriptBox from "../components/TranscriptBox.jsx";
import InvoicePreview from "../components/InvoicePreview.jsx";
import UpiQr from "../components/UpiQr.jsx";
import PaymentBadge from "../components/PaymentBadge.jsx";


const inr = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n || 0);

export default function VoiceInvoice() {
  const [lang, setLang] = useState("hi-IN");
  const { supported, listening, transcript, setTranscript, error, start, stop, reset } =
    useSpeech(lang);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [parseError, setParseError] = useState("");
  const [invoice, setInvoice] = useState(null); // { customerName, items, warnings }
  const [saved, setSaved] = useState(null); // server se aaya invoice
  const [config, setConfig] = useState(null);
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [discountType, setDiscountType] = useState("flat");
  const [discountValue, setDiscountValue] = useState(0);


  useEffect(() => {
    api.get("/config").then((r) => setConfig(r.data)).catch(() => { });
  }, []);

  if (!supported) {
    return (
      <p className="text-red-600">
        Ye browser voice support nahi karta. Chrome ya Edge use karo.
      </p>
    );
  }

  const generate = async () => {
    if (listening) stop();
    setLoading(true);
    setParseError("");
    setCustomerPhone("");
    setSaved(null);
    try {
      const { data } = await api.post("/parse", { transcript });
      setInvoice({
        customerName: data.customerName,
        items: data.items,
        warnings: data.warnings || [],
      });

      if (data.customerPhone) {
        setCustomerPhone(data.customerPhone);
      }
    } catch (err) {
      setInvoice(null);
      setParseError(err.response?.data?.message || "Server se connect nahi ho paya.");
    } finally {
      setLoading(false);
    }
  };

  const updateItem = (idx, field, value) =>
    setInvoice((inv) => ({
      ...inv,
      items: inv.items.map((it, i) => (i === idx ? { ...it, [field]: value } : it)),
    }));

  const addItem = () =>
    setInvoice((inv) => ({
      ...inv,
      items: [...inv.items, { name: "", qty: 1, price: 0, unit: null }],
    }));

  const removeItem = (idx) =>
    setInvoice((inv) => ({ ...inv, items: inv.items.filter((_, i) => i !== idx) }));

  const save = async () => {
    const items = invoice.items
      .filter((i) => i.name.trim() && Number(i.qty) > 0)
      .map((i) => ({ name: i.name.trim(), qty: Number(i.qty), price: Number(i.price) || 0 }));

    if (!items.length) {
      setParseError("Kam se kam ek item (naam + qty) chahiye.");
      return;
    }

    setSaving(true);
    setParseError("");
    try {
      const { data } = await api.post("/invoices", {
        customerName: invoice.customerName,
        customerPhone,
        paymentMethod,
        discountType,
        discountValue,
        items,
        transcript,
      });
      setSaved(data);
    } catch (err) {
      setParseError(err.response?.data?.message || "Save nahi ho paya.");
    } finally {
      setSaving(false);
    }
  };

  const newInvoice = () => {
    reset();
    setInvoice(null);
    setSaved(null);
    setParseError("");
    setCustomerPhone("");
    setPaymentMethod("cash");
    setDiscountType("flat");
    setDiscountValue(0);

  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="text-center">
        <h2 className="text-3xl font-serif font-bold">Voice Invoicing</h2>
        <p className="text-black/60">Keep the phone on the counter and just speak.</p>
      </div>

      {saved ? (
        <div className="w-full max-w-2xl flex flex-col items-center gap-4">
          <div className="w-full rounded-xl bg-green-100 text-green-900 p-3 text-center">
            ✔ {saved.invoiceNo} created successfully
          </div>

          <PaymentBadge
            status={saved.status}
            method={saved.paymentMethod}
          />

          <div className="w-full bg-white/80 rounded-2xl border border-black/10 p-5">
            <p className="text-xl font-semibold mb-3">{saved.customerName}</p>
            {saved.items.map((it, i) => (
              <div key={i} className="flex justify-between text-sm py-1 border-t border-black/5">
                <span>
                  {it.name} ({it.qty} × {it.price})
                </span>
                <span>{inr(it.amount)}</span>
              </div>
            ))}
            <div className="flex justify-between border-t border-black/10 mt-3 pt-3">
              <span className="font-semibold">Total</span>
              <span className="text-2xl font-bold">{inr(saved.total)}</span>
            </div>
          </div>

          {saved.paymentMethod === "upi" && (
            <UpiQr
              config={config}
              amount={saved.total}
              invoiceNo={saved.invoiceNo}
            />
          )}

          <button
            onClick={newInvoice}
            className="px-6 py-2.5 rounded-full bg-sidebar text-white font-medium"
          >
            + New Invoice
          </button>
        </div>
      ) : (
        <>
          <LangToggle value={lang} onChange={setLang} disabled={listening} />
          <MicButton listening={listening} onClick={listening ? stop : start} />

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <TranscriptBox
            value={transcript}
            onChange={setTranscript}
            onClear={() => {
              reset();
              setInvoice(null);
              setParseError("");
              setCustomerPhone("");
              setPaymentMethod("cash");
              setDiscountType("flat");
              setDiscountValue(0);
            }}
          />

          <button
            onClick={generate}
            disabled={!transcript.trim() || loading}
            className="px-6 py-2.5 rounded-full bg-sidebar text-white font-medium disabled:opacity-40"
          >
            {loading ? "Generating..." : "Generate Invoice"}
          </button>

          {parseError && <p className="text-red-600 text-sm max-w-2xl">{parseError}</p>}

          {invoice && (
            <>
              <InvoicePreview
                customerName={invoice.customerName}
                items={invoice.items}
                warnings={invoice.warnings}
                customerPhone={customerPhone}
                onPhoneChange={setCustomerPhone}
                discountType={discountType}
                discountValue={discountValue}
                onDiscountChange={(t, v) => {
                  setDiscountType(t);
                  setDiscountValue(v);
                }}
                onCustomerChange={(v) =>
                  setInvoice((inv) => ({ ...inv, customerName: v }))
                }
                onItemChange={updateItem}
                onAddItem={addItem}
                onRemoveItem={removeItem}


              />

              <div className="flex gap-2">
                {[
                  { id: "cash", label: "💵 Cash" },
                  { id: "upi", label: "📱 UPI" },
                  { id: "udhaar", label: "📒 Udhaar" },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setPaymentMethod(m.id)}
                    className={`px-5 py-2 rounded-full border text-sm font-medium transition ${paymentMethod === m.id
                      ? "bg-sidebar text-white border-sidebar"
                      : "bg-white/70 border-black/10"
                      }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              {paymentMethod === "udhaar" && !customerPhone && (
                <p className="text-xs text-amber-700">Udhaar ke liye mobile number daalna better rehta hai.</p>
              )}

              <button
                onClick={save}
                disabled={saving}
                className="px-8 py-3 rounded-full bg-brand text-black font-semibold disabled:opacity-40"
              >
                {saving ? "Saving..." : "Save Invoice"}
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
}