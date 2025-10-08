const Product = require("../model/Product");
const Transaction = require("../model/Transaction");
const cloudinary = require("../cloudinaryConfig");
const Order = require("../model/Order");

const sellProduct = async (req, res) => {
  const { productId, quantitySold } = req.body;

  try {
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ msg: "Product not found" });

    if (product.quantity < quantitySold) return res.status(400).json({ msg: "Not enough stock" });

    product.quantity -= quantitySold;
    await product.save();

    const transaction = new Transaction({
      product: product._id,
      quantitySold,
      staffName: req.user.name,
      staffRole: req.user.role,
      action: "sell",
    });
    await transaction.save();

    res.json({ msg: `Product sold successfully by ${req.user.name} (${req.user.role})`, product });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
};

const addReview = async (req, res) => {
  const { rating, comment } = req.body;
  const productId = req.params.id;
  const userId = req.user.userId;

  try {
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Get product name for comparison
    const productName = product.name.trim().toLowerCase();

    // Check if user has purchased any product with this name
    const order = await Order.findOne({
      user: userId,
      "orderCart.name": { $regex: new RegExp(productName, "i") }
    });

    // console.log("Purchase Check:", { 
    //   userId: userId.toString(),
    //   productName: productName,
    //   foundOrder: !!order
    // });

    if (!order) {
      return res.status(403).json({
        message: "You can only review products you have purchased.",
      });
    }

    // Check for existing review
    const existingReview = product.reviews.find(
      (review) => review.user.toString() === userId
    );
    if (existingReview) {
      return res.status(400).json({ message: "You have already reviewed this product" });
    }

    const review = {
      user: userId,
      rating,
      comment,
      createdAt: new Date(),
    };
    product.reviews.push(review);
    await product.save();

    res.status(201).json({ message: "Review added successfully", review });
  } catch (error) {
    console.error("Error in addReview:", error.message);
    res.status(500).json({ message: "Server error", error });
  }
};

const addProduct = async (req, res) => {
  try {
    const { name, price, description, quantity, brand, discountPercentage } = req.body;
    let image = "";

    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path);
      image = result.secure_url;
    }

    const newProduct = new Product({
      name,
      price,
      description,
      image,
      quantity,
      brand,
      discountPercentage,
    });

    await newProduct.save();

    const transaction = new Transaction({
      product: newProduct._id,
      quantitySold: quantity,
      staffName: req.user.name,
      staffRole: req.user.role,
      action: "add",
    });
    await transaction.save();

    res.status(201).json({ message: "Product added successfully", product: newProduct });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: "Failed to add product. Please try again." });
  }
};

const updateProduct = async (req, res) => {
  const { name, price, quantity, description, brand, discountPercentage } = req.body;
  let image = "";

  if (req.file) {
    const result = await cloudinary.uploader.upload(req.file.path);
    image = result.secure_url;
  }

  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ msg: "Product not found" });

    const oldProductDetails = { name: product.name, price: product.price, quantity: product.quantity };

    if (name) product.name = name;
    if (price) product.price = price;
    if (quantity) product.quantity = quantity;
    if (description) product.description = description;
    if (image) product.image = image;
    if (brand) product.brand = brand;
    if (discountPercentage) product.discountPercentage = discountPercentage;

    await product.save();

    const transaction = new Transaction({
      product: product._id,
      quantitySold: 0,
      oldProductDetails,
      newProductDetails: { name: product.name, price: product.price, quantity: product.quantity },
      staffName: req.user.name,
      staffRole: req.user.role,
      action: "update",
    });
    await transaction.save();

    res.json({ msg: "Product updated successfully", product });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
};

module.exports = { addProduct, updateProduct, sellProduct, addReview };