import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession, requireAuth } from '@/lib/auth';

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function findOrder(id: string) {
  const isUuid = UUID_RE.test(id);
  return prisma.order.findFirst({
    where: {
      OR: [
        ...(isUuid ? [{ id }] : []),
        { orderNumber: id },
      ],
    },
    include: {
      items: true,
    },
  });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const order = await findOrder(id);
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Owner check
    if (!session.isAdmin && order.userId !== session.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const returnRequest = await prisma.returnRequest.findUnique({
      where: { orderId: order.id },
    });

    return NextResponse.json({ returnRequest });
  } catch (error) {
    console.error('Fetch return request error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch return request' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;
  const user = auth.user;

  try {
    const { id } = await params;
    const order = await findOrder(id);
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Owner check
    if (!user.isAdmin && order.userId !== user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // Must be delivered
    if (order.status.toLowerCase() !== 'delivered') {
      return NextResponse.json(
        { error: 'Returns can only be requested for delivered orders' },
        { status: 400 }
      );
    }

    // Check for existing return request
    const existing = await prisma.returnRequest.findUnique({
      where: { orderId: order.id },
    });
    if (existing) {
      return NextResponse.json(
        { error: 'A return request already exists for this order' },
        { status: 400 }
      );
    }

    // Validate body
    const body = await request.json();
    const { reason, explanation, items } = body;

    if (!reason || typeof reason !== 'string') {
      return NextResponse.json(
        { error: 'Reason is required' },
        { status: 400 }
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'At least one item must be selected for return' },
        { status: 400 }
      );
    }

    // Validate items against order items
    const orderItemsMap = new Map(order.items.map((i) => [i.productId, i]));
    const returnItemsToSave = [];

    for (const item of items) {
      const { productId, quantity } = item;
      if (!productId || typeof quantity !== 'number' || quantity <= 0) {
        return NextResponse.json(
          { error: 'Invalid items list format' },
          { status: 400 }
        );
      }

      const originalItem = orderItemsMap.get(productId);
      if (!originalItem) {
        return NextResponse.json(
          { error: `Product ID ${productId} is not part of this order` },
          { status: 400 }
        );
      }

      if (quantity > originalItem.quantity) {
        return NextResponse.json(
          { error: `Return quantity for product "${originalItem.productName}" exceeds original purchase quantity` },
          { status: 400 }
        );
      }

      returnItemsToSave.push({
        productId,
        productName: originalItem.productName,
        quantity,
        unitPrice: Number(originalItem.unitPrice),
      });
    }

    // Create return request
    const returnRequest = await prisma.returnRequest.create({
      data: {
        orderId: order.id,
        reason,
        explanation: explanation || null,
        items: returnItemsToSave,
      },
    });

    return NextResponse.json({ returnRequest }, { status: 201 });
  } catch (error: any) {
    console.error('Create return request error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to request return' },
      { status: 500 }
    );
  }
}
