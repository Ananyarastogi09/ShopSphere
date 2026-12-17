
import { Product } from "../models/product.model.js";

const fetchExternalProducts = async () => {
    const response = await fetch("https://fakestoreapi.com/products", {
        method: "GET",
        headers: {
            "Accept": "application/json",
            "User-Agent": "ShopSphere/1.0"
        },
        signal: AbortSignal.timeout(12000)
    });
    if (!response.ok) {
        throw new Error(`Fake Store API returned status ${response.status}`);
    }

    const products = await response.json();

    if (!Array.isArray(products)) {
        throw new Error("Invalid response from Fake Store API");
    }

    return products.map((product) => ({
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
};

// Fetch Fake Store API products
export const getExternalProducts = async (req, res) => {
    try {
        const products = await fetchExternalProducts();

        return res.status(200).json({
            count: products.length,
            products
        });
    } catch (error) {
        console.error("External products error:", error.message);

        return res.status(502).json({
            message: "Unable to fetch external products",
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

        const databaseProducts = await Product.find({
            isActive: true
        }).lean();

        const formattedDatabaseProducts = databaseProducts.map((product) => ({
            ...product,
            source: "database",
            currency: "INR"
        }));

        let externalProducts = [];

        try {
            externalProducts = await fetchExternalProducts();
        } catch (error) {
            console.error("Fake Store API unavailable:", error.message);
        }

        let products = [
            ...formattedDatabaseProducts,
            ...externalProducts
        ];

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

        if (category) {
            products = products.filter(
                (product) =>
                    String(product.category || "").toLowerCase() ===
                    category.toLowerCase()
            );
        }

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
        console.error("Catalogue error:", error.message);

        return res.status(500).json({
            message: "Failed to fetch catalogue",
            error: error.message
        });
    }
};
