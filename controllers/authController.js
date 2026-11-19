const User = require('../models/user');
const jwt = require('jsonwebtoken');

const signToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.SECREAT_KEY || 'shopmate_secret_key_123456', {
    expiresIn: '7d'
  });
};

// 1. User Register (Customer / Seller)
exports.registerUser = async (req, res) => {
  try {
    const { fullname, email, phone, password, role } = req.body;

    if (!fullname || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide full name, email and password' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists' });
    }

    const assignedRole = role === 'seller' ? 'seller' : 'customer';

    const user = await User.create({
      fullname,
      email: email.toLowerCase(),
      phone: phone || '',
      password, // (Production: bcrypt hashed)
      role: assignedRole
    });

    const token = signToken(user._id, user.role);

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      token,
      role: user.role,
      user: {
        id: user._id,
        fullname: user.fullname,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Registration Error:', error);
    return res.status(500).json({ success: false, message: 'Server error during registration', error: error.message });
  }
};

// 2. User Login
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please enter both email and password' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (user.password !== password) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (user.isBlocked) {
      return res.status(403).json({ success: false, message: 'Account is blocked. Please contact admin support.' });
    }

    const token = signToken(user._id, user.role);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      role: user.role,
      user: {
        id: user._id,
        fullname: user.fullname,
        email: user.email,
        phone: user.phone,
        role: user.role,
        savedAddresses: user.savedAddresses || []
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Server error during login', error: error.message });
  }
};

// 3. Get User Profile
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    return res.status(200).json({ success: true, user });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 4. Update Profile
exports.updateUserProfile = async (req, res) => {
  try {
    const { fullname, phone } = req.body;
    const user = await User.findById(req.user._id);

    if (fullname) user.fullname = fullname;
    if (phone) user.phone = phone;

    await user.save();
    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        fullname: user.fullname,
        email: user.email,
        phone: user.phone,
        role: user.role,
        savedAddresses: user.savedAddresses
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 5. Add / Update Saved Address
exports.saveUserAddress = async (req, res) => {
  try {
    const { fullName, phone, street, landmark, city, state, pincode, addressType, isDefault } = req.body;
    const user = await User.findById(req.user._id);

    if (isDefault) {
      user.savedAddresses.forEach((addr) => (addr.isDefault = false));
    }

    user.savedAddresses.push({
      fullName,
      phone,
      street,
      landmark,
      city,
      state,
      pincode,
      addressType: addressType || 'Home',
      isDefault: isDefault || user.savedAddresses.length === 0
    });

    await user.save();
    return res.status(200).json({
      success: true,
      message: 'Address saved successfully',
      savedAddresses: user.savedAddresses
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

