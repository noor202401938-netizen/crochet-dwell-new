import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import prisma from '@/lib/prisma';

// GET all addresses for current user
export async function GET() {
  const { user, error } = await requireAuth();
  if (error) return error;

  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ addresses });
}

// POST create a new address
export async function POST(req: Request) {
  const { user, error } = await requireAuth();
  if (error) return error;

  try {
    const body = await req.json();
    const { label, street, city, postalCode, country, phone, isDefaultShipping } = body;

    if (!street || !city || !postalCode) {
      return NextResponse.json({ error: 'Street, city, and postal code are required.' }, { status: 400 });
    }

    if (isDefaultShipping) {
      // Clear previous default shipping address
      await prisma.address.updateMany({
        where: { userId: user.id, isDefaultShipping: true },
        data: { isDefaultShipping: false },
      });
    }

    const newAddress = await prisma.address.create({
      data: {
        userId: user.id,
        label: label || 'Home',
        street: street.trim(),
        city: city.trim(),
        postalCode: postalCode.trim(),
        country: country || 'Pakistan',
        phone: phone ? phone.trim() : null,
        isDefaultShipping: Boolean(isDefaultShipping),
      },
    });

    return NextResponse.json({ address: newAddress });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to save address' }, { status: 500 });
  }
}

// DELETE an address by id query param or body
export async function DELETE(req: Request) {
  const { user, error } = await requireAuth();
  if (error) return error;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Address ID is required' }, { status: 400 });
    }

    await prisma.address.deleteMany({
      where: { id, userId: user.id },
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete address' }, { status: 500 });
  }
}
