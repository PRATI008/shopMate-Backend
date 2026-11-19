const express = require('express')
const router = express.Router()
const { registerUser, loginUser, getUserProfile, updateUserProfile, saveUserAddress } = require('../controllers/authController')
const { protect } = require('../middleware/authMiddleware')
const User = require('../models/user')

router.post('/signup', registerUser)
router.post('/login', loginUser)
router.get('/profile', protect, getUserProfile)
router.put('/update-profile', protect, updateUserProfile)
router.post('/save-address', protect, saveUserAddress)

// Quick check users in browser: http://localhost:5000/api/user/list-users
router.get('/list-users', async (req, res) => {
  try {
    const users = await User.find({}).select('fullname email password role isBlocked');
    return res.json({ success: true, count: users.length, users });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Direct promote to admin in browser: http://localhost:5000/api/user/make-admin-get?email=YOUR_EMAIL
router.get('/make-admin-get', async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) return res.status(400).json({ success: false, message: "Please pass ?email=your_email in the URL" });
    const user = await User.findOneAndUpdate(
      { email: email.toLowerCase().trim() },
      { role: 'admin' },
      { new: true }
    );
    if (!user) return res.status(404).json({ success: false, message: `No user found with email ${email}` });
    return res.json({ 
      success: true, 
      message: `User ${user.fullname} (${user.email}) is now an ADMIN! You can now login to Admin Panel.`, 
      role: user.role 
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ✅ Make any user admin by email (POST)
router.post('/make-admin', async (req, res) => {
  try {
    const { email } = req.body
    const user = await User.findOneAndUpdate(
      { email: email.toLowerCase() },
      { role: 'admin' },
      { new: true }
    )
    if (!user) return res.status(404).json({ success: false, message: 'User not found' })
    return res.json({ success: true, message: `${user.fullname} is now admin!`, role: user.role })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

// ✅ Get all users (for admin panel)
router.get('/get-users', protect, async (req, res) => {
  try {
    const users = await User.find({}).select('-password')
    return res.json({ success: true, users })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

// ✅ Delete user
router.delete('/delete-user/:id', protect, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id)
    return res.json({ success: true, message: 'User deleted' })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

// ✅ Change password
router.put('/change-password', protect, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body
    const user = await User.findById(req.user._id)
    if (user.password !== oldPassword) {
      return res.status(400).json({ success: false, message: 'Old password is incorrect' })
    }
    user.password = newPassword
    await user.save()
    return res.json({ success: true, message: 'Password changed successfully' })
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message })
  }
})

module.exports = router