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

module.exports = router;

