import { loadNodeEnvironment } from './env.js';

loadNodeEnvironment();

const [{ createApp }, { logger }, { createDataAccess }] = await Promise.all([
  import('./app.js'),
  import('./logger.js'),
  import('./db/index.js'),
]);

const dataAccess = await createDataAccess();

const port = Number(process.env.NODE_SERVER_PORT || 8081);
const server = createApp({ userStore: dataAccess.store, rbacStore: dataAccess.rbacStore }).listen(
  port,
  '0.0.0.0',
  () => {
    logger.info({ port }, 'Aurora Node server started');
  },
);

function shutdown(signal: string): void {
  logger.info({ signal }, 'Stopping Aurora Node server');
  server.close(async (error) => {
    try {
      if (error) {
        logger.error({ err: error }, 'Failed to close HTTP server');
        process.exitCode = 1;
      }
      await dataAccess.close();
    } catch (closeError) {
      logger.error({ err: closeError }, 'Failed to close data access');
      process.exitCode = 1;
    } finally {
      process.exit();
    }
  });
  setTimeout(() => {
    logger.error('Graceful shutdown timed out');
    process.exit(1);
  }, 10000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
