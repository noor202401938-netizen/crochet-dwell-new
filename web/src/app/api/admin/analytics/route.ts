import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      include: {
        items: {
          include: {
            product: {
              include: {
                category: true
              }
            }
          }
        }
      }
    });

    const products = await prisma.product.findMany({
      include: {
        category: true
      }
    });

    const inquiries = await prisma.customerInquiry.findMany();

    const totalRevenue = orders
      .filter((o: any) => o.paymentStatus === 'completed' || o.paymentStatus === 'paid')
      .reduce((sum: number, o: any) => sum + Number(o.totalAmount), 0);

    const pendingOrdersCount = orders.filter((o: any) => o.status === 'pending').length;
    const completedOrdersCount = orders.filter((o: any) => o.status === 'delivered').length;

    const avgOrderValue = orders.length > 0 ? parseFloat((totalRevenue / orders.length).toFixed(2)) : 0;

    const categorySales: { [key: string]: number } = {};
    orders.forEach((o: any) => {
      o.items.forEach((item: any) => {
        const cat = item.product?.category?.name || 'Uncategorized';
        categorySales[cat] = (categorySales[cat] || 0) + Number(item.unitPrice) * item.quantity;
      });
    });

    const categoriesBreakdown = Object.keys(categorySales).map((name) => ({
      name,
      value: categorySales[name],
    }));

    const dailySales: { [key: string]: number } = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dailySales[dateStr] = 0;
    }

    orders.forEach((o: any) => {
      const dateStr = new Date(o.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (dateStr in dailySales) {
        dailySales[dateStr] += Number(o.totalAmount);
      }
    });

    const revenueTrend = Object.keys(dailySales).map((date) => ({
      date,
      revenue: dailySales[date],
    }));

    const openInquiriesCount = inquiries.filter((i: any) => i.status === 'open').length;

    const productSalesMap: { [key: string]: number } = {};
    orders.forEach((o: any) => {
      o.items.forEach((item: any) => {
        if (item.productId) {
          productSalesMap[item.productId] = (productSalesMap[item.productId] || 0) + item.quantity;
        }
      });
    });

    const topProducts = products
      .map((p: any) => ({
        id: p.id,
        name: p.name,
        price: Number(p.price),
        sales: productSalesMap[p.id] || 0
      }))
      .sort((a: any, b: any) => b.sales - a.sales)
      .slice(0, 3);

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
      topProducts
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}
