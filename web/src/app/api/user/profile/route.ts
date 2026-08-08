import { NextResponse } from 'next/server';
import { requireAuth, setSessionCookie } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
  const { user, error } = await requireAuth();
  if (error) return error;

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      email: true,
      fullName: true,
      phone: true,
      avatarUrl: true,
      isAdmin: true,
      createdAt: true,
      addresses: {
        orderBy: { createdAt: 'desc' },
      },
      orders: {
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: {
          id: true,
          orderNumber: true,
          totalAmount: true,
          status: true,
          paymentStatus: true,
          reviewRequested: true,
          createdAt: true,
          items: {
            select: {
              id: true,
              productName: true,
              productImageUrl: true,
              quantity: true,
              unitPrice: true,
            },
          },
        },
      },
    },
  });

  if (!dbUser) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  return NextResponse.json({ user: dbUser });
}

export async function PUT(req: Request) {
  const { user, error } = await requireAuth();
  if (error) return error;

  try {
    const body = await req.json();
    const { fullName, phone } = body;

    if (!fullName || typeof fullName !== 'string' || !fullName.trim()) {
      return NextResponse.json({ error: 'Full name is required' }, { status: 450 });
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        fullName: fullName.trim(),
        phone: phone ? phone.trim() : null,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        avatarUrl: true,
        isAdmin: true,
      },
    });

    // Update JWT session cookie with new full name
    await setSessionCookie({
      id: updatedUser.id,
      email: updatedUser.email,
      fullName: updatedUser.fullName,
      isAdmin: updatedUser.isAdmin,
    });

    return NextResponse.json({ user: updatedUser });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update profile' }, { status: 500 });
  }
}
