'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createAssignment } from '@/lib/api';
import { UploadCloud, Plus, X, ArrowLeft, Loader2 } from 'lucide-react';

const QUESTION_TYPES = [
  { id: 'multiple-choice', label: 'Multiple Choice Questions' },
  { id: 'short-answer', label: 'Short Questions' },
  { id: 'long-answer', label: 'Long Answer / Essay' },
  { id: 'true-false', label: 'True / False' },
  { id: 'fill-in-the-blank', label: 'Fill in the Blanks' },
  { id: 'matching', label: 'Matching' }
];

interface QuestionRow {
  id: string;
  type: string;
  count: number | '';
  marks: number | '';
}

export default function CreateAssignmentPage() {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    title: 'New Assignment',
    subject: 'Computer Science',
    gradeLevel: 'High School',
    dueDate: '',
    additionalInstructions: ''
  });

  const [difficulty, setDifficulty] = useState('medium');
  const [topics, setTopics] = useState<string[]>([]);
  const [topicInput, setTopicInput] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const [questionRows, setQuestionRows] = useState<QuestionRow[]>([
    { id: '1', type: 'multiple-choice', count: 4, marks: 1 },
    { id: '2', type: 'short-answer', count: 3, marks: 2 }
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleAddTopic = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && topicInput.trim()) {
      e.preventDefault();
      if (!topics.includes(topicInput.trim())) {
        setTopics([...topics, topicInput.trim()]);
      }
      setTopicInput('');
    }
  };

  const removeTopic = (topicToRemove: string) => {
    setTopics(topics.filter(t => t !== topicToRemove));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const totalQuestions = questionRows.reduce((sum, row) => sum + (Number(row.count) || 0), 0);
  const totalMarks = questionRows.reduce((sum, row) => sum + ((Number(row.count) || 0) * (Number(row.marks) || 0)), 0);

  const addRow = () => {
    setQuestionRows([...questionRows, { id: Math.random().toString(), type: 'multiple-choice', count: 1, marks: 1 }]);
  };

  const removeRow = (id: string) => {
    if (questionRows.length > 1) {
      setQuestionRows(questionRows.filter(r => r.id !== id));
    }
  };

  const updateRow = (id: string, field: keyof QuestionRow, value: any) => {
    setQuestionRows(questionRows.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.subject) {
      setError('Please provide a title and subject.');
      return;
    }

    if (totalQuestions === 0 || totalMarks === 0) {
      setError('Please add at least one question type with valid counts and marks.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');
      
      const uniqueTypes = Array.from(new Set(questionRows.map(r => r.type)));
      
      // Build detailed breakdown for Vertex AI
      let breakdown = 'STRICT MARKING AND QUESTION COUNT BREAKDOWN:\n';
      questionRows.forEach(row => {
        const typeLabel = QUESTION_TYPES.find(t => t.id === row.type)?.label || row.type;
        breakdown += `- Generate EXACTLY ${row.count} ${typeLabel}. Each must be worth exactly ${row.marks} marks.\n`;
      });
      breakdown += `The total number of questions must be exactly ${totalQuestions}.\n`;
      
      const finalInstructions = formData.additionalInstructions 
        ? `${formData.additionalInstructions}\n\n${breakdown}`
        : breakdown;

      // Make sure we capture any un-entered topic text
      const finalTopics = [...topics];
      if (topicInput.trim() && !finalTopics.includes(topicInput.trim())) {
        finalTopics.push(topicInput.trim());
      }

      const payload = {
        title: formData.title,
        subject: formData.subject,
        gradeLevel: formData.gradeLevel,
        difficulty: difficulty as any,
        totalMarks: totalMarks,
        numberOfQuestions: totalQuestions,
        dueDate: formData.dueDate || undefined,
        topics: finalTopics,
        questionTypes: uniqueTypes,
        additionalInstructions: finalInstructions
      };

      const result = await createAssignment(payload, file);
      router.push(`/generate/${(result as any)._id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to create assignment');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-1">Create Assignment</h1>
        <p className="text-sm text-zinc-500">Set up a new assignment for your students</p>
      </div>

      {error && (
        <div className="bg-danger/10 border border-danger/20 text-danger p-4 rounded-xl mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-surface border border-secondary rounded-2xl p-8 shadow-sm">
        
        <h2 className="text-lg font-bold text-foreground mb-1">Assignment Details</h2>
        <p className="text-sm text-zinc-500 mb-6">Basic information about your assignment</p>

        {/* Basic Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Title</label>
            <input 
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({...formData, title: e.target.value})}
              placeholder="e.g. Midterm Physics Exam"
              className="w-full bg-white border border-secondary rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Subject</label>
            <input 
              type="text"
              value={formData.subject}
              onChange={(e) => setFormData({...formData, subject: e.target.value})}
              placeholder="e.g. Quantum Mechanics"
              className="w-full bg-white border border-secondary rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Grade Level</label>
            <div className="relative">
              <select 
                value={formData.gradeLevel}
                onChange={(e) => setFormData({...formData, gradeLevel: e.target.value})}
                className="w-full appearance-none bg-white border border-secondary rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary"
              >
                <option value="Middle School">Middle School</option>
                <option value="High School">High School</option>
                <option value="College">College</option>
                <option value="University">University</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400">▼</div>
            </div>
          </div>
        </div>

        {/* Upload Box */}
        <div className="border-2 border-dashed border-secondary rounded-xl p-10 flex flex-col items-center justify-center mb-8 bg-zinc-50 hover:bg-zinc-100 transition-colors cursor-pointer group relative">
          <input 
            type="file" 
            onChange={handleFileChange}
            accept=".pdf,.txt"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-4 text-zinc-400 group-hover:text-primary transition-colors">
            <UploadCloud size={24} />
          </div>
          <p className="text-sm font-medium text-foreground mb-1">
            {file ? file.name : "Choose a file or drag & drop it here"}
          </p>
          <p className="text-xs text-zinc-500 mb-4">PDF, TXT up to 50MB</p>
          <button type="button" className="px-4 py-2 bg-white border border-secondary rounded-lg text-sm font-medium hover:border-primary transition-colors pointer-events-none">
            Browse Files
          </button>
          <p className="text-xs text-zinc-400 mt-6">Upload syllabus or context documents for the AI</p>
        </div>

        {/* Difficulty Segmented Control */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-foreground mb-2">Difficulty Level</label>
          <div className="flex bg-zinc-100 p-1 rounded-lg w-full max-w-md">
            {['easy', 'medium', 'hard'].map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setDifficulty(level)}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all capitalize ${
                  difficulty === level 
                    ? 'bg-white text-foreground shadow-sm' 
                    : 'text-zinc-500 hover:text-foreground'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* Topics Tag Input */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-foreground mb-2">Specific Topics (Press Enter to add)</label>
          <div className="min-h-[46px] bg-white border border-secondary rounded-lg px-3 py-2 flex flex-wrap gap-2 focus-within:border-primary transition-colors">
            {topics.map(topic => (
              <span key={topic} className="flex items-center gap-1.5 bg-primary/10 text-primary text-xs font-medium px-2.5 py-1 rounded-full">
                {topic}
                <button type="button" onClick={() => removeTopic(topic)} className="hover:text-primary-hover focus:outline-none">
                  <X size={12} />
                </button>
              </span>
            ))}
            <input
              type="text"
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              onKeyDown={handleAddTopic}
              placeholder={topics.length === 0 ? "e.g. Binary Trees, React Hooks, Thermodynamics" : ""}
              className="flex-1 min-w-[150px] bg-transparent text-sm text-foreground focus:outline-none"
            />
          </div>
        </div>

        {/* Due Date */}
        <div className="mb-8 w-64">
          <label className="block text-sm font-medium text-foreground mb-2">Due Date</label>
          <input 
            type="date" 
            className="w-full bg-white border border-secondary rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary"
            value={formData.dueDate}
            onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
          />
        </div>

        {/* Question Types */}
        <div className="mb-8">
          <div className="flex text-sm font-medium text-foreground mb-4">
            <div className="flex-1">Question Type</div>
            <div className="w-32 text-center">No. of Questions</div>
            <div className="w-24 text-center">Marks</div>
            <div className="w-10"></div>
          </div>

          <div className="flex flex-col gap-3 mb-4">
            {questionRows.map((row) => (
              <div key={row.id} className="flex items-center gap-4">
                <div className="flex-1 relative">
                  <select 
                    value={row.type}
                    onChange={(e) => updateRow(row.id, 'type', e.target.value)}
                    className="w-full appearance-none bg-white border border-secondary rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary"
                  >
                    {QUESTION_TYPES.map(qt => (
                      <option key={qt.id} value={qt.id}>{qt.label}</option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400">▼</div>
                </div>
                
                <div className="w-32">
                  <input 
                    type="number" 
                    min={1}
                    value={row.count}
                    onChange={(e) => updateRow(row.id, 'count', e.target.value)}
                    className="w-full text-center bg-white border border-secondary rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                
                <div className="w-24">
                  <input 
                    type="number" 
                    min={1}
                    value={row.marks}
                    onChange={(e) => updateRow(row.id, 'marks', e.target.value)}
                    className="w-full text-center bg-white border border-secondary rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary"
                  />
                </div>
                
                <button 
                  type="button"
                  onClick={() => removeRow(row.id)}
                  className="w-10 h-10 flex items-center justify-center text-zinc-400 hover:text-danger hover:bg-danger/10 rounded-lg transition-colors"
                  disabled={questionRows.length <= 1}
                >
                  <X size={18} />
                </button>
              </div>
            ))}
          </div>

          <button 
            type="button" 
            onClick={addRow}
            className="flex items-center gap-2 text-sm font-medium text-foreground bg-zinc-100 hover:bg-zinc-200 px-4 py-2 rounded-full transition-colors mb-6"
          >
            <div className="w-5 h-5 bg-black text-white rounded-full flex items-center justify-center"><Plus size={14} /></div>
            Add Question Type
          </button>

          <div className="flex justify-end border-t border-secondary pt-4">
            <div className="text-right">
              <div className="text-sm text-zinc-500 mb-1">Total Questions: <span className="font-bold text-foreground">{totalQuestions}</span></div>
              <div className="text-sm text-zinc-500">Total Marks: <span className="font-bold text-foreground">{totalMarks}</span></div>
            </div>
          </div>
        </div>

        {/* Additional Information */}
        <div className="mb-10">
          <label className="block text-sm font-medium text-foreground mb-2">Additional Information (for better output)</label>
          <textarea 
            rows={3}
            placeholder="e.g. Generate a question paper for 2 hour exam in duration..."
            value={formData.additionalInstructions}
            onChange={(e) => setFormData({...formData, additionalInstructions: e.target.value})}
            className="w-full bg-white border border-secondary rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary resize-y"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-6 border-t border-secondary">
          <button 
            type="button" 
            onClick={() => router.back()}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full border border-secondary text-sm font-medium hover:bg-zinc-50 transition-colors"
          >
            <ArrowLeft size={16} />
            Previous
          </button>
          
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="flex items-center gap-2 bg-accent hover:bg-accent-hover disabled:bg-zinc-400 text-white px-8 py-2.5 rounded-full text-sm font-medium transition-colors"
          >
            {isSubmitting ? (
              <><Loader2 size={16} className="animate-spin" /> Generating...</>
            ) : (
              'Next ➔'
            )}
          </button>
        </div>

      </form>
    </div>
  );
}
