/**
 * Injects BACKEND_URL env var into environment.prod.ts at Netlify build time.
 * Set BACKEND_URL in Netlify → Site configuration → Environment variables.
 * Example value: https://tailor-app-backend.onrender.com
 */
const fs = require('fs');
const path = require('path');

const envFile = path.join(__dirname, '../apps/frontend/src/environments/environment.prod.ts');
let content = fs.readFileSync(envFile, 'utf8');

const backendUrl = process.env.BACKEND_URL;
if (backendUrl) {
  content = content.replace(
    /export const baseURL = `[^`]+`/,
    `export const baseURL = \`${backendUrl.replace(/\/$/, '')}/api\``
  );
  fs.writeFileSync(envFile, content);
  console.log(`✅ Backend URL set to: ${backendUrl}/api`);
} else {
  console.warn('⚠️  BACKEND_URL env var not set — using existing value in environment.prod.ts');
}
