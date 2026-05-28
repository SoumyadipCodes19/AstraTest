'use client';

import React from 'react';
import { ChevronDown } from 'lucide-react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export function Select({
  label,
  error,
  options,
  className = '',
  id,
  ...props
}: SelectProps) {
  const selectId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium text-zinc-300 ml-1">
          {label}
        </label>
      )}
      
      <div className="relative flex items-center">
        <select
          id={selectId}
          className={`w-full appearance-none bg-surface border ${error ? 'border-danger focus:ring-danger/20' : 'border-white/10 focus:border-primary focus:ring-primary/20'} rounded-xl px-4 py-3 pr-10 text-foreground transition-all focus:outline-none focus:ring-4`}
          {...props}
        >
          <option value="" disabled hidden>
            Select an option...
          </option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-surface text-foreground">
              {opt.label}
            </option>
          ))}
        </select>
        
        <div className="absolute right-3 pointer-events-none text-zinc-400">
          <ChevronDown size={18} />
        </div>
      </div>
      
      {error && (
        <span className="text-xs text-danger font-medium ml-1 mt-1 animate-in fade-in slide-in-from-top-1">
          {error}
        </span>
      )}
    </div>
  );
}
