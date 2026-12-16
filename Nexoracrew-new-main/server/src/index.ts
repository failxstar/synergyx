import bcrypt from 'bcryptjs';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { connectDatabase, ensureSeededDefaults } from './db/connect.js';
import { AdminUser } from './models/AdminUser.js';

async function bootstrap() {
  if (env.isProd && env.configWarnings.length > 0) {
    throw new Error(env.configWarnings.join(' '));
  }

  await connectDatabase();
  await ensureSeededDefaults();

  // Optional dev/in-memory seed when ADMIN_SEED_EMAIL + ADMIN_SEED_PASSWORD are set
  if (env.ADMIN_SEED_EMAIL && env.ADMIN_SEED_PASSWORD) {
    const existing = await AdminUser.findOne({ email: env.ADMIN_SEED_EMAIL.toLowerCase() });
    if (!existing) {
      const passwordHash = await bcrypt.hash(env.ADMIN_SEED_PASSWORD, 12);
      await AdminUser.create({
        email: env.ADMIN_SEED_EMAIL.toLowerCase(),
        name: 'Studio Admin',
        passwordHash,
        role: 'admin',
      });
      console.info(`[Seed] Initialized admin user ${env.ADMIN_SEED_EMAIL}`);
    }
  }

  const app = createApp();
  app.listen(env.PORT, () => {
    console.info(`SynergyX API listening on http://127.0.0.1:${env.PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start SynergyX API:', err);
  process.exit(1);
});
