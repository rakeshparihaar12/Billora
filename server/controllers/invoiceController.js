import Invoice from "../models/Invoice.js";
import Counter from "../models/Counter.js";

const round2 = (n) => Math.round(n * 100) / 100;
const cleanPhone = (p) => String(p || "").replace(/\D/g, "").slice(-10);
const METHODS = ["cash", "upi", "udhaar"];

function buildItems(items) {
  if (!Array.isArray(items)) return [];
  return items
    .map((i) => {
      const qty = Number(i.qty);
      const price = Number(i.price);
      return {
        name: String(i.name || "").trim(),
        qty,
        price,
        amount: round2(qty * price),
      };
    })
    .filter((i) => i.name && Number.isFinite(i.qty) && i.qty > 0 && Number.isFinite(i.price) && i.price >= 0);
}

// discount hamesha server pe calculate hota hai
function calcTotals(items, discountType, discountValue) {
  const subtotal = round2(items.reduce((s, i) => s + i.amount, 0));
  const type = discountType === "percent" ? "percent" : "flat";
  let value = Math.max(0, Number(discountValue) || 0);
  if (type === "percent") value = Math.min(value, 100);

  let discountAmount = type === "percent" ? (subtotal * value) / 100 : value;
  discountAmount = round2(Math.min(discountAmount, subtotal)); // subtotal se zyada nahi

  return {
    subtotal,
    discountType: type,
    discountValue: value,
    discountAmount,
    total: round2(subtotal - discountAmount),
  };
}

export const createInvoice = async (req, res) => {
  try {
    const { customerName, customerPhone, paymentMethod, items, transcript, discountType, discountValue } =
      req.body;

    const cleanItems = buildItems(items);
    if (cleanItems.length === 0) {
      return res.status(400).json({ message: "Kam se kam ek valid item chahiye." });
    }

    const totals = calcTotals(cleanItems, discountType, discountValue);
    const method = METHODS.includes(paymentMethod) ? paymentMethod : "cash";
    const isUdhaar = method === "udhaar";

    // har shop ka apna counter
    const counter = await Counter.findOneAndUpdate(
      { _id: `invoice:${req.shopId}` },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    const invoiceNo = `INV-${String(counter.seq).padStart(4, "0")}`;

    const invoice = await Invoice.create({
      shopId: req.shopId,
      invoiceNo,
      customerName: String(customerName || "").trim() || undefined,
      customerPhone: cleanPhone(customerPhone),
      items: cleanItems,
      ...totals,
      paymentMethod: method,
      status: isUdhaar ? "pending" : "paid",
      paidAt: isUdhaar ? undefined : new Date(),
      transcript,
    });

    res.status(201).json(invoice);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getInvoices = async (req, res) => {
  const invoices = await Invoice.find({ shopId: req.shopId }).sort({ createdAt: -1 });
  res.json(invoices);
};

export const getInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, shopId: req.shopId });
    if (!invoice) return res.status(404).json({ message: "Invoice nahi mila." });
    res.json(invoice);
  } catch {
    res.status(400).json({ message: "Invalid id" });
  }
};

export const updateInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, shopId: req.shopId });
    if (!invoice) return res.status(404).json({ message: "Invoice nahi mila." });

    const { customerName, customerPhone, paymentMethod, items, discountType, discountValue } = req.body;

    const cleanItems = buildItems(items);
    if (cleanItems.length === 0) {
      return res.status(400).json({ message: "Kam se kam ek valid item chahiye." });
    }

    Object.assign(invoice, calcTotals(cleanItems, discountType, discountValue));
    invoice.items = cleanItems;
    invoice.customerName = String(customerName || "").trim() || "Walk-in Customer";
    invoice.customerPhone = cleanPhone(customerPhone);

    if (METHODS.includes(paymentMethod) && paymentMethod !== invoice.paymentMethod) {
      invoice.paymentMethod = paymentMethod;
      if (paymentMethod === "udhaar") {
        invoice.status = "pending";
        invoice.paidAt = undefined;
      } else {
        invoice.status = "paid";
        invoice.paidAt = invoice.paidAt || new Date();
      }
    }

    await invoice.save();
    res.json(invoice);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findOneAndDelete({ _id: req.params.id, shopId: req.shopId });
    if (!invoice) return res.status(404).json({ message: "Invoice nahi mila." });
    res.json({ message: "Deleted", invoiceNo: invoice.invoiceNo });
  } catch {
    res.status(400).json({ message: "Invalid id" });
  }
};

export const markPaid = async (req, res) => {
  try {
    const method = req.body.paymentMethod === "upi" ? "upi" : "cash";
    const invoice = await Invoice.findOneAndUpdate(
      { _id: req.params.id, shopId: req.shopId },
      { status: "paid", paymentMethod: method, paidAt: new Date() },
      { new: true }
    );
    if (!invoice) return res.status(404).json({ message: "Invoice nahi mila." });
    res.json(invoice);
  } catch {
    res.status(400).json({ message: "Invalid id" });
  }
};