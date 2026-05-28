import { create } from 'zustand';
import { WSMessage, GenerationProgressData } from '@/types';

interface WebSocketState {
  status: 'connecting' | 'connected' | 'disconnected';
  progress: { step: string; percentage: number } | null;
  generationComplete: boolean;
  generationFailed: boolean;
  errorMessage: string | null;
  paperId: string | null;

  setStatus: (status: 'connecting' | 'connected' | 'disconnected') => void;
  handleMessage: (message: WSMessage) => void;
  reset: () => void;
}

export const useWebSocketStore = create<WebSocketState>((set) => ({
  status: 'disconnected',
  progress: null,
  generationComplete: false,
  generationFailed: false,
  errorMessage: null,
  paperId: null,

  setStatus: (status) => set({ status }),

  handleMessage: (message: WSMessage) => {
    switch (message.type) {
      case 'generation_started':
        set({
          progress: { step: 'Analyzing Input', percentage: 10 },
          generationComplete: false,
          generationFailed: false,
          errorMessage: null,
        });
        break;
      case 'generation_progress': {
        const data = message.data as GenerationProgressData | undefined;
        if (data) {
          set({
            progress: { step: data.step, percentage: data.percentage },
          });
        }
        break;
      }
      case 'generation_complete': {
        const completeData = message.data as { paperId: string } | undefined;
        set({
          generationComplete: true,
          progress: { step: 'Complete', percentage: 100 },
          paperId: completeData?.paperId || null,
        });
        break;
      }
      case 'generation_failed': {
        const failData = message.data as { error: string } | undefined;
        set({
          generationFailed: true,
          errorMessage: failData?.error || 'Generation failed',
          progress: null,
        });
        break;
      }
    }
  },

  reset: () =>
    set({
      status: 'disconnected',
      progress: null,
      generationComplete: false,
      generationFailed: false,
      errorMessage: null,
      paperId: null,
    }),
}));
