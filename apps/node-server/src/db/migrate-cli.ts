import { requireNodeDbUrl } from './config.js';
import { loadNodeEnvironment } from '../env.js';
import { migrateDatabase } from './migrate.js';

loadNodeEnvironment();

const url = requireNodeDbUrl(process.env.NODE_DB_URL);
await migrateDatabase(url);
console.log('Node MySQL migrations applied');
