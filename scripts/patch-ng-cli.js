#!/usr/bin/env node
/**
 * Post-install / pre-test patch for Node.js 17+ compatibility with
 * Angular 8 / Webpack 4.
 *
 *   webpack-dev-middleware util.js: guard every `req.headers.range`
 *   access against synthetic requests where req.headers is undefined.
 *   Karma + Angular CLI 8 on Node 17+ produces such requests when
 *   serving static assets (e.g. self-hosted .woff2/.ttf fonts added for
 *   the SRI mitigation), causing
 *     "TypeError: Cannot read properties of undefined (reading 'range')"
 *   and aborting karma-server mid-suite.
 *
 * Wired in package.json both as `postinstall` and `pretest` so the patch
 * is applied even if the CI pipeline runs `npm ci --ignore-scripts` and
 * then jumps straight to `npm run test`.
 *
 * Idempotent via a trailing marker. Non-fatal — failures only warn so
 * they never break `npm ci` in CI.
 */

const fs = require('fs');
const path = require('path');

const repoRoot = path.join(__dirname, '..');
const MARKER = '// PATCH_HEADERS_GUARD_APPLIED';

function patchWebpackDevMiddleware() {
  const utilPath = path.join(repoRoot, 'node_modules', 'webpack-dev-middleware', 'lib', 'util.js');

  if (!fs.existsSync(utilPath)) {
    console.log('[patch] webpack-dev-middleware/lib/util.js not found, skipping...');
    return;
  }

  try {
    const current = fs.readFileSync(utilPath, 'utf8');

    if (current.includes(MARKER)) {
      console.log('[patch] webpack-dev-middleware already patched');
      return;
    }

    // Replace every unguarded `req.headers.range` access with a guarded form.
    // Works for both `if (req.headers.range)` and `parseRange(..., req.headers.range)`
    // and anything else that may exist in this version of util.js.
    const patched = current.replace(
      /req\.headers\.range/g,
      '(req.headers && req.headers.range)'
    );

    if (patched === current) {
      console.warn('[patch] webpack-dev-middleware: no req.headers.range occurrences found; skipping');
      return;
    }

    const backupPath = utilPath + '.original';
    if (!fs.existsSync(backupPath)) {
      fs.writeFileSync(backupPath, current);
      console.log('[patch] Created backup: webpack-dev-middleware/lib/util.js.original');
    }

    const finalContent = patched + '\n' + MARKER + '\n';
    fs.writeFileSync(utilPath, finalContent);
    console.log('[patch] webpack-dev-middleware util.js patched (handleRangeHeaders guard)');
  } catch (error) {
    console.warn('[patch] Warning: could not patch webpack-dev-middleware:', error.message);
  }
}

patchWebpackDevMiddleware();

// Always exit 0 — patch failures must not break the build.
process.exit(0);
