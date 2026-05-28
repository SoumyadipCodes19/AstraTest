import { Queue } from 'bullmq';
import { getRedisClient } from '../config/redis';
import { PaperGenerationJobData } from '../types';

let generationQueue: Queue<PaperGenerationJobData> | null = null;

export function getGenerationQueue(): Queue<PaperGenerationJobData> {
  if (!generationQueue) {
    const redis = getRedisClient();
    generationQueue = new Queue<PaperGenerationJobData>('paper-generation', {
      connection: redis.duplicate(),
      prefix: 'astratest:bull',
      defaultJobOptions: {
        attempts: 2,
        backoff: {
          type: 'exponential',
          delay: 3000,
        },
        removeOnComplete: {
          age: 3600,
          count: 100,
        },
        removeOnFail: {
          age: 86400,
          count: 200,
        },
      },
    });

    console.log('[Queue] Paper generation queue created');
  }

  return generationQueue;
}

export async function addGenerationJob(
  assignmentId: string
): Promise<string> {
  const queue = getGenerationQueue();

  const job = await queue.add(
    'generate-paper',
    { assignmentId },
    {
      jobId: `gen-${assignmentId}-${Date.now()}`,
    }
  );

  console.log(`[Queue] Added generation job ${job.id} for assignment ${assignmentId}`);
  return job.id!;
}

export async function closeQueue(): Promise<void> {
  if (generationQueue) {
    await generationQueue.close();
    generationQueue = null;
    console.log('[Queue] Generation queue closed');
  }
}
