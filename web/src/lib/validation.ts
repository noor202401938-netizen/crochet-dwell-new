import { z } from 'zod';

/* ─── Shared ───────────────────────────────────────────────── */

const emailSchema = z.string().email('Invalid email address').max(255);
const phoneSchema = z
  .string()
  .regex(/^\+?[\d\s\-()]{7,20}$/, 'Invalid phone number')
  .optional()
  .or(z.literal(''));

/* ─── Auth ─────────────────────────────────────────────────── */

export const LoginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export const SignupSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: emailSchema,
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128),
});

/* ─── Products ─────────────────────────────────────────────── */

export const CreateProductSchema = z.object({
  name: z.string().min(1).max(200),
  slug: z.string().max(200).optional(),
  description: z.string().max(2000).optional().default(''),
  longDescription: z.string().max(10000).optional().default(''),
  price: z.number().positive('Price must be positive').max(1_000_000),
  stockQuantity: z.number().int().min(0).default(0),
  sku: z.string().max(50).optional(),
  material: z.string().max(200).optional().default(''),
  dimensions: z.string().max(200).optional().default(''),
  careInstructions: z.string().max(500).optional().default(''),
  tags: z.array(z.string().max(50)).max(20).optional().default([]),
  category: z.string().max(100).optional(),
  image: z.string().url().optional(),
  images: z.array(z.string().url()).max(10).optional(),
});

export const UpdateProductSchema = CreateProductSchema.partial().extend({
  isActive: z.boolean().optional(),
});

/* ─── Orders ───────────────────────────────────────────────── */

const OrderItemSchema = z.object({
  productId: z.string().min(1, 'Product ID or SKU is required'),
  quantity: z.number().int().min(1).max(100),
});

export const CreateOrderSchema = z.object({
  customerName: z.string().min(1).max(200),
  customerEmail: emailSchema,
  customerPhone: phoneSchema,
  street: z.string().min(1, 'Street is required').max(500),
  city: z.string().min(1, 'City is required').max(100),
  postalCode: z.string().min(1, 'Postal code is required').max(20),
  shippingMethod: z.enum(['Standard Delivery', 'Express Delivery']),
  items: z.array(OrderItemSchema).min(1, 'Cart cannot be empty').max(50),
});

export const UpdateOrderStatusSchema = z.object({
  status: z.enum([
    'pending',
    'confirmed',
    'processing',
    'shipped',
    'delivered',
    'cancelled',
  ]),
  paymentStatus: z
    .enum(['pending', 'completed', 'failed', 'refunded'])
    .optional(),
});

/* ─── Reviews ──────────────────────────────────────────────── */

export const CreateReviewSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
  rating: z.number().int().min(1).max(5),
  title: z.string().min(1).max(200),
  content: z.string().max(5000).optional().default(''),
});

/* ─── Inquiries ────────────────────────────────────────────── */

export const CreateInquirySchema = z.object({
  name: z.string().min(1).max(200),
  email: emailSchema,
  subject: z.string().min(1).max(300),
  message: z.string().min(1).max(5000),
  category: z.string().max(50).optional().default('general'),
});

export const RespondInquirySchema = z.object({
  id: z.string().uuid('Invalid inquiry ID'),
  adminResponse: z.string().min(1).max(5000),
});

/* ─── Pagination ───────────────────────────────────────────── */

export const PaginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type PaginationParams = z.infer<typeof PaginationSchema>;

export function paginationMeta(total: number, params: PaginationParams) {
  return {
    page: params.page,
    limit: params.limit,
    total,
    totalPages: Math.ceil(total / params.limit),
    hasNext: params.page * params.limit < total,
    hasPrev: params.page > 1,
  };
}
