import { IAssignment } from '../types';

export function buildPrompt(assignment: IAssignment): string {
  const questionTypeDescriptions: Record<string, string> = {
    'multiple-choice': 'Multiple Choice Questions (MCQ) with 4 options (A, B, C, D) and one correct answer',
    'short-answer': 'Short Answer Questions requiring brief responses (1-3 sentences)',
    'long-answer': 'Long Answer / Essay Questions requiring detailed explanations (1-2 paragraphs)',
    'true-false': 'True/False Questions with a clear statement that is either true or false',
    'fill-in-the-blank': 'Fill in the Blank Questions with a sentence containing one or more blanks',
    'matching': 'Matching Questions that pair items from two columns',
  };

  const requestedTypes = assignment.questionTypes
    .map((type) => questionTypeDescriptions[type] || type)
    .join('\n  - ');

  const difficultyInstruction =
    assignment.difficulty === 'mixed'
      ? 'Use a MIX of easy, medium, and hard questions. Distribute them evenly across sections. Tag each question with its actual difficulty.'
      : `All questions should be "${assignment.difficulty}" difficulty level.`;

  const fileContext = assignment.uploadedFileText
    ? `\n\nREFERENCE MATERIAL (use this content to generate contextually relevant questions):\n---\n${assignment.uploadedFileText.substring(0, 8000)}\n---\n`
    : '';

  const additionalNotes = assignment.additionalInstructions
    ? `\n\nADDITIONAL INSTRUCTIONS FROM THE TEACHER:\n${assignment.additionalInstructions}`
    : '';

  const prompt = `You are an expert academic assessment creator. Generate a comprehensive question paper based on the following specifications.

ASSIGNMENT DETAILS:
- Title: ${assignment.title}
- Subject: ${assignment.subject}
- Grade Level: ${assignment.gradeLevel}
- Topics to Cover: ${assignment.topics && assignment.topics.length > 0 ? assignment.topics.join(', ') : 'All topics within the subject'}
- Total Number of Questions: ${assignment.numberOfQuestions}
- Total Marks: ${assignment.totalMarks}
- Difficulty: ${assignment.difficulty}

REQUIRED QUESTION TYPES:
  - ${requestedTypes}

DIFFICULTY DISTRIBUTION:
${difficultyInstruction}
${fileContext}${additionalNotes}

CRITICAL INSTRUCTIONS:
1. Generate questions totaling EXACTLY ${assignment.totalMarks} marks. You should aim for APPROXIMATELY ${assignment.numberOfQuestions} questions, but you MUST adjust the total number of questions as needed to ensure the marks per question are realistic.
2. Organize questions into logical sections based on question type.
3. Each section must have a clear title and instruction for students.
4. For multiple-choice questions, provide exactly 4 options labeled A, B, C, D. Mark the correct answer.
5. For true-false questions, the options should be [{"label":"A","text":"True","isCorrect":true/false},{"label":"B","text":"False","isCorrect":true/false}].
6. For short-answer, long-answer, fill-in-the-blank, and matching questions, do NOT include an "options" field.
7. Assign appropriate marks to each question based on difficulty and type. (e.g. MCQs, True/False, Fill in the blanks, and Matching should strictly be 1 mark per question. Short-answer should be 2-3 marks. Long-answer should be 4-5 marks or more).
8. Ensure questions are pedagogically sound, unambiguous, and grade-appropriate.
9. Calculate a reasonable exam duration based on the number and type of questions.
10. YOU MUST ONLY USE THE QUESTION TYPES LISTED IN "REQUIRED QUESTION TYPES". DO NOT GENERATE ANY OTHER QUESTION TYPES.
11. CRITICAL: If specific "Topics to Cover" are provided, EVERY single question generated MUST strictly relate to at least one of those specific topics. Do not generate broad questions about the subject that ignore these specific topics.

You MUST respond with ONLY valid JSON in the following exact structure. Do NOT include any text before or after the JSON. Do NOT wrap it in markdown code blocks.

{
  "title": "${assignment.title}",
  "subject": "${assignment.subject}",
  "duration": "<calculated duration, e.g. '90 minutes'>",
  "totalMarks": ${assignment.totalMarks},
  "sections": [
    {
      "title": "<Section Title, e.g. 'Section A: Multiple Choice Questions'>",
      "instruction": "<Clear instruction for students, e.g. 'Choose the correct answer from the options given below.'>",
      "questions": [
        {
          "questionNumber": 1,
          "text": "<The question text>",
          "type": "<MUST be exactly one of the requested types>",
          "difficulty": "<one of: easy, medium, hard>",
          "marks": <number>,
          "options": [
            {"label": "A", "text": "<option text>", "isCorrect": false},
            {"label": "B", "text": "<option text>", "isCorrect": true},
            {"label": "C", "text": "<option text>", "isCorrect": false},
            {"label": "D", "text": "<option text>", "isCorrect": false}
          ],
          "answer": "<The correct answer or model answer. Required for all questions.>",
          "rubric": "<Grading rubric or points breakdown. Required for short/long answer questions.>"
        }
      ]
    }
  ]
}

IMPORTANT RULES FOR THE JSON:
- "options" field is REQUIRED for "multiple-choice" and "true-false" question types.
- "options" field must be OMITTED for "short-answer", "long-answer", "fill-in-the-blank", and "matching" types.
- For "matching" questions, you MUST explicitly write out "Column A" and "Column B" with their respective items inside the "text" field itself, using newline characters \n. Example: "Match the following:\\n\\nColumn A:\\n1. Apple\\n2. Dog\\n\\nColumn B:\\nA. Animal\\nB. Fruit". Provide the correct pairings in the "answer" field.
- "answer" field is REQUIRED for EVERY question.
- "rubric" field is REQUIRED for "short-answer" and "long-answer" types. You MUST provide a DETAILED step-by-step grading rubric specifying exactly how marks should be distributed (e.g., "1 mark for definition, 2 marks for an example, 1 mark for correct formatting").
- Every question must have: questionNumber, text, type, difficulty, marks, answer.
- questionNumber must be sequential starting from 1 across all sections.
- The sum of all question marks must equal exactly ${assignment.totalMarks}.
- The total number of questions should be approximately ${assignment.numberOfQuestions}, but MUST be adjusted to make the marks mathematically possible.
- Use only valid JSON. No trailing commas, no comments.`;

  return prompt;
}
