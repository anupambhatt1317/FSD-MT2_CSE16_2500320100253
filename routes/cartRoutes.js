import express from "express";
import Cart from "../models/cart.js";
import Product from "../models/product.js";

const router = express.Router();

router.post("/", async (req, res) => {
    try {
        const { userName, productId, quantity = 1 } = req.body;

        if (!userName || !productId) {
            return res.status(400).json({ message: "userName and productId are required" });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        const existingItem = await Cart.findOne({ userName, productId });
        if (existingItem) {
            existingItem.quantity += Number(quantity);
            await existingItem.save();
            return res.status(200).json(existingItem);
        }

        const item = await Cart.create({ userName, productId, quantity });
        res.status(201).json(item);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

router.get("/:userName", async (req, res) => {
    try {
        const items = await Cart.find({ userName: req.params.userName }).populate("productId");
        res.status(200).json(items);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.put("/:id", async (req, res) => {
    try {
        const item = await Cart.findByIdAndUpdate(
            req.params.id,
            { quantity: req.body.quantity },
            { new: true, runValidators: true }
        );

        if (!item) {
            return res.status(404).json({ message: "Cart item not found" });
        }

        res.status(200).json(item);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

router.delete("/:id", async (req, res) => {
    try {
        const item = await Cart.findByIdAndDelete(req.params.id);
        if (!item) {
            return res.status(404).json({ message: "Cart item not found" });
        }
        res.status(200).json({ message: "Cart item removed successfully" });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

export default router;
