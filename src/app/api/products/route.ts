import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const brand = searchParams.get('brand') || '';
  const minPrice = parseFloat(searchParams.get('minPrice') || '0');
  const maxPrice = parseFloat(searchParams.get('maxPrice') || '999999');
  const store = searchParams.get('store') || '';
  const inStock = searchParams.get('inStock');
  const sort = searchParams.get('sort') || 'relevance';
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '12');
  const skip = (page - 1) * limit;

  // Build where clause
  const where: Prisma.ProductWhereInput = {};
  const conditions: Prisma.ProductWhereInput[] = [];

  if (q) {
    conditions.push({
      OR: [
        { name: { contains: q, mode: 'insensitive' } },
        { brand: { contains: q, mode: 'insensitive' } },
        { category: { contains: q, mode: 'insensitive' } },
        { ean: { contains: q, mode: 'insensitive' } },
      ],
    });
  }

  if (category) {
    conditions.push({ category: { equals: category, mode: 'insensitive' } });
  }

  if (brand) {
    conditions.push({ brand: { equals: brand, mode: 'insensitive' } });
  }

  // Price and store filters on offers
  const offerWhere: Prisma.OfferWhereInput = {};
  if (minPrice > 0) offerWhere.price = { ...((offerWhere.price as object) || {}), gte: minPrice };
  if (maxPrice < 999999) offerWhere.price = { ...((offerWhere.price as object) || {}), lte: maxPrice };
  if (store) offerWhere.store = { name: { equals: store, mode: 'insensitive' } };
  if (inStock === 'true') offerWhere.inStock = true;

  if (Object.keys(offerWhere).length > 0) {
    conditions.push({ offers: { some: offerWhere } });
  }

  if (conditions.length > 0) {
    where.AND = conditions;
  }

  // Build orderBy
  let orderBy: Prisma.ProductOrderByWithRelationInput = { name: 'asc' };
  if (sort === 'price_asc') {
    orderBy = { offers: { _count: 'asc' } };
  } else if (sort === 'price_desc') {
    orderBy = { offers: { _count: 'desc' } };
  }

  // Fetch products
  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        offers: {
          include: { store: true },
          orderBy: { price: 'asc' },
        },
        _count: { select: { offers: true } },
      },
      orderBy,
      skip,
      take: limit,
    }),
    prisma.product.count({ where }),
  ]);

  // Enrich with best price info
  const enrichedProducts = products.map((product) => {
    const inStockOffers = product.offers.filter((o) => o.inStock);
    const bestOffer = inStockOffers[0] || product.offers[0];
    return {
      ...product,
      bestPrice: bestOffer?.price || null,
      originalPrice: bestOffer?.originalPrice || null,
      discount: bestOffer?.originalPrice
        ? Math.round(((bestOffer.originalPrice - bestOffer.price) / bestOffer.originalPrice) * 100)
        : 0,
      storeCount: new Set(product.offers.map((o) => o.storeId)).size,
    };
  });

  // Sort by price if needed (post-fetch since Prisma can't sort by related field value)
  if (sort === 'price_asc') {
    enrichedProducts.sort((a, b) => (a.bestPrice || Infinity) - (b.bestPrice || Infinity));
  } else if (sort === 'price_desc') {
    enrichedProducts.sort((a, b) => (b.bestPrice || 0) - (a.bestPrice || 0));
  } else if (sort === 'discount') {
    enrichedProducts.sort((a, b) => (b.discount || 0) - (a.discount || 0));
  }

  // Get filter options
  const [categories, brands, stores, priceRange] = await Promise.all([
    prisma.product.findMany({ select: { category: true }, distinct: ['category'], orderBy: { category: 'asc' } }),
    prisma.product.findMany({ select: { brand: true }, distinct: ['brand'], orderBy: { brand: 'asc' } }),
    prisma.store.findMany({ orderBy: { name: 'asc' } }),
    prisma.offer.aggregate({ _min: { price: true }, _max: { price: true } }),
  ]);

  return NextResponse.json({
    products: enrichedProducts,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    filters: {
      categories: categories.map((c) => c.category),
      brands: brands.map((b) => b.brand),
      stores,
      priceRange: {
        min: priceRange._min.price || 0,
        max: priceRange._max.price || 99999,
      },
    },
  });
}
