const STYLES = {
  paid: "bg-green-100 text-green-800",
  pending: "bg-red-100 text-red-800",
};

export default function PaymentBadge({ status, method }) {
  const label =
    status === "pending"
      ? "Udhaar"
      : `Paid · ${method === "upi" ? "UPI" : "Cash"}`;
  return (
    <span className={`text-xs font-medium px-2 py-1 rounded-full ${STYLES[status] || STYLES.paid}`}>
      {label}
    </span>
  );
}