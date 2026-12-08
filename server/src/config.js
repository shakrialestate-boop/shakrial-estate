import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// server/.env, wherever the process is started from
dotenv.config({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.env') });

const env = process.env;
const isProduction = env.NODE_ENV === 'production';

export const config = {
  isProduction,
  isTest: env.NODE_ENV === 'test',
  port: Number(env.PORT) || 5000,
  mongoUri: env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shakrial',
  jwtSecret: env.JWT_SECRET || '',
  clientOrigins: (env.CLIENT_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean),
  trustProxy: env.TRUST_PROXY === '1',
  // Render deploy hook URL of the static site; called after admin edits to refresh its snapshot
  staticDeployHook: env.STATIC_DEPLOY_HOOK_URL || '',
  cloudinary: {
    cloudName: env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: env.CLOUDINARY_API_KEY || '',
    apiSecret: env.CLOUDINARY_API_SECRET || '',
    folder: env.CLOUDINARY_FOLDER || 'shakrial',
  },
};

config.useCloudinary = Boolean(config.cloudinary.cloudName && config.cloudinary.apiKey && config.cloudinary.apiSecret);

/** Stops start-up with a clear message instead of running insecurely. */
export function checkConfig() {
  const problems = [];
  if (config.jwtSecret.length < 32 || config.jwtSecret.startsWith('change-me')) {
    problems.push('JWT_SECRET must be a random string of at least 32 characters.');
  }
  if (isProduction && !config.useCloudinary) {
    problems.push('Cloudinary settings are required in production (CLOUDINARY_CLOUD_NAME, _API_KEY, _API_SECRET).');
  }
  if (problems.length) {
    console.error(`\nConfiguration problem:\n- ${problems.join('\n- ')}\nSee server/.env.example.\n`);
    process.exit(1);
  }
  if (!config.useCloudinary) console.warn('Cloudinary not configured: uploads are saved to server/uploads (development only).');
}
