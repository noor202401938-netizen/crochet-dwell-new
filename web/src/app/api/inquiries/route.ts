import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const dbInquiries = await prisma.customerInquiry.findMany({
      include: {
        user: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    const inquiries = dbInquiries.map((inq: any) => ({
      id: inq.id,
      name: inq.user ? inq.user.fullName : 'Anonymous',
      email: inq.email,
      subject: inq.subject,
      message: inq.message,
      category: inq.category,
      status: inq.status,
      adminResponse: inq.adminResponse || null,
      createdAt: inq.createdAt.toISOString()
    }));

    return NextResponse.json(inquiries);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch inquiries' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, subject, message, category } = body;
    
    if (!email || !subject || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        email,
        fullName: name || 'Anonymous'
      }
    });

    const dbInquiry = await prisma.customerInquiry.create({
      data: {
        userId: user.id,
        email,
        subject,
        message,
        category: category || 'general',
        status: 'open'
      },
      include: {
        user: true
      }
    });

    return NextResponse.json({
      id: dbInquiry.id,
      name: dbInquiry.user ? dbInquiry.user.fullName : 'Anonymous',
      email: dbInquiry.email,
      subject: dbInquiry.subject,
      message: dbInquiry.message,
      category: dbInquiry.category,
      status: dbInquiry.status,
      createdAt: dbInquiry.createdAt.toISOString()
    }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to submit inquiry' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, adminResponse } = body;
    
    if (!id || !adminResponse) {
      return NextResponse.json({ error: 'Missing id or response' }, { status: 400 });
    }

    const updated = await prisma.customerInquiry.update({
      where: { id },
      data: {
        adminResponse,
        status: 'resolved',
        resolvedAt: new Date(),
        respondedAt: new Date()
      },
      include: {
        user: true
      }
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
      createdAt: updated.createdAt.toISOString()
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to respond to inquiry' }, { status: 500 });
  }
}
