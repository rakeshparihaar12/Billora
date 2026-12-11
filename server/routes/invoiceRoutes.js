import { Router } from "express";
import {
  createInvoice, getInvoices, getInvoice, updateInvoice, deleteInvoice, markPaid,
} from "../controllers/invoiceController.js";

const router = Router();
router.post("/", createInvoice);
router.get("/", getInvoices);
router.get("/:id", getInvoice);
router.put("/:id", updateInvoice);
router.delete("/:id", deleteInvoice);
router.patch("/:id/pay", markPaid);

export default router;