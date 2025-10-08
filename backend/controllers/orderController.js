const Order = require("../model/Order");

// Create a new order (updated to include product _id in orderCart)
const createOrder = async (req, res) => {
  const { orderId, transactionId, customerName, phoneNumber, email, address, subtotal, orderCart } = req.body;

  try {
    // Ensure each item in orderCart has an _id field
    const formattedOrderCart = orderCart.map(item => ({
      _id: item.productId || item._id, // Use productId from request (from Cart.js) or fallback to _id
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      image: item.image || "",
      description: item.description || ""
    }));

    const newOrder = new Order({
      user: req.user ? req.user.userId : null, // Link to authenticated user
      orderId,
      transactionId,
      customerName,
      phoneNumber,
      email,
      address,
      subtotal,
      orderCart: formattedOrderCart, // Use the formatted array with _id
    });

    await newOrder.save();
    res.status(201).json({ message: "Order created successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error });
  }
};

// Fetch orders with role-based logic (unchanged)
const getOrders = async (req, res) => {
  try {
    let orders;
    if (req.user.role === "admin" || req.user.role === "staff") {
      orders = await Order.find().populate("orderCart").populate("user", "name");
    } else {
      orders = await Order.find({ user: req.user.userId }).populate("orderCart");
    }
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  createOrder,
  getOrders,
};