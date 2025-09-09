const Hotspot = require('../models/Hotspot');
const Warehouse = require('../models/Warehouse');
const express = require('express');
const router = express.Router();

// Helper to calculate Euclidean distance
function getDistance(x1, y1, x2, y2) {
  return Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2);
}

// Haversine formula to calculate distance between two points on the Earth
function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) ** 2 +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Simulate delay
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function processDelivery(deliveryLocation) {
  const { nearestWarehouse, nearestHotspot } = await findOptimalRoute(deliveryLocation);

  // Calculate distances
  const warehouseToHotspotDist = getDistance(nearestWarehouse, nearestHotspot);
  const hotspotToUserDist = getDistance(nearestHotspot, deliveryLocation);

  // Simulate item picking time (fixed, e.g., 2 seconds)
  await delay(2000);

  // Simulate delivery time based on distances (e.g., 10ms per unit distance)
  const deliveryTimeMs = Math.round((warehouseToHotspotDist + hotspotToUserDist) * 10);
  await delay(deliveryTimeMs);

  return {
    status: 'Delivered',
    warehouse: nearestWarehouse,
    hotspot: nearestHotspot,
    deliveryTimeMs: 2000 + deliveryTimeMs // total time including picking
  };
}

// Existing function
async function findOptimalRoute(deliveryLocation) {
  const warehouses = await Warehouse.find();
  const hotspots = await Hotspot.find();

  let nearestWarehouse = warehouses[0];
  let minWarehouseDist = getDistance(deliveryLocation, warehouses[0]);
  warehouses.forEach(w => {
    const dist = getDistance(deliveryLocation, w);
    if (dist < minWarehouseDist) {
      minWarehouseDist = dist;
      nearestWarehouse = w;
    }
  });

  let nearestHotspot = hotspots[0];
  let minHotspotDist = getDistance(deliveryLocation, hotspots[0]);
  hotspots.forEach(h => {
    const dist = getDistance(deliveryLocation, h);
    if (dist < minHotspotDist) {
      minHotspotDist = dist;
      nearestHotspot = h;
    }
  });

  return { nearestWarehouse, nearestHotspot };
}

// Route handler for /nearest
async function nearestWarehouseRoute(req, res) {
  const { userX, userY } = req.body;
  try {
    const warehouses = await Warehouse.find();
    const hotspots = await Hotspot.find();
    let nearestWarehouse = null;
    let minWarehouseDist = Infinity;
    warehouses.forEach(w => {
      const dist = Math.sqrt((userX - w.longitude) ** 2 + (userY - w.latitude) ** 2);
      if (dist < minWarehouseDist) {
        minWarehouseDist = dist;
        nearestWarehouse = w;
      }
    });

    // Find nearest hotspot to the chosen warehouse
    let nearestHotspot = null;
    let minHotspotDist = Infinity;
    if (nearestWarehouse) {
      hotspots.forEach(h => {
        // Use latitude and longitude fields for hotspots
        const dist = Math.sqrt((nearestWarehouse.longitude - h.longitude) ** 2 + (nearestWarehouse.latitude - h.latitude) ** 2);
        if (dist < minHotspotDist) {
          minHotspotDist = dist;
          nearestHotspot = h;
        }
      });
    }

    // Simulate picking and delivery delays
    // Assume item quantity is sent in req.body.items (array)
    // Calculate estimated picking and delivery times
    const items = req.body.items || [];
    const totalQuantity = items.reduce((sum, item) => sum + (item.quantity || 1), 0);
    // Picking time: 2 seconds per item
    const pickingTimeMs = totalQuantity * 2000;
    // Delivery time: 10ms per unit distance (hotspot to warehouse + warehouse to user)
    const hotspotToWarehouseDist = nearestHotspot && nearestWarehouse
      ? Math.sqrt((nearestWarehouse.longitude - nearestHotspot.longitude) ** 2 + (nearestWarehouse.latitude - nearestHotspot.latitude) ** 2)
      : 0;
    const warehouseToUserDist = nearestWarehouse
      ? Math.sqrt((userX - nearestWarehouse.longitude) ** 2 + (userY - nearestWarehouse.latitude) ** 2)
      : 0;
    const deliveryTimeMs = (hotspotToWarehouseDist + warehouseToUserDist) * 10;
    const totalDeliveryTimeMs = pickingTimeMs + deliveryTimeMs;

    // Respond immediately with estimated times
    res.json({
      nearestWarehouse,
      warehouseDistance: minWarehouseDist,
      nearestHotspot,
      hotspotDistance: minHotspotDist,
      pickingTimeMs,
      deliveryTimeMs,
      totalDeliveryTimeMs
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
}

module.exports = { findOptimalRoute, processDelivery, nearestWarehouseRoute };