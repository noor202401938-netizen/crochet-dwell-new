import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// Auth is handled by middleware.ts for /api/admin/** routes

export async function GET() {
  try {
    // ── KPIs via SQL aggregations (not in-memory) ────────
    const [
      orderStats,
      openInquiriesCount,
      categorySalesRaw,
      dailySalesRaw,
      topProductsRaw,
    ] = await Promise.all([
      // Order KPIs in a single aggregation
      prisma.order.aggregate({
        _count: { id: true },
        _sum: { totalAmount: true },
        where: {
          paymentStatus: { in: ['completed', 'paid'] },
        },
      }),

      // Open inquiries count
      prisma.customerInquiry.count({
        where: { status: 'open' },
      }),

      // Category sales breakdown via groupBy on OrderItem + Product
      prisma.$queryRaw<
        { category_name: string; total_sales: number }[]
      >`
        SELECT
          COALESCE(pc.name, 'Uncategorized') AS category_name,
          COALESCE(SUM(oi.subtotal), 0)::float AS total_sales
        FROM order_items oi
        LEFT JOIN products p ON oi.product_id = p.id
        LEFT JOIN product_categories pc ON p.category_id = pc.id
        GROUP BY pc.name
        ORDER BY total_sales DESC
      `,

      // Daily sales for last 7 days
      prisma.$queryRaw<
        { sale_date: string; daily_revenue: number }[]
      >`
        SELECT
          TO_CHAR(created_at, 'Mon DD') AS sale_date,
          COALESCE(SUM(total_amount), 0)::float AS daily_revenue
        FROM orders
        WHERE created_at >= NOW() - INTERVAL '7 days'
        GROUP BY TO_CHAR(created_at, 'Mon DD'), DATE(created_at)
        ORDER BY DATE(created_at) ASC
      `,

      // Top products by units sold
      prisma.$queryRaw<
        { product_id: string; product_name: string; price: number; total_sold: number }[]
      >`
        SELECT
          p.id AS product_id,
          p.name AS product_name,
          p.price::float AS price,
          COALESCE(SUM(oi.quantity), 0)::int AS total_sold
        FROM products p
        LEFT JOIN order_items oi ON oi.product_id = p.id
        GROUP BY p.id, p.name, p.price
        ORDER BY total_sold DESC
        LIMIT 5
      `,
    ]);

    const totalRevenue = Number(orderStats._sum.totalAmount) || 0;
    const ordersCount = orderStats._count.id || 0;
    const avgOrderValue =
      ordersCount > 0
        ? parseFloat((totalRevenue / ordersCount).toFixed(2))
        : 0;

    // Pending / completed counts
    const [pendingOrders, completedOrders] = await Promise.all([
      prisma.order.count({ where: { status: 'pending' } }),
      prisma.order.count({ where: { status: 'delivered' } }),
    ]);

    // ── Fill in missing days for chart ────────────────────
    const dayLabels: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dayLabels.push(
        d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      );
    }

    const dailySalesMap = new Map(
      dailySalesRaw.map((r: any) => [r.sale_date, r.daily_revenue])
    );
    const revenueTrend = dayLabels.map((date) => ({
      date,
      revenue: dailySalesMap.get(date) || 0,
    }));

    return NextResponse.json({
      kpis: {
        totalRevenue,
        ordersCount,
        avgOrderValue,
        pendingOrders,
        completedOrders,
        openInquiries: openInquiriesCount,
      },
      charts: {
        revenueTrend,
        categoriesBreakdown: categorySalesRaw.map((c: any) => ({
          name: c.category_name,
          value: c.total_sales,
        })),
      },
      topProducts: topProductsRaw.map((p: any) => ({
        id: p.product_id,
        name: p.product_name,
        price: p.price,
        sales: p.total_sold,
      })),
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
