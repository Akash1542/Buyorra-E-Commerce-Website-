// Helper to update order status asynchronously
const updateOrderStatus = async (orderId, status) => {
  if (status === 'Delivered') {
    await Order.findOneAndUpdate({ orderId }, { status, deliveredAt: new Date() });
  } else {
    await Order.findOneAndUpdate({ orderId }, { status });
  }
};
import express from 'express';
const router = express.Router();
import Order from '../models/Order.js';
import axios from 'axios';
import mongoose from 'mongoose';

router.post('/', async (req, res) => {
  console.log('Order request received', req.body);
  try {
    const { userId, items } = req.body;
    const placedAt = new Date();
    const prefix = 'ABC';
    const dateStr = placedAt.toISOString().slice(0,10).replace(/-/g, '');

    // Ensure each item has name, quantity, and price
    const itemsWithDetails = items.map(i => ({
      name: i.name || i.itemName || '',
      quantity: i.quantity || 1,
      price: i.price || 0,
      ...i
    }));

    // Call Orderprocessing service to get delivery time, nearest warehouse, and nearest hotspot
    const deliveryRes = await axios.post('http://localhost:5000/nearest', {
      userX: req.body.longitude,
      userY: req.body.latitude
    });
    console.log('Delivery service response:', deliveryRes.data);
  // Calculate total delivery time as sum of hotspot-to-warehouse and warehouse-to-user distances
  const { nearestWarehouse, nearestHotspot, hotspotDistance, warehouseDistance } = deliveryRes.data;
  // Assume 10 minutes per unit distance for realistic delivery (adjust as needed)
  const totalDistance = (hotspotDistance || 0) + (warehouseDistance || 0);
  const timeTaken = totalDistance * 10 * 60; // seconds (10 min per unit)
  // deliveredAt will be set to null at creation and updated when delivered

    // Retry logic for unique orderId
    let orderCreated = false;
    let maxAttempts = 5;
    let attempt = 0;
    let order;
    let lastError;
    while (!orderCreated && attempt < maxAttempts) {
      const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
      const customOrderId = `${prefix}-${dateStr}-${randomStr}`;
      try {
        order = new Order({
          userId,
          items: itemsWithDetails,
          placedAt,
          deliveredAt: null,
          status: 'Placed',
          orderId: customOrderId,
          nearestWarehouse,
          nearestHotspot,
          hotspotDistance,
          warehouseDistance,
          timeTaken
        });
        await order.save();
        console.log('Order saved to DB:', order);
        orderCreated = true;
      } catch (err) {
        if (err.code === 11000 && err.keyPattern && err.keyPattern.orderId) {
          attempt++;
          lastError = err;
        } else {
          throw err;
        }
      }
    }

    if (orderCreated) {
  // Simulate realistic delivery lifecycle based on calculated timeTaken
  // Phases: Processing, At Hotspot, Picked from Hotspot, At Warehouse, Out for Delivery, Delivered
  const phaseCount = 5;
  const phaseTime = Math.floor((timeTaken * 1000) / phaseCount); // ms per phase
  setTimeout(() => updateOrderStatus(order.orderId, 'Processing'), phaseTime * 1);
  setTimeout(() => updateOrderStatus(order.orderId, 'At Hotspot'), phaseTime * 2);
  setTimeout(() => updateOrderStatus(order.orderId, 'Picked from Hotspot'), phaseTime * 3);
  setTimeout(() => updateOrderStatus(order.orderId, 'At Warehouse'), phaseTime * 4);
  setTimeout(() => updateOrderStatus(order.orderId, 'Out for Delivery'), phaseTime * 5);
  setTimeout(() => updateOrderStatus(order.orderId, 'Delivered'), phaseTime * 6);
    }
    res.status(201).json({
      message: 'Order placed!',
      orderId: order.orderId,
      itemsDelivered: order.items,
      placedAt: order.placedAt,
      deliveredAt: order.deliveredAt,
      timeTaken,
      nearestWarehouse,
      nearestHotspot,
      hotspotDistance,
      warehouseDistance
    });

    if (orderCreated) {
  // For demo, you can comment out this block or set demoPhaseTime to a large value for testing
    }
  } catch (err) {
    console.error('Order creation error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// View order statistics
router.get('/:orderId', async (req, res) => {
  try {
    // Find by custom orderId if possible, fallback to _id
    let order = await Order.findOne({ orderId: req.params.orderId });
    if (!order) {
      // fallback to _id
      order = await Order.findById(req.params.orderId);
    }
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Use stored timeTaken if available, otherwise calculate from deliveredAt
    let timeTaken = order.timeTaken;
    if (order.deliveredAt && order.placedAt) {
      timeTaken = (order.deliveredAt - order.placedAt) / 1000;
    }

    res.json({
      orderId: order.orderId || order._id,
      itemsDelivered: order.items.map(i => ({
        name: i.name,
        quantity: i.quantity
      })),
      placedAt: order.placedAt,
      deliveredAt: order.deliveredAt,
      timeTaken,
      nearestWarehouse: order.nearestWarehouse,
      nearestHotspot: order.nearestHotspot,
      hotspotDistance: order.hotspotDistance,
      warehouseDistance: order.warehouseDistance
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update order status
router.patch('/:orderId/status', async (req, res) => {
  try {
    const { status } = req.body;
    let update = { status };
    if (status === 'Delivered') {
      update.deliveredAt = new Date();
    }
    const order = await Order.findOneAndUpdate(
      { orderId: req.params.orderId },
      update,
      { new: true }
    );
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get all orders for a user
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    // Match both string and ObjectId
    const orders = await Order.find({
      $or: [
        { userId: userId },
        { userId: new mongoose.Types.ObjectId(userId) }
      ]
    });
    // Ensure timeTaken is present in every order response
    const ordersWithTime = orders.map(order => ({
      ...order.toObject(),
      timeTaken: order.timeTaken
    }));
    res.json(ordersWithTime);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

export default router;