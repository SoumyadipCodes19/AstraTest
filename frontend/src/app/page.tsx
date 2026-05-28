'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Assignment } from '@/types';
import { deleteAssignment } from '@/lib/api';
import { MoreVertical, Search, Filter, Plus } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { format } from 'date-fns';
import { useAssignmentStore } from '@/store/useAssignmentStore';

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { assignments, fetchAssignments } = useAssignmentStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') return;
    if (status === 'authenticated') {
      loadAssignments();
    }
  }, [status]);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdownId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadAssignments = async () => {
    try {
      setLoading(true);
      await fetchAssignments();
    } catch (err: any) {
      setError(err.message || 'Failed to load assignments');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await deleteAssignment(id);
      useAssignmentStore.setState(state => ({
        assignments: state.assignments.filter(a => a._id !== id)
      }));
      setOpenDropdownId(null);
    } catch (err: any) {
      alert(err.message || 'Failed to delete assignment');
    }
  };

  const handleCardClick = (assignment: Assignment) => {
    if (assignment.generatedPaperId) {
      router.push(`/paper/${assignment.generatedPaperId}`);
    } else {
      router.push(`/generate/${assignment._id}`);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-center">
        <div className="w-16 h-16 bg-primary text-white rounded-xl flex items-center justify-center text-3xl font-bold mb-6">V</div>
        <h1 className="text-3xl font-bold mb-4 text-foreground">Welcome to VedaAI</h1>
        <p className="text-zinc-500 mb-8 max-w-md">Sign in with your Google account in the sidebar to start creating intelligent, curriculum-aligned assignments.</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-[calc(100vh-80px)] pb-24">
      
      {/* Header Area */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-1">Assignments</h1>
        <p className="text-sm text-zinc-500">Manage and create assignments for your classes</p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex items-center justify-between mb-6">
        <button className="flex items-center gap-2 text-sm text-zinc-500 hover:text-foreground transition-colors">
          <Filter size={16} />
          Filter by
        </button>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
          <input 
            type="text" 
            placeholder="Search assignment" 
            className="w-full bg-surface border border-secondary rounded-full py-2 pl-10 pr-4 text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
          />
        </div>
      </div>

      {/* Empty State */}
      {assignments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-surface rounded-2xl border border-secondary shadow-sm">
          <div className="relative mb-6">
            <div className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center">
              <span className="text-4xl">📄</span>
            </div>
            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-md">
              <span className="text-danger font-bold text-xl">✖</span>
            </div>
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2">No assignments yet</h2>
          <p className="text-sm text-zinc-500 text-center max-w-md mb-8">
            Create your first assignment to start collecting and grading student submissions. You can set up rubrics, define marking criteria, and let AI assist with grading.
          </p>
          <button 
            onClick={() => router.push('/create')}
            className="bg-accent hover:bg-accent-hover text-white px-6 py-2.5 rounded-full font-medium text-sm transition-colors"
          >
            + Create Your First Assignment
          </button>
        </div>
      ) : (
        /* Grid of Assignments */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {assignments.map((assignment) => (
            <div 
              key={assignment._id}
              onClick={() => handleCardClick(assignment)}
              className="bg-surface border border-secondary rounded-xl p-5 hover:border-primary/50 transition-colors cursor-pointer shadow-sm relative group"
            >
              <div className="flex justify-between items-start mb-10">
                <h3 className="font-bold text-lg text-foreground">{assignment.title}</h3>
                
                {/* 3-Dot Menu */}
                <div className="relative">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenDropdownId(openDropdownId === assignment._id ? null : assignment._id);
                    }}
                    className="p-1 text-zinc-400 hover:text-foreground rounded-full hover:bg-zinc-100"
                  >
                    <MoreVertical size={20} />
                  </button>
                  
                  {openDropdownId === assignment._id && (
                    <div ref={dropdownRef} className="absolute right-0 top-full mt-1 w-40 bg-surface border border-secondary rounded-lg shadow-lg overflow-hidden z-20">
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleCardClick(assignment); }}
                        className="w-full text-left px-4 py-2 text-sm text-foreground hover:bg-zinc-50"
                      >
                        View Assignment
                      </button>
                      <button 
                        onClick={(e) => handleDelete(e, assignment._id)}
                        className="w-full text-left px-4 py-2 text-sm text-danger hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-between items-center mt-auto">
                <div className="text-xs text-foreground font-medium">
                  Assigned on : <span className="font-normal text-zinc-500">{format(new Date(assignment.createdAt), 'dd-MM-yyyy')}</span>
                </div>
                <div className="text-xs text-foreground font-medium">
                  Due : <span className="font-normal text-zinc-500">{assignment.dueDate ? format(new Date(assignment.dueDate), 'dd-MM-yyyy') : 'N/A'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Floating Create Button */}
      {assignments.length > 0 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-30">
          <button 
            onClick={() => router.push('/create')}
            className="flex items-center gap-2 bg-accent hover:bg-accent-hover text-white px-6 py-3 rounded-full font-medium shadow-xl transition-transform hover:scale-105"
          >
            <Plus size={18} />
            Create Assignment
          </button>
        </div>
      )}
    </div>
  );
}
