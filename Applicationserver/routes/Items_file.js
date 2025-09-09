const mongoose = require('mongoose');
const Item = require('./models/Item');
const fs = require('fs');

mongoose.connect('mongodb://localhost:27017/E-Commerce Site');

const items = JSON.parse(fs.readFileSync('items.json', 'utf8'));

Item.insertMany(items)
  .then(() => {
    console.log('Items imported!');
    mongoose.disconnect();
  })
  .catch(err => {
    console.error('Import error:', err);
    mongoose.disconnect();
  });