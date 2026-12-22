import mysql from 'mysql2/promise';
import { logger } from '../logger.js';
import { MemoryRbacStore } from '../rbac/memory-rbac-store.js';
import { MysqlRbacStore } from '../rbac/mysql-rbac-store.js';
import type { RbacStore } from '../rbac/rbac-store.js';
import { MemoryUserStore } from '../repository/memory-user-store.js';
import type { UserStore } from '../repository/user-store.js';
import { requireNodeDbUrl } from './config.js';
import { migrateDatabase } from './migrate.js';
import { MysqlUserStore } from './mysql-user-store.js';

export interface DataAccess {
  store: UserStore;
  rbacStore: RbacStore;
  close: () => Promise<void>;
}

export async function createDataAccess(): Promise<DataAccess> {
  const driver = process.env.NODE_DATA_DRIVER || 'mysql';
  if (driver === 'memory') {
    logger.warn('Using in-memory users, roles, menus and sessions; data resets after restart');
    return {
      store: new MemoryUserStore(),
      rbacStore: new MemoryRbacStore(),
      close: async () => undefined,
    };
  }
  if (driver !== 'mysql') throw new Error(`Unsupported NODE_DATA_DRIVER: ${driver}`);
  const url = requireNodeDbUrl(process.env.NODE_DB_URL);

  if (process.env.NODE_DB_AUTO_MIGRATE !== 'false') await migrateDatabase(url);
  const pool = mysql.createPool({
    uri: url,
    waitForConnections: true,
    connectionLimit: 10,
    enableKeepAlive: true,
  });
  const store = new MysqlUserStore(pool);
  const rbacStore = new MysqlRbacStore(pool);
  try {
    await store.initialize();
    await rbacStore.initialize?.();
  } catch (error) {
    await pool.end();
    throw error;
  }
  return { store, rbacStore, close: async () => pool.end() };
}
