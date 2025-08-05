# Quick Start Guide - Monk Commerce Coupons API

## 🚀 Getting Started

### Prerequisites
- Node.js >= 16.0.0
- npm or yarn

### Installation
```bash
# Install dependencies
npm install

# Run tests
npm test

# Start the server
npm start
```

### Running the Application
```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start

# Custom port
PORT=3001 npm start
```

## 🧪 Testing the API

### 1. Health Check
```bash
curl http://localhost:3000/health
```

### 2. Get All Coupons
```bash
curl http://localhost:3000/api/v1/coupons
```

### 3. Create a Cart-wise Coupon
```bash
curl -X POST http://localhost:3000/api/v1/coupons \
  -H "Content-Type: application/json" \
  -d '{
    "type": "cart-wise",
    "name": "10% Off Over $100",
    "description": "Get 10% discount on orders over $100",
    "details": {
      "threshold": 100,
      "discount": 10,
      "discountType": "percentage",
      "maxDiscount": 50
    }
  }'
```

### 4. Create a Product-wise Coupon
```bash
curl -X POST http://localhost:3000/api/v1/coupons \
  -H "Content-Type: application/json" \
  -d '{
    "type": "product-wise",
    "name": "20% Off Electronics",
    "description": "Get 20% discount on electronics",
    "details": {
      "productIds": [1, 2, 3],
      "discount": 20,
      "discountType": "percentage"
    }
  }'
```

### 5. Create a BxGy Coupon
```bash
curl -X POST http://localhost:3000/api/v1/coupons \
  -H "Content-Type: application/json" \
  -d '{
    "type": "bxgy",
    "name": "Buy 2 Get 1 Free",
    "description": "Buy 2 products, get 1 free",
    "details": {
      "buyProducts": [
        {"product_id": 1, "quantity": 2},
        {"product_id": 2, "quantity": 2}
      ],
      "getProducts": [
        {"product_id": 3, "quantity": 1}
      ],
      "repetitionLimit": 3
    }
  }'
```

### 6. Find Applicable Coupons
```bash
curl -X POST http://localhost:3000/api/v1/applicable-coupons \
  -H "Content-Type: application/json" \
  -d '{
    "cart": {
      "items": [
        {"product_id": 1, "quantity": 2, "price": 60},
        {"product_id": 2, "quantity": 1, "price": 30},
        {"product_id": 3, "quantity": 1, "price": 25}
      ]
    }
  }'
```

### 7. Apply a Coupon
```bash
# First, get a coupon ID from the list
COUPON_ID="your-coupon-id-here"

curl -X POST http://localhost:3000/api/v1/apply-coupon/$COUPON_ID \
  -H "Content-Type: application/json" \
  -d '{
    "cart": {
      "items": [
        {"product_id": 1, "quantity": 2, "price": 60},
        {"product_id": 2, "quantity": 1, "price": 30},
        {"product_id": 3, "quantity": 1, "price": 25}
      ]
    }
  }'
```

## 📊 Sample Data

The application comes with 3 sample coupons:

1. **Cart-wise**: 10% off on orders over $100
2. **Product-wise**: 20% off on electronics (products 1, 2, 3)
3. **BxGy**: Buy 2 products, get 1 free

## 🔍 Testing Scenarios

### Scenario 1: Cart-wise Coupon
- **Cart Total**: $175 (2x$60 + 1x$30 + 1x$25)
- **Expected Discount**: $17.50 (10% of $175, capped at $50)
- **Final Price**: $157.50

### Scenario 2: Product-wise Coupon
- **Products**: 1, 2, 3 in cart
- **Expected Discount**: $35 (20% of $175)
- **Final Price**: $140

### Scenario 3: BxGy Coupon
- **Buy**: 2 of product 1, 2 of product 2
- **Get**: 1 of product 3 free
- **Expected Discount**: $25 (1 free product 3)
- **Final Price**: $150

## 🛠️ Development

### Running Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm test -- --coverage
```

### Project Structure
```
src/
├── controllers/     # Request handlers
├── models/         # Data models and business logic
├── routes/         # API route definitions
├── validators/     # Input validation
└── server.js       # Main application file

tests/
└── coupon.test.js  # Test suite
```

### Key Files
- `src/models/Coupon.js` - Core coupon logic
- `src/models/Coupon_Repository.js` - Data management
- `src/controllers/Coupon_Controller.js` - API handlers
- `src/validators/couponValidator.js` - Input validation
- `tests/coupon.test.js` - Unit tests

## 🚨 Troubleshooting

### Port Already in Use
```bash
# Kill existing process
pkill -f "node.*server.js"

# Or use different port
PORT=3001 npm start
```

### Tests Failing
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm test
```

### API Not Responding
```bash
# Check if server is running
curl http://localhost:3000/health

# Check logs
npm start
```

## 📚 Documentation

- **README.md** - Comprehensive project overview
- **API_DOCUMENTATION.md** - Detailed API reference
- **IMPLEMENTATION_SUMMARY.md** - Implementation details

## 🎯 Next Steps

1. **Add Database** - Migrate to PostgreSQL/MongoDB
2. **Add Authentication** - Implement JWT authentication
3. **Add Caching** - Implement Redis for performance
4. **Add Monitoring** - Add application metrics
5. **Deploy** - Deploy to production environment 