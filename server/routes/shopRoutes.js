import { Router } from "express";
import { getShop, updateShop, changePassword } from "../controllers/shopController.js";

const router = Router();
router.get("/", getShop);
router.put("/", updateShop);
router.put("/password", changePassword);

export default router;