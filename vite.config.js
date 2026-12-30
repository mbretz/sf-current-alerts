import path from 'node:path';
import { defineConfig } from 'vite';
import lwc from '@lwc/rollup-plugin';

const MODULES_DIR = path.resolve('src/modules');
const TEMPLATE_QUERY = '?lwc-template';
const EMPTY_CSS_ID = '\0lwc-empty-css';

// Vite's built-in `vite:build-html` plugin claims every id ending in `.html` and tries to
// parse it as an HTML entry. LWC component templates are `.html` files too, so tag them with
// a query to keep Vite's HTML handling away from them. The LWC plugin ignores unknown queries.
function lwcTemplateIds() {
  return {
    name: 'lwc-template-ids',
    enforce: 'pre',
    load(id) {
      if (id === EMPTY_CSS_ID) return 'export default undefined;';
      return null;
    },
    async resolveId(source, importer, options) {
      if (!importer) return null;

      // Implicit imports from a tagged template (./app.css, ./app.scoped.css) must resolve
      // as if the importer were the plain .html file, which is what the LWC plugin expects.
      if (importer.endsWith(TEMPLATE_QUERY)) {
        const resolved = await this.resolve(source, importer.slice(0, -TEMPLATE_QUERY.length), {
          ...options,
          skipSelf: true
        });
        // LWC's empty placeholder stylesheets end in `.css`, so Vite's CSS plugin would claim
        // them. Serve a virtual empty module instead. Components here use SLDS classes and
        // the global stylesheet only, so no per-component CSS files are needed.
        if (resolved && resolved.id.startsWith('@lwc/resources/')) return EMPTY_CSS_ID;
        return resolved;
      }

      if (source.startsWith('.') && source.endsWith('.html')) {
        const resolved = path.resolve(path.dirname(importer), source);
        if (resolved.startsWith(MODULES_DIR + path.sep)) return resolved + TEMPLATE_QUERY;
      }
      return null;
    }
  };
}

// GitHub Pages serves from /<repo>/, so the base path comes from the build env.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [
    lwcTemplateIds(),
    lwc({
      include: ['src/modules/**'],
      // Vite's dev server has no rollup `input`, so the plugin needs an explicit root.
      rootDir: '.',
      modules: [{ dir: 'src/modules' }]
    })
  ],
  build: {
    // SLDS ships pre-minified CSS that lightningcss can't re-parse (:nth-child(1of ...)).
    cssMinify: false
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'development')
  }
});
