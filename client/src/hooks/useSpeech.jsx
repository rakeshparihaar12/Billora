import { useEffect, useRef, useState, useCallback } from "react";

const SR = typeof window !== "undefined"
  ? window.SpeechRecognition || window.webkitSpeechRecognition
  : null;

export default function useSpeech(lang = "hi-IN") {
  const recRef = useRef(null);
  const finalRef = useRef("");
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState("");
  const supported = !!SR;

  useEffect(() => {
    if (!SR) return;
    const rec = new SR();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;

    rec.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const text = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalRef.current += text + " ";
        else interim += text;
      }
      setTranscript((finalRef.current + interim).trim());
    };

    rec.onerror = (e) => {
      const msgs = {
        "not-allowed": "Mic permission block hai. Address bar mein lock icon se allow karo.",
        "no-speech": "Kuch sunai nahi diya, dobara bolo.",
        "audio-capture": "Mic nahi mila.",
        network: "Internet check karo (speech Google ke server pe process hoti hai).",
      };
      setError(msgs[e.error] || `Error: ${e.error}`);
      setListening(false);
    };

    rec.onend = () => setListening(false);

    recRef.current = rec;
    return () => {
      rec.onresult = rec.onerror = rec.onend = null;
      rec.abort();
    };
  }, [lang]);

  const start = useCallback(() => {
    if (!recRef.current) return;
    setError("");
    finalRef.current = transcript ? transcript + " " : "";
    try {
      recRef.current.start();
      setListening(true);
    } catch {
      /* already started */
    }
  }, [transcript]);

  const stop = useCallback(() => recRef.current?.stop(), []);

  const reset = useCallback(() => {
    finalRef.current = "";
    setTranscript("");
  }, []);

  return { supported, listening, transcript, setTranscript, error, start, stop, reset };
}