import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client.js";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const { data } = await api.post("/auth/forgot-password", { email });
      setMsg({ type: "ok", text: data.message });
    } catch (err) {
      setMsg({ type: "err", text: err.response?.data?.message || "Server se connect nahi ho paya." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form
        onSubmit={submit}
        className="w-full max-w-sm bg-white/80 rounded-2xl border border-black/10 p-6 flex flex-col gap-3"
      >
        <h1 className="text-3xl font-serif font-bold">Billora.</h1>
        <p className="text-black/60 mb-2">
          Apna registered email daalo, hum password reset link bhejenge.
        </p>

        <input
          className="w-full rounded-xl border border-black/10 bg-white p-3 outline-none focus:border-brand"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        {msg && (
          <p className={`text-sm ${msg.type === "ok" ? "text-green-700" : "text-red-600"}`}>
            {msg.text}
          </p>
        )}

        <button
          disabled={loading}
          className="py-3 rounded-full bg-sidebar text-white font-medium disabled:opacity-50"
        >
          {loading ? "Bhej rahe hain..." : "Send reset link"}
        </button>

        <Link to="/login" className="text-sm text-center text-brand-dark">
          ← Login par wapas jao
        </Link>
      </form>
    </div>
  );
}