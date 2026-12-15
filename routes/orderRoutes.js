import express from "express";
import mongoose from "mongoose";
import Order from "../models/order.js";
import Product from "../models/product.js";

const router = express.Router();

router.post("/", async (req, res) => {
    try {
        const { userName, products } = req.body;

        if (!userName || !Array.isArray(products) || products.length === 0) {
            return res.status(400).json({
                message: "userName and at least one product are required"
            });
        }

        const orderProducts = [];
        for (const item of products) {
            if (
                !item.productId ||
                !mongoose.isValidObjectId(item.productId) ||
                !Number.isInteger(item.quantity) ||
                item.quantity < 1
            ) {
                return res.status(400).json({
                    message: "Each product must have a valid productId and positive integer quantity"
                });
            }

            const product = await Product.findById(item.productId);
            if (!product) {
                return res.status(404).json({
                    message: `Product not found: ${item.productId}`
                });
            }

            orderProducts.push({
                productId: product._id,
                name: product.name,
                price: product.price,
                quantity: item.quantity
            });
        }

        const totalAmount = orderProducts.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        );

        const order = await Order.create({ userName, products: orderProducts, totalAmount });
        res.status(201).json(order);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

router.get("/", async (req, res) => {
    try {
        const orders = await Order.find();
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get("/:id", async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }
        res.status(200).json(order);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

export default router;
