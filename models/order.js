import mongoose from "mongoose";

const orderProductSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },
    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    }
}, { _id: false });

const orderSchema = new mongoose.Schema({
    userName: {
        type: String,
        required: true,
        trim: true
    },
    products: {
        type: [orderProductSchema],
        required: true,
        validate: {
            validator: products => products.length > 0,
            message: "An order must contain at least one product"
        }
    },
    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },
    orderStatus: {
        type: String,
        required: true,
        default: "Pending"
    },
    orderDate: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model("Order", orderSchema);
