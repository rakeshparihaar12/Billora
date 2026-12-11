import { QRCodeSVG } from "qrcode.react";

export function buildUpiLink({ upiId, upiName, amount, note }) {
  // pa mein @ raw rakhte hain, baaki encode (kuch UPI apps %40 pe atakte hain)
  return (
    `upi://pay?pa=${upiId}` +
    `&pn=${encodeURIComponent(upiName)}` +
    `&am=${Number(amount).toFixed(2)}` +
    `&cu=INR&tn=${encodeURIComponent(note)}`
  );
}

export default function UpiQr({ config, amount, invoiceNo }) {
  if (!config?.upiId) {
    return <p className="text-sm text-red-600">UPI ID server .env mein set nahi hai.</p>;
  }

  const link = buildUpiLink({
    upiId: config.upiId,
    upiName: config.upiName,
    amount,
    note: invoiceNo,
  });

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="bg-white p-3 rounded-xl border border-black/10">
        <QRCodeSVG value={link} size={180} />
      </div>
      <p className="text-sm text-black/60">Scan karke pay karo (any UPI app)</p>
      <p className="text-xs text-black/40">{config.upiId}</p>
    </div>
  );
}