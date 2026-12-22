import { fileURLToPath } from 'node:url';
import { drizzle } from 'drizzle-orm/mysql2';
import { migrate } from 'drizzle-orm/mysql2/migrator';
import mysql from 'mysql2/promise';
import { requireNodeDbUrl } from './config.js';

export async function migrateDatabase(url: string): Promise<void> {
  const connectionString = requireNodeDbUrl(url);
  const connection = await mysql.createConnection({ uri: connectionString });
  try {
    await migrate(drizzle({ client: connection }), {
      migrationsFolder: fileURLToPath(new URL('../../drizzle', import.meta.url)),
    });
  } finally {
    await connection.end();
  }
}
