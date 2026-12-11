export default function publicShop(s) {
  return {
    id: s._id,
    shopName: s.shopName,
    ownerName: s.ownerName,
    email: s.email,
    phone: s.phone,
    address: s.address,
    gstNumber: s.gstNumber,
    upiId: s.upiId,
  };
}