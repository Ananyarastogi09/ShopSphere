
import mongoose from "mongoose";
import { Order } from "../models/order.model.js";
import { Product } from "../models/product.model.js";

export const createOrder = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const {
            orderItems,
            shippingAddress,
            paymentMethod
        } = req.body;

        if (!Array.isArray(orderItems) || orderItems.length === 0) {
            return res.status(400).json({
                message: "Your cart is empty"
            });
        }

        if (paymentMethod && paymentMethod !== "COD") {
            return res.status(400).json({
                message: "Only Cash on Delivery is currently supported"
            });
        }

        const requiredFields = [
            "fullname",
            "email",
            "phone",
            "address",
            "city",
            "state",
            "postalCode"
        ];

        if (
            !shippingAddress ||
            requiredFields.some(
                (field) => !String(shippingAddress[field] || "").trim()
            )
        ) {
            return res.status(400).json({
                message: "Please provide complete shipping details"
            });
        }

        const quantities = new Map();

        for (const item of orderItems) {
            const productId = String(item.productId || "");

            if (!mongoose.Types.ObjectId.isValid(productId)) {
                return res.status(400).json({
                    message: "Invalid product in cart. Demo products cannot be ordered."
                });
            }

            const quantity = Number(item.quantity);

            if (!Number.isInteger(quantity) || quantity < 1) {
                return res.status(400).json({
                    message: "Invalid product quantity"
                });
            }

            quantities.set(
                productId,
                (quantities.get(productId) || 0) + quantity
            );
        }

        const productIds = [...quantities.keys()];
        let createdOrder;

        await session.withTransaction(async () => {
            const products = await Product.find({
                _id: { $in: productIds },
                isActive: true
            }).session(session);

            if (products.length !== productIds.length) {
                throw new Error("One or more products are unavailable");
            }

            let itemsPrice = 0;
            const savedOrderItems = [];

            for (const product of products) {
                const quantity = quantities.get(product._id.toString());

                const updatedProduct = await Product.findOneAndUpdate(
                    {
                        _id: product._id,
                        isActive: true,
                        stock: { $gte: quantity }
                    },
                    {
                        $inc: { stock: -quantity }
                    },
                    {
                        new: true,
                        session
                    }
                );

                if (!updatedProduct) {
                    throw new Error(
                        `${product.name} does not have enough stock`
                    );
                }

                itemsPrice += product.price * quantity;

                savedOrderItems.push({
                    product: product._id,
                    name: product.name,
                    image: product.images?.[0] || "",
                    price: product.price,
                    quantity
                });
            }

            const shippingPrice = itemsPrice >= 1000 ? 0 : 100;
            const totalPrice = itemsPrice + shippingPrice;

            const orders = await Order.create(
                [
                    {
                        user: req.user._id,
                        orderItems: savedOrderItems,
                        shippingAddress: {
                            fullname: shippingAddress.fullname.trim(),
                            email: shippingAddress.email.trim(),
                            phone: shippingAddress.phone.trim(),
                            address: shippingAddress.address.trim(),
                            city: shippingAddress.city.trim(),
                            state: shippingAddress.state.trim(),
                            postalCode: shippingAddress.postalCode.trim()
                        },
                        paymentMethod: "COD",
                        itemsPrice,
                        shippingPrice,
                        totalPrice,
                        stockDeducted: true
                    }
                ],
                { session }
            );

            createdOrder = orders[0];
        });

        return res.status(201).json({
            message: "Order placed successfully",
            order: createdOrder
        });

    } catch (error) {
        console.error("Create order error:", error);

        return res.status(400).json({
            message: error.message || "Failed to place order"
        });

    } finally {
        await session.endSession();
    }
};

export const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({
            user: req.user._id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Get my orders error:", error);

        return res.status(500).json({
            message: "Failed to fetch your orders"
        });
    }
};

export const getOrderById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid order ID"
            });
        }

        const order = await Order.findById(id);

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        if (
            order.user.toString() !== req.user._id.toString() &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message: "You are not allowed to view this order"
            });
        }

        return res.status(200).json({ order });

    } catch (error) {
        console.error("Get order error:", error);

        return res.status(500).json({
            message: "Failed to fetch order"
        });
    }
};

export const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("user", "fullname email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Get all orders error:", error);

        return res.status(500).json({
            message: "Failed to fetch orders"
        });
    }
};


export const updateOrderStatus = async (req, res) => {
    let session;

    try {
        const { status } = req.body;

        const allowedTransitions = {
            Processing: ["Shipped", "Cancelled"],
            Shipped: ["Delivered"],
            Delivered: [],
            Cancelled: []
        };

        if (!Object.keys(allowedTransitions).includes(status)) {
            return res.status(400).json({
                message: "Invalid order status"
            });
        }

        session = await mongoose.startSession();

        let updatedOrder;

        await session.withTransaction(async () => {
            const order = await Order.findById(req.params.id).session(session);

            if (!order) {
                throw new Error("Order not found");
            }

            if (!allowedTransitions[order.orderStatus].includes(status)) {
                throw new Error(
                    `Order cannot be changed from ${order.orderStatus} to ${status}`
                );
            }

            if (status === "Cancelled" && order.stockDeducted) {
                for (const item of order.orderItems) {
                    await Product.findByIdAndUpdate(
                        item.product,
                        {
                            $inc: { stock: item.quantity }
                        },
                        { session }
                    );
                }

                order.stockDeducted = false;
            }

            order.orderStatus = status;
            await order.save({ session });

            updatedOrder = order;
        });

        return res.status(200).json({
            message: "Order status updated successfully",
            order: updatedOrder
        });

    } catch (error) {
        console.error("Update order status error:", error);

        const statusCode = error.message === "Order not found" ? 404 : 400;

        return res.status(statusCode).json({
            message: error.message || "Failed to update order status"
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
};
export const getAdminDashboardStats = async (req, res) => {
    try {
        const [
            totalOrders,
            totalCustomers,
            totalProducts,
            lowStockProducts,
            revenueResult,
            recentOrders,
            salesOverview
        ] = await Promise.all([
            Order.countDocuments(),

            (await Order.distinct("user")).length,

            Product.countDocuments({ isActive: true }),

            Product.find({
                isActive: true,
                stock: { $lte: 5 }
            }).select("name price stock images category").sort({ stock: 1 }).limit(10),

            Order.aggregate([
                {
                    $match: {
                        orderStatus: { $ne: "Cancelled" }
                    }
                },
                {
                    $group: {
                        _id: null,
                        total: { $sum: "$totalPrice" }
                    }
                }
            ]),

            Order.find()
                .populate("user", "fullname email")
                .sort({ createdAt: -1 })
                .limit(5),

            Order.aggregate([
                {
                    $match: {
                        orderStatus: { $ne: "Cancelled" },
                        createdAt: {
                            $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
                        }
                    }
                },
                {
                    $group: {
                        _id: {
                            $dateToString: {
                                format: "%Y-%m-%d",
                                date: "$createdAt"
                            }
                        },
                        revenue: { $sum: "$totalPrice" },
                        orders: { $sum: 1 }
                    }
                },
                { $sort: { _id: 1 } }
            ])
        ]);

        return res.status(200).json({
            stats: {
                totalOrders,
                totalCustomers,
                totalProducts,
                lowStockCount: lowStockProducts.length,
                totalRevenue: revenueResult[0]?.total || 0
            },
            lowStockProducts,
            recentOrders,
            salesOverview
        });

    } catch (error) {
        console.error("Admin dashboard error:", error);

        return res.status(500).json({
            message: "Failed to fetch dashboard statistics"
        });
    }
};

