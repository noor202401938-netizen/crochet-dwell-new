# TECHNICAL REQUIREMENTS DOCUMENT
## Crochet Dwell - E-Commerce Platform

**Version:** 1.0  
**Date:** July 2026  
**Status:** In Development  
**Tech Lead:** Full-Stack Engineering  

---

## 1. SYSTEM ARCHITECTURE OVERVIEW

```
┌─────────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER (Frontend)                      │
│         Next.js 15 (React 19) + Tailwind CSS + shadcn/ui        │
│  (Desktop Web, Tablet Web, Mobile Web - Responsive Design)      │
└──────────────────────┬──────────────────────────────────────────┘
                       │ (HTTPS)
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│               API & BUSINESS LOGIC LAYER                         │
│         Next.js API Routes + Fastify (optional scaling)         │
│  (Auth, Products, Cart, Orders, Payments, Analytics)           │
└──────────────┬──────────────────────┬──────────────────────────┘
               │                      │
        ┌──────▼─────────┐    ┌──────▼──────────┐
        │  Supabase      │    │  External APIs  │
        │  (PostgreSQL)  │    │  (Stripe, Jazz  │
        │  + Auth        │    │   Cash, etc)    │
        │  + Storage     │    └─────────────────┘
        │  + Realtime    │
        └────────────────┘
               │
        ┌──────▼──────────────────────┐
        │  Data Persistence Layer     │
        │  (Database + File Storage)  │
        └─────────────────────────────┘
```

---

## 2. TECHNOLOGY STACK

### 2.1 Frontend Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Framework** | Next.js | 15.0+ | Full-stack React framework with SSR/SSG |
| **UI Library** | React | 19.0+ | Component library |
| **Styling** | Tailwind CSS | 3.4+ | Utility-first CSS |
| **Components** | shadcn/ui | Latest | Pre-built accessible components (Radix UI + Tailwind) |
| **State Management** | Zustand | 4.4+ | Lightweight state management for cart, wishlist |
| **Forms** | React Hook Form | 7.48+ | Performant form handling |
| **Validation** | Zod | 3.22+ | TypeScript-first schema validation |
| **API Client** | Fetch + Axios | - | HTTP requests to backend |
| **Charts** | Recharts | 2.10+ | Data visualization (admin dashboard) |
| **Icons** | Lucide React | 0.294+ | Modern icon set |
| **Toast Notifications** | Sonner | Latest | Toast/notification UI |
| **Image Optimization** | Next.js Image | Built-in | Automatic image optimization |
| **Package Manager** | npm | Latest | Dependency management |

### 2.2 Backend Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Runtime** | Node.js | 18+ | JavaScript runtime |
| **Framework** | Next.js API Routes | 15.0+ | Serverless API endpoints |
| **Alternative** | Fastify | 4.24+ | High-performance API server (for scaling) |
| **Database** | Supabase PostgreSQL | 15+ | Relational database |
| **ORM** | Prisma | 5.7+ | Type-safe database access (alternative: Supabase JS client) |
| **Authentication** | Supabase Auth | Built-in | User authentication & session management |
| **File Storage** | Supabase Storage | Built-in | Cloud storage for images, documents |
| **Real-time** | Supabase Realtime | Built-in | Pub/Sub for live updates |
| **Environment** | Vercel | - | Hosting & deployment |

### 2.3 Payment & Integration Stack

| Service | Purpose | Region |
|---------|---------|--------|
| **Stripe** | Card payments (Visa, Mastercard, Amex) | International + Pakistan |
| **JazzCash API** | Mobile wallet payments | Pakistan only |
| **Easypaisa API** | Mobile wallet payments | Pakistan only |
| **n8n** | Workflow automation (emails, SMS, notifications) | Self-hosted or cloud |
| **SendGrid / Resend** | Email delivery | Transactional emails |
| **Twilio** | SMS notifications & OTP | Pakistan + International |
| **Courier APIs** | TCS/Leopards integration (future) | Pakistan delivery tracking |

### 2.4 DevOps & Infrastructure

| Tool | Purpose |
|------|---------|
| **Git** | Version control (GitHub) |
| **Vercel** | Frontend hosting & CI/CD |
| **Supabase** | Database hosting (managed PostgreSQL) |
| **Docker** | Containerization (for local dev & Fastify scaling) |
| **GitHub Actions** | CI/CD pipeline |
| **PM2** | Process manager (if self-hosting) |
| **Nginx** | Reverse proxy (if self-hosting) |

---

## 3. DATABASE SCHEMA

### 3.1 Core Tables

#### **users**
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT, -- Supabase Auth handles this
  full_name TEXT NOT NULL,
  phone TEXT,
  avatar_url TEXT, -- Profile picture
  is_admin BOOLEAN DEFAULT FALSE,
  is_verified BOOLEAN DEFAULT FALSE,
  email_verified_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP -- Soft delete
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_is_admin ON users(is_admin);
```

---

#### **products**
```sql
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL, -- For SEO URLs
  description TEXT,
  long_description TEXT, -- Detailed product info
  category_id UUID REFERENCES product_categories(id),
  price DECIMAL(10, 2) NOT NULL,
  cost DECIMAL(10, 2), -- Cost for profit calculation
  stock_quantity INT DEFAULT 0,
  low_stock_threshold INT DEFAULT 5,
  sku TEXT UNIQUE NOT NULL,
  images JSONB, -- Array of {url, alt_text, is_primary}
  material TEXT, -- "Cotton", "Acrylic", "Mixed"
  dimensions TEXT, -- "10cm x 5cm"
  weight_grams INT,
  care_instructions TEXT,
  tags TEXT[], -- For search/filtering
  is_active BOOLEAN DEFAULT TRUE,
  view_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP
);

CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_is_active ON products(is_active);
CREATE INDEX idx_products_created_at ON products(created_at);
```

---

#### **product_categories**
```sql
CREATE TABLE product_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  icon_url TEXT,
  display_order INT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

#### **cart_items**
```sql
CREATE TABLE cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  quantity INT NOT NULL DEFAULT 1,
  added_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(user_id, product_id) -- One item per product per user
);

CREATE INDEX idx_cart_items_user_id ON cart_items(user_id);
```

---

#### **wishlist_items**
```sql
CREATE TABLE wishlist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  added_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(user_id, product_id) -- One item per product per user
);

CREATE INDEX idx_wishlist_items_user_id ON wishlist_items(user_id);
```

---

#### **orders**
```sql
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL, -- "ORD-2026-001234" format
  user_id UUID REFERENCES users(id),
  customer_email TEXT NOT NULL, -- For unregistered orders (future)
  customer_phone TEXT,
  
  -- Pricing
  subtotal DECIMAL(10, 2) NOT NULL,
  shipping_cost DECIMAL(10, 2) DEFAULT 0,
  tax_amount DECIMAL(10, 2) DEFAULT 0,
  discount_amount DECIMAL(10, 2) DEFAULT 0,
  total_amount DECIMAL(10, 2) NOT NULL,
  
  -- Addresses
  shipping_address JSONB NOT NULL, -- {street, city, postal_code, country, phone}
  billing_address JSONB NOT NULL,
  
  -- Payment
  payment_method TEXT NOT NULL, -- "stripe", "jazzCash", "easypaisa", "cod"
  payment_status TEXT DEFAULT 'pending', -- pending, completed, failed, refunded
  transaction_id TEXT,
  
  -- Order Status
  status TEXT DEFAULT 'pending', -- pending, confirmed, processing, shipped, delivered, cancelled
  status_updated_at TIMESTAMP DEFAULT NOW(),
  
  -- Metadata
  notes TEXT, -- Admin notes (not visible to customer)
  customer_notes TEXT, -- Delivery instructions from customer
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  shipped_at TIMESTAMP,
  delivered_at TIMESTAMP,
  cancelled_at TIMESTAMP,
  
  deleted_at TIMESTAMP -- Soft delete
);

CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_order_number ON orders(order_number);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at);
```

---

#### **order_items**
```sql
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  product_name TEXT NOT NULL, -- Denormalized for historical records
  product_image_url TEXT,
  quantity INT NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL, -- Price at time of order
  subtotal DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);
```

---

#### **delivery_tracking**
```sql
CREATE TABLE delivery_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE UNIQUE,
  status TEXT DEFAULT 'pending', -- pending, processing, shipped, in_transit, out_for_delivery, delivered, failed
  tracking_number TEXT,
  courier_name TEXT, -- "TCS", "Leopards", "Manual"
  estimated_delivery_date DATE,
  actual_delivery_date DATE,
  last_location TEXT,
  
  -- Timeline of updates
  updates JSONB, -- Array of {timestamp, status, location, note}
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_delivery_tracking_order_id ON delivery_tracking(order_id);
CREATE INDEX idx_delivery_tracking_status ON delivery_tracking(status);
```

---

#### **reviews**
```sql
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id),
  product_id UUID REFERENCES products(id) NOT NULL,
  user_id UUID REFERENCES users(id),
  
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT NOT NULL,
  content TEXT,
  images JSONB, -- Array of image URLs (max 3)
  
  -- Moderation
  is_approved BOOLEAN DEFAULT FALSE,
  is_verified_purchase BOOLEAN DEFAULT TRUE, -- From order
  is_anonymous BOOLEAN DEFAULT FALSE,
  
  -- Engagement
  helpful_count INT DEFAULT 0,
  seller_response TEXT,
  seller_responded_at TIMESTAMP,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  deleted_at TIMESTAMP
);

CREATE INDEX idx_reviews_product_id ON reviews(product_id);
CREATE INDEX idx_reviews_user_id ON reviews(user_id);
CREATE INDEX idx_reviews_order_id ON reviews(order_id);
CREATE INDEX idx_reviews_is_approved ON reviews(is_approved);
```

---

#### **customer_inquiries**
```sql
CREATE TABLE customer_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id), -- Nullable for non-registered users
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  category TEXT DEFAULT 'general', -- product_question, order_question, general_feedback, bug_report, custom_order
  
  -- Attachments (future)
  attachments JSONB, -- Array of file URLs
  
  -- Status & Priority
  status TEXT DEFAULT 'open', -- open, in_progress, resolved, closed
  priority TEXT DEFAULT 'normal', -- low, normal, high
  
  -- Response
  admin_response TEXT,
  responded_by_id UUID REFERENCES users(id), -- Admin who responded
  responded_at TIMESTAMP,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  resolved_at TIMESTAMP
);

CREATE INDEX idx_inquiries_user_id ON inquiries(user_id);
CREATE INDEX idx_inquiries_status ON inquiries(status);
CREATE INDEX idx_inquiries_priority ON inquiries(priority);
CREATE INDEX idx_inquiries_created_at ON inquiries(created_at);
```

---

#### **addresses** (User Address Book)
```sql
CREATE TABLE addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  
  label TEXT, -- "Home", "Office", "Parent's House"
  street TEXT NOT NULL,
  city TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  country TEXT DEFAULT 'Pakistan',
  phone TEXT,
  
  is_default_shipping BOOLEAN DEFAULT FALSE,
  is_default_billing BOOLEAN DEFAULT FALSE,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_addresses_user_id ON addresses(user_id);
```

---

#### **admin_activity_log**
```sql
CREATE TABLE admin_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES users(id),
  action TEXT, -- "created_product", "updated_order", "deleted_review", etc.
  entity_type TEXT, -- "product", "order", "review", etc.
  entity_id TEXT,
  changes JSONB, -- What changed {field: {old, new}}
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_activity_log_admin_id ON admin_activity_log(admin_id);
CREATE INDEX idx_activity_log_created_at ON admin_activity_log(created_at);
```

---

### 3.2 Analytical Views (PostgreSQL)

```sql
-- Daily sales summary
CREATE VIEW daily_sales AS
SELECT
  DATE(created_at) as date,
  COUNT(*) as order_count,
  SUM(total_amount) as total_revenue,
  AVG(total_amount) as avg_order_value,
  COUNT(DISTINCT user_id) as unique_customers
FROM orders
WHERE status != 'cancelled'
GROUP BY DATE(created_at)
ORDER BY date DESC;

-- Product performance
CREATE VIEW product_sales AS
SELECT
  p.id,
  p.name,
  p.category_id,
  COUNT(oi.id) as total_sold,
  SUM(oi.quantity) as total_quantity,
  SUM(oi.subtotal) as total_revenue,
  AVG(r.rating) as avg_rating,
  COUNT(r.id) as review_count
FROM products p
LEFT JOIN order_items oi ON p.id = oi.product_id
LEFT JOIN reviews r ON p.id = r.product_id AND r.is_approved = TRUE
GROUP BY p.id
ORDER BY total_revenue DESC;
```

---

## 4. API ENDPOINTS DESIGN

### 4.1 Authentication Endpoints

```
POST /api/auth/signup
  Request: { email, password, full_name }
  Response: { user, token }

POST /api/auth/login
  Request: { email, password }
  Response: { user, token }

POST /api/auth/logout
  Response: { success: true }

POST /api/auth/forgot-password
  Request: { email }
  Response: { message: "Reset link sent" }

POST /api/auth/reset-password
  Request: { token, new_password }
  Response: { success: true }

GET /api/auth/me
  Response: { user }

POST /api/auth/refresh-token
  Response: { token }
```

---

### 4.2 Products Endpoints

```
GET /api/products
  Query: ?category=id&min_price=x&max_price=y&sort=price&search=query&page=1&limit=20
  Response: { products: [], total, page, pages }

GET /api/products/:id
  Response: { product, related_products: [], reviews: [] }

POST /api/products (admin only)
  Request: { name, description, price, cost, category_id, stock_quantity, images[], ... }
  Response: { product }

PATCH /api/products/:id (admin only)
  Request: { ...updated_fields }
  Response: { product }

DELETE /api/products/:id (admin only)
  Response: { success: true }

GET /api/products/categories
  Response: { categories: [] }

GET /api/products/:id/reviews
  Query: ?sort=recent&page=1&limit=5
  Response: { reviews: [], average_rating, total_count }
```

---

### 4.3 Cart Endpoints

```
GET /api/cart
  Response: { items: [], total, subtotal, item_count }

POST /api/cart/items
  Request: { product_id, quantity }
  Response: { item, cart }

PATCH /api/cart/items/:item_id
  Request: { quantity }
  Response: { item, cart }

DELETE /api/cart/items/:item_id
  Response: { cart }

DELETE /api/cart (clear cart)
  Response: { success: true }

POST /api/cart/validate
  Request: { items: [{product_id, quantity}] }
  Response: { valid: true, errors: [] }
```

---

### 4.4 Wishlist Endpoints

```
GET /api/wishlist
  Response: { items: [] }

POST /api/wishlist/items
  Request: { product_id }
  Response: { item }

DELETE /api/wishlist/items/:product_id
  Response: { success: true }

GET /api/wishlist/check/:product_id
  Response: { is_in_wishlist: boolean }
```

---

### 4.5 Orders Endpoints

```
POST /api/orders
  Request: { cart_items: [], shipping_address, billing_address, shipping_method, payment_method }
  Response: { order, payment_intent_id }

GET /api/orders
  Query: ?page=1&limit=20&status=pending
  Response: { orders: [], total, page }

GET /api/orders/:id
  Response: { order, items: [], delivery_tracking, reviews }

PATCH /api/orders/:id (admin only)
  Request: { status, notes }
  Response: { order }

POST /api/orders/:id/cancel
  Request: { reason }
  Response: { order, refund }

GET /api/orders/:id/invoice
  Response: PDF file

POST /api/orders/:id/reorder
  Response: { cart_id }
```

---

### 4.6 Payments Endpoints

```
POST /api/payments/stripe/intent
  Request: { amount, currency, order_id }
  Response: { client_secret }

POST /api/payments/stripe/webhook
  Request: Stripe webhook payload
  Response: { received: true }

POST /api/payments/jazzCash/initiate
  Request: { amount, order_id, return_url }
  Response: { redirect_url }

POST /api/payments/jazzCash/callback
  Request: JazzCash callback payload
  Response: { success: true }

POST /api/payments/easypaisa/initiate
  Request: { amount, order_id, return_url }
  Response: { redirect_url }

POST /api/payments/easypaisa/callback
  Request: Easypaisa callback payload
  Response: { success: true }
```

---

### 4.7 Delivery Tracking Endpoints

```
GET /api/delivery/:tracking_id (public, no auth)
  Response: { delivery_tracking, order_summary }

GET /api/orders/:order_id/tracking
  Response: { delivery_tracking, estimated_delivery, actual_delivery }

PATCH /api/delivery/:order_id (admin only)
  Request: { status, tracking_number, estimated_delivery_date, notes }
  Response: { delivery_tracking }

POST /api/delivery/:order_id/sync-courier (admin only, future)
  Request: { tracking_number, courier }
  Response: { delivery_tracking, synced: true }
```

---

### 4.8 Reviews Endpoints

```
POST /api/reviews
  Request: { order_id, product_id, rating, title, content, images[] }
  Response: { review }

GET /api/products/:product_id/reviews
  Query: ?page=1&limit=5&sort=recent
  Response: { reviews: [], average_rating }

PATCH /api/reviews/:id
  Request: { rating, title, content }
  Response: { review }

DELETE /api/reviews/:id
  Response: { success: true }

POST /api/reviews/:id/helpful
  Response: { helpful_count }

POST /api/reviews/:id/report
  Request: { reason }
  Response: { success: true }

-- Admin
GET /api/admin/reviews?status=pending
  Response: { reviews: [] }

PATCH /api/admin/reviews/:id/approve
  Response: { review }

PATCH /api/admin/reviews/:id/reject
  Request: { reason }
  Response: { success: true }

POST /api/admin/reviews/:id/respond
  Request: { response }
  Response: { review }
```

---

### 4.9 Customer Inquiry Endpoints

```
POST /api/inquiries
  Request: { email, subject, message, category, attachments[] }
  Response: { inquiry }

GET /api/inquiries (user's own)
  Response: { inquiries: [] }

GET /api/inquiries/:id
  Response: { inquiry }

-- Admin
GET /api/admin/inquiries?status=open&priority=high
  Response: { inquiries: [], total }

PATCH /api/admin/inquiries/:id
  Request: { status, priority, response }
  Response: { inquiry }

POST /api/admin/inquiries/:id/close
  Response: { inquiry }
```

---

### 4.10 Admin Analytics Endpoints

```
GET /api/admin/analytics/dashboard
  Response: {
    kpis: { revenue, orders_count, avg_order_value, conversion_rate },
    charts: { revenue_trend, orders_by_status, category_breakdown },
    top_products: [],
    recent_orders: []
  }

GET /api/admin/analytics/sales
  Query: ?period=month&from_date=2026-01-01&to_date=2026-01-31
  Response: { daily_sales: [], summary: {} }

GET /api/admin/analytics/products
  Query: ?sort=revenue&limit=10
  Response: { products: [] }

GET /api/admin/analytics/customers
  Response: { total_customers, new_this_month, repeat_rate, avg_lifetime_value }

GET /api/admin/analytics/export
  Query: ?type=orders&format=csv&date_range=month
  Response: CSV file download
```

---

## 5. EXTERNAL API INTEGRATIONS

### 5.1 Stripe Integration

**Implementation:**
- Use `@stripe/stripe-js` in frontend
- Use `stripe` npm package in backend
- Webhook listening on `/api/payments/stripe/webhook`

**Flow:**
1. Frontend creates payment intent on backend
2. Backend calls `stripe.paymentIntents.create()`
3. Frontend renders Stripe Element or Embedded Form
4. User enters card details
5. Stripe confirms payment
6. Webhook updates order status to "paid"

**Key Methods:**
```javascript
// Backend
const paymentIntent = await stripe.paymentIntents.create({
  amount: Math.round(total * 100), // in cents
  currency: 'pkr',
  metadata: { order_id, user_id }
});

// Webhook handler
stripe.webhooks.constructEvent(body, sig, webhookSecret);
```

---

### 5.2 JazzCash Integration

**Implementation:**
- Redirect flow (user goes to JazzCash → returns to app)
- Webhook for payment confirmation

**Flow:**
1. User selects JazzCash payment
2. Backend generates hash & redirects to JazzCash
3. User enters credentials on JazzCash portal
4. JazzCash redirects back with status
5. Webhook confirms payment

**Key Parameters:**
```javascript
const params = {
  pp_Amount: amount * 100, // in paisa
  pp_BillReference: order_id,
  pp_Description: 'Crochet Dwell Order',
  pp_Language: 'en',
  pp_MerchantID: JAZZCASH_MERCHANT_ID,
  pp_Password: JAZZCASH_PASSWORD,
  pp_ReturnURL: `${DOMAIN}/checkout/callback?method=jazzCash`,
  pp_TxnRefNo: generateUniqueRef(),
  pp_TxnType: 'MPG',
  pp_Version: '1.1'
};
```

---

### 5.3 Easypaisa Integration

**Similar to JazzCash** with slight parameter differences

---

### 5.4 n8n Workflows

**Setup:** Self-hosted n8n instance or n8n.cloud

**Workflows:**
1. **Order Confirmation Email**
   - Trigger: Order created (via webhook from app)
   - Actions: Send email with order details, tracking link
   
2. **Payment Received Notification**
   - Trigger: Stripe/JazzCash webhook
   - Actions: Update order status → Send email to customer & admin
   
3. **Delivery Status Update Reminder**
   - Trigger: Daily at 6 AM
   - Actions: Check orders with status "shipped" → Fetch from courier API → Update tracking → Send SMS to customer
   
4. **Review Reminder**
   - Trigger: Order delivered 2+ days ago & no review
   - Actions: Send email reminder to review products
   
5. **Low Stock Alert**
   - Trigger: Daily at 8 AM
   - Actions: Query products with stock < threshold → Send email to admin

**Webhook Configuration:**
```javascript
// In app, call n8n webhook after order creation
await fetch('https://your-n8n.com/webhook/order-confirmation', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ order_id, customer_email, ...orderData })
});
```

---

### 5.5 Email Service (SendGrid / Resend)

**Implementation:** Use `@sendgrid/mail` or `resend` npm package

**Email Templates:**
- Welcome email
- Order confirmation
- Payment received
- Order shipped
- Delivery reminder
- Review request
- Admin alerts

---

### 5.6 SMS Service (Twilio)

**Implementation:** Use `twilio` npm package

**SMS Triggers:**
- Order confirmation
- Payment received
- Order shipped
- Delivery update
- Review request

---

## 6. FRONTEND ARCHITECTURE

### 6.1 Folder Structure

```
src/
├── app/
│   ├── layout.tsx (root layout)
│   ├── page.tsx (home/landing)
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   └── forgot-password/page.tsx
│   ├── (customer)/
│   │   ├── products/
│   │   │   ├── page.tsx (catalog)
│   │   │   └── [id]/page.tsx (detail)
│   │   ├── cart/page.tsx
│   │   ├── checkout/
│   │   │   ├── page.tsx (main checkout)
│   │   │   └── success/page.tsx
│   │   ├── orders/
│   │   │   ├── page.tsx (list)
│   │   │   └── [id]/page.tsx (detail)
│   │   ├── account/page.tsx
│   │   └── delivery/[id]/page.tsx
│   ├── (admin)/
│   │   ├── dashboard/page.tsx
│   │   ├── orders/page.tsx
│   │   ├── products/page.tsx
│   │   ├── inquiries/page.tsx
│   │   ├── analytics/page.tsx
│   │   └── reviews/page.tsx
│   └── api/
│       ├── auth/[...auth].ts
│       ├── products/route.ts
│       ├── cart/route.ts
│       ├── orders/route.ts
│       └── payments/[...method].ts
├── components/
│   ├── ui/ (shadcn components)
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── modal.tsx
│   │   ├── form.tsx
│   │   └── ...
│   ├── product/
│   │   ├── ProductCard.tsx
│   │   ├── ProductGrid.tsx
│   │   ├── ProductDetail.tsx
│   │   └── ProductReviews.tsx
│   ├── cart/
│   │   ├── CartSidebar.tsx
│   │   ├── CartItem.tsx
│   │   └── CartSummary.tsx
│   ├── checkout/
│   │   ├── AddressForm.tsx
│   │   ├── ShippingMethod.tsx
│   │   ├── PaymentForm.tsx
│   │   └── OrderSummary.tsx
│   ├── order/
│   │   ├── OrderStatus.tsx
│   │   ├── TrackingTimeline.tsx
│   │   └── ReviewForm.tsx
│   ├── admin/
│   │   ├── OrderTable.tsx
│   │   ├── ProductForm.tsx
│   │   ├── Dashboard.tsx
│   │   └── Analytics.tsx
│   └── shared/
│       ├── Header.tsx
│       ├── Footer.tsx
│       ├── Navbar.tsx
│       └── LoadingSpinner.tsx
├── hooks/
│   ├── useAuth.ts
│   ├── useCart.ts
│   ├── useWishlist.ts
│   ├── useOrders.ts
│   ├── useProducts.ts
│   └── useAsync.ts
├── store/ (Zustand)
│   ├── authStore.ts
│   ├── cartStore.ts
│   ├── wishlistStore.ts
│   └── uiStore.ts
├── lib/
│   ├── supabase.ts (Supabase client)
│   ├── api.ts (API client)
│   ├── stripe.ts (Stripe initialization)
│   ├── utils.ts (Helper functions)
│   └── validators.ts (Zod schemas)
├── types/
│   ├── index.ts
│   ├── product.ts
│   ├── order.ts
│   ├── user.ts
│   └── payment.ts
└── styles/
    └── globals.css (Tailwind directives)
```

---

### 6.2 State Management (Zustand)

```typescript
// store/cartStore.ts
import { create } from 'zustand';

interface CartItem {
  productId: string;
  quantity: number;
  price: number;
}

interface CartStore {
  items: CartItem[];
  addItem: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clear: () => void;
  total: () => number;
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  addItem: (productId, quantity) => {
    const existing = get().items.find(i => i.productId === productId);
    if (existing) {
      set(state => ({
        items: state.items.map(i =>
          i.productId === productId ? { ...i, quantity: i.quantity + quantity } : i
        )
      }));
    } else {
      set(state => ({
        items: [...state.items, { productId, quantity, price: 0 }]
      }));
    }
  },
  // ... other methods
}));
```

---

## 7. SECURITY REQUIREMENTS

### 7.1 Authentication & Authorization

- **Authentication:** Supabase Auth (JWT tokens)
- **Session Management:** Refresh tokens every 7 days
- **Admin Auth:** Role-based access control (RBAC)
- **Password Requirements:** Min 8 chars, 1 uppercase, 1 number, 1 special char

### 7.2 Data Protection

- **HTTPS/TLS:** All communications encrypted
- **Database Encryption:** Supabase encrypts at rest
- **PII Handling:** Never log passwords, payment details
- **Soft Deletes:** Use deleted_at timestamps, never hard delete user data

### 7.3 API Security

- **CSRF Protection:** SameSite cookies, CSRF tokens on forms
- **Rate Limiting:** 100 requests/minute per IP on public endpoints
- **Input Validation:** Zod schemas on all inputs
- **SQL Injection Prevention:** Parameterized queries (via Prisma/ORM)
- **XSS Prevention:** Next.js built-in; sanitize user content

### 7.4 Payment Security

- **PCI Compliance:** Stripe/JazzCash handle payment data, never store full card numbers
- **Webhooks:** Verify webhook signatures before processing
- **Transaction Logging:** Log all payments with transaction IDs

---

## 8. PERFORMANCE OPTIMIZATION

### 8.1 Frontend

- **Image Optimization:** Use Next.js Image, WebP format, CDN
- **Code Splitting:** Dynamic imports for admin features
- **Lazy Loading:** Pagination for product lists, reviews
- **Caching:** SWR for API calls, localStorage for cart
- **Bundle Size:** Tree-shaking, minification, gzip compression
- **Target:** Lighthouse score 90+, LCP <2.5s, FID <100ms

### 8.2 Backend

- **Database Indexing:** Indexes on frequently queried columns
- **Query Optimization:** Avoid N+1 queries, use joins
- **Caching:** Redis for session data, frequently accessed products (future)
- **Connection Pooling:** Supabase handles this
- **API Timeouts:** 30s timeout on all endpoints

### 8.3 Infrastructure

- **CDN:** Vercel edge caching, Supabase Storage CDN
- **Database Replication:** Supabase auto-replication (99.9% SLA)
- **Auto-scaling:** Vercel serverless auto-scales

---

## 9. MONITORING & LOGGING

### 9.1 Error Tracking

- **Sentry:** Real-time error monitoring
- **Log Level:** Info (requests), Warn (validation errors), Error (exceptions)

### 9.2 Performance Monitoring

- **Vercel Analytics:** Core Web Vitals tracking
- **Database Metrics:** Query execution time, slow query logs

### 9.3 Business Metrics

- **Google Analytics 4:** Page views, user journey, conversions
- **Stripe Dashboard:** Payment success rate, failed transactions

---

## 10. DEPLOYMENT & HOSTING

### 10.1 Frontend Hosting

- **Provider:** Vercel (Next.js optimized)
- **Deployment:** Automatic on push to `main` branch
- **Environment:** Production, Staging, Development

### 10.2 Database Hosting

- **Provider:** Supabase (PostgreSQL)
- **Backups:** Automatic daily backups, 30-day retention
- **Failover:** Automatic replication

### 10.3 CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run lint
      - run: npm run test
      - run: npm run build
  
  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: npm run deploy # Vercel CLI
```

---

## 11. TESTING STRATEGY

### 11.1 Unit Tests

- **Framework:** Jest + React Testing Library
- **Coverage:** 80%+ on components, hooks, utilities
- **Components:** CartItem, ProductCard, ReviewForm

### 11.2 Integration Tests

- **API Routes:** Test full request/response cycle
- **Database Interactions:** Test queries and mutations
- **Auth Flow:** Signup, login, logout, password reset

### 11.3 E2E Tests

- **Framework:** Cypress or Playwright
- **Scenarios:** 
  - Browse products → Add to cart → Checkout → Order confirmation
  - Login → View order history → Track delivery
  - Admin: Create product → View analytics

---

## 12. APPENDIX: ENVIRONMENT VARIABLES

```env
# Database
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxxx
SUPABASE_SERVICE_KEY=xxxxx

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxxxx
STRIPE_SECRET_KEY=sk_live_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx

# JazzCash
JAZZCASH_MERCHANT_ID=xxxxx
JAZZCASH_PASSWORD=xxxxx
JAZZCASH_RETURN_URL=${DOMAIN}/checkout/jazzCash-callback

# Email Service
SENDGRID_API_KEY=xxxxx
FROM_EMAIL=noreply@crochetdwell.pk

# n8n
N8N_WEBHOOK_BASE_URL=https://n8n.crochetdwell.pk

# General
NEXT_PUBLIC_APP_URL=https://crochetdwell.pk
NODE_ENV=production
```

---

**Document Owner:** Tech Lead  
**Last Updated:** July 2026  
**Next Review:** August 2026
