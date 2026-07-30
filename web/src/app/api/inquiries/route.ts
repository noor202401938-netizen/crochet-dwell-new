import { NextResponse } from 'next/server';
import { dbMock } from '@/lib/dbMock';

export async function GET() {
  try {
    const inquiries = dbMock.getInquiries();
    return NextResponse.json(inquiries);
  } catch (error) {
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

    const newInquiry = dbMock.createInquiry({
      name: name || 'Anonymous',
      email,
      subject,
      message,
      category: category || 'general'
    });

    return NextResponse.json(newInquiry, { status: 201 });
  } catch (error) {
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

    const updated = dbMock.respondToInquiry(id, adminResponse);
    if (!updated) {
      return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to respond to inquiry' }, { status: 500 });
  }
}
