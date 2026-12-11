import { parseTranscript } from "../utils/parser.js";
import { parseWithGemini } from "../utils/llmParser.js";

export const parse = async (req, res) => {
  const { transcript } = req.body;

  if (typeof transcript !== "string" || !transcript.trim()) {
    return res.status(400).json({ message: "Transcript required" });
  }

  let result = null;
  let method = "gemini";

  try {
    result = await parseWithGemini(transcript);
    if (result.items.length === 0) result = null; // LLM ko kuch nahi mila, regex try karo
  } catch (err) {
    console.error("Gemini failed:", err.message);
  }

  if (!result) {
    method = "regex";
    result = parseTranscript(transcript);
  }

  if (result.items.length === 0) {
    return res.status(422).json({
      message: "Koi item nahi mila. Naam, quantity aur price clearly bolo.",
      ...result,
      method,
    });
  }

  res.json({ ...result, method });
};