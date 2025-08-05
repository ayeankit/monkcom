const Coupon = require('./Coupon');

class Coupon_Repository {
  constructor() {
    this.coupons = new Map();
    this.initializeSampleData();
  }

  // Initialize with sample data for testing
  initializeSampleData() {
    // Sample cart-wise coupon
    const cartWiseCoupon = new Coupon({
      type: 'cart-wise',
      name: '10% Off on Orders Over $100',
      description: 'Get 10% discount on orders over $100',
      details: {
        threshold: 100,
        discount: 10,
        discountType: 'percentage',
        maxDiscount: 50
      },
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      maxUsage: 1000
    });

    // Sample product-wise coupon
    const productWiseCoupon = new Coupon({
      type: 'product-wise',
      name: '20% Off on Electronics',
      description: 'Get 20% discount on all electronics',
      details: {
        productIds: [1, 2, 3],
        discount: 20,
        discountType: 'percentage',
        maxDiscount: 100
      },
      expiresAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
      maxUsage: 500
    });

    // Sample BxGy coupon
    const bxgyCoupon = new Coupon({
      type: 'bxgy',
      name: 'Buy 2 Get 1 Free',
      description: 'Buy 2 products from selected items, get 1 free',
      details: {
        buyProducts: [
          { product_id: 1, quantity: 2 },
          { product_id: 2, quantity: 2 }
        ],
        getProducts: [
          { product_id: 3, quantity: 1 }
        ],
        repetitionLimit: 3
      },
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      maxUsage: 200
    });

    this.create(cartWiseCoupon);
    this.create(productWiseCoupon);
    this.create(bxgyCoupon);
  }

  // Create a new coupon
  create(couponData) {
    const coupon = couponData instanceof Coupon ? couponData : new Coupon(couponData);
    this.coupons.set(coupon.id, coupon);
    return coupon;
  }

  // Get all coupons
  getAll() {
    return Array.from(this.coupons.values()).map(coupon => coupon.toJSON());
  }

  // Get coupon by ID
  getById(id) {
    const coupon = this.coupons.get(id);
    return coupon ? coupon.toJSON() : null;
  }

  // Get coupon instance by ID (for internal use)
  getCouponInstance(id) {
    return this.coupons.get(id);
  }

  // Update coupon
  update(id, updateData) {
    const coupon = this.coupons.get(id);
    if (!coupon) {
      throw new Error('Coupon not found');
    }

    // Update fields
    Object.keys(updateData).forEach(key => {
      if (key !== 'id' && key !== 'createdAt') {
        coupon[key] = updateData[key];
      }
    });

    coupon.updatedAt = new Date();
    return coupon.toJSON();
  }

  // Delete coupon
  delete(id) {
    const coupon = this.coupons.get(id);
    if (!coupon) {
      throw new Error('Coupon not found');
    }

    this.coupons.delete(id);
    return true;
  }

  // Get applicable coupons for a cart
  getApplicableCoupons(cart) {
    const applicableCoupons = [];

    this.coupons.forEach(coupon => {
      if (coupon.isValid()) {
        const discount = coupon.calculateDiscount(cart);
        if (discount > 0) {
          applicableCoupons.push({
            coupon_id: coupon.id,
            type: coupon.type,
            name: coupon.name,
            description: coupon.description,
            discount: discount,
            details: coupon.details
          });
        }
      }
    });

    // Sort by discount amount (highest first)
    return applicableCoupons.sort((a, b) => b.discount - a.discount);
  }

  // Apply coupon to cart
  applyCoupon(id, cart) {
    const coupon = this.coupons.get(id);
    if (!coupon) {
      throw new Error('Coupon not found');
    }

    if (!coupon.isValid()) {
      throw new Error('Coupon is not valid (expired, inactive, or usage limit exceeded)');
    }

    const discount = coupon.calculateDiscount(cart);
    if (discount <= 0) {
      throw new Error('Coupon is not applicable to this cart');
    }

    // Apply coupon and increment usage
    const updatedCart = coupon.applyToCart(cart);
    coupon.incrementUsage();

    return updatedCart;
  }

  // Get coupons by type
  getByType(type) {
    return Array.from(this.coupons.values())
      .filter(coupon => coupon.type === type)
      .map(coupon => coupon.toJSON());
  }

  // Get active coupons
  getActive() {
    return Array.from(this.coupons.values())
      .filter(coupon => coupon.isValid())
      .map(coupon => coupon.toJSON());
  }

  // Get expired coupons
  getExpired() {
    return Array.from(this.coupons.values())
      .filter(coupon => coupon.expiresAt && new Date() > new Date(coupon.expiresAt))
      .map(coupon => coupon.toJSON());
  }

  // Search coupons by name or description
  search(query) {
    const searchTerm = query.toLowerCase();
    return Array.from(this.coupons.values())
      .filter(coupon => 
        coupon.name.toLowerCase().includes(searchTerm) ||
        coupon.description.toLowerCase().includes(searchTerm)
      )
      .map(coupon => coupon.toJSON());
  }

  // Get coupon statistics
  getStats() {
    const total = this.coupons.size;
    const active = Array.from(this.coupons.values()).filter(coupon => coupon.isValid()).length;
    const expired = Array.from(this.coupons.values()).filter(coupon => 
      coupon.expiresAt && new Date() > new Date(coupon.expiresAt)
    ).length;

    const typeStats = {};
    Array.from(this.coupons.values()).forEach(coupon => {
      typeStats[coupon.type] = (typeStats[coupon.type] || 0) + 1;
    });

    return {
      total,
      active,
      expired,
      byType: typeStats
    };
  }

  // Clear all coupons (for testing)
  clear() {
    this.coupons.clear();
  }
}

module.exports = Coupon_Repository; 