const express = require('express');
const router = express.Router();
const {
  applyCoupon,
  getAllCoupons,
  createCoupon,
  deleteCoupon
} = require('../controllers/couponController');

router.post('/apply', applyCoupon);
router.get('/all', getAllCoupons);
router.get('/get-coupons', getAllCoupons);
router.post('/create', createCoupon);
router.post('/add-coupon', createCoupon);
router.delete('/delete/:id', deleteCoupon);
router.delete('/delete-coupon/:id', deleteCoupon);

module.exports = router;

