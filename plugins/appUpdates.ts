import { readFileSync } from 'fs';
import type { Plugin } from 'vite';

const UPDATES_FILE_NAME = 'app-updates.json';

export default function buildAppUpdatesPlugin(sourcePath: string): Plugin {
  return {
    name: 'app-updates',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split('?')[0] !== `/${UPDATES_FILE_NAME}`) {
          next();
          return;
        }

        res.setHeader('Content-Type', 'application/json');
        res.end(readFileSync(sourcePath, 'utf8'));
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: UPDATES_FILE_NAME, source: readFileSync(sourcePath, 'utf8') });
    },
  };
}
