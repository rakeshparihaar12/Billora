import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Shop from "../models/Shop.js";
import publicShop from "../utils/publicShop.js";

const sign = (shop) =>
  jwt.sign({ shopId: shop._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES || "30d",
  });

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