import { useEffect, useState } from "react";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

const field =
  "w-full rounded-xl border border-black/10 bg-white p-3 outline-none focus:border-brand";
const label = "text-xs tracking-widest text-black/50 mb-1 block";

function Msg({ msg }) {
  if (!msg) return null;
  return (
    <p className={`text-sm ${msg.type === "ok" ? "text-green-700" : "text-red-600"}`}>
      {msg.text}
    </p>
  );
}

export default function Settings() {
  const { updateShop } = useAuth();

  const [form, setForm] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [shopMsg, setShopMsg] = useState(null);

  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState(null);

  useEffect(() => {
    api
      .get("/shop")
      .then((r) => setForm(r.data))
      .catch(() => setLoadError("Settings load nahi ho payi."));
  }, []);

  if (loadError) return <p className="text-red-600">{loadError}</p>;
  if (!form) return <p className="text-black/50">Loading...</p>;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const saveShop = async (e) => {
    e.preventDefault();
    setSaving(true);
    setShopMsg(null);
    try {
      const { data } = await api.put("/shop", form);
      setForm(data);
      updateShop(data);
      setShopMsg({ type: "ok", text: "Settings save ho gayi." });
    } catch (err) {
      setShopMsg({ type: "err", text: err.response?.data?.message || "Save nahi ho paya." });
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setPwMsg(null);
    if (pw.newPassword !== pw.confirm) {
      setPwMsg({ type: "err", text: "Naya password aur confirm password match nahi karte." });
      return;
    }
    setPwSaving(true);
    try {
      await api.put("/shop/password", {
        currentPassword: pw.currentPassword,
        newPassword: pw.newPassword,
      });
      setPw({ currentPassword: "", newPassword: "", confirm: "" });
      setPwMsg({ type: "ok", text: "Password badal gaya." });
    } catch (err) {
      setPwMsg({ type: "err", text: err.response?.data?.message || "Password nahi badla." });
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <h2 className="text-3xl font-serif font-bold">Settings</h2>

      {/* Shop details */}
      <form
        onSubmit={saveShop}
        className="bg-white/80 rounded-2xl border border-black/10 p-5 flex flex-col gap-4"
      >
        <h3 className="text-lg font-semibold">Shop details</h3>

        <div>
          <label className={label}>SHOP NAME *</label>
          <input className={field} value={form.shopName} onChange={set("shopName")} required />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className={label}>OWNER NAME</label>
            <input className={field} value={form.ownerName || ""} onChange={set("ownerName")} />
          </div>
          <div>
            <label className={label}>MOBILE</label>
            <input
              className={field}
              value={form.phone || ""}
              onChange={set("phone")}
              inputMode="numeric"
              maxLength={10}
              placeholder="10 digit"
            />
          </div>
        </div>

        <div>
          <label className={label}>ADDRESS</label>
          <textarea
            className={field}
            rows={2}
            value={form.address || ""}
            onChange={set("address")}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className={label}>UPI ID</label>
            <input
              className={field}
              value={form.upiId || ""}
              onChange={set("upiId")}
              placeholder="shop@upi"
            />
            <p className="text-xs text-black/50 mt-1">
              Isi ID par customer ka paisa aayega. Dhyan se check karo.
            </p>
          </div>
          <div>
            <label className={label}>GST NUMBER (optional)</label>
            <input
              className={`${field} uppercase`}
              value={form.gstNumber || ""}
              onChange={set("gstNumber")}
              maxLength={15}
            />
          </div>
        </div>

        <div>
          <label className={label}>EMAIL (login ID)</label>
          <input className={`${field} bg-black/5 text-black/50`} value={form.email} disabled />
        </div>

        <Msg msg={shopMsg} />

        <button
          disabled={saving}
          className="self-start px-6 py-2.5 rounded-full bg-sidebar text-white font-medium disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save changes"}
        </button>
      </form>

      {/* Password */}
      <form
        onSubmit={savePassword}
        className="bg-white/80 rounded-2xl border border-black/10 p-5 flex flex-col gap-4"
      >
        <h3 className="text-lg font-semibold">Change password</h3>

        <input
          className={field}
          type="password"
          placeholder="Purana password"
          value={pw.currentPassword}
          onChange={(e) => setPw((p) => ({ ...p, currentPassword: e.target.value }))}
          required
        />
        <div className="grid sm:grid-cols-2 gap-4">
          <input
            className={field}
            type="password"
            placeholder="Naya password (min 6)"
            value={pw.newPassword}
            onChange={(e) => setPw((p) => ({ ...p, newPassword: e.target.value }))}
            required
          />
          <input
            className={field}
            type="password"
            placeholder="Naya password dobara"
            value={pw.confirm}
            onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))}
            required
          />
        </div>

        <Msg msg={pwMsg} />

        <button
          disabled={pwSaving}
          className="self-start px-6 py-2.5 rounded-full bg-sidebar text-white font-medium disabled:opacity-50"
        >
          {pwSaving ? "Updating..." : "Update password"}
        </button>
      </form>
    </div>
  );
}