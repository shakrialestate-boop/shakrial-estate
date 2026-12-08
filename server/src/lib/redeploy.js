import { config } from '../config.js';

const DELAY = 30 * 1000;
let timer = null;

/**
 * The static site shows a content snapshot taken at build time. After an admin change,
 * call its Render deploy hook so the snapshot is rebuilt. Several edits in a row are
 * grouped into one deploy (30 s after the last one). No-op when the hook is not set.
 */
export function scheduleRedeploy() {
  if (!config.staticDeployHook) return;
  clearTimeout(timer);
  timer = setTimeout(async () => {
    timer = null;
    try {
      const response = await fetch(config.staticDeployHook, { method: 'POST', signal: AbortSignal.timeout(15_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      console.log('Static site redeploy requested.');
    } catch (error) {
      console.error(`Static site redeploy failed: ${error.message}`);
    }
  }, DELAY);
  timer.unref?.();
}

/** Express middleware: schedules a redeploy after any successful admin write. */
export function redeployOnWrite(req, res, next) {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    res.on('finish', () => {
      if (res.statusCode < 400) scheduleRedeploy();
    });
  }
  next();
}
