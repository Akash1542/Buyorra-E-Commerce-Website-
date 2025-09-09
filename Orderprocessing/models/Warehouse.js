const mongoose = require('mongoose');

const warehouseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true }
});

const Warehouse = mongoose.model('Warehouse', warehouseSchema, 'warehouse_locations');
module.exports = Warehouse;