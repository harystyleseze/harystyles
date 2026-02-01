import { eq } from 'drizzle-orm';
import { db } from './index.js';
import { users } from './schema.js';
import { hashPassword } from '../lib/hash.js';

export async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME;

  if (!email || !password || !name) {
    console.log('Skipping admin seed: ADMIN_EMAIL, ADMIN_PASSWORD, or ADMIN_NAME not set.');
    return;
  }

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing.length > 0) {
    console.log('Admin user already exists, skipping seed.');
    return;
  }

  const passwordHash = await hashPassword(password);

  await db.insert(users).values({
    email,
    passwordHash,
    name,
  });

  console.log(`Admin user created: ${email}`);
}
