'use client';

import React from 'react';
import { Sidebar } from './Sidebar';
import { useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import { Search, Bell } from 'lucide-react';

export function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session } = useSession();

  const pathname = usePathname();

  if (pathname === '/login') {
    return <div className="min-h-screen bg-background">{children}</div>;
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Top Header */}
        <header className="h-20 bg-surface border-b border-secondary flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="flex items-center w-full max-w-xl">
            <div className="relative w-full group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-primary transition-colors" size={20} />
              <input 
                type="text" 
                placeholder="Search assignment" 
                className="w-full bg-background border border-secondary rounded-full py-2.5 pl-12 pr-4 text-sm text-foreground placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-6 ml-4">
            <button className="relative text-zinc-400 hover:text-white transition-colors">
              <Bell size={22} />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-primary rounded-full border-2 border-background"></span>
            </button>
            
            <div className="flex items-center gap-3 pl-6 border-l border-white/10">
              <div className="flex flex-col items-end hidden sm:flex">
                <span className="text-sm font-medium text-foreground">{session?.user?.name || 'Guest'}</span>
                <span className="text-xs text-zinc-500">Teacher</span>
              </div>
              {session?.user?.image ? (
                <img 
                  src={session.user.image} 
                  alt="Avatar" 
                  className="w-10 h-10 rounded-full border-2 border-white/10"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-surface border-2 border-white/10 flex items-center justify-center text-zinc-400">
                  {session?.user?.name?.[0] || 'U'}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-8 relative">
          <div className="max-w-6xl mx-auto relative z-10">
            {children}
          </div>
        </main>
        
      </div>
    </div>
  );
}
