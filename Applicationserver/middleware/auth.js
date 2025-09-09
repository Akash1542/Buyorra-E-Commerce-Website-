import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Load jwtSecret from env or config
import fs from 'fs';
import path from 'path';
let jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
  const configPath = path.join(path.resolve(), 'config', 'default.json');
  if (fs.existsSync(configPath)) {
    const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    jwtSecret = config.jwtSecret;
  } else {
    throw new Error('JWT secret not found in environment variables or config file.');
  }
}

// JWT verification middleware
export async function authenticateJWT(req, res, next) {
  let token;
  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  } else if (req.headers.cookie) {
    const cookies = Object.fromEntries(
      req.headers.cookie.split(';').map(c => {
        const [k, ...v] = c.trim().split('=');
        return [k, decodeURIComponent(v.join('='))];
      })
    );
    token = cookies.token;
  } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
  try {
    const decoded = jwt.verify(token, jwtSecret);
    req.user = await User.findById(decoded.userId).select('-password');
    if (!req.user) {
      return res.status(401).json({ message: 'User not found' });
    }
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
}

// Session-based authentication middleware
export function requireSession(req, res, next) {
  if (req.session && req.session.userId) {
    next();
  } else {
    res.status(401).json({ message: 'Session expired or not found' });
  }
}
