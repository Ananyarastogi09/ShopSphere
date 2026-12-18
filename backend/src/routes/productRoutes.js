
import express from "express";

import {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct
} from "../controllers/product.controller.js";

import {
    getExternalProducts,
    getCatalogProducts,
    getCatalogCategories
} from "../controllers/externalProduct.controller.js";

import {
    verifyToken,
    verifyAdmin
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getProducts);
router.get("/external", getExternalProducts);
router.get("/categories", getCatalogCategories);
router.get("/catalog", getCatalogProducts);
router.get("/:id", getProductById);

router.post("/", verifyToken, verifyAdmin, createProduct);
router.put("/:id", verifyToken, verifyAdmin, updateProduct);
router.delete("/:id", verifyToken, verifyAdmin, deleteProduct);

export default router;
