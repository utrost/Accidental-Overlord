import { execFileSync } from 'node:child_process';
import { defineConfig } from 'vite';

const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const revision = git('rev-parse', 'HEAD');
const sourceEpoch = Number(process.env.SOURCE_DATE_EPOCH || git('show', '-s', '--format=%ct', 'HEAD'));
const buildInfo = {
  revision,
  dirty: Boolean(git('status', '--porcelain')),
  sourceDate: new Date(sourceEpoch * 1000).toISOString(),
};

export default defineConfig({
  base: '/overlord/',
  server: { port: 5173 },
  define: { __BUILD_INFO__: JSON.stringify(buildInfo) },
  plugins: [{
    name: 'overlord-build-identity',
    transformIndexHtml() {
      return [{ tag: 'meta', attrs: { name: 'overlord-revision', content: revision }, injectTo: 'head' }];
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify(buildInfo, null, 2) + '\n' });
    },
  }],
});
