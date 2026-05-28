import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

// If in production and passed a raw JSON string for credentials, write it to a temp file
// so the Google Cloud SDK can read it via GOOGLE_APPLICATION_CREDENTIALS
if (process.env.GOOGLE_CREDENTIALS_JSON) {
  const tempPath = path.join('/tmp', 'google-credentials.json');
  try {
    if (!fs.existsSync('/tmp')) fs.mkdirSync('/tmp');
    fs.writeFileSync(tempPath, process.env.GOOGLE_CREDENTIALS_JSON);
    process.env.GOOGLE_APPLICATION_CREDENTIALS = tempPath;
  } catch (error) {
    console.warn('Could not write GCP credentials temp file. Falling back to default auth.');
  }
}

interface EnvConfig {
  PORT: number;
  MONGODB_URI: string;
  REDIS_URL: string;
  GEMINI_API_KEY: string;
  NEXTAUTH_SECRET: string;
  CORS_ORIGIN: string;
  NODE_ENV: string;
  GOOGLE_CLOUD_PROJECT: string;
  GOOGLE_CLOUD_LOCATION: string;
}

function loadEnv(): EnvConfig {
  const requiredVars = ['MONGODB_URI', 'REDIS_URL', 'GEMINI_API_KEY', 'NEXTAUTH_SECRET'] as const;

  for (const varName of requiredVars) {
    if (!process.env[varName]) {
      throw new Error(`Missing required environment variable: ${varName}`);
    }
  }

  return {
    PORT: parseInt(process.env.PORT || '5000', 10),
    MONGODB_URI: process.env.MONGODB_URI!,
    REDIS_URL: process.env.REDIS_URL!,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY!,
    NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET!,
    CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
    NODE_ENV: process.env.NODE_ENV || 'development',
    GOOGLE_CLOUD_PROJECT: process.env.GOOGLE_CLOUD_PROJECT!,
    GOOGLE_CLOUD_LOCATION: process.env.GOOGLE_CLOUD_LOCATION!,
  };
}

export const env = loadEnv();
