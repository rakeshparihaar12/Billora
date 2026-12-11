import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Shop from "../models/Shop.js";
import publicShop from "../utils/publicShop.js";
import sendEmail from "../utils/sendEmail.js";

const sign = (shop) =>
  jwt.sign({ shopId: shop._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES || "30d",
  });

const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");

const appUrl = () =>
  (process.env.CLIENT_URL || "http://localhost:5173").split(",")[0].trim().replace(/\/$/, "");

export const signup = async (req, res) => {
  try {
    const shopName = String(req.body.shopName || "").trim();
    const ownerName = String(req.body.ownerName || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const upiId = String(req.body.upiId || "").trim();

    if (!shopName || !email || !password) {
      return res.status(400).json({ message: "Shop name, email aur password zaroori hain." });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password kam se kam 6 character ka rakho." });
    }
    if (await Shop.findOne({ email })) {
      return res.status(409).json({ message: "Ye email pehle se registered hai." });
    }

    const hash = await bcrypt.hash(password, 10);
    const shop = await Shop.create({ shopName, ownerName, email, password: hash, upiId });
    res.status(201).json({ token: sign(shop), shop: publicShop(shop) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    const shop = await Shop.findOne({ email });
    const ok = shop && (await bcrypt.compare(password, shop.password));
    if (!ok) return res.status(401).json({ message: "Email ya password galat hai." });

    res.json({ token: sign(shop), shop: publicShop(shop) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const forgotPassword = async (req, res) => {
  // hamesha same jawab, taaki koi ye na jaan sake ki email registered hai ya nahi
  const generic = {
    message: "Agar ye email registered hai to reset link bhej diya gaya hai. Inbox aur spam dono check karo.",
  };

  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    if (!email) return res.status(400).json({ message: "Email daalo." });

    const shop = await Shop.findOne({ email });
    if (!shop) return res.json(generic);

    const token = crypto.randomBytes(32).toString("hex");
    shop.resetTokenHash = sha256(token);
    shop.resetTokenExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 minute
    await shop.save();

    const link = `${appUrl()}/reset-password?token=${token}`;

    // email bhejne ka wait nahi karte (response time same rahe), error sirf log hoga
    sendEmail({
      to: shop.email,
      subject: "Billora password reset",
      textFallback: link,
      html: `
        <p>Namaste ${shop.ownerName || shop.shopName},</p>
        <p>Aapne Billora ka password reset karne ko kaha hai. Neeche button se naya password set karo (link 30 minute tak chalega):</p>
        <p><a href="${link}" style="background:#0f2a24;color:#fff;padding:10px 18px;border-radius:20px;text-decoration:none">Password reset karo</a></p>
        <p>Ya ye link browser mein kholo:<br>${link}</p>
        <p>Agar aapne ye request nahi ki, to is email ko ignore kar do. Aapka password nahi badlega.</p>
      `,
    }).catch((e) => console.error("Reset email failed:", e.message));

    res.json(generic);
  } catch (err) {
    console.error("forgotPassword:", err.message);
    res.json(generic);
  }
};

export const resetPassword = async (req, res) => {
  try {
    const token = String(req.body.token || "");
    const next = String(req.body.newPassword || "");

    if (!token) return res.status(400).json({ message: "Reset link galat hai." });
    if (next.length < 6) {
      return res.status(400).json({ message: "Naya password kam se kam 6 character ka rakho." });
    }

    const shop = await Shop.findOne({
      resetTokenHash: sha256(token),
      resetTokenExpires: { $gt: new Date() },
    });
    if (!shop) {
      return res
        .status(400)
        .json({ message: "Link expire ho gaya ya galat hai. Naya reset link mangao." });
    }

    shop.password = await bcrypt.hash(next, 10);
    shop.resetTokenHash = undefined;
    shop.resetTokenExpires = undefined;
    await shop.save();

    res.json({ message: "Password badal gaya. Ab login karo." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};