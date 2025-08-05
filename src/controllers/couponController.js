const Coupon_Repository = require('../models/Coupon_Repository');

class Coupon_Controller {
  constructor() {
    this.repository = new Coupon_Repository();
  }

  // Create a new coupon
  createCoupon = async (req, res) => {
    try {
      const coupon = this.repository.create(req.body);
      
      res.status(201).json({
        message: 'Coupon created successfully',
        coupon: coupon.toJSON()
      });
    } catch (error) {
      console.error('Error creating coupon:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to create coupon'
      });
    }
  };

  // Get all coupons
  getAllCoupons = async (req, res) => {
    try {
      const { type, search, active } = req.query;
      let coupons = this.repository.getAll();

      // Filter by type
      if (type) {
        coupons = coupons.filter(coupon => coupon.type === type);
      }

      // Filter by active status
      if (active !== undefined) {
        const isActive = active === 'true';
        coupons = coupons.filter(coupon => {
          if (isActive) {
            return coupon.isActive && 
                   (!coupon.expiresAt || new Date() < new Date(coupon.expiresAt)) &&
                   (!coupon.maxUsage || coupon.currentUsage < coupon.maxUsage);
          } else {
            return !coupon.isActive || 
                   (coupon.expiresAt && new Date() >= new Date(coupon.expiresAt)) ||
                   (coupon.maxUsage && coupon.currentUsage >= coupon.maxUsage);
          }
        });
      }

      // Search by name or description
      if (search) {
        coupons = this.repository.search(search);
      }

      res.status(200).json({
        message: 'Coupons retrieved successfully',
        count: coupons.length,
        coupons
      });
    } catch (error) {
      console.error('Error getting coupons:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve coupons'
      });
    }
  };

  // Get coupon by ID
  getCouponById = async (req, res) => {
    try {
      const { id } = req.params;
      const coupon = this.repository.getById(id);

      if (!coupon) {
        return res.status(404).json({
          error: 'Not Found',
          message: 'Coupon not found'
        });
      }

      res.status(200).json({
        message: 'Coupon retrieved successfully',
        coupon
      });
    } catch (error) {
      console.error('Error getting coupon:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve coupon'
      });
    }
  };

  // Update coupon
  updateCoupon = async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      updateData.updatedAt = new Date();

      const coupon = this.repository.update(id, updateData);

      res.status(200).json({
        message: 'Coupon updated successfully',
        coupon
      });
    } catch (error) {
      console.error('Error updating coupon:', error);
      
      if (error.message === 'Coupon not found') {
        return res.status(404).json({
          error: 'Not Found',
          message: 'Coupon not found'
        });
      }

      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to update coupon'
      });
    }
  };

  // Delete coupon
  deleteCoupon = async (req, res) => {
    try {
      const { id } = req.params;
      this.repository.delete(id);

      res.status(200).json({
        message: 'Coupon deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting coupon:', error);
      
      if (error.message === 'Coupon not found') {
        return res.status(404).json({
          error: 'Not Found',
          message: 'Coupon not found'
        });
      }

      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to delete coupon'
      });
    }
  };

  // Get applicable coupons for a cart
  getApplicableCoupons = async (req, res) => {
    try {
      const { cart } = req.body;
      const applicableCoupons = this.repository.getApplicableCoupons(cart);

      res.status(200).json({
        message: 'Applicable coupons retrieved successfully',
        count: applicableCoupons.length,
        applicable_coupons: applicableCoupons
      });
    } catch (error) {
      console.error('Error getting applicable coupons:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to get applicable coupons'
      });
    }
  };

  // Apply coupon to cart
  applyCoupon = async (req, res) => {
    try {
      const { id } = req.params;
      const { cart } = req.body;

      const updatedCart = this.repository.applyCoupon(id, cart);

      res.status(200).json({
        message: 'Coupon applied successfully',
        updated_cart: updatedCart
      });
    } catch (error) {
      console.error('Error applying coupon:', error);
      
      if (error.message === 'Coupon not found') {
        return res.status(404).json({
          error: 'Not Found',
          message: 'Coupon not found'
        });
      }

      if (error.message.includes('not valid') || error.message.includes('not applicable')) {
        return res.status(400).json({
          error: 'Bad Request',
          message: error.message
        });
      }

      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to apply coupon'
      });
    }
  };

  // Get coupon statistics
  getCouponStats = async (req, res) => {
    try {
      const stats = this.repository.getStats();

      res.status(200).json({
        message: 'Coupon statistics retrieved successfully',
        stats
      });
    } catch (error) {
      console.error('Error getting coupon stats:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to get coupon statistics'
      });
    }
  };

  // Get coupons by type
  getCouponsByType = async (req, res) => {
    try {
      const { type } = req.params;
      const coupons = this.repository.getByType(type);

      res.status(200).json({
        message: `${type} coupons retrieved successfully`,
        count: coupons.length,
        coupons
      });
    } catch (error) {
      console.error('Error getting coupons by type:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve coupons by type'
      });
    }
  };

  // Get active coupons
  getActiveCoupons = async (req, res) => {
    try {
      const coupons = this.repository.getActive();

      res.status(200).json({
        message: 'Active coupons retrieved successfully',
        count: coupons.length,
        coupons
      });
    } catch (error) {
      console.error('Error getting active coupons:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve active coupons'
      });
    }
  };

  // Get expired coupons
  getExpiredCoupons = async (req, res) => {
    try {
      const coupons = this.repository.getExpired();

      res.status(200).json({
        message: 'Expired coupons retrieved successfully',
        count: coupons.length,
        coupons
      });
    } catch (error) {
      console.error('Error getting expired coupons:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: 'Failed to retrieve expired coupons'
      });
    }
  };
}

module.exports = Coupon_Controller; 