
import { Product } from "../models/product.model.js";

// Fetch Fake Store API products
export const getExternalProducts = async (req, res) => {
    try {
        const response = await fetch("https://fakestoreapi.com/products");

        if (!response.ok) {
            return res.status(502).json({
                message: "Unable to fetch external products"
            });
        }

        const products = await response.json();

        const formattedProducts = products.map((product) => ({
            _id: `external-${product.id}`,
            name: product.title,
            description: product.description,
            price: product.price,
            category: product.category,
            brand: "",
            images: [product.image],
            rating: product.rating,
            source: "external",
            currency: "USD"
        }));

        return res.status(200).json({
            count: formattedProducts.length,
            products: formattedProducts
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error fetching external products",
            error: error.message
        });
    }
};


// Fetch combined MongoDB + Fake Store catalogue
export const getCatalogProducts = async (req, res) => {
    try {
        const {
            search,
            category,
            minPrice,
            maxPrice,
            page = 1,
            limit = 12
        } = req.query;

        const pageNumber = Math.max(1, Number(page) || 1);
        const limitNumber = Math.min(50, Math.max(1, Number(limit) || 12));

        // Fetch MongoDB products
        const databaseProducts = await Product.find({
            isActive: true
        }).lean();

        // Fetch external products
        const response = await fetch("https://fakestoreapi.com/products");

        if (!response.ok) {
            return res.status(502).json({
                message: "Unable to fetch external products"
            });
        }

        const externalData = await response.json();

        const externalProducts = externalData.map((product) => ({
            _id: `external-${product.id}`,
            name: product.title,
            description: product.description,
            price: product.price,
            category: product.category,
            brand: "",
            images: [product.image],
            rating: product.rating,
            source: "external",
            currency: "USD"
        }));

        const formattedDatabaseProducts = databaseProducts.map((product) => ({
            ...product,
            source: "database",
            currency: "INR"
        }));

        // Combine products
        let products = [
            ...formattedDatabaseProducts,
            ...externalProducts
        ];

        // Search filter
        if (search) {
            const term = search.toLowerCase();

            products = products.filter((product) =>
                [
                    product.name,
                    product.brand,
                    product.description,
                    product.category
                ].some((value) =>
                    String(value || "").toLowerCase().includes(term)
                )
            );
        }

        // Category filter
        if (category) {
            products = products.filter(
                (product) =>
                    product.category.toLowerCase() === category.toLowerCase()
            );
        }

        // Price filters
        if (minPrice !== undefined && minPrice !== "") {
            products = products.filter(
                (product) => product.price >= Number(minPrice)
            );
        }

        if (maxPrice !== undefined && maxPrice !== "") {
            products = products.filter(
                (product) => product.price <= Number(maxPrice)
            );
        }

        // Pagination
        const totalProducts = products.length;
        const totalPages = Math.ceil(totalProducts / limitNumber);

        const paginatedProducts = products.slice(
            (pageNumber - 1) * limitNumber,
            pageNumber * limitNumber
        );

        return res.status(200).json({
            totalProducts,
            currentPage: pageNumber,
            totalPages,
            products: paginatedProducts
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch catalogue",
            error: error.message
        });
    }
};
