const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);
  
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(val => val.message);
    return res.status(400).json({ msg: messages.join(', ') });
  }
  
  if (err.code === 11000) {
    return res.status(400).json({ msg: 'User already exists with this email' });
  }
  
  if (err.name === 'CastError') {
    return res.status(404).json({ msg: 'Resource not found' });
  }
  
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ msg: 'Invalid token' });
  }
  
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ msg: 'Token expired' });
  }
  
  if (err.status) {
    return res.status(err.status).json({ msg: err.message });
  }
  
  res.status(500).json({ msg: err.message || 'Server Error' });
};

module.exports = errorHandler;