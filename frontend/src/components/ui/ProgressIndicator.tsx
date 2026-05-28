'use client';

import React from 'react';
import { CheckCircle2, Circle, Loader2 } from 'lucide-react';

export type GenerationStep = 'queued' | 'generating' | 'parsing' | 'completed' | 'failed';

interface ProgressIndicatorProps {
  currentStep: GenerationStep;
  error?: string;
}

export function ProgressIndicator({ currentStep, error }: ProgressIndicatorProps) {
  const steps = [
    { id: 'queued', label: 'In Queue', description: 'Waiting for available worker' },
    { id: 'generating', label: 'Generating Questions', description: 'Vertex AI is drafting the paper' },
    { id: 'parsing', label: 'Formatting Output', description: 'Structuring the final document' },
    { id: 'completed', label: 'Ready', description: 'Generation successful' },
  ];

  const getStepIndex = (step: GenerationStep) => {
    if (step === 'failed') return -1;
    return steps.findIndex((s) => s.id === step);
  };

  const currentIndex = getStepIndex(currentStep);

  if (currentStep === 'failed') {
    return (
      <div className="glass-card p-8 border-danger/30 bg-danger/5">
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-danger/20 flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-danger" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Generation Failed</h3>
          <p className="text-zinc-400">{error || 'An unexpected error occurred during generation.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card p-8">
      <h3 className="text-xl font-bold text-white mb-8 text-center">AI Generation Progress</h3>
      
      <div className="relative">
        {/* Connecting line */}
        <div className="absolute left-[23px] top-8 bottom-8 w-0.5 bg-white/10 z-0"></div>
        
        <div className="flex flex-col gap-8 relative z-10">
          {steps.map((step, index) => {
            const isCompleted = currentIndex > index || currentStep === 'completed';
            const isCurrent = currentIndex === index && currentStep !== 'completed';
            const isPending = currentIndex < index;

            return (
              <div key={step.id} className="flex items-start gap-6">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-500 bg-surface ${
                  isCompleted ? 'border-primary text-primary shadow-[0_0_15px_rgba(124,58,237,0.3)]' :
                  isCurrent ? 'border-accent text-accent shadow-[0_0_15px_rgba(59,130,246,0.3)]' :
                  'border-white/10 text-zinc-600'
                }`}>
                  {isCompleted ? (
                    <CheckCircle2 size={24} className="animate-in zoom-in duration-300" />
                  ) : isCurrent ? (
                    <Loader2 size={24} className="animate-spin" />
                  ) : (
                    <Circle size={20} />
                  )}
                </div>
                
                <div className="flex flex-col pt-2">
                  <span className={`text-lg font-semibold transition-colors ${
                    isCompleted || isCurrent ? 'text-white' : 'text-zinc-500'
                  }`}>
                    {step.label}
                  </span>
                  <span className={`text-sm transition-colors ${
                    isCurrent ? 'text-accent' : 'text-zinc-500'
                  }`}>
                    {step.description}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
