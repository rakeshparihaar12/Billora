const NUM_WORDS = {
  // English
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  twenty: 20, thirty: 30, forty: 40, fifty: 50, hundred: 100,
  // Hinglish
  ek: 1, do: 2, teen: 3, char: 4, chaar: 4, paanch: 5, panch: 5, chhe: 6, chhah: 6, saat: 7,
  aath: 8, nau: 9, das: 10, bees: 20, tees: 30, chalis: 40, pachas: 50, sattar: 70, assi: 80,
  nabbe: 90, sau: 100, hazaar: 1000, hazar: 1000, dedh: 1.5, dhai: 2.5, aadha: 0.5, adha: 0.5,
  // Devanagari
  "एक": 1, "दो": 2, "तीन": 3, "चार": 4, "पांच": 5, "पाँच": 5, "छह": 6, "सात": 7, "आठ": 8,
  "नौ": 9, "दस": 10, "बीस": 20, "तीस": 30, "चालीस": 40, "पचास": 50, "साठ": 60, "सत्तर": 70,
  "अस्सी": 80, "नब्बे": 90, "सौ": 100, "हजार": 1000, "डेढ़": 1.5, "ढाई": 2.5, "आधा": 0.5,
};


const DIGIT_WORDS = {
  // English
  zero: 0, one: 1, two: 2, three: 3, four: 4,
  five: 5, six: 6, seven: 7, eight: 8, nine: 9,

  // Hinglish
  shunya: 0, sunya: 0,
  ek: 1, do: 2, teen: 3, char: 4, chaar: 4,
  paanch: 5, panch: 5, chhe: 6, chhah: 6,
  saat: 7, aath: 8, nau: 9,

  // Devanagari
  "शून्य": 0, "एक": 1, "दो": 2, "तीन": 3,
  "चार": 4, "पांच": 5, "पाँच": 5,
  "छह": 6, "छः": 6, "सात": 7,
  "आठ": 8, "नौ": 9,
};

function extractPhone(text) {
  // 1. Numeric phone: 9876543210, 98765 43210,
  //    98765-43210, 9 8 7 6 5 4 3 2 1 0, +91...
  const numericMatch = text.match(
    /(?<!\d)(?:\+?91[\s-]?)?([6-9](?:[\s-]?\d){9})(?!\d)/
  );

  if (numericMatch) {
    const phone = numericMatch[1].replace(/\D/g, "");

    if (/^[6-9]\d{9}$/.test(phone)) {
      return {
        phone,
        rest: text.replace(numericMatch[0], " "),
      };
    }
  }

  // 2. Spoken digit words
  const words = text.split(/\s+/);

  for (let i = 0; i + 10 <= words.length; i++) {
    const slice = words.slice(i, i + 10).map((w) =>
      w.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, "")
    );

    const digits = slice.map((w) => {
      if (/^\d$/.test(w)) return Number(w);
      return DIGIT_WORDS[w];
    });

    if (
      digits.every((d) => d !== undefined) &&
      digits[0] >= 6
    ) {
      return {
        phone: digits.join(""),
        rest: [
          ...words.slice(0, i),
          ...words.slice(i + 10),
        ].join(" "),
      };
    }
  }

  return {
  phone: "",
  rest: text,
  warning: /mobile|phone|number|नंबर|मोबाइल|फोन/i.test(text)
    ? "Mobile number valid 10 digits ka nahi mila."
    : "",
};
}


const MULTIPLIERS = new Set(["sau", "सौ", "hundred", "hazaar", "hazar", "हजार"]);

const UNIT_MAP = {
  kg: "kg", kgs: "kg", kilo: "kg", kilogram: "kg", "किलो": "kg",
  g: "g", gm: "g", gram: "g", "ग्राम": "g",
  l: "L", ltr: "L", litre: "L", liter: "L", "लीटर": "L",
  packet: "pkt", pkt: "pkt", "पैकेट": "pkt",
  piece: "pc", pcs: "pc", pc: "pc",
  dozen: "dozen", "दर्जन": "dozen",
};

const TOTAL_WORDS = new Set(["total", "kul", "कुल"]);

// naam mein nahi aane chahiye
const FILLER = new Set([
  "rupay", "rupaye", "rupees", "rupee", "rupya", "rupiya", "rs", "inr", "each", "per", "at",
  "ka", "ki", "ke", "ko", "me", "mein", "ye", "aur", "and", "of", "only", "price", "rate", "liye",
  "bill", "banao", "bana", "banau", "invoice", "new", "naya", "nayi", "make", "create",
  "generate", "please", "finish", "done", "ok",
  "रुपये", "रुपए", "रुपया", "का", "की", "के", "को", "में", "और", "बिल", "बनाओ", "बनाऊ",
  "बना", "नया", "इनवॉइस", "प्रति", "हर", "पर",
]);

const CMD_WORDS = new Set([
  "new", "naya", "nayi", "invoice", "bill", "banao", "bana", "banau", "make", "create",
  "generate", "please", "for", "a", "नया", "इनवॉइस", "बिल", "बनाओ", "बनाऊ", "बना",
]);

const has = (obj, k) => Object.prototype.hasOwnProperty.call(obj, k);
const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);

/* ---------- Customer ---------- */

// "X" ke baad aane wale connectors
const CONNECT =
  "(?:ke\\s+(?:liye|lie|naam(?:\\s+se|\\s+pe|\\s+par)?|name)|ka\\s+(?:bill|invoice|naam)|ki\\s+(?:bill|invoice)|" +
  "के\\s+(?:लिए|लिये|नाम(?:\\s+से|\\s+पर)?)|का\\s+(?:बिल|इनवॉइस|नाम)|की\\s+(?:बिल|इनवॉइस)|" +
  "ko\\s+(?:dena|dena hai|bill)|को\\s+(?:देना|बिल)|" +
  "ke\\s+yahan|के\\s+यहाँ|के\\s+यहां)";

// naam se pehle aane wale command words
const PREFIX =
  "(?:new invoice|naya invoice|new bill|naya bill|invoice for|bill for|invoice|bill|for|customer|name|" +
  "नया इनवॉइस|नया बिल|इनवॉइस|बिल|ग्राहक|नाम)";

const CUSTOMER_PATTERNS = [
  // 1) "X ke liye / X ke naam se / X ka bill" (kahin bhi aa sakta hai)
  new RegExp(`([^.,;।\\d₹]+?)\\s+${CONNECT}`, "i"),
  // 2) "bill for X", "customer X", "new invoice X"
  new RegExp(`${PREFIX}\\s*[:\\-]?\\s*([^.,;।\\d₹]+?)(?=\\s*(?:[.,;।]|\\d|₹|$))`, "i"),
];

function extractCustomer(text) {
  for (const re of CUSTOMER_PATTERNS) {
    const m = text.match(re);
    if (!m) continue;

    let words = m[1].trim().split(/\s+/).filter(Boolean);
    // "Alex two coffee" jaisa ho to number word se pehle tak hi naam
    const k = words.findIndex((w) => has(NUM_WORDS, w.toLowerCase()));
    const leftover = k >= 0 ? words.slice(k).join(" ") : "";
    if (k >= 0) words = words.slice(0, k);

    while (words.length && CMD_WORDS.has(words[0].toLowerCase())) words.shift();
    while (words.length && CMD_WORDS.has(words[words.length - 1].toLowerCase())) words.pop();
    if (!words.length) continue;

    return {
      customerName: words.map(cap).join(" "),
      rest: text.replace(m[0], ` ${leftover} `),
    };
  }
  return { customerName: "", rest: text };
}

/* ---------- Tokens ---------- */

function toTokens(seg) {
  const raw = seg
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => {
      const t = w
        .replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, "")
        .toLowerCase();
      let n = null;
      if (/^\d+(\.\d+)?$/.test(t)) n = parseFloat(t);
      else if (has(NUM_WORDS, t)) n = NUM_WORDS[t];
      return { t, n, mult: MULTIPLIERS.has(t) };
    })
    .filter((x) => x.t);

  // "do sau" -> 200
  const out = [];
  for (const tk of raw) {
    const last = out[out.length - 1];
    if (tk.mult && last && last.n !== null && !last.mult && last.n < tk.n) {
      last.n *= tk.n;
    } else {
      out.push(tk);
    }
  }
  return out;
}

const isWord = (tk) =>
  tk.n === null && !FILLER.has(tk.t) && !has(UNIT_MAP, tk.t) && !TOTAL_WORDS.has(tk.t);

// ek segment mein kai items ho sakte hain (bina comma ke), unhe todna
function chunk(tokens) {
  const chunks = [];
  let cur = [];
  let nums = 0;
  let hasName = false;

  tokens.forEach((tk, i) => {
    const prev = tokens[i - 1];
    if (cur.length) {
      const startNew =
        (tk.n !== null && nums >= 2) || // qty+price mil chuke, ab naya number
        (isWord(tk) && prev && prev.n !== null && hasName); // price ke baad naya naam
      if (startNew) {
        chunks.push(cur);
        cur = [];
        nums = 0;
        hasName = false;
      }
    }
    cur.push(tk);
    if (tk.n !== null) nums++;
    else if (isWord(tk)) hasName = true;
  });

  if (cur.length) chunks.push(cur);
  return chunks;
}

/* ---------- Item ---------- */

function parseChunk(tokens, warnings) {
  const nums = [];
  const nameWords = [];
  let unit = null;
  let unitIdx = -1;
  let total = false;

  tokens.forEach((tk, i) => {
    if (tk.n !== null) nums.push({ i, v: tk.n });
    else if (has(UNIT_MAP, tk.t)) {
      if (unitIdx < 0) {
        unit = UNIT_MAP[tk.t];
        unitIdx = i;
      }
    } else if (TOTAL_WORDS.has(tk.t)) total = true;
    else if (!FILLER.has(tk.t)) nameWords.push(tk.t);
  });

  if (!nums.length) return null;

  const name = nameWords.length ? nameWords.map(cap).join(" ") : "Item";
  let qty = 1;
  let price = 0;
  const adj = nums.find((x) => x.i === unitIdx - 1); // unit ke thik pehle wala number = qty

  if (nums.length === 1) {
    if (adj) {
      qty = adj.v;
      warnings.push(`"${name}" ka price nahi mila`);
    } else {
      price = nums[0].v;
    }
  } else {
    const q = adj || nums[0];
    const p = nums.find((x) => x !== q);
    qty = q.v;
    price = p.v;
    if (nums.length > 2) warnings.push(`"${name}" mein zyada numbers mile, check karo`);
  }

  if (total && qty > 0) price = price / qty;
  price = Math.round(price * 100) / 100;

  if (nameWords.length === 0) warnings.push("Ek item ka naam samajh nahi aaya");

  return { name, qty, unit, price, amount: Math.round(qty * price * 100) / 100 };
}

/* ---------- Main ---------- */

export function parseTranscript(raw = "") {
  const warnings = [];

  let text = String(raw).replace(/[०-९]/g, (d) => "०१२३४५६७८९".indexOf(d));
  // "bana do", "kar do" ka "do" number na ban jaye
  text = text
    .replace(/\b(?:bana|banao|kar|karo|de)\s+(?:do|dijiye|dena)\b/gi, " ")
    .replace(/(?:बना|कर|दे)\s+दो/g, " ");

  
const { phone, rest: noPhone, warning: phoneWarning } =
  extractPhone(text);

text = noPhone;

if (phoneWarning) warnings.push(phoneWarning);

const { customerName, rest } = extractCustomer(text);


  const cleaned = rest
    .replace(/₹/g, " ")
    .replace(/\brs\b\.?/gi, " ")
    .replace(/(\d)([\p{L}\p{M}])/gu, "$1 $2") // 2kg -> 2 kg
    .replace(/([\p{L}\p{M}])(\d)/gu, "$1 $2");

  const segments = cleaned.split(/[,;।\n]+|\.(?!\d)|\s(?:aur|and|plus|और)\s/i);

  const items = [];
  for (const seg of segments) {
    const tokens = toTokens(seg);
    if (!tokens.length) continue;
    for (const c of chunk(tokens)) {
      const item = parseChunk(c, warnings);
      if (item) items.push(item);
    }
  }

  return {
  customerName,
  customerPhone: phone,
  items,
  warnings,
};
}