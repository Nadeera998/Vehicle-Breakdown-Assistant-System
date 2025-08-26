const SparePart = require('../models/SparePart');
const Order = require('../models/Order');

// Get all products for a shop owner
exports.getMyProducts = async (req, res) => {
  try {
    const products = await SparePart.find({ shopOwner: req.user._id })
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add new product
exports.addProduct = async (req, res) => {
  try {
    const productData = {
      ...req.body,
      shopOwner: req.user._id,
    };

    // If a file was uploaded, store the served path for the photo
    if (req.file && req.file.filename) {
      productData.photo = `/uploads/${req.file.filename}`;
    }

    const product = new SparePart(productData);
    const savedProduct = await product.save();
    res.status(201).json(savedProduct);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete product
exports.deleteProduct = async (req, res) => {
  try {
    const product = await SparePart.findOneAndDelete({
      _id: req.params.id,
      shopOwner: req.user._id
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get shop statistics
exports.getShopStats = async (req, res) => {
  try {
    const totalProducts = await SparePart.countDocuments({ shopOwner: req.user._id });
    const totalOrders = await Order.countDocuments({ shopOwner: req.user._id });
    const pendingOrders = await Order.countDocuments({ 
      shopOwner: req.user._id, 
      status: 'pending' 
    });
    
    // Calculate total revenue
    const orders = await Order.find({ 
      shopOwner: req.user._id, 
      status: { $in: ['paid', 'shipped', 'delivered'] } 
    });
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    
    res.json({
      totalProducts,
      totalRevenue,
      totalOrders,
      pendingOrders
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update product
exports.updateProduct = async (req, res) => {
  try {
    const product = await SparePart.findOneAndUpdate(
      { _id: req.params.id, shopOwner: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get all products (for public view)
exports.getAllProducts = async (req, res) => {
  try {
    const products = await SparePart.find({})
      .populate('shopOwner', 'name email')
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get orders for shop owner
exports.getOrders = async (req, res) => {
  try {
    console.log('Fetching orders for user:', req.user._id);
    
    const orders = await Order.find({ shopOwner: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20); // Limit to recent 20 orders
    
    console.log('Found orders:', orders.length);
    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ message: error.message });
  }
};

// Create new order
exports.createOrder = async (req, res) => {
  try {
    console.log('Creating order with data:', req.body);
    console.log('User ID:', req.user._id);
    
    const { items, customerInfo, orderSummary, paymentMethod, status, orderDate } = req.body;
    
    // Create new order using the Order model
    const order = new Order({
      customerName: customerInfo.name,
      customerEmail: customerInfo.email,
      customerPhone: customerInfo.phone,
      customerAddress: customerInfo.address,
      customerCity: customerInfo.city,
      customerPostalCode: customerInfo.postalCode,
      items: items,
      subtotal: orderSummary.subtotal,
      tax: orderSummary.tax,
      shipping: orderSummary.shipping,
      total: orderSummary.total,
      paymentMethod: paymentMethod,
      status: status || 'paid',
      orderDate: orderDate || new Date(),
      shopOwner: req.user._id
    });

    console.log('Order object created:', order);

    const savedOrder = await order.save();
    console.log('Order saved successfully:', savedOrder._id);
    
    res.status(201).json({
      message: 'Order created successfully',
      orderId: savedOrder._id,
      order: savedOrder
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(400).json({ message: error.message });
  }
};

// Update order status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const orderId = req.params.id;
    
    console.log('Updating order status:', orderId, 'to:', status);
    
    const order = await Order.findOneAndUpdate(
      { _id: orderId, shopOwner: req.user._id },
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    console.log('Order status updated successfully');
    res.json({ message: 'Order status updated successfully', order });
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(400).json({ message: error.message });
  }
};

// Delete order
exports.deleteOrder = async (req, res) => {
  try {
    const orderId = req.params.id;
    
    console.log('Deleting order:', orderId);
    
    const order = await Order.findOneAndDelete({
      _id: orderId,
      shopOwner: req.user._id
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    console.log('Order deleted successfully');
    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    console.error('Error deleting order:', error);
    res.status(500).json({ message: error.message });
  }
}; 