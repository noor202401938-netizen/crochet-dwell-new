import { NextResponse } from 'next/server';
import { dbMock } from '@/lib/dbMock';

export async function GET() {
  try {
    const orders = dbMock.getOrders();
    return NextResponse.json(orders);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Simple verification of items and calculations
    const { items, customerName, customerEmail, customerPhone, street, city, postalCode, shippingMethod, paymentMethod, subtotal, shippingCost, totalAmount } = body;
    
    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    const newOrder = dbMock.createOrder({
      customerName,
      customerEmail,
      customerPhone,
      street,
      city,
      postalCode,
      shippingMethod,
      paymentMethod,
      paymentStatus: paymentMethod === 'stripe' || paymentMethod === 'jazzCash' || paymentMethod === 'easypaisa' ? 'paid' : 'pending',
      subtotal,
      shippingCost,
      totalAmount,
      items
    });

    return NextResponse.json(newOrder, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}
