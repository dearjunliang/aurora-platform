import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'mysql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  dbCredentials: {
    url: process.env.NODE_DB_URL || 'mysql://aurora:aurora_dev_only@127.0.0.1:3306/aurora',
  },
});
