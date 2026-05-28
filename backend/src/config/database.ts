import mongoose from 'mongoose';
import { env } from './env';

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 3000;

export async function connectDatabase(): Promise<void> {
  let retries = 0;

  while (retries < MAX_RETRIES) {
    try {
      await mongoose.connect(env.MONGODB_URI, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });

      console.log('[MongoDB] Connected successfully');

      mongoose.connection.on('error', (err) => {
        console.error('[MongoDB] Connection error:', err.message);
      });

      mongoose.connection.on('disconnected', () => {
        console.warn('[MongoDB] Disconnected. Attempting to reconnect...');
      });

      mongoose.connection.on('reconnected', () => {
        console.log('[MongoDB] Reconnected successfully');
      });

      return;
    } catch (error) {
      retries++;
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error(
        `[MongoDB] Connection attempt ${retries}/${MAX_RETRIES} failed: ${errMsg}`
      );

      if (retries >= MAX_RETRIES) {
        throw new Error(
          `[MongoDB] Failed to connect after ${MAX_RETRIES} attempts`
        );
      }

      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
}

export async function disconnectDatabase(): Promise<void> {
  try {
    await mongoose.disconnect();
    console.log('[MongoDB] Disconnected gracefully');
  } catch (error) {
    const errMsg = error instanceof Error ? error.message : String(error);
    console.error('[MongoDB] Error during disconnect:', errMsg);
  }
}
