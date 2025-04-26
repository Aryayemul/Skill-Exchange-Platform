import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';

export const protect = async (req, res, next) => {
  let token;
  
  try {
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      try {
        // Get token from header
        token = req.headers.authorization.split(' ')[1];
        
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Get user from the token
        const user = await User.findById(decoded.id).select('-password');
        
        if (!user) {
          return res.status(401).json({ message: 'User not found - token may be invalid' });
        }
        
        // Set user in request
        req.user = user;
        
        next();
      } catch (error) {
        console.error('Auth middleware error:', error);
        
        if (error.name === 'JsonWebTokenError') {
          return res.status(401).json({ message: 'Invalid token' });
        } else if (error.name === 'TokenExpiredError') {
          return res.status(401).json({ message: 'Token expired' });
        } else {
          return res.status(401).json({ message: 'Not authorized, token validation failed' });
        }
      }
    } else {
      return res.status(401).json({ message: 'No authorization token provided' });
    }
  } catch (err) {
    console.error('Unexpected error in auth middleware:', err);
    return res.status(500).json({ message: 'Server error in authentication' });
  }
}; 