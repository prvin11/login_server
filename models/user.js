const mongoose = require('mongoose');

// 1. Create the Schema (Blueprint)
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true, // No duplicate emails allowed
  },
  password: {
    type: String,
    required: true,
  }
});

// 2. Create and export the Model
const User = mongoose.model('User', userSchema);
module.exports = User;