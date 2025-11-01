import { Router } from "express";
import { createReview, approveReview } from "@/controllers/reviewController";
import { protect as auth, authorize } from "@/middleware/authMiddleware";

const router = Router();

router.post("/", auth, createReview);
router.patch("/:id/approve", auth, authorize(["admin"]), approveReview);

export default router;
