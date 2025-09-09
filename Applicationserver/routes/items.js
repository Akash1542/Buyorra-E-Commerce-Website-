import express from 'express';
const router = express.Router();
import Item from '../models/Item.js';

// Add a new item (product)
router.post('/', async (req, res) => {
  try {
    const { name, description, price, inventory } = req.body;
    const item = new Item({ name, description, price, inventory });
    await item.save();
    res.status(201).json({ message: 'Item added successfully!', item });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all items (products)
router.get('/', async (req, res) => {
  const items = await Item.find();
  res.json(items);
});

export default router;