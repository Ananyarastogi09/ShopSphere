import express from "express";

import {
    createOrder,
    getMyOrders,
    getOrderById,
    getAllOrders,
    updateOrderStatus,
    getAdminDashboardStats
} from "../controllers/order.controller.js";

import {
    verifyToken,
    verifyAdmin
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", verifyToken, createOrder);
router.get("/my-orders", verifyToken, getMyOrders);
router.get("/all", verifyToken, verifyAdmin, getAllOrders);
router.get("/admin/dashboard", verifyToken, verifyAdmin, getAdminDashboardStats);
router.patch("/:id/status", verifyToken, verifyAdmin, updateOrderStatus);
router.get("/:id", verifyToken, getOrderById);

export default router;
