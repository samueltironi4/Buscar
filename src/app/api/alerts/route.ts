import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, userEmail, targetPrice } = body;

    if (!productId || !userEmail || !targetPrice) {
      return NextResponse.json(
        { error: 'Campos obrigatórios: productId, userEmail, targetPrice' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userEmail)) {
      return NextResponse.json({ error: 'E-mail inválido' }, { status: 400 });
    }

    // Check product exists
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return NextResponse.json({ error: 'Produto não encontrado' }, { status: 404 });
    }

    // Check for existing active alert
    const existing = await prisma.priceAlert.findFirst({
      where: {
        productId,
        userEmail,
        active: true,
      },
    });

    if (existing) {
      // Update existing alert
      const updated = await prisma.priceAlert.update({
        where: { id: existing.id },
        data: { targetPrice: parseFloat(targetPrice) },
      });
      return NextResponse.json({ alert: updated, message: 'Alerta atualizado com sucesso!' });
    }

    // Create new alert
    const alert = await prisma.priceAlert.create({
      data: {
        productId,
        userEmail,
        targetPrice: parseFloat(targetPrice),
      },
    });

    return NextResponse.json({ alert, message: 'Alerta criado com sucesso!' }, { status: 201 });
  } catch (error) {
    console.error('Error creating price alert:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get('email');

  if (!email) {
    return NextResponse.json({ error: 'Email é obrigatório' }, { status: 400 });
  }

  const alerts = await prisma.priceAlert.findMany({
    where: { userEmail: email, active: true },
    include: { product: true },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(alerts);
}
