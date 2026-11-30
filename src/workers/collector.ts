/**
 * Price Collector — Orchestrator
 *
 * Runs all store connectors in parallel, normalizes results,
 * and updates the database (Offers + PriceHistory).
 * Also checks for active PriceAlerts that have been triggered.
 */

import { PrismaClient } from '@prisma/client';
import type { StoreConnector } from './connectors/base';
import { LojaAConnector } from './connectors/loja-a';
import { LojaBConnector } from './connectors/loja-b';
import { LojaCConnector } from './connectors/loja-c';

const prisma = new PrismaClient();

// Registry of all active connectors
const connectors: StoreConnector[] = [
  new LojaAConnector(),
  new LojaBConnector(),
  new LojaCConnector(),
];

export async function runCollection() {
  console.log(`\n🔄 Starting price collection at ${new Date().toISOString()}`);
  console.log(`📡 Active connectors: ${connectors.map((c) => c.storeName).join(', ')}`);

  let totalUpdated = 0;
  let totalAlerts = 0;

  for (const connector of connectors) {
    try {
      // Health check
      const healthy = await connector.healthCheck();
      if (!healthy) {
        console.warn(`⚠️ ${connector.storeName}: health check failed, skipping`);
        continue;
      }

      // Fetch all products from this store
      const products = await connector.fetchProducts();
      console.log(`✅ ${connector.storeName}: fetched ${products.length} products`);

      // Find the store in DB
      const store = await prisma.store.findFirst({
        where: { name: { contains: connector.storeName, mode: 'insensitive' } },
      });

      if (!store) {
        console.warn(`⚠️ ${connector.storeName}: store not found in DB`);
        continue;
      }

      // Match and update each product
      for (const scraped of products) {
        // Try to match by EAN first, then by name similarity
        let dbProduct = scraped.ean
          ? await prisma.product.findFirst({ where: { ean: scraped.ean } })
          : null;

        if (!dbProduct) {
          dbProduct = await prisma.product.findFirst({
            where: { name: { contains: scraped.name.substring(0, 20), mode: 'insensitive' } },
          });
        }

        if (!dbProduct) continue;

        // Upsert the offer
        const offer = await prisma.offer.upsert({
          where: {
            productId_storeId: {
              productId: dbProduct.id,
              storeId: store.id,
            },
          },
          update: {
            price: scraped.price,
            originalPrice: scraped.originalPrice || null,
            installments: scraped.installments || null,
            inStock: scraped.inStock,
            lastUpdatedAt: new Date(),
          },
          create: {
            productId: dbProduct.id,
            storeId: store.id,
            price: scraped.price,
            originalPrice: scraped.originalPrice || null,
            installments: scraped.installments || null,
            url: scraped.url,
            inStock: scraped.inStock,
          },
        });

        // Record price history
        await prisma.priceHistory.create({
          data: {
            offerId: offer.id,
            price: scraped.price,
          },
        });

        totalUpdated++;

        // Check price alerts
        const triggeredAlerts = await prisma.priceAlert.findMany({
          where: {
            productId: dbProduct.id,
            active: true,
            targetPrice: { gte: scraped.price },
          },
        });

        for (const alert of triggeredAlerts) {
          console.log(
            `🔔 Alert triggered! Product "${dbProduct.name}" at ${scraped.price} <= target ${alert.targetPrice} for ${alert.userEmail}`
          );
          // In production: send email notification here
          // For now, just log and deactivate
          await prisma.priceAlert.update({
            where: { id: alert.id },
            data: { active: false },
          });
          totalAlerts++;
        }
      }
    } catch (error) {
      console.error(`❌ ${connector.storeName}: collection failed`, error);
    }
  }

  console.log(`\n📊 Collection complete:`);
  console.log(`   Updated: ${totalUpdated} offers`);
  console.log(`   Alerts triggered: ${totalAlerts}`);
  console.log(`   Finished at ${new Date().toISOString()}\n`);

  return { totalUpdated, totalAlerts };
}

// Allow running directly
if (require.main === module) {
  runCollection()
    .then(() => process.exit(0))
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}
