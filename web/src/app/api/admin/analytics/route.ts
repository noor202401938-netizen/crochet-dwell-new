import { NextResponse } from 'next/server';
import { dbMock } from '@/lib/dbMock';

export async function GET() {
  try {
    const orders = dbMock.getOrders();
    const products = dbMock.getProducts();
    const inquiries = dbMock.getInquiries();
    
    // Calculations
    const totalRevenue = orders
      .filter((o) => o.paymentStatus === 'paid')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    
    const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;
    const completedOrdersCount = orders.filter((o) => o.status === 'delivered').length;
    
    const avgOrderValue = orders.length > 0 ? parseFloat((totalRevenue / orders.length).toFixed(2)) : 0;
    
    // Category sales breakdown
    const categorySales: { [key: string]: number } = {};
    orders.forEach((o) => {
      o.items.forEach((item) => {
        const prod = products.find((p) => p.id === item.productId);
        const cat = prod?.category || 'Uncategorized';
        categorySales[cat] = (categorySales[cat] || 0) + item.price * item.quantity;
      });
    });

    const categoriesBreakdown = Object.keys(categorySales).map((name) => ({
      name,
      value: categorySales[name],
    }));

    // Weekly sales trend (past 7 days)
    const dailySales: { [key: string]: number } = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dailySales[dateStr] = 0;
    }

    orders.forEach((o) => {
      const dateStr = new Date(o.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (dateStr in dailySales) {
        dailySales[dateStr] += o.totalAmount;
      }
    });

    const revenueTrend = Object.keys(dailySales).map((date) => ({
      date,
      revenue: dailySales[date],
    }));

    // Inquiries summary
    const openInquiriesCount = inquiries.filter((i) => i.status === 'open').length;

    return NextResponse.json({
      kpis: {
        totalRevenue,
        ordersCount: orders.length,
        avgOrderValue,
        pendingOrders: pendingOrdersCount,
        completedOrders: completedOrdersCount,
        openInquiries: openInquiriesCount,
      },
      charts: {
        revenueTrend,
        categoriesBreakdown,
      },
      topProducts: products.slice(0, 3).map((p) => ({
        id: p.id,
        name: p.name,
        price: p.price,
        sales: 2, // Hardcoded placeholder sales count
      })),
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}
