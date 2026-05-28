import {
  Assignment,
  AssignmentFormData,
  GeneratedPaper,
} from '@/types';
import { getSession } from 'next-auth/react';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;

  const defaultHeaders: Record<string, string> = {};
  if (!(options.body instanceof FormData)) {
    defaultHeaders['Content-Type'] = 'application/json';
  }

  const session = await getSession();
  const token = (session as any)?.accessToken;
  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  });

  if (!res.ok) {
    let message = 'Something went wrong';
    try {
      const body = await res.json();
      message = body.message || body.error || message;
    } catch {
      /* ignore */
    }
    throw new ApiError(message, res.status);
  }

  let jsonResponse;
  try {
    jsonResponse = await res.json();
  } catch {
    jsonResponse = null; // some endpoints might return empty body
  }

  if (jsonResponse?.data) {
    return jsonResponse.data as T;
  }
  
  return jsonResponse as T;
}

/* ── Assignments ── */

export async function createAssignment(
  data: AssignmentFormData,
  file?: File | null
): Promise<Assignment> {
  const formData = new FormData();
  formData.append('title', data.title);
  formData.append('subject', data.subject);
  formData.append('gradeLevel', data.gradeLevel);
  if (data.dueDate) {
    formData.append('dueDate', data.dueDate);
  }
  formData.append('questionTypes', JSON.stringify(data.questionTypes));
  formData.append('numberOfQuestions', String(data.numberOfQuestions));
  formData.append('totalMarks', String(data.totalMarks));
  formData.append('difficulty', data.difficulty);
  if (data.topics && data.topics.length > 0) {
    formData.append('topics', JSON.stringify(data.topics));
  }
  formData.append('additionalInstructions', data.additionalInstructions);

  if (file) {
    formData.append('file', file);
  }

  return request<Assignment>('/assignments', {
    method: 'POST',
    body: formData,
  });
}

export async function getAssignments(): Promise<Assignment[]> {
  return request<Assignment[]>('/assignments');
}

export async function getAssignment(id: string): Promise<Assignment> {
  return request<Assignment>(`/assignments/${id}`);
}

export async function getPaper(id: string): Promise<GeneratedPaper> {
  return request<GeneratedPaper>(`/papers/${id}`);
}

export async function getPaperByAssignment(
  assignmentId: string
): Promise<GeneratedPaper> {
  return request<GeneratedPaper>(`/papers/by-assignment/${assignmentId}`);
}

export async function regenerateAssignment(id: string): Promise<Assignment> {
  return request<Assignment>(`/assignments/${id}/regenerate`, {
    method: 'POST',
  });
}

export async function syncUser(): Promise<any> {
  return request<any>('/users/sync', {
    method: 'POST',
  });
}

export async function deleteAssignment(id: string): Promise<void> {
  return request<void>(`/assignments/${id}`, { method: 'DELETE' });
}
