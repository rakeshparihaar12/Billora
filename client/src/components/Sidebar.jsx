import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { to: "/", label: "Voice Invoicing", end: true },
  { to: "/invoices", label: "Invoices" },
  { to: "/settings", label: "Settings" },
];

export default function Sidebar() {
  const { shop, logout } = useAuth();

  return (
    <aside className="w-60 min-h-screen bg-sidebar text-white p-5 flex flex-col gap-6">
      <h1 className="text-2xl font-serif font-bold">Billora.</h1>
      <nav className="flex flex-col gap-1">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            className={({ isActive }) =>
              `px-3 py-2 rounded-lg text-sm ${
                isActive ? "bg-white/15" : "hover:bg-white/10 text-white/80"
              }`
            }
          >
            {l.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto border-t border-white/15 pt-4 text-sm">
        <p className="font-semibold truncate">{shop?.shopName}</p>
        <p className="text-white/60 text-xs truncate mb-3">{shop?.email}</p>
        <button onClick={logout} className="text-red-300 hover:text-red-200">
          Logout
        </button>
      </div>
    </aside>
  );
}