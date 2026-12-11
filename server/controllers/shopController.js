import bcrypt from "bcryptjs";
import Shop from "../models/Shop.js";
import publicShop from "../utils/publicShop.js";

const UPI_RE = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;
const GST_RE = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

export const getShop = async (req, res) => {
  const shop = await Shop.findById(req.shopId);
  if (!shop) return res.status(404).json({ message: "Shop nahi mili." });
  res.json(publicShop(shop));
};

export const updateShop = async (req, res) => {
  try {
    const shopName = String(req.body.shopName || "").trim();
    const ownerName = String(req.body.ownerName || "").trim();
    const phone = String(req.body.phone || "").replace(/\D/g, "").slice(-10);
    const address = String(req.body.address || "").trim();
    const gstNumber = String(req.body.gstNumber || "").trim().toUpperCase();
    const upiId = String(req.body.upiId || "").trim();

    if (!shopName) {
      return res.status(400).json({ message: "Shop name khali nahi ho sakta." });
    }
    if (req.body.phone && phone.length !== 10) {
      return res.status(400).json({ message: "Mobile number 10 digit ka hona chahiye." });
    }
    if (upiId && !UPI_RE.test(upiId)) {
      return res.status(400).json({ message: "UPI ID sahi format mein daalo (jaise shop@upi)." });
    }
    if (gstNumber && !GST_RE.test(gstNumber)) {
      return res.status(400).json({ message: "GST number sahi format mein nahi hai (15 character)." });
    }

    const shop = await Shop.findByIdAndUpdate(
      req.shopId,
      { shopName, ownerName, phone, address, gstNumber, upiId },
      { new: true }
    );
    if (!shop) return res.status(404).json({ message: "Shop nahi mili." });
    res.json(publicShop(shop));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const changePassword = async (req, res) => {
  try {
    const current = String(req.body.currentPassword || "");
    const next = String(req.body.newPassword || "");

    if (next.length < 6) {
      return res.status(400).json({ message: "Naya password kam se kam 6 character ka rakho." });
    }

    const shop = await Shop.findById(req.shopId);
    if (!shop) return res.status(404).json({ message: "Shop nahi mili." });

    const ok = await bcrypt.compare(current, shop.password);
    if (!ok) return res.status(400).json({ message: "Purana password galat hai." });

    shop.password = await bcrypt.hash(next, 10);
    await shop.save();
    res.json({ message: "Password badal gaya." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};