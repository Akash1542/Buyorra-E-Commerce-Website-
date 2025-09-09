const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

// Load jwtSecret from config
let jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  const configPath = path.join(__dirname, '..', 'config', 'default.json');
  if (fs.existsSync(configPath)) {
    const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    jwtSecret = config.jwtSecret;
  } else {
    throw new Error('JWT secret not found in environment variables or config file.');
  }
}

// Authentication middleware
function authMiddleware(req, res, next) {
  let token;
  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  } else if (req.headers.cookie) {
    // Fallback: parse cookie header manually
    const cookies = Object.fromEntries(
      req.headers.cookie.split(';').map(c => {
        const [k, ...v] = c.trim().split('=');
        return [k, decodeURIComponent(v.join('='))];
      })
    );
    token = cookies.token;
  }
  if (!token) 
    {
        return res.status(401).json({ message: 'Not authenticated' });
    }

  try {
    const decoded = jwt.verify(token, jwtSecret);
    req.user = decoded.userId;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
}

module.exports = { authMiddleware };