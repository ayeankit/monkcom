const { v4: uuidv4 } = require('uuid');

class Coupon {
  constructor(data) {
    this.id = data.id || uuidv4();
    this.type = data.type;
    this.name = data.name || `Coupon ${this.id}`;
    this.description = data.description || '';
    this.details = data.details || {};
    this.isActive = data.isActive !== false;
    this.expiresAt = data.expiresAt || null;
    this.maxUsage = data.maxUsage || null;
    this.currentUsage = data.currentUsage || 0;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  // Check if coupon is valid (not expired, not over usage limit)
  isValid() {
    if (!this.isActive) return false;
    
    if (this.expiresAt && new Date() > new Date(this.expiresAt)) {
      return false;
    }
    
    if (this.maxUsage && this.currentUsage >= this.maxUsage) {
      return false;
    }
    
    return true;
  }

  // Calculate discount for cart-wise coupons
  calculateCartWiseDiscount(cart) {
    const { threshold, discount, discountType = 'percentage', maxDiscount } = this.details;
    
    if (!threshold || !discount) return 0;
    
    const cartTotal = cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    if (cartTotal < threshold) return 0;
    
    let calculatedDiscount = 0;
    
    if (discountType === 'percentage') {
      calculatedDiscount = (cartTotal * discount) / 100;
    } else if (discountType === 'fixed') {
      calculatedDiscount = discount;
    }
    
    // Apply maximum discount cap if specified
    if (maxDiscount && calculatedDiscount > maxDiscount) {
      calculatedDiscount = maxDiscount;
    }
    
    return Math.min(calculatedDiscount, cartTotal);
  }

  // Calculate discount for product-wise coupons
  calculateProductWiseDiscount(cart) {
    const { productIds, discount, discountType = 'percentage', maxDiscount } = this.details;
    
    if (!productIds || !discount) return 0;
    
    let totalDiscount = 0;
    
    cart.items.forEach(item => {
      if (productIds.includes(item.product_id)) {
        let itemDiscount = 0;
        
        if (discountType === 'percentage') {
          itemDiscount = (item.price * item.quantity * discount) / 100;
        } else if (discountType === 'fixed') {
          itemDiscount = discount * item.quantity;
        }
        
        // Apply maximum discount cap if specified
        if (maxDiscount && itemDiscount > maxDiscount) {
          itemDiscount = maxDiscount;
        }
        
        totalDiscount += Math.min(itemDiscount, item.price * item.quantity);
      }
    });
    
    return totalDiscount;
  }

  // Calculate discount for BxGy coupons
  calculateBxGyDiscount(cart) {
    const { buyProducts, getProducts, repetitionLimit = 1 } = this.details;
    
    if (!buyProducts || !getProducts || buyProducts.length === 0 || getProducts.length === 0) {
      return 0;
    }
    
    // Count buy products in cart
    const buyProductCounts = {};
    cart.items.forEach(item => {
      buyProducts.forEach(buyProduct => {
        if (buyProduct.product_id === item.product_id) {
          buyProductCounts[item.product_id] = (buyProductCounts[item.product_id] || 0) + item.quantity;
        }
      });
    });
    
    // Calculate how many times the coupon can be applied
    let maxApplications = 0;
    buyProducts.forEach(buyProduct => {
      const availableQuantity = buyProductCounts[buyProduct.product_id] || 0;
      const applications = Math.floor(availableQuantity / buyProduct.quantity);
      if (maxApplications === 0 || applications < maxApplications) {
        maxApplications = applications;
      }
    });
    
    // Limit by repetition limit
    maxApplications = Math.min(maxApplications, repetitionLimit);
    
    // Calculate total discount from get products
    let totalDiscount = 0;
    getProducts.forEach(getProduct => {
      const getProductInCart = cart.items.find(item => item.product_id === getProduct.product_id);
      if (getProductInCart) {
        const freeQuantity = Math.min(getProduct.quantity * maxApplications, getProductInCart.quantity);
        totalDiscount += freeQuantity * getProductInCart.price;
      }
    });
    
    return totalDiscount;
  }

  // Calculate total discount for any coupon type
  calculateDiscount(cart) {
    if (!this.isValid()) return 0;
    
    switch (this.type) {
      case 'cart-wise':
        return this.calculateCartWiseDiscount(cart);
      case 'product-wise':
        return this.calculateProductWiseDiscount(cart);
      case 'bxgy':
        return this.calculateBxGyDiscount(cart);
      default:
        return 0;
    }
  }

  // Apply coupon to cart and return updated cart
  applyToCart(cart) {
    const discount = this.calculateDiscount(cart);
    if (discount <= 0) return cart;
    
    const updatedCart = {
      items: [...cart.items],
      total_price: cart.items.reduce((total, item) => total + (item.price * item.quantity), 0),
      total_discount: discount,
      final_price: 0
    };
    
    // Apply discount based on coupon type
    switch (this.type) {
      case 'cart-wise':
        updatedCart.final_price = updatedCart.total_price - discount;
        break;
        
      case 'product-wise':
        updatedCart.final_price = updatedCart.total_price - discount;
        // Update individual item discounts
        updatedCart.items = updatedCart.items.map(item => {
          const { productIds, discount: couponDiscount, discountType = 'percentage' } = this.details;
          if (productIds && productIds.includes(item.product_id)) {
            let itemDiscount = 0;
            if (discountType === 'percentage') {
              itemDiscount = (item.price * item.quantity * couponDiscount) / 100;
            } else if (discountType === 'fixed') {
              itemDiscount = couponDiscount * item.quantity;
            }
            return {
              ...item,
              total_discount: Math.min(itemDiscount, item.price * item.quantity)
            };
          }
          return { ...item, total_discount: 0 };
        });
        break;
        
      case 'bxgy':
        updatedCart.final_price = updatedCart.total_price - discount;
        // Update get products to show they're free
        const { buyProducts, getProducts, repetitionLimit = 1 } = this.details;
        
        // Calculate applications
        const buyProductCounts = {};
        cart.items.forEach(item => {
          buyProducts.forEach(buyProduct => {
            if (buyProduct.product_id === item.product_id) {
              buyProductCounts[item.product_id] = (buyProductCounts[item.product_id] || 0) + item.quantity;
            }
          });
        });
        
        let maxApplications = 0;
        buyProducts.forEach(buyProduct => {
          const availableQuantity = buyProductCounts[buyProduct.product_id] || 0;
          const applications = Math.floor(availableQuantity / buyProduct.quantity);
          if (maxApplications === 0 || applications < maxApplications) {
            maxApplications = applications;
          }
        });
        maxApplications = Math.min(maxApplications, repetitionLimit);
        
        // Update get products
        updatedCart.items = updatedCart.items.map(item => {
          const getProduct = getProducts.find(gp => gp.product_id === item.product_id);
          if (getProduct) {
            const freeQuantity = Math.min(getProduct.quantity * maxApplications, item.quantity);
            return {
              ...item,
              total_discount: freeQuantity * item.price
            };
          }
          return { ...item, total_discount: 0 };
        });
        break;
    }
    
    return updatedCart;
  }

  // Increment usage count
  incrementUsage() {
    this.currentUsage++;
    this.updatedAt = new Date();
  }

  // Convert to JSON
  toJSON() {
    return {
      id: this.id,
      type: this.type,
      name: this.name,
      description: this.description,
      details: this.details,
      isActive: this.isActive,
      expiresAt: this.expiresAt,
      maxUsage: this.maxUsage,
      currentUsage: this.currentUsage,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = Coupon; 