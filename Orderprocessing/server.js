require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Read MongoDB URI from picker.json
const pickerConfigPath = path.join(__dirname, 'config', 'picker.json');
const pickerConfig = JSON.parse(fs.readFileSync(pickerConfigPath, 'utf-8'));
const mongoURI = pickerConfig.mongoDBuri;

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
mongoose.connect(mongoURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected'))
.catch((err) => console.error('MongoDB connection error:', err));

const routes = require('./routes/routes');
app.use('/', routes);

// Start server
app.listen(PORT, () => {
  console.log(`Picker service listening on port ${PORT}`);
});