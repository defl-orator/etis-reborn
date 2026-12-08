import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';

const header = readFileSync(new URL('./src/userscript-header.txt', import.meta.url), 'utf8').trimEnd();

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,])\s*/g, '$1')
    .replace(/:\s+/g, ':')
    .replace(/;}/g, '}')
    .trim();
}

function textTemplate() {
  const PREFIX = '\0tpl:';
  return {
    name: 'text-template',
    enforce: 'pre',
    async resolveId(source, importer) {
      if (!source.endsWith('?tpl')) return null;
      const resolved = await this.resolve(source.slice(0, -4), importer, { skipSelf: true });
      return resolved ? PREFIX + resolved.id + '.js' : null;
    },
    load(id) {
      if (!id.startsWith(PREFIX)) return null;
      const file = id.slice(PREFIX.length, -3);
      this.addWatchFile(file);
      let raw = readFileSync(file, 'utf8');
      if (file.endsWith('.css')) raw = minifyCss(raw);
      const body = raw
        .replace(/\\/g, '\\\\')
        .replace(/`/g, '\\`')
        .replace(/\$\{/g, '\\${');
      return `export default \`${body}\`;`;
    },
  };
}

function userscriptBanner() {
  return {
    name: 'userscript-banner',
    generateBundle(_, bundle) {
      for (const chunk of Object.values(bundle)) {
        if (chunk.type === 'chunk') {
          chunk.code = header + '\n' + chunk.code;
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [textTemplate(), userscriptBanner()],
  build: {
    target: 'esnext',
    minify: 'esbuild',
    cssCodeSplit: false,
    copyPublicDir: false,
    outDir: 'dist',
    lib: {
      entry: 'src/main.js',
      formats: ['iife'],
      name: 'EtisReborn',
      fileName: () => 'etis.user.js',
    },
  },
});
