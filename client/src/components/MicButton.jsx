export default function MicButton({ listening, onClick }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <button
        onClick={onClick}
        className={`w-32 h-32 rounded-full flex items-center justify-center text-5xl shadow-lg transition ${
          listening ? "bg-brand animate-pulse" : "bg-brand/80 hover:bg-brand"
        }`}
        aria-label={listening ? "Stop" : "Start"}
      >
        🎤
      </button>
      <p className="text-sm text-black/60">
        {listening ? "Listening..." : "Tap to speak"}
      </p>
    </div>
  );
}