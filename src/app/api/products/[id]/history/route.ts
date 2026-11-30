import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { searchParams } = new URL(request.url);
  const days = parseInt(searchParams.get('days') || '90');
  const since = new Date();
  since.setDate(since.getDate() - days);

  // Get all offers for this product
  const offers = await prisma.offer.findMany({
    where: { productId: params.id },
    include: {
      store: true,
      priceHistory: {
        where: { recordedAt: { gte: since } },
        orderBy: { recordedAt: 'asc' },
      },
    },
  });

  // Format data for chart
  const historyByStore = offers.map((offer) => ({
    store: offer.store.name,
    storeId: offer.storeId,
    currentPrice: offer.price,
    history: offer.priceHistory.map((h) => ({
      date: h.recordedAt.toISOString().split('T')[0],
      price: h.price,
    })),
  }));

  // Calculate min/max across all history
  const allPrices = offers.flatMap((o) => o.priceHistory.map((h) => h.price));
  const minPrice = allPrices.length > 0 ? Math.min(...allPrices) : 0;
  const maxPrice = allPrices.length > 0 ? Math.max(...allPrices) : 0;

  return NextResponse.json({
    historyByStore,
    minPrice,
    maxPrice,
    periodDays: days,
  });
}
