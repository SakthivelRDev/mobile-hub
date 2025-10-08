const mongoose = require("mongoose");
const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});
const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  description: {
    type: String,
  },
  image: {
    type: String,
  },
  quantity: {
    type: Number,
    default: 0,
  },
  brand: {
    type: String,
    required: false, // Make it required
  },
  discountPercentage: {
    type: Number,
    default: 0, // Default discount is 0%
  },
  reviews: [reviewSchema],
});

module.exports = mongoose.model("Product", productSchema);