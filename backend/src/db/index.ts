import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';
import * as schema from './schema.js';

const connectionString = process.env.DATABASE_URL!;

// Connection for queries
const queryClient = postgres(connectionString);
export const db = drizzle(queryClient, { schema });

// Run migrations
export async function runMigrations() {
  const migrationClient = postgres(connectionString, { max: 1 });
  const migrationDb = drizzle(migrationClient);

  console.log('Running database migrations...');
  await migrate(migrationDb, { migrationsFolder: './src/db/migrations' });
  console.log('Migrations complete.');

  await migrationClient.end();
}
