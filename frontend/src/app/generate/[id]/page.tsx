'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ProgressIndicator, GenerationStep } from '@/components/ui/ProgressIndicator';
import { Button } from '@/components/ui/Button';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { getAssignment, regenerateAssignment } from '@/lib/api';

export default function GeneratePaperPage() {
  const { id } = useParams();
  const router = useRouter();
  
  const [step, setStep] = useState<GenerationStep>('queued');
  const [error, setError] = useState('');
  const [paperId, setPaperId] = useState('');
  const [assignment, setAssignment] = useState<any>(null);
  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    // Initial fetch to check status
    const checkStatus = async () => {
      try {
        const data = await getAssignment(id as string);
        setAssignment(data);
        
        if (data.status === 'completed' && data.generatedPaperId) {
          setStep('completed');
          setPaperId(data.generatedPaperId);
        } else if (data.status === 'failed') {
          setStep('failed');
          setError('The generation process failed previously.');
        } else if (data.status === 'processing') {
          setStep('generating');
        }
      } catch (err) {
        console.error('Failed to load assignment:', err);
      }
    };

    checkStatus();

    // Connect WebSocket
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:5000/ws';
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log('WebSocket connected');
      ws.send(JSON.stringify({
        type: 'subscribe',
        assignmentId: id
      }));
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        console.log('WebSocket message:', message);

        switch (message.type) {
          case 'generation_started':
            setStep('generating');
            break;
          case 'generation_progress':
            if (message.step?.toLowerCase().includes('parse') || message.step?.toLowerCase().includes('format')) {
              setStep('parsing');
            }
            break;
          case 'generation_complete':
            setStep('completed');
            if (message.paperId) {
              setPaperId(message.paperId);
            }
            break;
          case 'generation_failed':
            setStep('failed');
            setError(message.error || 'Unknown error occurred during generation');
            break;
        }
      } catch (err) {
        console.error('Failed to parse WebSocket message:', err);
      }
    };

    ws.onerror = (err) => {
      console.error('WebSocket error:', err);
    };

    return () => {
      ws.close();
    };
  }, [id]);

  const handleViewPaper = () => {
    if (paperId) {
      router.push(`/paper/${paperId}`);
    }
  };

  const handleRetry = async () => {
    try {
      setIsRetrying(true);
      setError('');
      setStep('queued');
      await regenerateAssignment(id as string);
    } catch (err: any) {
      setError(err.message || 'Failed to retry generation');
      setStep('failed');
    } finally {
      setIsRetrying(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-12 flex flex-col items-center justify-center min-h-[70vh] animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <div className="w-24 h-24 relative mb-8">
        <div className={`relative w-full h-full bg-surface rounded-full flex items-center justify-center border shadow-sm ${step === 'completed' ? 'border-emerald-500/30' : step === 'failed' ? 'border-danger/30' : 'border-primary/30'}`}>
          <Sparkles size={40} className={step === 'completed' ? 'text-emerald-500' : step === 'failed' ? 'text-danger' : 'text-primary animate-pulse'} />
        </div>
      </div>
      
      <h1 className="text-3xl font-bold text-foreground mb-4 text-center">
        {step === 'completed' ? 'Assessment Ready!' : 
         step === 'failed' ? 'Generation Failed' : 
         'Generating Your Assessment...'}
      </h1>
      
      <p className="text-base text-zinc-500 mb-12 text-center max-w-lg mx-auto">
        {step === 'completed' ? 'Vertex AI has successfully created and formatted your curriculum-aligned question paper.' : 
         step === 'failed' ? 'We encountered an error while communicating with the AI. Please try again.' : 
         'Vertex AI is currently drafting your question paper based on the curriculum parameters. This usually takes 15-30 seconds.'}
      </p>

      <div className="w-full max-w-xl mx-auto mb-12">
        <ProgressIndicator currentStep={step} error={error} />
      </div>

      {step === 'completed' && (
        <div className="animate-in zoom-in duration-500">
          <button onClick={handleViewPaper} className="bg-accent hover:bg-accent-hover text-white px-8 py-4 text-base font-medium rounded-full shadow-lg transition-colors">
            View Generated Paper
          </button>
        </div>
      )}

      {step === 'failed' && (
        <div className="flex gap-4 animate-in zoom-in duration-500">
          <button onClick={() => router.push('/')} className="flex items-center gap-2 px-6 py-2.5 rounded-full border border-secondary text-sm font-medium hover:bg-zinc-50 transition-colors">
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
          <button onClick={handleRetry} disabled={isRetrying} className="bg-accent hover:bg-accent-hover disabled:bg-zinc-400 text-white px-6 py-2.5 rounded-full text-sm font-medium transition-colors">
            {isRetrying ? 'Retrying...' : 'Retry Generation'}
          </button>
        </div>
      )}

    </div>
  );
}
