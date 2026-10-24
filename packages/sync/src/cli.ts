import { syncContextFromEnv } from './env';
import { runSync } from './sync';

const mode = process.argv.includes('--full') ? 'full' : 'incremental';

runSync(syncContextFromEnv(), mode)
  .then((stats) => {
    console.log(JSON.stringify({ mode, ...stats }));
    process.exit(stats.errors > 0 ? 2 : 0);
  })
  .catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
