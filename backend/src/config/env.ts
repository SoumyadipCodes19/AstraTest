import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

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
