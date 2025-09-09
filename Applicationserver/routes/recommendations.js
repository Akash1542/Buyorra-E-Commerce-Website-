import express from 'express';
const router = express.Router();
import Item from '../models/Item.js';
import Order from '../models/Order.js';

// POST /api/recommendations/llm
// Accepts: { products: [...], orderHistory: [...] }
// Returns: LLM-based recommendations
router.post('/llm', async (req, res) => {
  try {
    const { products, orderHistory } = req.body;
    if (!products || !orderHistory) {
      return res.status(400).json({ message: 'Missing products or orderHistory in request body.' });
    }

    // Example: Call external LLM API (replace with your LLM endpoint)
    // Here we use fetch, but you may use axios or other HTTP client
    const llmRes = await fetch('http://external-llm-api/recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ products, orderHistory })
    });
    const llmData = await llmRes.json();
    res.json({ recommendations: llmData.recommendations });
  } catch (err) {
    res.status(500).json({ message: 'LLM recommendation error', error: err.message });
  }
});

// Example: Recommend top 3 most ordered items for the user
router.get('/:userId', async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.params.userId });
    const itemCounts = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        itemCounts[item.name] = (itemCounts[item.name] || 0) + item.quantity;
      });
    });
    // Sort items by count and get top 3
    const topItems = Object.entries(itemCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name]) => name);

    // Fetch all items from DB
    const allItems = await Item.find({});
    let suggestions = [...topItems];

    // For each top item, find up to 2 related items by keyword in name or description
    topItems.forEach(itemName => {
      const baseItem = allItems.find(i => i.name === itemName);
      if (baseItem) {
        const keywords = baseItem.name.split(/\s+/).concat((baseItem.description || '').split(/\s+/));
        let relatedCount = 0;
        for (const otherItem of allItems) {
          if (otherItem.name !== baseItem.name) {
            const otherKeywords = otherItem.name.split(/\s+/).concat((otherItem.description || '').split(/\s+/));
            if (keywords.some(k => k && otherKeywords.includes(k)) && !suggestions.includes(otherItem.name)) {
              suggestions.push(otherItem.name);
              relatedCount++;
              if (relatedCount >= 2) break;
            }
          }
        }
      }
    });

    // Limit total recommendations to 6
    suggestions = suggestions.slice(0, 6);
    // Fetch item details for all suggestions
    const recommended = await Item.find({ name: { $in: suggestions } });
    res.json(recommended);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

export default router;