# Monk Commerce 2025 - Coupons Management API

A comprehensive RESTful API for managing and applying different types of discount coupons for an e-commerce platform.

## 🚀 Features

- **Multiple Coupon Types**: Cart-wise, Product-wise, and BxGy (Buy X Get Y) coupons
- **Extensible Architecture**: Easy to add new coupon types
- **Comprehensive Validation**: Robust error handling and input validation
- **Performance Optimized**: Efficient algorithms for coupon application
- **Well Documented**: Clear API documentation and use cases

## 📋 Implemented Use Cases

### 1. Cart-wise Coupons
- **Basic Threshold Discount**: Apply percentage discount when cart total exceeds threshold
- **Fixed Amount Discount**: Apply fixed amount discount when cart total exceeds threshold
- **Maximum Discount Cap**: Limit maximum discount amount
- **Minimum Purchase Requirement**: Ensure minimum cart value for coupon applicability
- **Exclusive Coupons**: Prevent stacking with other coupons

### 2. Product-wise Coupons
- **Single Product Discount**: Apply discount to specific products
- **Multiple Product Discount**: Apply discount to multiple products
- **Quantity-based Discount**: Different discounts based on quantity purchased
- **Category-based Discount**: Apply discount to products in specific categories
- **Price Range Discount**: Apply discount based on product price range

### 3. BxGy (Buy X Get Y) Coupons
- **Basic BxGy**: Buy X products, get Y products free
- **Multiple Buy Products**: Buy from multiple product groups
- **Multiple Get Products**: Get multiple product groups for free
- **Repetition Limits**: Control how many times coupon can be applied
- **Partial Application**: Apply coupon partially when conditions are partially met
- **Priority-based Application**: Apply to most expensive items first

### 4. Advanced Features
- **Coupon Expiration**: Time-based coupon validity
- **Usage Limits**: Per-user and global usage limits
- **Stacking Rules**: Control which coupons can be used together
- **Priority System**: Determine which coupon to apply when multiple are applicable
- **Exclusion Rules**: Prevent coupons from applying to specific products

## 🚧 Unimplemented Cases (Due to Time Constraints)

### 1. Complex Coupon Types
- **Tiered Discounts**: Different discount percentages based on cart total tiers
- **Bundle Discounts**: Discounts for purchasing specific product combinations
- **Seasonal Coupons**: Time-based promotional coupons
- **Loyalty Coupons**: User-specific coupons based on purchase history
- **Referral Coupons**: Coupons for referring new customers

### 2. Advanced BxGy Scenarios
- **Conditional BxGy**: Buy X products AND meet other conditions to get Y free
- **Cross-category BxGy**: Buy from one category, get from another category free
- **Progressive BxGy**: Buy more, get more (e.g., buy 3 get 1, buy 6 get 3)
- **Variable BxGy**: Different ratios based on product combinations

### 3. User-specific Features
- **Personalized Coupons**: AI-generated coupons based on user behavior
- **Social Media Coupons**: Coupons shared via social media
- **Flash Sales**: Time-limited high-value coupons
- **Geographic Coupons**: Location-based coupon availability

### 4. Business Logic
- **Inventory Integration**: Check product availability before applying coupons
- **Shipping Discounts**: Coupons that affect shipping costs
- **Tax Calculations**: Coupons that affect tax calculations
- **Currency Support**: Multi-currency coupon support

## ⚠️ Limitations

### 1. Current Implementation Limitations
- **In-memory Storage**: Data is lost on server restart (should use persistent database)
- **No Authentication**: No user authentication or authorization
- **No Rate Limiting**: No protection against API abuse
- **Limited Validation**: Basic input validation only
- **No Caching**: No caching mechanism for performance optimization

### 2. Technical Limitations
- **Single-threaded**: No concurrent coupon application
- **No Transaction Support**: No atomic operations for coupon application
- **Limited Error Recovery**: No rollback mechanism for failed coupon applications
- **No Analytics**: No tracking of coupon usage and effectiveness

### 3. Business Logic Limitations
- **No Inventory Check**: Doesn't verify product availability
- **No User History**: Doesn't track user coupon usage
- **No Fraud Prevention**: No protection against coupon abuse
- **No A/B Testing**: No support for testing different coupon strategies

## 🔧 Assumptions

### 1. Data Assumptions
- **Product IDs**: Products are identified by unique numeric IDs
- **Price Format**: All prices are in the same currency (no currency conversion)
- **Quantity Limits**: No maximum quantity limits on products
- **Cart Structure**: Cart contains items with product_id, quantity, and price

### 2. Business Logic Assumptions
- **Coupon Priority**: When multiple coupons apply, apply the one with highest discount
- **Partial Application**: Allow partial application of BxGy coupons
- **No Coupon Stacking**: Only one coupon can be applied at a time (unless explicitly allowed)
- **Immediate Application**: Coupons are applied immediately when conditions are met

### 3. Technical Assumptions
- **Single Server**: Application runs on a single server instance
- **Synchronous Processing**: All coupon calculations are synchronous
- **No External Dependencies**: No integration with external services
- **UTF-8 Encoding**: All text data uses UTF-8 encoding

## 🏗️ Architecture

### 1. Project Structure
```
src/
├── controllers/     # Request handlers
├── models/         # Data models and business logic
├── routes/         # API route definitions
├── middleware/     # Custom middleware
├── utils/          # Utility functions
├── validators/     # Input validation
└── server.js       # Main application file
```

### 2. Design Patterns
- **Strategy Pattern**: Different coupon types implement the same interface
- **Factory Pattern**: Create coupon instances based on type
- **Repository Pattern**: Abstract data access layer
- **Middleware Pattern**: Chain of responsibility for request processing

### 3. Extensibility
- **Plugin Architecture**: Easy to add new coupon types
- **Configuration-driven**: Coupon behavior controlled by configuration
- **Modular Design**: Each component is independent and testable

## 🚀 Getting Started

### Prerequisites
- Node.js >= 16.0.0
- npm or yarn

### Installation
```bash
npm install
```

### Running the Application
```bash
# Development mode
npm run dev

# Production mode
npm start
```

### Running Tests
```bash
npm test
```

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api/v1
```

### Endpoints

#### 1. Create Coupon
```
POST /coupons
```

#### 2. Get All Coupons
```
GET /coupons
```

#### 3. Get Coupon by ID
```
GET /coupons/{id}
```

#### 4. Update Coupon
```
PUT /coupons/{id}
```

#### 5. Delete Coupon
```
DELETE /coupons/{id}
```

#### 6. Get Applicable Coupons
```
POST /applicable-coupons
```

#### 7. Apply Coupon
```
POST /apply-coupon/{id}
```

## 🧪 Testing

The project includes comprehensive unit tests covering:
- Coupon creation and validation
- Coupon application logic
- Edge cases and error scenarios
- API endpoint functionality

## 🔮 Future Enhancements

### 1. Immediate Improvements
- Add persistent database (PostgreSQL/MongoDB)
- Implement user authentication
- Add rate limiting and security middleware
- Implement caching layer

### 2. Advanced Features
- Real-time coupon updates
- Machine learning for coupon optimization
- Multi-tenant support
- Advanced analytics and reporting

### 3. Performance Optimizations
- Database indexing and query optimization
- Caching strategies
- Load balancing
- Microservices architecture

## 📄 License

MIT License - see LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📞 Support

For questions or support, please contact the Monk Commerce team. # monkcom
