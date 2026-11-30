// BismiLLAH — build wrapper (Next.js static export, CF Pages zero-worker).
// Writes public/app-config.js from the CF Pages env contract (API_BASE,
// SITE_BASE) BEFORE `next build`, then runs the build. Next's output:export
// writes the deployable bundle to out/ (this is the CF Pages publish dir).
// Env values live ONLY in the CF Pages deployment settings UI (never in repo).
import { writeFileSync, rmSync } from 'node:fs';
import { execSync } from 'node:child_process';

const apiBase = (process.env.API_BASE ?? '').replace(/\/+$/, '');
const siteBase = (process.env.SITE_BASE ?? process.env.PUBLIC_SITE_URL ?? '').replace(/\/+$/, '');
if (!apiBase) {
  console.error('[build-pages] API_BASE env is required (set it in CF Pages → Settings → Environment variables)');
  process.exit(1);
}
const src = `// Generated at build by scripts/build-pages.mjs — BismiLLAH. Values come from the CF Pages deployment settings UI.
window.__APP_CONFIG__ = { API_BASE: ${JSON.stringify(apiBase)}, SITE_BASE: ${JSON.stringify(siteBase)} };
`;
writeFileSync('public/app-config.js', src);
// Also expose as NEXT_PUBLIC_* so the client API layer has a build-time
// fallback in addition to the runtime window.__APP_CONFIG__ contract.
process.env.NEXT_PUBLIC_API_BASE = apiBase;
process.env.NEXT_PUBLIC_SITE_BASE = siteBase;
// Strip any previous export so out/ is always a clean snapshot.
rmSync('out', { recursive: true, force: true });
execSync('npx next build', { stdio: 'inherit' });
console.log('[build-pages] done — static export written to ./out (CF Pages publish directory). API_BASE=' + apiBase);
