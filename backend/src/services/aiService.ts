import { VertexAI } from '@google-cloud/vertexai';
import { env } from '../config/env';

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 1000;

let _ai: any = null;
let _model: any = null;

function getModel() {
  if (!_ai || !_model) {
    _ai = new VertexAI({
      project: env.GOOGLE_CLOUD_PROJECT,
      location: env.GOOGLE_CLOUD_LOCATION,
    });
    _model = _ai.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        topK: 40,
        maxOutputTokens: 8192,
      },
    });
  }
  return _model;
}

export async function generateContent(prompt: string): Promise<string> {
  const model = getModel();

  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`[AI Service] Generation attempt ${attempt}/${MAX_RETRIES}`);

      const response = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
      });

      const text = response.response.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text || text.trim().length === 0) {
        throw new Error('Empty response received from Vertex AI');
      }

      console.log(`[AI Service] Generation successful on attempt ${attempt}`);
      return text;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.error(
        `[AI Service] Attempt ${attempt} failed: ${lastError.message}`
      );

      if (attempt < MAX_RETRIES) {
        const delay = BASE_DELAY_MS * Math.pow(2, attempt - 1);
        console.log(`[AI Service] Retrying in ${delay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw new Error(
    `[AI Service] All ${MAX_RETRIES} generation attempts failed. Last error: ${lastError?.message}`
  );
}
