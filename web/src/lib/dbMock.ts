import fs from 'fs';
import path from 'path';

const DB_FILE = path.join(process.cwd(), 'db.json');

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  longDescription: string;
  price: number;
  stockQuantity: number;
  sku: string;
  image: string;
  images: string[];
  category: string;
  rating: number;
  reviewsCount: number;
  material: string;
  dimensions: string;
  careInstructions: string;
  isActive: boolean;
  tags: string[];
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  street: string;
  city: string;
  postalCode: string;
  shippingMethod: string;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  subtotal: number;
  shippingCost: number;
  totalAmount: number;
  items: {
    productId: string;
    name: string;
    quantity: number;
    price: number;
    image: string;
  }[];
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  title: string;
  content: string;
  isApproved: boolean;
  createdAt: string;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  category: string;
  status: string;
  adminResponse?: string;
  createdAt: string;
}

const initialProducts: Product[] = [
  {
    id: 'prod-1',
    name: 'Hederment',
    slug: 'hederment',
    description: 'Handcrafted premium quality crochet headband. Warm, stylish, and perfect for any occasion.',
    longDescription: 'Add an artisan touch to your look with this intricately handcrafted crochet headband. Made from high-quality natural yarn for comfort and style.',
    price: 0.00,
    stockQuantity: 10,
    sku: 'CD-HB-HEDER',
    image: '/images/product_headband.png',
    images: ['/images/product_headband.png'],
    category: 'Headbands',
    rating: 4.8,
    reviewsCount: 24,
    material: '100% Organic Cotton',
    dimensions: 'One Size',
    careInstructions: 'Hand wash only',
    isActive: true,
    tags: ['headband', 'artisan', 'cotton', 'cozy']
  },
  {
    id: 'prod-2',
    name: 'Egrroches',
    slug: 'egrroches',
    description: 'Elegant handcrafted round crochet drop earrings.',
    longDescription: 'A beautiful pair of lightweight round crochet drop earrings featuring warm ochre and yellow tones. Crafted with precision for a unique boho-chic statement.',
    price: 15.50,
    stockQuantity: 15,
    sku: 'CD-ER-EGRRO',
    image: '/images/product_earrings.png',
    images: ['/images/product_earrings.png'],
    category: 'Jewelry',
    rating: 4.7,
    reviewsCount: 12,
    material: 'Mercerized Cotton & Brass hoops',
    dimensions: '2 inches',
    careInstructions: 'Keep away from water',
    isActive: true,
    tags: ['earrings', 'jewelry', 'boho', 'chic']
  },
  {
    id: 'prod-3',
    name: 'Barrettes',
    slug: 'barrettes',
    description: 'Handcrafted dark brown crochet bow hair clip.',
    longDescription: 'A classic brown crochet bow hair clip, double-stitched for durability. Elegant and charming accessory for styling your hair.',
    price: 110.00,
    stockQuantity: 8,
    sku: 'CD-HC-BARR',
    image: '/images/product_bow_clip.png',
    images: ['/images/product_bow_clip.png'],
    category: 'Accessories',
    rating: 4.9,
    reviewsCount: 18,
    material: 'Premium Acrylic Yarn & Steel clip',
    dimensions: '4 inches',
    careInstructions: 'Wipe with a damp cloth',
    isActive: true,
    tags: ['barrette', 'bow', 'clip', 'hair']
  }
];

const initialReviews: Review[] = [
  {
    id: 'rev-1',
    productId: 'prod-1',
    authorName: 'Amina K.',
    rating: 5,
    title: 'Absolutely beautiful!',
    content: 'The quality exceeded my expectations. I am buying another one! Excellent stitching.',
    isApproved: true,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'rev-2',
    productId: 'prod-2',
    authorName: 'Saad A.',
    rating: 5,
    title: 'Fast delivery & perfect packaging',
    content: 'Got this as a gift for my brother. He loves the warm fabric and fit.',
    isApproved: true,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  }
];

function getDb() {
  if (!fs.existsSync(DB_FILE)) {
    const defaultData = {
      products: initialProducts,
      orders: [],
      reviews: initialReviews,
      inquiries: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2));
    return defaultData;
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  } catch (e) {
    return { products: initialProducts, orders: [], reviews: initialReviews, inquiries: [] };
  }
}

function saveDb(data: any) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

export const dbMock = {
  getProducts: (): Product[] => getDb().products.filter((p: any) => p.isActive),
  getAllProductsAdmin: (): Product[] => getDb().products,
  getSimilarProducts: (excludeSlug: string, category: string, limit = 4): Product[] => {
    return getDb()
      .products.filter(
        (p: any) =>
          p.isActive &&
          p.slug !== excludeSlug &&
          p.category.toLowerCase() === category.toLowerCase()
      )
      .slice(0, limit);
  },
  getProductById: (id: string): Product | undefined => getDb().products.find((p: any) => p.id === id),
  getProductBySlug: (slug: string): Product | undefined => getDb().products.find((p: any) => p.slug === slug),
  createProduct: (product: Omit<Product, 'id' | 'rating' | 'reviewsCount'>): Product => {
    const db = getDb();
    const newProduct: Product = {
      ...product,
      id: `prod-${Date.now()}`,
      rating: 5.0,
      reviewsCount: 0
    };
    db.products.push(newProduct);
    saveDb(db);
    return newProduct;
  },
  updateProduct: (id: string, updatedFields: Partial<Product>): Product | undefined => {
    const db = getDb();
    const index = db.products.findIndex((p: any) => p.id === id);
    if (index === -1) return undefined;
    db.products[index] = { ...db.products[index], ...updatedFields };
    saveDb(db);
    return db.products[index];
  },
  deleteProduct: (id: string): boolean => {
    const db = getDb();
    const index = db.products.findIndex((p: any) => p.id === id);
    if (index === -1) return false;
    db.products[index].isActive = false; // Soft delete
    saveDb(db);
    return true;
  },

  getOrders: (): Order[] => getDb().orders,
  getOrderById: (id: string): Order | undefined => getDb().orders.find((o: any) => o.id === id),
  createOrder: (order: Omit<Order, 'id' | 'orderNumber' | 'status' | 'createdAt'>): Order => {
    const db = getDb();
    const newOrder: Order = {
      ...order,
      id: `ord-${Date.now()}`,
      orderNumber: `ORD-2026-${Math.floor(100000 + Math.random() * 900000)}`,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    db.orders.push(newOrder);
    saveDb(db);
    return newOrder;
  },
  updateOrderStatus: (id: string, status: string, paymentStatus?: string): Order | undefined => {
    const db = getDb();
    const index = db.orders.findIndex((o: any) => o.id === id);
    if (index === -1) return undefined;
    db.orders[index].status = status;
    if (paymentStatus) {
      db.orders[index].paymentStatus = paymentStatus;
    }
    saveDb(db);
    return db.orders[index];
  },

  getReviews: (productId?: string): Review[] => {
    const reviews = getDb().reviews;
    if (productId) return reviews.filter((r: any) => r.productId === productId);
    return reviews;
  },
  createReview: (review: Omit<Review, 'id' | 'createdAt' | 'isApproved'>): Review => {
    const db = getDb();
    const newReview: Review = {
      ...review,
      id: `rev-${Date.now()}`,
      isApproved: true, // Auto approved for convenience
      createdAt: new Date().toISOString()
    };
    db.reviews.push(newReview);
    
    // Update product rating
    const prodIndex = db.products.findIndex((p: any) => p.id === review.productId);
    if (prodIndex !== -1) {
      const prod = db.products[prodIndex];
      const prodReviews = db.reviews.filter((r: any) => r.productId === review.productId && r.isApproved);
      const totalRating = prodReviews.reduce((sum: number, r: any) => sum + r.rating, 0);
      prod.reviewsCount = prodReviews.length;
      prod.rating = prodReviews.length > 0 ? parseFloat((totalRating / prodReviews.length).toFixed(1)) : 5;
    }

    saveDb(db);
    return newReview;
  },
  approveReview: (id: string): boolean => {
    const db = getDb();
    const index = db.reviews.findIndex((r: any) => r.id === id);
    if (index === -1) return false;
    db.reviews[index].isApproved = true;
    saveDb(db);
    return true;
  },

  getInquiries: (): Inquiry[] => getDb().inquiries,
  createInquiry: (inquiry: Omit<Inquiry, 'id' | 'status' | 'createdAt'>): Inquiry => {
    const db = getDb();
    const newInquiry: Inquiry = {
      ...inquiry,
      id: `inq-${Date.now()}`,
      status: 'open',
      createdAt: new Date().toISOString()
    };
    db.inquiries.push(newInquiry);
    saveDb(db);
    return newInquiry;
  },
  respondToInquiry: (id: string, response: string): Inquiry | undefined => {
    const db = getDb();
    const index = db.inquiries.findIndex((i: any) => i.id === id);
    if (index === -1) return undefined;
    db.inquiries[index].adminResponse = response;
    db.inquiries[index].status = 'resolved';
    saveDb(db);
    return db.inquiries[index];
  }
};
