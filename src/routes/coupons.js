const express = require('express');
const Coupon_Controller = require('../controllers/Coupon_Controller');
const { validate_Coupon, validateCart, validateId } = require('../validators/couponValidator');

const router = express.Router();
const Coupon_Controller = new Coupon_Controller();

// Create a new coupon
router.post('/coupons', validate_Coupon, Coupon_Controller.createCoupon);

// Get all coupons (with optional filtering)
router.get('/coupons', Coupon_Controller.getAllCoupons);

// Get coupon by ID
router.get('/coupons/:id', validateId, Coupon_Controller.getCouponById);

// Update coupon
router.put('/coupons/:id', validateId, validate_Coupon, Coupon_Controller.updateCoupon);

// Delete coupon
router.delete('/coupons/:id', validateId, Coupon_Controller.deleteCoupon);

// Get applicable coupons for a cart
router.post('/applicable-coupons', validateCart, Coupon_Controller.getApplicableCoupons);

// Apply coupon to cart
router.post('/apply-coupon/:id', validateId, validateCart, Coupon_Controller.applyCoupon);

// Get coupon statistics
router.get('/coupons/stats', Coupon_Controller.getCouponStats);

// Get coupons by type
router.get('/coupons/type/:type', Coupon_Controller.getCouponsByType);

// Get active coupons
router.get('/coupons/active', Coupon_Controller.getActiveCoupons);

// Get expired coupons
router.get('/coupons/expired', Coupon_Controller.getExpiredCoupons);

module.exports = router; 