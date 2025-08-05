const validate_Coupon = (req, res, next) => {
  const { type, details, name, description } = req.body;

  const errors = [];

  // Validate required fields
  if (!type) {
    errors.push('Coupon type is required');
  }

  if (!details) {
    errors.push('Coupon details are required');
  }

  // Validate coupon type
  const validTypes = ['cart-wise', 'product-wise', 'bxgy'];
  if (type && !validTypes.includes(type)) {
    errors.push(`Invalid coupon type. Must be one of: ${validTypes.join(', ')}`);
  }

  // Validate details based on type
  if (type && details) {
    switch (type) {
      case 'cart-wise':
        if (!details.threshold || typeof details.threshold !== 'number' || details.threshold <= 0) {
          errors.push('Cart-wise coupon must have a positive threshold');
        }
        if (!details.discount || typeof details.discount !== 'number' || details.discount <= 0) {
          errors.push('Cart-wise coupon must have a positive discount');
        }
        if (details.discountType && !['percentage', 'fixed'].includes(details.discountType)) {
          errors.push('Discount type must be either "percentage" or "fixed"');
        }
        if (details.maxDiscount && (typeof details.maxDiscount !== 'number' || details.maxDiscount <= 0)) {
          errors.push('Maximum discount must be a positive number');
        }
        break;

      case 'product-wise':
        if (!details.productIds || !Array.isArray(details.productIds) || details.productIds.length === 0) {
          errors.push('Product-wise coupon must have at least one product ID');
        }
        if (!details.discount || typeof details.discount !== 'number' || details.discount <= 0) {
          errors.push('Product-wise coupon must have a positive discount');
        }
        if (details.discountType && !['percentage', 'fixed'].includes(details.discountType)) {
          errors.push('Discount type must be either "percentage" or "fixed"');
        }
        if (details.maxDiscount && (typeof details.maxDiscount !== 'number' || details.maxDiscount <= 0)) {
          errors.push('Maximum discount must be a positive number');
        }
        break;

      case 'bxgy':
        if (!details.buyProducts || !Array.isArray(details.buyProducts) || details.buyProducts.length === 0) {
          errors.push('BxGy coupon must have buy products');
        }
        if (!details.getProducts || !Array.isArray(details.getProducts) || details.getProducts.length === 0) {
          errors.push('BxGy coupon must have get products');
        }
        
        // Validate buy products
        details.buyProducts.forEach((product, index) => {
          if (!product.product_id || typeof product.product_id !== 'number') {
            errors.push(`Buy product ${index + 1} must have a valid product_id`);
          }
          if (!product.quantity || typeof product.quantity !== 'number' || product.quantity <= 0) {
            errors.push(`Buy product ${index + 1} must have a positive quantity`);
          }
        });

        // Validate get products
        details.getProducts.forEach((product, index) => {
          if (!product.product_id || typeof product.product_id !== 'number') {
            errors.push(`Get product ${index + 1} must have a valid product_id`);
          }
          if (!product.quantity || typeof product.quantity !== 'number' || product.quantity <= 0) {
            errors.push(`Get product ${index + 1} must have a positive quantity`);
          }
        });

        if (details.repetitionLimit && (typeof details.repetitionLimit !== 'number' || details.repetitionLimit <= 0)) {
          errors.push('Repetition limit must be a positive number');
        }
        break;
    }
  }

  // Validate optional fields
  if (name && typeof name !== 'string') {
    errors.push('Name must be a string');
  }

  if (description && typeof description !== 'string') {
    errors.push('Description must be a string');
  }

  if (req.body.expiresAt) {
    const expiryDate = new Date(req.body.expiresAt);
    if (isNaN(expiryDate.getTime())) {
      errors.push('Expires at must be a valid date');
    } else if (expiryDate <= new Date()) {
      errors.push('Expires at must be in the future');
    }
  }

  if (req.body.maxUsage && (typeof req.body.maxUsage !== 'number' || req.body.maxUsage <= 0)) {
    errors.push('Maximum usage must be a positive number');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Invalid coupon data',
      details: errors
    });
  }

  next();
};

const validateCart = (req, res, next) => {
  const { cart } = req.body;

  if (!cart) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Cart is required'
    });
  }

  if (!cart.items || !Array.isArray(cart.items) || cart.items.length === 0) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Cart must have at least one item'
    });
  }

  const errors = [];

  cart.items.forEach((item, index) => {
    if (!item.product_id || typeof item.product_id !== 'number') {
      errors.push(`Item ${index + 1} must have a valid product_id`);
    }
    if (!item.quantity || typeof item.quantity !== 'number' || item.quantity <= 0) {
      errors.push(`Item ${index + 1} must have a positive quantity`);
    }
    if (!item.price || typeof item.price !== 'number' || item.price < 0) {
      errors.push(`Item ${index + 1} must have a non-negative price`);
    }
  });

  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Invalid cart data',
      details: errors
    });
  }

  next();
};

const validateId = (req, res, next) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Coupon ID is required'
    });
  }

  // Basic UUID validation (simplified)
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(id)) {
    return res.status(400).json({
      error: 'Validation Error',
      message: 'Invalid coupon ID format'
    });
  }

  next();
};

module.exports = {
  validate_Coupon,
  validateCart,
  validateId
}; 