import { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  glow?: boolean;
}

export function GlassCard({ children, className = '', glow = false }: GlassCardProps) {
  return (
    <div
      className={`
        relative rounded-3xl p-6
        bg-white/10 backdrop-blur-2xl
        border border-white/20
        shadow-2xl
        ${glow ? 'shadow-[0_0_40px_rgba(0,212,255,0.3)]' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
