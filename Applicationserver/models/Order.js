import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [
    {
      name: { type: String, required: true },
      quantity: { type: Number, required: true },
      price: { type: Number }
    }
  ],
  placedAt: { type: Date, default: Date.now },
  deliveredAt: { type: Date },
  status: { type: String, default: 'Placed' }, // Placed, Processing, Shipped, Delivered
  orderId: { type: String, unique: true }, // Custom formatted order ID
  nearestWarehouse: {
    type: Object,
    default: null
  },
  nearestHotspot: {
    type: Object,
    default: null
  },
  hotspotDistance: {
    type: Number,
    default: null
  },
  warehouseDistance: {
    type: Number,
    default: null
  },
  timeTaken: {
    type: Number,
    default: null
  }
}, { collection: 'orders_placed' });

const Order = mongoose.model('Order', orderSchema);
export default Order;