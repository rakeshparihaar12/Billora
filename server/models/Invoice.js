import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    qty: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
    amount: { type: Number, required: true },
  },
  { _id: false }
);

const invoiceSchema = new mongoose.Schema(
  {
    shopId: { type: mongoose.Schema.Types.ObjectId, ref: "Shop", required: true, index: true },
    invoiceNo: { type: String, required: true },
    customerName: { type: String, default: "Walk-in Customer" },
    customerPhone: { type: String, default: "" },
    items: { type: [itemSchema], validate: (v) => v.length > 0 },

    subtotal: { type: Number, required: true },
    discountType: { type: String, enum: ["flat", "percent"], default: "flat" },
    discountValue: { type: Number, default: 0 }, // jo user ne daala (₹ ya %)
    discountAmount: { type: Number, default: 0 }, // asli ₹ discount
    total: { type: Number, required: true }, // subtotal - discountAmount

    paymentMethod: { type: String, enum: ["cash", "upi", "udhaar"], default: "cash" },
    status: { type: String, enum: ["paid", "pending"], default: "paid" },
    paidAt: Date,
    transcript: String,
  },
  { timestamps: true }
);

// invoice number har shop mein alag unique
invoiceSchema.index({ shopId: 1, invoiceNo: 1 }, { unique: true });

export default mongoose.model("Invoice", invoiceSchema);