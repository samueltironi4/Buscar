/**
 * Price Collection Scheduler
 *
 * Runs the price collector on a configurable interval.
 * Default: every 6 hours.
 *
 * Usage:
 *   npx tsx src/workers/scheduler.ts
 *
 * In production, consider using:
 * - BullMQ with Redis for distributed job queues
 * - node-cron for simpler cron-based scheduling
 * - OS-level cron jobs
 */

import { runCollection } from './collector';

const INTERVAL_HOURS = parseInt(process.env.COLLECTION_INTERVAL_HOURS || '6');
const INTERVAL_MS = INTERVAL_HOURS * 60 * 60 * 1000;

async function main() {
  console.log('🚀 Price Collection Scheduler started');
  console.log(`⏰ Collection interval: every ${INTERVAL_HOURS} hours`);
  console.log(`📅 Next run: immediately\n`);

  // Run immediately on start
  await runCollection();

  // Schedule periodic runs
  setInterval(async () => {
    console.log(`\n⏰ Scheduled collection triggered`);
    await runCollection();
  }, INTERVAL_MS);
}

main().catch((e) => {
  console.error('Fatal scheduler error:', e);
  process.exit(1);
});
