# PRODUCT REQUIREMENTS DOCUMENT
## Crochet Dwell - Handmade Crochet & Jewelry E-Commerce Platform

**Version:** 1.0  
**Date:** July 2026  
**Status:** In Development  
**Product Owner:** Crochet Dwell Team  

---

## 1. EXECUTIVE SUMMARY

Crochet Dwell is a full-stack e-commerce platform for a handmade crochet products and jewelry business. The platform enables customers to browse, purchase, and review handmade items while providing business owners with comprehensive admin tools for inventory management, order fulfillment, customer service, and business analytics.

### Key Business Goals
- Establish online presence for handmade crochet & jewelry products
- Increase sales by reaching customers beyond local markets (Faisalabad, Pakistan + International)
- Reduce manual order processing workload through automation
- Build customer loyalty through transparent order tracking and review system
- Generate business insights through analytics dashboard

### Success Metrics
- **Conversion Rate:** 2-3% (e-commerce benchmark)
- **Cart Abandonment Rate:** <70% (optimized checkout flow)
- **Customer Return Rate:** 20%+ within 6 months
- **Average Order Value:** PKR 3,500-5,000
- **Delivery Satisfaction:** 90%+ on-time delivery
- **Review Rating:** 4.2+ stars average

---

## 2. USER PERSONAS

### 2.1 Customer Personas

#### **Persona A: "Casual Buyer" - Amina (23-35, Urban Professional)**
- **Location:** Lahore, Karachi, Islamabad, International
- **Goals:** Find unique, affordable gifts; build personal style
- **Pain Points:** Difficulty discovering new handmade products; unclear shipping times; payment hassles
- **Tech Savvy:** High (uses Instagram, TikTok, shopping apps daily)
- **Purchase Frequency:** 3-4 times/year
- **Avg. Order Value:** PKR 2,500-4,000

**Behaviors:**
- Browses via mobile (70% of time)
- Influenced by product photos & reviews
- Values fast shipping & easy returns
- Likes personalized recommendations

---

#### **Persona B: "Collector" - Fatima (28-45, Mid-Income)**
- **Location:** Pakistan (urban centers) + diaspora communities
- **Goals:** Build collection of unique artisan pieces; support local makers
- **Pain Points:** Limited product variety; need personalized requests
- **Tech Savvy:** Medium (uses WhatsApp, Facebook, basic e-commerce)
- **Purchase Frequency:** 5-8 times/year
- **Avg. Order Value:** PKR 4,000-7,000

**Behaviors:**
- Follows via Instagram for new drops
- Reads all reviews thoroughly
- May request custom colors/sizes
- Loyal repeat customer

---

#### **Persona C: "Gift Giver" - Saad (25-50, Professional/Business)**
- **Location:** Pakistan + International (diaspora, business networks)
- **Goals:** Buy memorable gifts; bulk corporate gifts
- **Pain Points:** Needs gift wrapping; international shipping concerns; tracking uncertainty
- **Tech Savvy:** Medium-High
- **Purchase Frequency:** 2-3 times/year
- **Avg. Order Value:** PKR 3,500-8,000

**Behaviors:**
- Uses corporate email/professional accounts
- Values presentation & packaging
- Appreciates bulk discounts
- Wants transparent tracking

---

### 2.2 Admin Persona

#### **Admin: "Business Owner" - Shop Manager**
- **Goals:** Manage inventory efficiently; fulfill orders quickly; understand customer needs; grow revenue
- **Pain Points:** Manual order tracking; scattered customer inquiries; no visibility into sales trends
- **Tech Savvy:** Medium (knows e-commerce basics, learns new tools quickly)
- **Daily Tasks:** Check new orders, update delivery status, respond to inquiries, manage inventory

**Behaviors:**
- Checks dashboard 3-5 times daily
- Needs mobile-friendly admin interface
- Values automation (email confirmations, SMS updates)
- Wants clear, visual analytics

---

## 3. PRODUCT SCOPE

### 3.1 In Scope (MVP + Phase 1)

#### **Customer-Facing Features**
- [x] Product Catalog with filtering & search
- [x] User Authentication (email signup/login, social login)
- [x] Shopping Cart (add/remove/update quantities)
- [x] Wishlist (save products for later)
- [x] Checkout Flow (address, shipping, payment)
- [x] Payment Gateway Integration (Stripe, JazzCash, Easypaisa)
- [x] Order History & Order Details Page
- [x] Real-Time Delivery Tracking
- [x] Review & Rating System (post-delivery)
- [x] Customer Inquiries (contact form, messaging)
- [x] Responsive Mobile & Desktop Design

#### **Admin Features**
- [x] Dashboard with KPIs & Analytics
- [x] Order Management (view, update status, bulk actions)
- [x] Product Management (create, edit, delete, image upload)
- [x] Inventory Management
- [x] Customer Inquiry Management (inbox, canned responses)
- [x] Delivery Status Updates (manual & automated)
- [x] Review Moderation & Analytics
- [x] Sales Analytics (revenue, top products, customer insights)
- [x] Admin User Management (permissions)

### 3.2 Out of Scope (Future Phases)

- Subscription/recurring payments
- Multi-vendor marketplace
- Advanced inventory forecasting
- AI-generated product descriptions
- Live chat support (V2)
- Mobile app (native iOS/Android)
- Loyalty/rewards program (V2)
- Influencer marketplace

---

## 4. FEATURE SPECIFICATIONS

### 4.1 Product Catalog

**Feature ID:** F1.1  
**User Story:** As a customer, I want to browse crochet products with images, descriptions, and prices so I can find items I like.

**Requirements:**
- Display products in grid layout (responsive: 1 col mobile, 2-3 cols tablet, 4 cols desktop)
- Show product image, name, price, average rating, stock status
- Filter by: Category, Price Range, Rating, Availability
- Search products by name, description, category
- Sort by: Newest, Price (Low-High, High-Low), Best Sellers, Reviews
- Product detail page with: Multiple images (gallery), full description, material info, care instructions, customer reviews, recommended products
- Stock indicator: "In Stock" (green), "Low Stock" (orange), "Out of Stock" (gray)

**Data Required:**
- Product ID, Name, Description, Category, Price, Stock Count, Images (4-6 per product), SKU, Material, Care Instructions, Tags

---

### 4.2 Shopping Cart

**Feature ID:** F2.1  
**User Story:** As a customer, I want to add products to my cart and manage quantities before checkout.

**Requirements:**
- Add product to cart from catalog or detail page (with quantity selector)
- View cart as sidebar or separate page
- Update product quantities (increase/decrease/remove)
- Display: Product image, name, price, quantity, subtotal
- Show cart total, estimated shipping
- Save cart for logged-in users (persistent across sessions)
- "Continue Shopping" button to return to catalog
- Cart persistence: 30-day expiration for anonymous carts

**Validations:**
- Cannot exceed available stock
- Minimum quantity: 1, Maximum: 99

---

### 4.3 Wishlist

**Feature ID:** F2.2  
**User Story:** As a customer, I want to save products to a wishlist so I can come back to them later.

**Requirements:**
- Add/remove products from wishlist (heart icon)
- View dedicated wishlist page showing all saved items
- Filter wishlist by price, category
- Move items from wishlist to cart (1-click)
- Share wishlist via link (optional)
- Show price drop notifications for wishlist items (future)
- Wishlist for logged-in users only (data persisted in Supabase)

---

### 4.4 User Authentication

**Feature ID:** F3.1  
**User Story:** As a customer, I want to create an account and log in securely.

**Requirements:**
- Email/password signup with email verification
- Social login: Google, Facebook (optional)
- Password reset via email
- User profile: name, email, phone, address book, preferences
- Admin login with separate dashboard access
- Session management: 7-day auto-logout for inactive users
- Two-factor authentication (admin only, V2)

**Security:**
- HTTPS only
- Passwords hashed (bcrypt, Supabase Auth handles this)
- Rate limiting on login attempts (5 attempts/5 minutes)
- CSRF protection on forms

---

### 4.5 Checkout Flow

**Feature ID:** F4.1  
**User Story:** As a customer, I want to complete my purchase with a simple, secure checkout.

**Requirements:**

**Step 1: Cart Review**
- Show order summary: items, quantities, prices
- Option to modify cart

**Step 2: Shipping Address**
- Allow entry of new address or selection from saved addresses
- Auto-fill form fields
- Validate postal code format (Pakistan: 5 digits + city)
- Shipping method options: Standard (3-5 days, PKR 300), Express (1-2 days, PKR 700)

**Step 3: Billing Address**
- Checkbox to use shipping address as billing
- Alternative billing address option

**Step 4: Payment Method**
- Stripe (international + Pakistan)
- JazzCash (mobile wallet, Pakistan only)
- Easypaisa (mobile wallet, Pakistan only)
- Cash on Delivery (future, pilot phase)

**Step 5: Review & Confirm**
- Display all order details: items, shipping, billing, total
- Option to go back and edit
- Accept terms & conditions (checkbox)
- Submit order button

**Order Confirmation:**
- Instant on-screen confirmation with Order ID
- Email confirmation with receipt + tracking link
- SMS notification (optional, paid feature)

---

### 4.6 Payment Processing

**Feature ID:** F4.2  
**User Story:** As a customer, I want secure payment options that work in Pakistan and internationally.

**Requirements:**

**Stripe Integration:**
- Card payments (Visa, Mastercard, international)
- 3D Secure for fraud prevention
- Error handling: Display user-friendly messages for declined cards
- Webhook handling for payment confirmation

**JazzCash Integration:**
- Mobile wallet payments (Jazz account holders)
- Merchant account setup required
- Redirect flow: Crochet Dwell → JazzCash → Back to order confirmation
- Webhook listener for payment status

**Easypaisa Integration:**
- Similar to JazzCash
- Support for Easypaisa wallet & OTC (over-the-counter)

**Order Statuses:**
- Payment Pending → Paid → Processing → Shipped → Delivered

---

### 4.7 Order Management (Customer)

**Feature ID:** F5.1  
**User Story:** As a customer, I want to view my order history and track deliveries.

**Requirements:**
- "Orders" page showing all past orders
- Display: Order ID, Date, Status, Total, Item Count
- Order detail view with: items, shipping address, payment method, order timeline
- Delivery tracking: Real-time status updates with estimated delivery date
- Email notifications at key milestones (order confirmed, shipped, out for delivery, delivered)
- Option to reorder (add same items to cart)
- Download invoice as PDF

---

### 4.8 Delivery Tracking

**Feature ID:** F6.1  
**User Story:** As a customer, I want to track my package in real-time to know when it arrives.

**Requirements:**
- Tracking page accessible from order detail or via tracking link (no login required)
- Status timeline: Pending → Processing → Shipped → In Transit → Out for Delivery → Delivered
- Show estimated delivery date & actual delivery date
- Display last known location (if using courier API integration)
- Update frequency: Every 6-12 hours (or real-time via courier API)
- Notification: Email/SMS when status changes (SMS paid feature)

---

### 4.9 Review & Rating System

**Feature ID:** F7.1  
**User Story:** As a customer, I want to leave reviews and ratings for products after receiving them.

**Requirements:**

**Review Creation:**
- Available only for delivered orders (1 review per order)
- Rating: 1-5 stars (required)
- Title: Short text (required, max 100 chars)
- Content: Detailed feedback (optional, max 500 chars)
- Upload images: Up to 3 images per review
- Anonymous option: Post review as "Anonymous User" (optional)

**Review Display:**
- Show on product detail page: average rating, review count, distribution (1-5 stars)
- List reviews with: author name, rating, date, title, content, images, helpful count
- Sort reviews: Most Recent, Most Helpful, Highest Rating, Lowest Rating
- Pagination: 5 reviews per page

**Review Moderation (Admin):**
- Flagging: Mark reviews as inappropriate/spam
- Approval workflow: New reviews pending approval (optional)
- Delete reviews
- Respond to reviews with seller comments

---

### 4.10 Customer Inquiries

**Feature ID:** F8.1  
**User Story:** As a customer, I want to ask questions about products or orders.

**Requirements:**

**Contact Form:**
- Name, Email, Subject, Message fields
- Attached files: Optional (product images, order numbers)
- Category: Product Question, Order Question, General Feedback, Bug Report
- Priority auto-set based on category

**Inquiry Dashboard (Admin):**
- Inbox view: All inquiries with status filter (Open, In Progress, Resolved)
- Sort by: Date, Priority, Category
- Search inquiries by customer name/email/subject
- Quick reply: Canned responses or custom reply
- Assign to admin user (future)
- Mark as resolved/archive

**Customer Notification:**
- Email confirmation of inquiry receipt
- Email notification when inquiry is resolved with response

---

### 4.11 Admin Dashboard

**Feature ID:** A1.1  
**User Story:** As an admin, I want a dashboard showing business KPIs and quick actions.

**Requirements:**

**Dashboard Overview:**
- Key Metrics (KPIs):
  - Total Revenue (current month, YTD, all-time)
  - Orders Count (today, this week, this month)
  - Average Order Value
  - Conversion Rate
  - Top 3 Products by sales
  - Customer acquisition (new vs returning)
  
- Quick Actions:
  - View pending orders (unprocessed)
  - View new inquiries (unresolved)
  - View new reviews (unapproved)
  - Create new product
  - View recent activity feed

- Charts:
  - Revenue trend (line chart, last 30 days)
  - Orders by status (pie chart)
  - Category breakdown (bar chart)
  - Customer retention (cohort analysis, future)

---

### 4.12 Order Management (Admin)

**Feature ID:** A2.1  
**User Story:** As an admin, I want to manage orders from receipt to delivery.

**Requirements:**

**Orders List:**
- Table view: Order ID, Customer, Date, Status, Total, Actions
- Filter by: Status, Date Range, Customer, Payment Method
- Sort by: Date, Total, Status
- Bulk actions: Mark as shipped, export to CSV

**Order Detail Page:**
- Customer info: Name, Email, Phone, Address
- Items: Product, SKU, Quantity, Price, Subtotal
- Shipping: Address, Method, Cost
- Payment: Method, Amount, Transaction ID
- Order Timeline: Creation → Confirmation → Processing → Shipped → Delivered

**Admin Actions:**
- Update order status (manual)
- Print packing slip
- Generate shipping label (if courier integrated)
- Refund order (manual)
- Send notification to customer
- Add internal notes (not visible to customer)

---

### 4.13 Product Management (Admin)

**Feature ID:** A3.1  
**User Story:** As an admin, I want to create, edit, and manage product inventory.

**Requirements:**

**Product Form (Create/Edit):**
- Basic Info: Name, SKU, Category, Description, Price, Cost
- Images: Upload 4-6 images, set primary image, add alt text
- Inventory: Stock quantity, low stock alert threshold
- Details: Material, Dimensions, Weight, Care Instructions
- SEO: Meta title, meta description, slug
- Status: Active, Draft, Archived
- Tags: For filtering/recommendations

**Product List:**
- Table view: Image, Name, SKU, Category, Price, Stock, Status
- Filter by: Category, Status, Stock Level
- Search by name/SKU
- Bulk actions: Archive, Delete, Update Price, Update Stock
- Import products: CSV upload (future)

**Stock Management:**
- Decrease stock on order confirmation (automatic)
- Low stock alerts: Notify admin when <5 items
- Restock history: Track inventory changes

---

### 4.14 Delivery Status Management (Admin)

**Feature ID:** A4.1  
**User Story:** As an admin, I want to update delivery status and keep customers informed.

**Requirements:**

**Update Delivery Status:**
- Manual status updates: Pending → Processing → Shipped → In Transit → Out for Delivery → Delivered
- Add tracking number (from courier or manual)
- Add status notes (internal + visible to customer)
- Estimated delivery date: Auto-calculated or manual entry
- Actual delivery date: Set when marked delivered

**Courier Integration (Future):**
- Connect to TCS Pakistan, Leopards Courier for auto-updates
- Auto-update status based on tracking number
- Display courier tracking link in customer view

**Batch Updates:**
- Mark multiple orders as shipped in one action
- Generate shipping manifest for courier

---

### 4.15 Review Management (Admin)

**Feature ID:** A5.1  
**User Story:** As an admin, I want to moderate and respond to customer reviews.

**Requirements:**

**Review Dashboard:**
- List all reviews: Product, Author, Rating, Status (Approved, Pending, Rejected)
- Filter by: Product, Rating, Status, Date
- Search by product name/reviewer name

**Review Actions:**
- Approve/Reject reviews
- Delete reviews (with reason)
- Respond to reviews with seller comments
- Flag inappropriate reviews

**Review Analytics:**
- Average rating by product & category
- Rating distribution (1-5 stars)
- Review sentiment analysis (positive/negative, future with Claude API)

---

### 4.16 Analytics Dashboard (Admin)

**Feature ID:** A6.1  
**User Story:** As an admin, I want to understand sales trends and customer behavior.

**Requirements:**

**Sales Analytics:**
- Revenue: Daily, Weekly, Monthly, Annual breakdowns
- Orders: Count, average value, growth rate
- Best sellers: Top 5-10 products by quantity & revenue
- Categories: Sales breakdown by category
- Payment methods: Distribution of payment channels

**Customer Analytics:**
- Total customers: New vs Returning (monthly cohorts)
- Customer lifetime value: Average spend per customer
- Repeat purchase rate: % of customers making 2+ purchases
- Top customers: By spending, frequency

**Product Analytics:**
- Stock status: Which products are low/out of stock
- Performance: Each product's sales, reviews, rating
- Slow movers: Products with <5 sales/month

**Report Export:**
- Generate PDF/CSV reports
- Scheduled reports (daily/weekly digests, future)

---

## 5. USER FLOWS & INTERACTIONS

### 5.1 Customer Journey Map (See Separate Document)

### 5.2 Admin Journey Map (See Separate Document)

---

## 6. TECHNICAL REQUIREMENTS

### 6.1 Performance

- Page load time: <3 seconds (Lighthouse Core Web Vitals)
- Time to interactive: <5 seconds
- Images optimized: WebP with fallbacks, lazy loading
- Database query optimization: N+1 query elimination

### 6.2 Compatibility

- Browsers: Chrome, Firefox, Safari, Edge (latest 2 versions)
- Mobile: iOS 12+, Android 8+
- Responsive breakpoints: Mobile (320px), Tablet (768px), Desktop (1024px+)

### 6.3 Security

- HTTPS/SSL: All pages
- CSRF protection: Form tokens
- XSS prevention: Input sanitization
- SQL injection prevention: Parameterized queries (Supabase ORM)
- Rate limiting: API endpoints
- PCI DSS compliance: For payment handling (Stripe/JazzCash handle this)

### 6.4 Accessibility (WCAG 2.1 AA)

- Alt text on all images
- Semantic HTML (proper heading hierarchy)
- Color contrast: 4.5:1 for text
- Keyboard navigation: All interactive elements accessible via Tab
- Screen reader support: ARIA labels where needed

---

## 7. SUCCESS METRICS & KPIs

| Metric | Target | Measurement |
|--------|--------|-------------|
| Conversion Rate | 2-3% | (Orders / Visitors) × 100 |
| Cart Abandonment | <70% | (Carts Abandoned / Carts Created) × 100 |
| Average Order Value | PKR 4,000 | Total Revenue / Total Orders |
| Customer Retention | 20%+ | Returning Customers (Month 2-6) / Total Customers |
| Delivery Satisfaction | 90%+ | (Delivered On-time / Total Delivered) × 100 |
| Review Rating | 4.2+ stars | Average of all product ratings |
| Product Catalog | 50+ SKUs | Total unique products |
| Active Users | 500+ / month | Monthly active users |
| Mobile Traffic | 65%+ | Mobile Sessions / Total Sessions |
| Email Engagement | 25%+ | Email opens + clicks |

---

## 8. DEPENDENCIES & ASSUMPTIONS

### Assumptions
- Customers have internet access (broadband/mobile)
- Courier integration available (TCS, Leopards, or manual tracking)
- Payment gateway accounts available (Stripe, JazzCash, Easypaisa)
- Images & product content provided by business owner

### Dependencies
- Supabase availability (99.9% SLA)
- Stripe/JazzCash API uptime
- Courier API (if integrated)
- Email delivery service (for order confirmations)

---

## 9. ROLLOUT & LAUNCH PLAN

### Phase 1: MVP (Week 1-4)
- Database setup
- Core features: Catalog, Cart, Checkout, Stripe payment
- Basic admin dashboard

### Phase 2: Enhanced Features (Week 5-6)
- Delivery tracking
- Review system
- Customer inquiries
- Advanced analytics

### Phase 3: Launch & Optimization (Week 7-8)
- Testing & QA
- Marketing setup (email, SMS, social)
- Go-live

### Phase 4: Post-Launch (Week 9+)
- Monitor performance & collect feedback
- Bug fixes & optimization
- Feature enhancements (V1.1)

---

## 10. APPENDIX: GLOSSARY

- **SKU:** Stock Keeping Unit (unique product identifier)
- **COD:** Cash on Delivery
- **SLA:** Service Level Agreement
- **Webhook:** Automated callback for payment confirmation
- **Courier:** Delivery/logistics partner (TCS, Leopards, etc.)
- **N+1 Query:** Database performance issue (avoid)
- **Core Web Vitals:** Google's page speed metrics

---

**Document Owner:** Product Manager  
**Last Updated:** July 2026  
**Next Review:** August 2026
