import { Router } from "express";
import { parse } from "../controllers/parseController.js";

const router = Router();
router.post("/", parse);

export default router;