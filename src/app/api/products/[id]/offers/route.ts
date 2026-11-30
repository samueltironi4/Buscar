import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const offers = await prisma.offer.findMany({
    where: { productId: params.id },
    include: { store: true },
    orderBy: { price: 'asc' },
  });

  return NextResponse.json(offers);
}
