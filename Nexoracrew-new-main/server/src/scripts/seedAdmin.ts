import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { connectDatabase, disconnectDatabase, ensureSeededDefaults } from '../db/connect.js';
import { AdminUser } from '../models/AdminUser.js';

async function seedAdmin() {
  const email = (env.ADMIN_SEED_EMAIL || process.argv[2] || '').trim().toLowerCase();
  const password = env.ADMIN_SEED_PASSWORD || process.argv[3] || '';

  if (!email || password.length < 8) {
    console.error(
      'Usage: set ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD (>= 8 chars) in .env.local or pass as CLI args.'
    );
    process.exit(1);
  }

  await connectDatabase();
  await ensureSeededDefaults();

  const passwordHash = await bcrypt.hash(password, 12);
  await AdminUser.findOneAndUpdate(
    { email },
    { email, name: 'NexoraCrew Admin', passwordHash, role: 'admin' },
    { upsert: true, returnDocument: 'after' }
  );

  console.info(`Seeded admin account: ${email}`);
  await disconnectDatabase();
}

seedAdmin().catch(async (err) => {
  console.error('Admin seed failed:', err);
  await disconnectDatabase();
  process.exit(1);
});
