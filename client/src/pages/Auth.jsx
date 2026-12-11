import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Auth({ mode }) {
  const isSignup = mode === "signup";
  const { token, saveSession } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    shopName: "", ownerName: "", email: "", password: "", upiId: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (token) return <Navigate to="/" replace />;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post(isSignup ? "/auth/signup" : "/auth/login", form);
      saveSession(data.token, data.shop);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Server se connect nahi ho paya.");
    } finally {
      setLoading(false);
    }
  };

  const field = "w-full rounded-xl border border-black/10 bg-white p-3 outline-none focus:border-brand";

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <form onSubmit={submit} className="w-full max-w-sm bg-white/80 rounded-2xl border border-black/10 p-6 flex flex-col gap-3">
        <h1 className="text-3xl font-serif font-bold">Billora.</h1>
        <p className="text-black/60 mb-2">
          {isSignup ? "Apni dukaan ka account banao" : "Wapas aane par swagat hai"}
        </p>

        {isSignup && (
          <>
            <input className={field} placeholder="Shop name *" value={form.shopName} onChange={set("shopName")} required />
            <input className={field} placeholder="Owner name" value={form.ownerName} onChange={set("ownerName")} />
            <input className={field} placeholder="UPI ID (jaise shop@upi)" value={form.upiId} onChange={set("upiId")} />
          </>
        )}

        <input className={field} type="email" placeholder="Email *" value={form.email} onChange={set("email")} required />
        <input className={field} type="password" placeholder="Password (min 6) *" value={form.password} onChange={set("password")} required />

        {!isSignup && (
          <Link to="/forgot-password" className="text-sm text-right text-brand-dark -mt-1">
            Forgot password?
          </Link>
        )}

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <button disabled={loading} className="py-3 rounded-full bg-sidebar text-white font-medium disabled:opacity-50">
          {loading ? "Please wait..." : isSignup ? "Sign up" : "Login"}
        </button>

        <p className="text-sm text-center text-black/60">
          {isSignup ? (
            <>Account hai? <Link to="/login" className="text-brand-dark">Login</Link></>
          ) : (
            <>Naya hai? <Link to="/signup" className="text-brand-dark">Sign up</Link></>
          )}
        </p>
      </form>
    </div>
  );
}