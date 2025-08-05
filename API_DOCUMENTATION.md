# Monk Commerce 2025 - Coupons API Documentation

## Base URL
```
http://localhost:3000/api/v1
```

## Authentication
Currently, the API does not require authentication. In a production environment, you should implement proper authentication and authorization.

## Rate Limiting
- 100 requests per 15 minutes per IP address
- Rate limit headers are included in responses

## Error Responses
All error responses follow this format:
```json
{
  "error": "Error Type",
  "message": "Human-readable error message",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Endpoints

### 1. Create Coupon
**POST** `/coupons`

Creates a new coupon with the specified type and details.

#### Request Body
```json
{
  "type": "cart-wise|product-wise|bxgy",
  "name": "Coupon Name",
  "description": "Coupon Description",
  "details": {
    // Type-specific details (see examples below)
  },
  "expiresAt": "2024-12-31T23:59:59.000Z",
  "maxUsage": 1000
}
```

#### Examples

**Cart-wise Coupon:**
```json
{
  "type": "cart-wise",
  "name": "10% Off on Orders Over $100",
  "description": "Get 10% discount on orders over $100",
  "details": {
    "threshold": 100,
    "discount": 10,
    "discountType": "percentage",
    "maxDiscount": 50
  },
  "expiresAt": "2024-12-31T23:59:59.000Z",
  "maxUsage": 1000
}
```

**Product-wise Coupon:**
```json
{
  "type": "product-wise",
  "name": "20% Off Electronics",
  "description": "Get 20% discount on electronics",
  "details": {
    "productIds": [1, 2, 3],
    "discount": 20,
    "discountType": "percentage",
    "maxDiscount": 100
  },
  "expiresAt": "2024-12-31T23:59:59.000Z",
  "maxUsage": 500
}
```

**BxGy Coupon:**
```json
{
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
  },
  "expiresAt": "2024-12-31T23:59:59.000Z",
  "maxUsage": 200
}
```

#### Response
```json
{
  "message": "Coupon created successfully",
  "coupon": {
    "id": "uuid",
    "type": "cart-wise",
    "name": "10% Off on Orders Over $100",
    "description": "Get 10% discount on orders over $100",
    "details": {...},
    "isActive": true,
    "expiresAt": "2024-12-31T23:59:59.000Z",
    "maxUsage": 1000,
    "currentUsage": 0,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 2. Get All Coupons
**GET** `/coupons`

Retrieves all coupons with optional filtering.

#### Query Parameters
- `type`: Filter by coupon type (cart-wise, product-wise, bxgy)
- `search`: Search by name or description
- `active`: Filter by active status (true/false)

#### Examples
```
GET /coupons
GET /coupons?type=cart-wise
GET /coupons?search=electronics
GET /coupons?active=true
```

#### Response
```json
{
  "message": "Coupons retrieved successfully",
  "count": 3,
  "coupons": [...]
}
```

### 3. Get Coupon by ID
**GET** `/coupons/{id}`

Retrieves a specific coupon by its ID.

#### Response
```json
{
  "message": "Coupon retrieved successfully",
  "coupon": {...}
}
```

### 4. Update Coupon
**PUT** `/coupons/{id}`

Updates an existing coupon.

#### Request Body
Same format as create coupon, but only include fields to update.

#### Response
```json
{
  "message": "Coupon updated successfully",
  "coupon": {...}
}
```

### 5. Delete Coupon
**DELETE** `/coupons/{id}`

Deletes a coupon.

#### Response
```json
{
  "message": "Coupon deleted successfully"
}
```

### 6. Get Applicable Coupons
**POST** `/applicable-coupons`

Finds all coupons that can be applied to a given cart.

#### Request Body
```json
{
  "cart": {
    "items": [
      {
        "product_id": 1,
        "quantity": 2,
        "price": 50
      },
      {
        "product_id": 2,
        "quantity": 1,
        "price": 30
      }
    ]
  }
}
```

#### Response
```json
{
  "message": "Applicable coupons retrieved successfully",
  "count": 2,
  "applicable_coupons": [
    {
      "coupon_id": "uuid",
      "type": "cart-wise",
      "name": "10% Off on Orders Over $100",
      "description": "Get 10% discount on orders over $100",
      "discount": 13,
      "details": {...}
    },
    {
      "coupon_id": "uuid",
      "type": "bxgy",
      "name": "Buy 2 Get 1 Free",
      "description": "Buy 2 products, get 1 free",
      "discount": 25,
      "details": {...}
    }
  ]
}
```

### 7. Apply Coupon
**POST** `/apply-coupon/{id}`

Applies a specific coupon to a cart and returns the updated cart.

#### Request Body
```json
{
  "cart": {
    "items": [
      {
        "product_id": 1,
        "quantity": 6,
        "price": 50
      },
      {
        "product_id": 2,
        "quantity": 3,
        "price": 30
      },
      {
        "product_id": 3,
        "quantity": 2,
        "price": 25
      }
    ]
  }
}
```

#### Response
```json
{
  "message": "Coupon applied successfully",
  "updated_cart": {
    "items": [
      {
        "product_id": 1,
        "quantity": 6,
        "price": 50,
        "total_discount": 0
      },
      {
        "product_id": 2,
        "quantity": 3,
        "price": 30,
        "total_discount": 0
      },
      {
        "product_id": 3,
        "quantity": 4,
        "price": 25,
        "total_discount": 50
      }
    ],
    "total_price": 490,
    "total_discount": 50,
    "final_price": 440
  }
}
```

### 8. Get Coupon Statistics
**GET** `/coupons/stats`

Retrieves statistics about all coupons.

#### Response
```json
{
  "message": "Coupon statistics retrieved successfully",
  "stats": {
    "total": 3,
    "active": 2,
    "expired": 1,
    "byType": {
      "cart-wise": 1,
      "product-wise": 1,
      "bxgy": 1
    }
  }
}
```

### 9. Get Coupons by Type
**GET** `/coupons/type/{type}`

Retrieves all coupons of a specific type.

#### Response
```json
{
  "message": "cart-wise coupons retrieved successfully",
  "count": 1,
  "coupons": [...]
}
```

### 10. Get Active Coupons
**GET** `/coupons/active`

Retrieves all active coupons.

#### Response
```json
{
  "message": "Active coupons retrieved successfully",
  "count": 2,
  "coupons": [...]
}
```

### 11. Get Expired Coupons
**GET** `/coupons/expired`

Retrieves all expired coupons.

#### Response
```json
{
  "message": "Expired coupons retrieved successfully",
  "count": 1,
  "coupons": [...]
}
```

## Coupon Types and Details

### Cart-wise Coupons
Apply discounts to the entire cart when certain conditions are met.

**Details Structure:**
```json
{
  "threshold": 100,           // Minimum cart total required
  "discount": 10,            // Discount amount
  "discountType": "percentage", // "percentage" or "fixed"
  "maxDiscount": 50          // Optional maximum discount cap
}
```

### Product-wise Coupons
Apply discounts to specific products.

**Details Structure:**
```json
{
  "productIds": [1, 2, 3],   // Array of product IDs
  "discount": 20,            // Discount amount
  "discountType": "percentage", // "percentage" or "fixed"
  "maxDiscount": 100         // Optional maximum discount cap
}
```

### BxGy (Buy X Get Y) Coupons
Buy certain products to get others for free.

**Details Structure:**
```json
{
  "buyProducts": [            // Products to buy
    {"product_id": 1, "quantity": 2},
    {"product_id": 2, "quantity": 2}
  ],
  "getProducts": [            // Products to get free
    {"product_id": 3, "quantity": 1}
  ],
  "repetitionLimit": 3       // How many times coupon can be applied
}
```

## Error Codes

- `400 Bad Request`: Invalid input data
- `404 Not Found`: Coupon not found
- `500 Internal Server Error`: Server error

## Testing the API

### Using curl

**Create a cart-wise coupon:**
```bash
curl -X POST http://localhost:3000/api/v1/coupons \
  -H "Content-Type: application/json" \
  -d '{
    "type": "cart-wise",
    "name": "10% Off Over $100",
    "details": {
      "threshold": 100,
      "discount": 10,
      "discountType": "percentage"
    }
  }'
```

**Get applicable coupons:**
```bash
curl -X POST http://localhost:3000/api/v1/applicable-coupons \
  -H "Content-Type: application/json" \
  -d '{
    "cart": {
      "items": [
        {"product_id": 1, "quantity": 2, "price": 60}
      ]
    }
  }'
```

**Apply a coupon:**
```bash
curl -X POST http://localhost:3000/api/v1/apply-coupon/COUPON_ID \
  -H "Content-Type: application/json" \
  -d '{
    "cart": {
      "items": [
        {"product_id": 1, "quantity": 2, "price": 60}
      ]
    }
  }'
```

## Performance Considerations

1. **Caching**: Consider implementing Redis for caching frequently accessed coupons
2. **Database Indexing**: When using a persistent database, index coupon fields for faster queries
3. **Pagination**: For large coupon lists, implement pagination
4. **Rate Limiting**: Already implemented to prevent abuse

## Security Considerations

1. **Input Validation**: All inputs are validated
2. **Rate Limiting**: Prevents abuse
3. **Error Handling**: Sensitive information is not exposed in errors
4. **CORS**: Configured for cross-origin requests

## Future Enhancements

1. **Authentication**: Add JWT-based authentication
2. **Database**: Migrate to PostgreSQL or MongoDB
3. **Caching**: Implement Redis for performance
4. **Analytics**: Track coupon usage and effectiveness
5. **Webhooks**: Notify external systems of coupon events 