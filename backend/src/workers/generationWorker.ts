import { Worker, Job } from 'bullmq';
import { getRedisClient } from '../config/redis';
import Assignment from '../models/Assignment';
import GeneratedPaper from '../models/GeneratedPaper';
import { buildPrompt } from '../services/promptBuilder';
import { generateContent } from '../services/aiService';
import { parsePaperResponse } from '../services/paperParser';
import { broadcastToAssignment } from '../websocket/wsHandler';
import { PaperGenerationJobData } from '../types';

let worker: Worker<PaperGenerationJobData> | null = null;

export function startGenerationWorker(): Worker<PaperGenerationJobData> {
  if (worker) {
    return worker;
  }

  const redis = getRedisClient();

  worker = new Worker<PaperGenerationJobData>(
    'paper-generation',
    async (job: Job<PaperGenerationJobData>) => {
      const { assignmentId } = job.data;

      console.log(
        `[Worker] Processing job ${job.id} for assignment ${assignmentId}`
      );

      // Step 1: Fetch assignment from MongoDB
      const assignment = await Assignment.findById(assignmentId);
      if (!assignment) {
        throw new Error(`Assignment not found: ${assignmentId}`);
      }

      // Update status to processing
      assignment.status = 'processing';
      await assignment.save();

      // Step 2: Broadcast generation_started
      broadcastToAssignment(assignmentId, {
        type: 'generation_started',
        assignmentId,
        timestamp: new Date().toISOString(),
      });

      // Step 3: Build the prompt
      const prompt = buildPrompt(assignment);
      console.log(`[Worker] Prompt built for assignment ${assignmentId}`);

      // Step 4: Broadcast progress - generating
      broadcastToAssignment(assignmentId, {
        type: 'generation_progress',
        assignmentId,
        step: 'Generating questions...',
        timestamp: new Date().toISOString(),
      });

      // Step 5: Call Gemini API
      const rawResponse = await generateContent(prompt);
      console.log(
        `[Worker] AI response received (${rawResponse.length} chars)`
      );

      // Step 6: Broadcast progress - parsing
      broadcastToAssignment(assignmentId, {
        type: 'generation_progress',
        assignmentId,
        step: 'Parsing response...',
        timestamp: new Date().toISOString(),
      });

      // Step 7: Parse the AI response
      const paperData = parsePaperResponse(rawResponse);

      // Step 8: Store GeneratedPaper in MongoDB
      const generatedPaper = new GeneratedPaper({
        assignmentId: assignment._id,
        title: paperData.title,
        subject: paperData.subject,
        duration: paperData.duration,
        totalMarks: paperData.totalMarks,
        sections: paperData.sections,
      });

      await generatedPaper.save();
      console.log(`[Worker] Paper saved: ${generatedPaper._id}`);

      // Step 9: Update assignment
      assignment.status = 'completed';
      assignment.generatedPaperId = generatedPaper._id;
      await assignment.save();

      // Step 10: Cache paper in Redis with 1 hour TTL
      try {
        const redisClient = getRedisClient();
        const cacheKey = `astratest:paper:${generatedPaper._id.toString()}`;
        await redisClient.set(
          cacheKey,
          JSON.stringify(generatedPaper.toJSON()),
          'EX',
          3600
        );
        console.log(`[Worker] Paper cached in Redis: ${cacheKey}`);
      } catch (cacheError) {
        console.warn(
          '[Worker] Failed to cache paper in Redis:',
          cacheError instanceof Error ? cacheError.message : String(cacheError)
        );
      }

      // Step 11: Broadcast generation_complete
      broadcastToAssignment(assignmentId, {
        type: 'generation_complete',
        assignmentId,
        paperId: generatedPaper._id.toString(),
        timestamp: new Date().toISOString(),
      });

      console.log(
        `[Worker] Job ${job.id} completed successfully for assignment ${assignmentId}`
      );

      return { paperId: generatedPaper._id.toString() };
    },
    {
      connection: redis.duplicate(),
      prefix: 'astratest:bull',
      concurrency: 3,
      limiter: {
        max: 5,
        duration: 60000,
      },
    }
  );

  worker.on('completed', (job: Job<PaperGenerationJobData>) => {
    console.log(`[Worker] Job ${job.id} completed`);
  });

  worker.on('failed', async (job: Job<PaperGenerationJobData> | undefined, error: Error) => {
    if (!job) {
      console.error('[Worker] Unknown job failed:', error.message);
      return;
    }

    const { assignmentId } = job.data;
    console.error(
      `[Worker] Job ${job.id} failed for assignment ${assignmentId}: ${error.message}`
    );

    // Update assignment status to failed
    try {
      await Assignment.findByIdAndUpdate(assignmentId, {
        status: 'failed',
      });
    } catch (updateError) {
      console.error('[Worker] Failed to update assignment status:', updateError);
    }

    // Broadcast failure
    broadcastToAssignment(assignmentId, {
      type: 'generation_failed',
      assignmentId,
      error: error.message,
      timestamp: new Date().toISOString(),
    });
  });

  worker.on('error', (error: Error) => {
    console.error('[Worker] Worker error:', error.message);
  });

  console.log('[Worker] Generation worker started');
  return worker;
}

export async function stopGenerationWorker(): Promise<void> {
  if (worker) {
    await worker.close();
    worker = null;
    console.log('[Worker] Generation worker stopped');
  }
}
