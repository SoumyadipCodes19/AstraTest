import { z } from 'zod';
import { GeneratedPaperData } from '../types';

const questionOptionSchema = z.object({
  label: z.string(),
  text: z.string(),
  isCorrect: z.boolean().optional(),
});

const questionSchema = z.object({
  questionNumber: z.number().int().positive(),
  text: z.string().min(1),
  type: z.enum([
    'multiple-choice',
    'short-answer',
    'long-answer',
    'true-false',
    'fill-in-the-blank',
    'matching',
  ]),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  marks: z.number().int().positive(),
  options: z.array(questionOptionSchema).optional(),
  answer: z.string().optional(),
  rubric: z.string().optional(),
});

const sectionSchema = z.object({
  title: z.string().min(1),
  instruction: z.string().min(1),
  questions: z.array(questionSchema).min(1),
});

const generatedPaperSchema = z.object({
  title: z.string().min(1),
  subject: z.string().min(1),
  duration: z.string().min(1),
  totalMarks: z.number().int().positive(),
  sections: z.array(sectionSchema).min(1),
});

function extractJsonFromText(text: string): string {
  // Find the first '{' and the last '}'
  const jsonStart = text.indexOf('{');
  const jsonEnd = text.lastIndexOf('}');

  if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
    return text.substring(jsonStart, jsonEnd + 1);
  }

  // Fallback to raw text
  return text.trim();
}

function attemptJsonRepair(jsonStr: string): string {
  let repaired = jsonStr;

  // Remove trailing commas before closing braces/brackets
  repaired = repaired.replace(/,\s*([}\]])/g, '$1');

  // Fix single quotes to double quotes (simple cases)
  repaired = repaired.replace(/'/g, '"');

  // Remove any control characters except newlines and tabs
  repaired = repaired.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '');

  // Fix missing commas between array elements (simple heuristic)
  repaired = repaired.replace(/}\s*{/g, '},{');

  // Remove BOM if present
  repaired = repaired.replace(/^\uFEFF/, '');

  return repaired;
}

export function parsePaperResponse(rawText: string): GeneratedPaperData {
  console.log('[Paper Parser] Extracting JSON from AI response...');

  const jsonStr = extractJsonFromText(rawText);

  // First attempt: parse directly
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonStr);
  } catch (firstError) {
    console.warn('[Paper Parser] Direct JSON parse failed, attempting repair...');

    // Second attempt: repair and parse
    const repaired = attemptJsonRepair(jsonStr);
    try {
      parsed = JSON.parse(repaired);
    } catch (secondError) {
      console.error('[Paper Parser] JSON repair also failed.');
      throw new Error(
        `Failed to parse AI response as JSON. ` +
          `Original error: ${firstError instanceof Error ? firstError.message : String(firstError)}. ` +
          `Repair error: ${secondError instanceof Error ? secondError.message : String(secondError)}.`
      );
    }
  }

  // Validate with Zod
  console.log('[Paper Parser] Validating paper structure with Zod...');
  const validationResult = generatedPaperSchema.safeParse(parsed);

  if (!validationResult.success) {
    const issues = validationResult.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    console.error('[Paper Parser] Validation errors:', issues);
    throw new Error(`Paper structure validation failed: ${issues}`);
  }

  const paper = validationResult.data;

  // Additional semantic validations
  const totalQuestions = paper.sections.reduce(
    (sum, section) => sum + section.questions.length,
    0
  );
  const totalMarks = paper.sections.reduce(
    (sum, section) =>
      sum + section.questions.reduce((qSum, q) => qSum + q.marks, 0),
    0
  );

  console.log(
    `[Paper Parser] Parsed successfully: ${totalQuestions} questions, ${totalMarks} total marks`
  );

  return paper as GeneratedPaperData;
}
