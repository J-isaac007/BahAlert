// Shared firebase-admin setup for dev scripts. Admin SDK bypasses security rules.
import { readFileSync } from 'node:fs';
import { applicationDefault, cert, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getDatabase } from 'firebase-admin/database';

try {
  process.loadEnvFile('.env');
} catch {
  /* no .env — rely on real env vars */
}

const databaseURL = process.env.FIREBASE_DATABASE_URL;
if (!databaseURL) {
  console.error('Set FIREBASE_DATABASE_URL in .env (see .env.example)');
  process.exit(1);
}

const useEmulator = Boolean(process.env.FIREBASE_DATABASE_EMULATOR_HOST);
// Emulator: same project id as .firebaserc / the web app, or Auth users land in a project the site can't see
const projectId = process.env.GCLOUD_PROJECT || 'floodwatch-993ef';
// Load the key file itself (cert) rather than through applicationDefault(): with the key in hand, firebase-admin
// signs residents' sign-in tokens (createCustomToken) locally. applicationDefault() asks Google's IAM Credentials
// API to sign them instead, which fails with auth/insufficient-permission unless that API is turned on.
function credential() {
  const keyFile = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!keyFile) return applicationDefault();
  return cert(JSON.parse(readFileSync(keyFile, 'utf8')));
}
const app = initializeApp(useEmulator ? { databaseURL, projectId } : { credential: credential(), databaseURL });

export const db = getDatabase(app);
// Uses the Auth emulator when FIREBASE_AUTH_EMULATOR_HOST is set
export const auth = getAuth(app);
