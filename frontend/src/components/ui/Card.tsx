'use client';

import React from 'react';

interface CardProps {
  variant?: 'default' | 'elevated' | 'outlined' | 'glass';
  hover?: boolean;
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
  header?: React.ReactNode;
  footer?: React.ReactNode;
}

export function Card({
  variant = 'glass',
  hover = false,
  className = '',
  children,
  onClick,
  header,
  footer,
}: CardProps) {
  
  const baseStyles = "rounded-2xl flex flex-col overflow-hidden text-foreground";
  
  const variants = {
    default: "bg-surface border border-white/5",
    elevated: "bg-surface border border-white/10 shadow-lg shadow-black/50",
    outlined: "bg-transparent border-2 border-white/10",
    glass: "glass-card",
  };

  const interactiveStyles = hover || onClick 
    ? "cursor-pointer hover:-translate-y-1 hover:shadow-glow hover:shadow-primary/20" 
    : "";

  return (
    <div
      className={`${baseStyles} ${variants[variant]} ${interactiveStyles} ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
    >
      {header && <div className="px-6 py-4 border-b border-white/10 bg-white/5">{header}</div>}
      <div className="p-6 flex-1">{children}</div>
      {footer && <div className="px-6 py-4 border-t border-white/10 bg-black/20">{footer}</div>}
    </div>
  );
}
