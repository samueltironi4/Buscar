import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function randomPrice(min: number, max: number): number {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

function randomVariation(basePrice: number, maxPct: number = 0.15): number {
  const factor = 1 + (Math.random() * maxPct * 2 - maxPct);
  return Math.round(basePrice * factor * 100) / 100;
}

async function main() {
  console.log('🌱 Seeding database...');

  // Clear existing data
  await prisma.priceHistory.deleteMany();
  await prisma.priceAlert.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.product.deleteMany();
  await prisma.store.deleteMany();

  // Create stores
  const stores = await Promise.all([
    prisma.store.create({
      data: {
        name: 'TechStore',
        logoUrl: 'https://ui-avatars.com/api/?name=TS&background=3b82f6&color=fff&size=64',
        baseUrl: 'https://techstore.example.com',
        affiliateParams: '?ref=comparapreco&utm_source=comparapreco',
      },
    }),
    prisma.store.create({
      data: {
        name: 'MegaShop',
        logoUrl: 'https://ui-avatars.com/api/?name=MS&background=ef4444&color=fff&size=64',
        baseUrl: 'https://megashop.example.com',
        affiliateParams: '?aff=comparapreco',
      },
    }),
    prisma.store.create({
      data: {
        name: 'SuperOfertas',
        logoUrl: 'https://ui-avatars.com/api/?name=SO&background=22c55e&color=fff&size=64',
        baseUrl: 'https://superofertas.example.com',
        affiliateParams: '?partner=comparapreco',
      },
    }),
  ]);

  // Define 15 real products
  const productsData = [
    {
      name: 'iPhone 15 Pro Max 256GB',
      brand: 'Apple',
      category: 'Smartphones',
      ean: '0194253397120',
      imageUrl: 'https://ui-avatars.com/api/?name=iPhone+15&background=1e293b&color=fff&size=256&format=png',
      specs: { tela: '6.7"', chip: 'A17 Pro', camera: '48MP', bateria: '4422mAh' },
      basePrice: 7999,
    },
    {
      name: 'Samsung Galaxy S24 Ultra 256GB',
      brand: 'Samsung',
      category: 'Smartphones',
      ean: '8806095363820',
      imageUrl: 'https://ui-avatars.com/api/?name=S24+Ultra&background=1e293b&color=fff&size=256&format=png',
      specs: { tela: '6.8"', chip: 'Snapdragon 8 Gen 3', camera: '200MP', bateria: '5000mAh' },
      basePrice: 7499,
    },
    {
      name: 'MacBook Air M3 15" 16GB 512GB',
      brand: 'Apple',
      category: 'Notebooks',
      ean: '0195949188954',
      imageUrl: 'https://ui-avatars.com/api/?name=MacBook+Air&background=374151&color=fff&size=256&format=png',
      specs: { tela: '15.3"', chip: 'Apple M3', ram: '16GB', ssd: '512GB' },
      basePrice: 12999,
    },
    {
      name: 'Dell Inspiron 15 i5-1335U 16GB 512GB',
      brand: 'Dell',
      category: 'Notebooks',
      ean: '7899992123456',
      imageUrl: 'https://ui-avatars.com/api/?name=Dell+Inspiron&background=374151&color=fff&size=256&format=png',
      specs: { tela: '15.6"', processador: 'Intel i5-1335U', ram: '16GB', ssd: '512GB' },
      basePrice: 3899,
    },
    {
      name: 'Sony WH-1000XM5 Preto',
      brand: 'Sony',
      category: 'Fones de Ouvido',
      ean: '4548736132351',
      imageUrl: 'https://ui-avatars.com/api/?name=WH1000XM5&background=6b7280&color=fff&size=256&format=png',
      specs: { tipo: 'Over-ear', anc: 'Sim', bluetooth: '5.3', bateria: '30h' },
      basePrice: 1899,
    },
    {
      name: 'AirPods Pro 2ª Geração USB-C',
      brand: 'Apple',
      category: 'Fones de Ouvido',
      ean: '0194253415336',
      imageUrl: 'https://ui-avatars.com/api/?name=AirPods+Pro&background=6b7280&color=fff&size=256&format=png',
      specs: { tipo: 'In-ear', anc: 'Sim', chip: 'H2', bateria: '6h (30h com case)' },
      basePrice: 1799,
    },
    {
      name: 'PlayStation 5 Slim 1TB',
      brand: 'Sony',
      category: 'Consoles',
      ean: '7119020175823',
      imageUrl: 'https://ui-avatars.com/api/?name=PS5+Slim&background=1e40af&color=fff&size=256&format=png',
      specs: { armazenamento: '1TB SSD', resolucao: '4K', hdmi: '2.1' },
      basePrice: 3699,
    },
    {
      name: 'Xbox Series X 1TB',
      brand: 'Microsoft',
      category: 'Consoles',
      ean: '8896630574',
      imageUrl: 'https://ui-avatars.com/api/?name=Xbox+X&background=16a34a&color=fff&size=256&format=png',
      specs: { armazenamento: '1TB SSD', resolucao: '4K', hdmi: '2.1' },
      basePrice: 3499,
    },
    {
      name: 'Samsung Smart TV 55" 4K Neo QLED QN55QN85B',
      brand: 'Samsung',
      category: 'TVs',
      ean: '7892509115209',
      imageUrl: 'https://ui-avatars.com/api/?name=TV+55&background=7c3aed&color=fff&size=256&format=png',
      specs: { tela: '55"', resolucao: '4K', painel: 'Neo QLED', hdmi: '4x HDMI 2.1' },
      basePrice: 4299,
    },
    {
      name: 'LG Smart TV 65" 4K OLED OLED65C3',
      brand: 'LG',
      category: 'TVs',
      ean: '7893489265889',
      imageUrl: 'https://ui-avatars.com/api/?name=TV+65&background=7c3aed&color=fff&size=256&format=png',
      specs: { tela: '65"', resolucao: '4K', painel: 'OLED evo', hdmi: '4x HDMI 2.1' },
      basePrice: 7499,
    },
    {
      name: 'iPad Air M2 11" 128GB Wi-Fi',
      brand: 'Apple',
      category: 'Tablets',
      ean: '0194253354727',
      imageUrl: 'https://ui-avatars.com/api/?name=iPad+Air&background=0ea5e9&color=fff&size=256&format=png',
      specs: { tela: '11"', chip: 'Apple M2', armazenamento: '128GB', conectividade: 'Wi-Fi 6E' },
      basePrice: 5499,
    },
    {
      name: 'Samsung Galaxy Tab S9 FE 128GB',
      brand: 'Samsung',
      category: 'Tablets',
      ean: '8806095106786',
      imageUrl: 'https://ui-avatars.com/api/?name=Tab+S9&background=0ea5e9&color=fff&size=256&format=png',
      specs: { tela: '10.9"', processador: 'Exynos 1380', armazenamento: '128GB', spen: 'Inclusa' },
      basePrice: 2499,
    },
    {
      name: 'Apple Watch Series 9 45mm GPS',
      brand: 'Apple',
      category: 'Smartwatches',
      ean: '0194253388791',
      imageUrl: 'https://ui-avatars.com/api/?name=Watch+9&background=dc2626&color=fff&size=256&format=png',
      specs: { tela: '45mm', chip: 'S9 SiP', sensores: 'SpO2, ECG, Temperatura', resistencia: 'WR50' },
      basePrice: 3299,
    },
    {
      name: 'JBL Charge 5 Bluetooth Preto',
      brand: 'JBL',
      category: 'Caixas de Som',
      ean: '6925281982378',
      imageUrl: 'https://ui-avatars.com/api/?name=JBL+5&background=f97316&color=fff&size=256&format=png',
      specs: { potencia: '40W', bateria: '20h', protecao: 'IP67', bluetooth: '5.1' },
      basePrice: 899,
    },
    {
      name: 'Logitech MX Master 3S Mouse Sem Fio',
      brand: 'Logitech',
      category: 'Periféricos',
      ean: '5099206103115',
      imageUrl: 'https://ui-avatars.com/api/?name=MX+3S&background=4b5563&color=fff&size=256&format=png',
      specs: { sensor: '8000 DPI', bateria: '70 dias', conexao: 'Bluetooth + USB-C', botoes: '7' },
      basePrice: 549,
    },
  ];

  // Create products and offers
  for (const pData of productsData) {
    const product = await prisma.product.create({
      data: {
        name: pData.name,
        slug: slugify(pData.name),
        ean: pData.ean,
        brand: pData.brand,
        category: pData.category,
        imageUrl: pData.imageUrl,
        specs: pData.specs,
      },
    });

    // Create offers for each store with price variations
    const storePriceMultipliers = [1.0, 1.05, 0.97]; // TechStore base, MegaShop +5%, SuperOfertas -3%
    
    for (let s = 0; s < stores.length; s++) {
      const store = stores[s];
      const currentPrice = Math.round(pData.basePrice * storePriceMultipliers[s] * 100) / 100;
      const originalPrice = Math.round(currentPrice * 1.15 * 100) / 100;
      const installmentValue = Math.round((currentPrice / 12) * 100) / 100;

      const offer = await prisma.offer.create({
        data: {
          productId: product.id,
          storeId: store.id,
          price: currentPrice,
          originalPrice: originalPrice,
          installments: `12x de R$ ${installmentValue.toFixed(2)}`,
          url: `${store.baseUrl}/produto/${product.slug}${store.affiliateParams}`,
          inStock: Math.random() > 0.1, // 90% chance in stock
        },
      });

      // Create 60 days of price history
      const now = new Date();
      const historyEntries = [];
      for (let d = 60; d >= 0; d--) {
        const date = new Date(now);
        date.setDate(date.getDate() - d);
        // Add some realistic price variation over time
        const variation = randomVariation(currentPrice, 0.12);
        historyEntries.push({
          offerId: offer.id,
          price: variation,
          recordedAt: date,
        });
      }

      await prisma.priceHistory.createMany({
        data: historyEntries,
      });
    }
  }

  const productCount = await prisma.product.count();
  const offerCount = await prisma.offer.count();
  const historyCount = await prisma.priceHistory.count();

  console.log(`✅ Seed complete!`);
  console.log(`   📦 ${productCount} products`);
  console.log(`   🏷️  ${offerCount} offers`);
  console.log(`   📈 ${historyCount} price history entries`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
