const OPTIONS = [
  { code: "hi-IN", label: "Hindi / Hinglish" },
  { code: "en-IN", label: "English" },
];

export default function LangToggle({ value, onChange, disabled }) {
  return (
    <div className="inline-flex bg-white/70 rounded-full p-1 border border-black/10">
      {OPTIONS.map((o) => (
        <button
          key={o.code}
          disabled={disabled}
          onClick={() => onChange(o.code)}
          className={`px-4 py-1.5 rounded-full text-sm transition ${
            value === o.code ? "bg-sidebar text-white" : "text-black/70"
          } disabled:opacity-50`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}