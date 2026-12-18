
import { Product } from "../models/product.model.js";

const CATEGORY_GROUPS = {
    electronics: [
        "smartphones",
        "laptops",
        "tablets"
    ],
    fashion: [
        "tops",
        "mens-shirts",
        "mens-shoes",
        "womens-dresses",
        "womens-shoes",
        "womens-bags",
        "sunglasses"
    ]
};

const EXTERNAL_CATEGORY_MAP = {
    beauty: "Beauty",
    "skin-care": "Beauty",
    smartphones: "Electronics",
    laptops: "Electronics",
    tablets: "Electronics",
    tops: "Fashion",
    "mens-shirts": "Fashion",
    "mens-shoes": "Fashion",
    "womens-dresses": "Fashion",
    "womens-shoes": "Fashion",
    "womens-bags": "Fashion",
    sunglasses: "Fashion",
    "home-decoration": "Home",
    "sports-accessories": "Sports",
    fragrances: "Fragrances",
    furniture: "Furniture"
};

const fetchExternalProducts = async () => {
    const response = await fetch(
        "https://dummyjson.com/products?limit=0",
        {
            method: "GET",
            headers: {
                Accept: "application/json"
            },
            signal: AbortSignal.timeout(12000)
        }
    );

    if (!response.ok) {
        throw new Error(`DummyJSON API returned status ${response.status}`);
    }

    const data = await response.json();

    if (!Array.isArray(data.products)) {
        throw new Error("Invalid response from DummyJSON API");
    }

    return data.products
        .filter((product) => {
            const category = String(product.category || "").toLowerCase();

            return Object.prototype.hasOwnProperty.call(
                EXTERNAL_CATEGORY_MAP,
                category
            );
        })
        .map((product) => {
            const category = String(product.category || "").toLowerCase();

            return {
                _id: `external-${product.id}`,
                name: product.title,
                description: product.description,
                price: product.price,
                category: EXTERNAL_CATEGORY_MAP[category],
                brand: product.brand || "",
                images:
                    Array.isArray(product.images) && product.images.length > 0
                        ? product.images
                        : [product.thumbnail].filter(Boolean),
                rating: {
                    rate: product.rating,
                    count: product.reviews?.length || 0
                },
                source: "external",
                currency: "USD"
            };
        });
};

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

export const getCatalogCategories = async (req, res) => {
    return res.status(200).json({
        categories: [
            "Audio",
            "Beauty",
            "Electronics",
            "Fashion",
            "Home",
            "Sports",
            "Fragrances",
            "Furniture"
        ]
    });
};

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
            console.error("DummyJSON API unavailable:", error.message);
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
            const selectedCategory = category.toLowerCase();
            const groupedCategories = CATEGORY_GROUPS[selectedCategory];

            products = products.filter((product) => {
                const productCategory = String(
                    product.category || ""
                ).toLowerCase();

                if (groupedCategories) {
                    return (
                        groupedCategories.includes(productCategory) ||
                        productCategory === selectedCategory
                    );
                }

                return productCategory === selectedCategory;
            });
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
