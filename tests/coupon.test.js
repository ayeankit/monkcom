const Coupon = require('../src/models/Coupon');
const CouponRepository = require('../src/models/CouponRepository');

describe('Coupon Model', () => {
  let coupon;

  beforeEach(() => {
    coupon = new Coupon({
      type: 'cart-wise',
      name: 'Test Coupon',
      description: 'Test Description',
      details: {
        threshold: 100,
        discount: 10,
        discountType: 'percentage'
      }
    });
  });

  test('should create a coupon with valid data', () => {
    expect(coupon.type).toBe('cart-wise');
    expect(coupon.name).toBe('Test Coupon');
    expect(coupon.isActive).toBe(true);
    expect(coupon.id).toBeDefined();
  });

  test('should validate coupon correctly', () => {
    expect(coupon.isValid()).toBe(true);
  });

  test('should detect expired coupon', () => {
    coupon.expiresAt = new Date(Date.now() - 1000); // Expired
    expect(coupon.isValid()).toBe(false);
  });

  test('should detect coupon over usage limit', () => {
    coupon.maxUsage = 5;
    coupon.currentUsage = 5;
    expect(coupon.isValid()).toBe(false);
  });

  test('should calculate cart-wise discount correctly', () => {
    const cart = {
      items: [
        { product_id: 1, quantity: 2, price: 60 }
      ]
    };
    const discount = coupon.calculateCartWiseDiscount(cart);
    expect(discount).toBe(12); // 10% of 120
  });

  test('should not apply cart-wise discount below threshold', () => {
    const cart = {
      items: [
        { product_id: 1, quantity: 1, price: 50 }
      ]
    };
    const discount = coupon.calculateCartWiseDiscount(cart);
    expect(discount).toBe(0);
  });

  test('should calculate product-wise discount correctly', () => {
    const productWiseCoupon = new Coupon({
      type: 'product-wise',
      details: {
        productIds: [1, 2],
        discount: 20,
        discountType: 'percentage'
      }
    });

    const cart = {
      items: [
        { product_id: 1, quantity: 2, price: 50 },
        { product_id: 2, quantity: 1, price: 30 },
        { product_id: 3, quantity: 1, price: 20 }
      ]
    };

    const discount = productWiseCoupon.calculateProductWiseDiscount(cart);
    expect(discount).toBe(26); // 20% of (100 + 30)
  });

  test('should calculate BxGy discount correctly', () => {
    const bxgyCoupon = new Coupon({
      type: 'bxgy',
      details: {
        buyProducts: [
          { product_id: 1, quantity: 2 },
          { product_id: 2, quantity: 2 }
        ],
        getProducts: [
          { product_id: 3, quantity: 1 }
        ],
        repetitionLimit: 2
      }
    });

    const cart = {
      items: [
        { product_id: 1, quantity: 4, price: 50 }, // Buy 4
        { product_id: 2, quantity: 4, price: 30 }, // Buy 4
        { product_id: 3, quantity: 3, price: 25 }  // Get 3
      ]
    };

    const discount = bxgyCoupon.calculateBxGyDiscount(cart);
    expect(discount).toBe(50); // 2 applications * 1 free item * 25
  });

  test('should apply coupon to cart correctly', () => {
    const cart = {
      items: [
        { product_id: 1, quantity: 2, price: 60 }
      ]
    };

    const updatedCart = coupon.applyToCart(cart);
    expect(updatedCart.total_price).toBe(120);
    expect(updatedCart.total_discount).toBe(12);
    expect(updatedCart.final_price).toBe(108);
  });
});

describe('CouponRepository', () => {
  let repository;

  beforeEach(() => {
    repository = new CouponRepository();
  });

  test('should create a new coupon', () => {
    const couponData = {
      type: 'cart-wise',
      name: 'New Coupon',
      details: {
        threshold: 50,
        discount: 5
      }
    };

    const coupon = repository.create(couponData);
    expect(coupon.type).toBe('cart-wise');
    expect(coupon.name).toBe('New Coupon');
  });

  test('should get all coupons', () => {
    const coupons = repository.getAll();
    expect(Array.isArray(coupons)).toBe(true);
    expect(coupons.length).toBeGreaterThan(0);
  });

  test('should get coupon by ID', () => {
    const coupons = repository.getAll();
    const firstCoupon = coupons[0];
    const coupon = repository.getById(firstCoupon.id);
    expect(coupon).toEqual(firstCoupon);
  });

  test('should update coupon', () => {
    const coupons = repository.getAll();
    const firstCoupon = coupons[0];
    
    const updateData = {
      name: 'Updated Coupon',
      description: 'Updated Description'
    };

    const updatedCoupon = repository.update(firstCoupon.id, updateData);
    expect(updatedCoupon.name).toBe('Updated Coupon');
    expect(updatedCoupon.description).toBe('Updated Description');
  });

  test('should delete coupon', () => {
    const coupons = repository.getAll();
    const firstCoupon = coupons[0];
    
    const result = repository.delete(firstCoupon.id);
    expect(result).toBe(true);
    
    const deletedCoupon = repository.getById(firstCoupon.id);
    expect(deletedCoupon).toBeNull();
  });

  test('should get applicable coupons for cart', () => {
    const cart = {
      items: [
        { product_id: 1, quantity: 2, price: 60 },
        { product_id: 2, quantity: 1, price: 30 }
      ]
    };

    const applicableCoupons = repository.getApplicableCoupons(cart);
    expect(Array.isArray(applicableCoupons)).toBe(true);
  });

  test('should apply coupon to cart', () => {
    const coupons = repository.getAll();
    const cartWiseCoupon = coupons.find(c => c.type === 'cart-wise');
    
    const cart = {
      items: [
        { product_id: 1, quantity: 2, price: 60 }
      ]
    };

    const updatedCart = repository.applyCoupon(cartWiseCoupon.id, cart);
    expect(updatedCart.total_price).toBe(120);
    expect(updatedCart.total_discount).toBeGreaterThan(0);
    expect(updatedCart.final_price).toBeLessThan(updatedCart.total_price);
  });

  test('should throw error for invalid coupon ID', () => {
    const cart = {
      items: [
        { product_id: 1, quantity: 1, price: 50 }
      ]
    };

    expect(() => {
      repository.applyCoupon('invalid-id', cart);
    }).toThrow('Coupon not found');
  });

  test('should get coupons by type', () => {
    const cartWiseCoupons = repository.getByType('cart-wise');
    expect(Array.isArray(cartWiseCoupons)).toBe(true);
    cartWiseCoupons.forEach(coupon => {
      expect(coupon.type).toBe('cart-wise');
    });
  });

  test('should get active coupons', () => {
    const activeCoupons = repository.getActive();
    expect(Array.isArray(activeCoupons)).toBe(true);
    activeCoupons.forEach(coupon => {
      expect(coupon.isActive).toBe(true);
    });
  });

  test('should search coupons', () => {
    const searchResults = repository.search('Electronics');
    expect(Array.isArray(searchResults)).toBe(true);
  });

  test('should get coupon statistics', () => {
    const stats = repository.getStats();
    expect(stats.total).toBeGreaterThan(0);
    expect(stats.active).toBeGreaterThan(0);
    expect(stats.byType).toBeDefined();
  });
});

describe('Edge Cases', () => {
  test('should handle empty cart', () => {
    const coupon = new Coupon({
      type: 'cart-wise',
      details: { threshold: 100, discount: 10 }
    });

    const cart = { items: [] };
    const discount = coupon.calculateCartWiseDiscount(cart);
    expect(discount).toBe(0);
  });

  test('should handle zero prices', () => {
    const coupon = new Coupon({
      type: 'product-wise',
      details: { productIds: [1], discount: 20 }
    });

    const cart = {
      items: [
        { product_id: 1, quantity: 1, price: 0 }
      ]
    };

    const discount = coupon.calculateProductWiseDiscount(cart);
    expect(discount).toBe(0);
  });

  test('should handle maximum discount cap', () => {
    const coupon = new Coupon({
      type: 'cart-wise',
      details: {
        threshold: 100,
        discount: 50,
        discountType: 'percentage',
        maxDiscount: 25
      }
    });

    const cart = {
      items: [
        { product_id: 1, quantity: 1, price: 100 }
      ]
    };

    const discount = coupon.calculateCartWiseDiscount(cart);
    expect(discount).toBe(25); // Capped at maxDiscount
  });

  test('should handle BxGy with no matching products', () => {
    const coupon = new Coupon({
      type: 'bxgy',
      details: {
        buyProducts: [{ product_id: 1, quantity: 2 }],
        getProducts: [{ product_id: 2, quantity: 1 }]
      }
    });

    const cart = {
      items: [
        { product_id: 3, quantity: 5, price: 50 } // No matching products
      ]
    };

    const discount = coupon.calculateBxGyDiscount(cart);
    expect(discount).toBe(0);
  });
}); 