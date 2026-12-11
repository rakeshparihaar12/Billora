import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api/client.js";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const field =
    "w-full rounded-xl border border-black/10 bg-white p-3 outline-none focus:border-brand";

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Dono password match nahi karte.");
      return;
    }
    setLoading(true);
    try {
      await api.post("/auth/reset-password", { token, newPassword: password });
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.message || "Server se connect nahi ho paya.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-sm bg-white/80 rounded-2xl border border-black/10 p-6 flex flex-col gap-3">
        <h1 className="text-3xl font-serif font-bold">Billora.</h1>

        {!token ? (
          <>
            <p className="text-red-600">Reset link galat hai.</p>
            <Link to="/forgot-password" className="text-brand-dark text-sm">
              Naya reset link mangao
            </Link>
          </>
        ) : done ? (
          <>
            <p className="text-green-700">Password badal gaya. Ab naye password se login karo.</p>
            <Link
              to="/login"
              className="py-3 rounded-full bg-sidebar text-white font-medium text-center"
            >
              Login
            </Link>
          </>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-3">
            <p className="text-black/60 mb-1">Naya password set karo</p>
            <input
              className={field}
              type="password"
              placeholder="Naya password (min 6)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <input
              className={field}
              type="password"
              placeholder="Naya password dobara"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />

            {error && <p className="text-red-600 text-sm">{error}</p>}

            <button
              disabled={loading}
              className="py-3 rounded-full bg-sidebar text-white font-medium disabled:opacity-50"
            >
              {loading ? "Please wait..." : "Set new password"}
            </button>

            <Link to="/forgot-password" className="text-sm text-center text-brand-dark">
              Link expire ho gaya? Naya mangao
            </Link>
          </form>
        )}
      </div>
    </div>
  );
}