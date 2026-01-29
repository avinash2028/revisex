import React from 'react';
import { Loader2, Check } from 'lucide-react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  intensity?: 'low' | 'medium' | 'high';
  hoverEffect?: boolean;
  onClick?: () => void;
  role?: 'student' | 'teacher';
  style?: React.CSSProperties;
  variant?: 'neutral' | 'english' | 'hindi' | 'french';
}

export const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  className = '', 
  intensity = 'medium',
  hoverEffect = false,
  onClick,
  role = 'student',
  variant = 'neutral',
  style
}) => {
  const isTeacher = role === 'teacher';

  const getTint = () => {
    if (isTeacher) return 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm';
    switch (variant) {
      case 'english': return 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 shadow-sm';
      case 'hindi': return 'bg-[#fffbf5] dark:bg-orange-950/5 border-orange-100/50 dark:border-orange-900/20 shadow-sm';
      case 'french': return 'bg-[#f8faff] dark:bg-indigo-950/5 border-indigo-100/50 dark:border-indigo-900/20 shadow-sm';
      default: return 'bg-white dark:bg-slate-900 border-slate-200/60 dark:border-slate-800/60 shadow-sm';
    }
  };

  const getIntensity = () => {
    switch (intensity) {
      case 'low': return '';
      case 'high': return 'shadow-md border-opacity-100';
      default: return 'border-opacity-80';
    }
  };

  return (
    <div 
      onClick={onClick}
      style={style}
      className={`
        relative rounded-[16px] overflow-hidden border transition-all duration-200
        ${getTint()} ${getIntensity()}
        ${onClick ? 'cursor-pointer active:scale-[0.995] hover:border-brand-200 dark:hover:border-slate-700' : ''}
        ${hoverEffect && !onClick ? 'hover:shadow-md hover:border-brand-100' : ''}
        ${className}
      `}
    >
      <div className="relative z-10 h-full">
        {children}
      </div>
    </div>
  );
};

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  loadingText?: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'teacher';
  icon?: React.ReactNode;
  success?: boolean;
}

export const GlassButton: React.FC<GlassButtonProps> = ({ 
  children, 
  loading = false, 
  loadingText = 'Processing...', 
  variant = 'primary', 
  icon,
  success = false,
  className = '',
  disabled,
  ...props 
}) => {
  const baseStyles = "relative inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-[11px] transition-all duration-150 select-none disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] whitespace-nowrap overflow-hidden tracking-wider uppercase";
  
  const variants = {
    primary: "bg-brand-600 text-white hover:bg-brand-700 shadow-sm",
    secondary: "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750",
    ghost: "bg-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/40 hover:text-slate-700",
    danger: "bg-red-600 text-white hover:bg-red-700 shadow-sm",
    teacher: "bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 shadow-sm"
  };

  return (
    <button 
      disabled={loading || disabled || success}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="animate-spin w-3.5 h-3.5 flex-shrink-0" />
          <span className="tracking-tight lowercase first-letter:uppercase">{loadingText}</span>
        </>
      ) : success ? (
        <Check className="w-4 h-4 animate-fade-in" />
      ) : (
        <>
          {icon && <span className="flex-shrink-0 transition-transform">{icon}</span>}
          <span>{children}</span>
        </>
      )}
    </button>
  );
};

export const GlassInputWrapper: React.FC<{ children: React.ReactNode, progress?: boolean }> = ({ children, progress }) => {
  return (
    <div className="relative rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 overflow-hidden transition-all duration-200 focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-500/5">
      {children}
      {progress && (
        <div className="absolute bottom-0 left-0 h-[2px] w-full bg-slate-50 dark:bg-slate-900 overflow-hidden">
            <div className="h-full bg-brand-500 animate-[shimmer_2s_infinite] w-1/3"></div>
        </div>
      )}
    </div>
  );
};