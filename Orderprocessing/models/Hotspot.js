const mongoose = require('mongoose');

const hotspotSchema = new mongoose.Schema({
  name: { type: String, required: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true }
});

const Hotspot = mongoose.model('Hotspot', hotspotSchema, 'hotspots');
module.exports = mongoose.model('Hotspot', hotspotSchema);