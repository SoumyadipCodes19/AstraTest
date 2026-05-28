'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ProgressIndicator, GenerationStep } from '@/components/ui/ProgressIndicator';
import { FileDown, FileText, Share2, Printer, CheckCircle2, AlertCircle } from 'lucide-react';
import { getAssignment, getPaper, deleteAssignment, regenerateAssignment } from '@/lib/api';

export default function ViewPaperPage() {
  const { id } = useParams();
  const router = useRouter();
  const [paper, setPaper] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAnswers, setShowAnswers] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const paperData = await getPaper(id as string);
      setPaper(paperData);
    } catch (err: any) {
      console.error('Failed to load paper:', err);
      setError('Failed to load the question paper. It may not exist or you may not have permission to view it.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !paper) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <Card variant="glass" className="p-10 text-center border-danger/20">
          <AlertCircle size={48} className="text-danger mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Paper Not Found</h2>
          <p className="text-zinc-400 mb-8">{error}</p>
          <Button onClick={() => router.push('/')}>Return to Dashboard</Button>
        </Card>
      </div>
    );
  }

  const handleDelete = async () => {
    if (!paper?.assignmentId) return;
    if (!confirm('Are you sure you want to delete this assignment and its generated paper?')) return;
    
    try {
      setIsDeleting(true);
      await deleteAssignment(paper.assignmentId);
      router.push('/');
    } catch (err) {
      alert('Failed to delete assignment');
      setIsDeleting(false);
    }
  };

  const handleRegenerate = async () => {
    if (!paper?.assignmentId) return;
    if (!confirm('This will delete the current paper and generate a new one. Proceed?')) return;
    
    try {
      setIsRegenerating(true);
      await regenerateAssignment(paper.assignmentId);
      router.push(`/generate/${paper.assignmentId}`);
    } catch (err) {
      alert('Failed to start regeneration');
      setIsRegenerating(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Top Action Bar */}
      <div className="sticky top-0 z-50 bg-background/80 backdrop-blur-md pb-4 pt-4 mb-4 border-b border-zinc-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-1">{paper.title}</h1>
          <div className="flex items-center gap-4 text-sm text-zinc-500 mt-1">
            <span className="flex items-center gap-1.5"><FileText size={14} /> {paper.subject}</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-500" /> Total Marks: {paper.totalMarks}</span>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <button 
            onClick={handleRegenerate} 
            disabled={isRegenerating}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-secondary text-foreground hover:bg-zinc-50 rounded-lg text-sm font-medium transition-colors"
          >
            {isRegenerating ? '...' : 'Regenerate'}
          </button>
          <button 
            onClick={handleDelete} 
            disabled={isDeleting}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-danger/30 text-danger hover:bg-danger/10 rounded-lg text-sm font-medium transition-colors"
          >
            {isDeleting ? '...' : 'Delete'}
          </button>

          <div className="w-[1px] h-6 bg-secondary hidden sm:block mx-1"></div>

          <button onClick={() => window.print()} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-secondary text-foreground hover:bg-zinc-50 rounded-lg text-sm font-medium transition-colors">
            <Printer size={16} /> Print
          </button>
          <button 
            onClick={() => setShowAnswers(!showAnswers)}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium transition-colors ${showAnswers ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' : 'border-secondary text-foreground hover:bg-zinc-50'}`}
          >
            <CheckCircle2 size={16} /> {showAnswers ? 'Hide Answers' : 'Show Answers'}
          </button>
          <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-medium transition-colors">
            <FileDown size={16} /> Export PDF
          </button>
        </div>
      </div>

      {/* Paper Content */}
      <div className="rounded-2xl shadow-sm border-2 border-primary/40 p-8 sm:p-12 md:p-16 bg-white text-black print:shadow-none print:border-none print:p-0 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-2 bg-primary"></div>
        <div ref={contentRef} className="max-w-3xl mx-auto">
          
          {/* Paper Header */}
          <div className="text-center border-b-2 border-black pb-8 mb-10">
            <h1 className="text-4xl font-bold uppercase tracking-tight mb-4">{paper.title}</h1>
            <div className="flex justify-center items-center gap-8 text-lg font-medium">
              <span>Subject: {paper.subject}</span>
              <span>Time: {paper.duration}</span>
              <span>Total Marks: {paper.totalMarks}</span>
            </div>
          </div>

          {/* Sections */}
          <div className="space-y-12">
            {paper.sections.map((section: any, sIdx: number) => (
              <div key={sIdx} className="section-container">
                <div className="bg-zinc-100 p-4 rounded-lg mb-6 border border-zinc-200">
                  <h2 className="text-xl font-bold flex justify-between items-center">
                    <span>{section.title}</span>
                  </h2>
                  <p className="text-zinc-600 italic mt-2">{section.instruction}</p>
                </div>

                <div className="space-y-8 pl-2">
                  {section.questions.map((q: any, qIdx: number) => (
                    <div key={qIdx} className="flex gap-4">
                      <div className="font-bold min-w-[24px]">Q{q.questionNumber}.</div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start gap-4">
                          <p 
                            className="font-medium text-lg leading-relaxed whitespace-pre-wrap hover:bg-zinc-100 p-1 rounded transition-colors outline-none focus:bg-white focus:ring-2 focus:ring-primary/50" 
                            contentEditable 
                            suppressContentEditableWarning
                          >
                            {q.text}
                          </p>
                          <span className="whitespace-nowrap font-bold text-zinc-500">[{q.marks} Marks]</span>
                        </div>
                        
                        {/* Options for MCQs */}
                        {q.options && q.options.length > 0 && (
                          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 pl-4">
                            {q.options.map((opt: any, oIdx: number) => (
                              <div key={oIdx} className={`flex items-start gap-3 p-2 rounded-md ${showAnswers && opt.isCorrect ? 'bg-emerald-100 text-emerald-800 font-bold border border-emerald-200' : ''}`}>
                                <span className="font-medium min-w-[20px]">({opt.label})</span>
                                <span>{opt.text}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Space for answers based on question type */}
                        {!showAnswers && q.type === 'short-answer' && (
                          <div className="mt-6 border-b border-dashed border-zinc-300 w-full h-8"></div>
                        )}
                        {!showAnswers && q.type === 'long-answer' && (
                          <div className="mt-6 space-y-8">
                            <div className="border-b border-dashed border-zinc-300 w-full"></div>
                            <div className="border-b border-dashed border-zinc-300 w-full"></div>
                            <div className="border-b border-dashed border-zinc-300 w-full"></div>
                          </div>
                        )}

                        {/* Answer Key / Rubric */}
                        {showAnswers && (q.answer || q.rubric) && (
                          <div className="mt-4 p-4 bg-primary/10 border border-primary/20 rounded-lg text-sm text-zinc-800">
                            {q.answer && <div className="mb-2 whitespace-pre-wrap"><span className="font-bold text-primary">Answer:</span> {q.answer}</div>}
                            {q.rubric && <div className="whitespace-pre-wrap"><span className="font-bold text-primary">Rubric:</span><br/>{q.rubric}</div>}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* End of paper */}
          <div className="mt-16 text-center font-bold text-zinc-400 uppercase tracking-widest">
            *** End of Paper ***
          </div>

        </div>
      </div>
    </div>
  );
}
