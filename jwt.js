const jwt = require('jsonwebtoken')
const dotenv = require('dotenv');

const jwtMiddleware = (req, res, next) => {
try {
    // 1️⃣ Take token from headers
    const authHeader = req.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided' });
    }
  console.log('Headers:', req.headers.authorization);
const token = authHeader.split(' ')[1];
console.log('Token in middleware:', token);
const decoded = jwt.verify(token,process.env.SECRET_KEY);
console.log('Decoded JWT:', decoded);
  

    

    // 2️⃣ Verify token
// your secret here

    // 3️⃣ Find user (use findById not findByID)
  

    if (!decoded) {
      return res.status(404).json({ message: 'User not found' });
    }

    // 4️⃣ Attach to request
    req.user = decoded
    next();
  } catch (err) {
    console.error('JWT error:', err.message);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

  



//function to generate a token
const generateToken = (payload) => {
  return jwt.sign(payload, process.env.SECRET_KEY, {expiresIn: '24h'})
};

module.exports = {jwtMiddleware, generateToken };
