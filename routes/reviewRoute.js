const express = require('express');
const router = express.Router();
const Review = require('../models/Review');

// Get reviews for a specific product
router.get('/product/:productId', async (req, res) => {
  try {
    const reviews = await Review.find({ productId: req.params.productId }).sort({ createdAt: -1 });
    const total = reviews.length;
    const avgRating = total > 0 ? (reviews.reduce((acc, r) => acc + r.rating, 0) / total).toFixed(1) : 0;

    res.json({
      success: true,
      reviews,
      avgRating: Number(avgRating),
      totalReviews: total
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Add a review
router.post('/add', async (req, res) => {
  try {
    const { productId, userName, userEmail, rating, comment } = req.body;

    if (!productId || !userName || !rating || !comment) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    const review = await Review.create({
      productId,
      userName,
      userEmail,
      rating: Number(rating),
      comment
    });

    res.status(201).json({
      success: true,
      message: 'Review posted successfully!',
      review
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get all reviews for admin
router.get('/get-reviews', async (req, res) => {
  try {
    const reviews = await Review.find().populate('productId', 'productTitle').sort({ createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete a review
router.delete('/delete-review/:id', async (req, res) => {
  try {
    await Review.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Review deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;

