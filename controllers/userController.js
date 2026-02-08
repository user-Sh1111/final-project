const User = require('../models/User');

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      const error = new Error('User not found');
      error.status = 404;
      return next(error);
    }
    res.json(user);
  } catch (err) {
    next(err);
  }
};

const updateProfile = async (req, res, next) => {
  const { username, email } = req.body;
  try {
    if (email) {
      const existingUser = await User.findOne({ email, _id: { $ne: req.user.id } });
      if (existingUser) {
        const error = new Error('Email already in use');
        error.status = 400;
        return next(error);
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user.id, 
      { username, email }, 
      { new: true, runValidators: true }
    ).select('-password');
    
    if (!user) {
      const error = new Error('User not found');
      error.status = 404;
      return next(error);
    }
    
    res.json(user);
  } catch (err) {
    next(err);
  }
};

module.exports = { getProfile, updateProfile };