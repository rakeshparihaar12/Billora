export default function TranscriptBox({ value, onChange, onClear }) {
  return (
    <div className="w-full max-w-2xl">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs tracking-widest text-black/50">WHAT I HEARD</span>
        {value && (
          <button onClick={onClear} className="text-xs text-red-600">
            Clear
          </button>
        )}
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        placeholder="Yahan aapki awaaz ka text aayega. Aap edit bhi kar sakte ho."
        className="w-full rounded-xl border border-black/10 bg-white/70 p-3 text-lg outline-none focus:border-brand"
      />
    </div>
  );
}