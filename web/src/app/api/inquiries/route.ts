import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin, getSession } from '@/lib/auth';
import {
  CreateInquirySchema,
  RespondInquirySchema,
  PaginationSchema,
  paginationMeta,
} from '@/lib/validation';
import { rateLimitApi } from '@/lib/rateLimit';
import { headers } from 'next/headers';

export async function GET(request: Request) {
  // Admin-only: list all inquiries
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const pagination = PaginationSchema.safeParse({
    page: searchParams.get('page'),
    limit: searchParams.get('limit'),
  });
  const { page, limit } = pagination.success
    ? pagination.data
    : { page: 1, limit: 20 };

  const statusFilter = searchParams.get('status');
  const where: Record<string, unknown> = {};
  if (statusFilter) where.status = statusFilter;

  const [dbInquiries, total] = await Promise.all([
    prisma.customerInquiry.findMany({
      where,
      include: { user: true },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.customerInquiry.count({ where }),
  ]);

  const inquiries = dbInquiries.map((inq: any) => ({
    id: inq.id,
    name: inq.user ? inq.user.fullName : 'Anonymous',
    email: inq.email,
    subject: inq.subject,
    message: inq.message,
    category: inq.category,
    status: inq.status,
    adminResponse: inq.adminResponse || null,
    createdAt: inq.createdAt.toISOString(),
  }));

  return NextResponse.json({
    data: inquiries,
    pagination: paginationMeta(total, { page, limit }),
  });
}

export async function POST(request: Request) {
  try {
    // Rate limit
    const headerStore = await headers();
    const ip = headerStore.get('x-forwarded-for') || 'unknown';
    const rl = rateLimitApi(ip);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = CreateInquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Link to existing user if logged in
    const session = await getSession();
    let userId: string | undefined;

    if (session) {
      userId = session.id;
    } else {
      // Try to find existing user by email, don't create ghost accounts
      const existing = await prisma.user.findUnique({
        where: { email: data.email },
      });
      if (existing) userId = existing.id;
    }

    const dbInquiry = await prisma.customerInquiry.create({
      data: {
        userId: userId || null,
        email: data.email,
        subject: data.subject,
        message: data.message,
        category: data.category,
        status: 'open',
      },
      include: { user: true },
    });

    return NextResponse.json(
      {
        id: dbInquiry.id,
        name: dbInquiry.user ? dbInquiry.user.fullName : data.name,
        email: dbInquiry.email,
        subject: dbInquiry.subject,
        message: dbInquiry.message,
        category: dbInquiry.category,
        status: dbInquiry.status,
        createdAt: dbInquiry.createdAt.toISOString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Inquiry creation error:', error);
    return NextResponse.json(
      { error: 'Failed to submit inquiry' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  // Admin-only
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = RespondInquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { id, adminResponse } = parsed.data;

    const updated = await prisma.customerInquiry.update({
      where: { id },
      data: {
        adminResponse,
        status: 'resolved',
        respondedById: auth.user.id,
        resolvedAt: new Date(),
        respondedAt: new Date(),
      },
      include: { user: true },
    });

    return NextResponse.json({
      id: updated.id,
      name: updated.user ? updated.user.fullName : 'Anonymous',
      email: updated.email,
      subject: updated.subject,
      message: updated.message,
      category: updated.category,
      status: updated.status,
      adminResponse: updated.adminResponse,
      createdAt: updated.createdAt.toISOString(),
    });
  } catch (error) {
    console.error('Inquiry response error:', error);
    return NextResponse.json(
      { error: 'Failed to respond to inquiry' },
      { status: 500 }
    );
  }
}
