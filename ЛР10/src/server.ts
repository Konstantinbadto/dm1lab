import { config } from './config';
import { pool, initializeDatabase } from './db';
import { createApp } from './app';

async function main() {
  await initializeDatabase();
  const app = createApp(pool);
  app.listen(config.port, () => console.log(`API listening on port ${config.port}`));
}
main().catch(err => { console.error(err); process.exit(1); });