
import React, { useState, useRef, useEffect } from 'react';
import { User } from '../types';
import { TRANSLATIONS } from '../services/localization';
import { Sparkles, Languages } from 'lucide-react';

interface Props {
  uKey: string; // The key in the translation file
  user: User;
  className?: string;
  dynamicValue?: string; // Optional value to append/replace
}

export const LocalizedText: React.FC<Props> = ({ uKey, user, className = '', dynamicValue }) => {
  const lang = user.language || 'English';
  
  // Get the string for the current language
  let text = TRANSLATIONS[lang]?.[uKey as keyof typeof TRANSLATIONS['English']] || uKey;
  
  // Get the English fallback for the tooltip
  const englishText = TRANSLATIONS['English']?.[uKey as keyof typeof TRANSLATIONS['English']] || uKey;

  // Handle dynamic insertion
  if (dynamicValue) {
      text = `${text} ${dynamicValue}`; 
  }

  // If language is French, wrap in Tooltip logic for learning
  if (lang === 'French') {
    return (
      <FrenchTooltip englishText={dynamicValue ? `${englishText} ${dynamicValue}` : englishText} className={className}>
        {text}
      </FrenchTooltip>
    );
  }

  return <span className={className}>{text}</span>;
};

// Internal Tooltip Component with Liquid Physics
const FrenchTooltip: React.FC<{ children: React.ReactNode; englishText: string; className?: string }> = ({ children, englishText, className }) => {
  const [isVisible, setIsVisible] = useState(false);
  const timerRef = useRef<any>(null);
  const longPressTriggered = useRef(false);

  // Mouse Handlers
  const handleMouseEnter = () => {
    // 150ms delay for a responsive but not jittery feel
    timerRef.current = setTimeout(() => setIsVisible(true), 150);
  };

  const handleMouseLeave = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsVisible(false);
  };

  // Touch Handlers for Long Press
  const handleTouchStart = () => {
    longPressTriggered.current = false;
    timerRef.current = setTimeout(() => {
      longPressTriggered.current = true;
      setIsVisible(true);
      // Haptic feedback if available
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate(30); 
      }
    }, 500);
  };

  const handleTouchEnd = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    
    if (longPressTriggered.current) {
       // If long press occurred, keep visible briefly
       setTimeout(() => setIsVisible(false), 2000); 
    } else {
        setIsVisible(false);
    }
  };

  useEffect(() => {
    return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
    }
  }, []);

  return (
    <span 
      className={`relative inline-block cursor-help group select-none ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onContextMenu={(e) => {
          if (longPressTriggered.current) e.preventDefault();
      }}
    >
      <span className={`relative z-10 decoration-dashed underline decoration-indigo-300/50 dark:decoration-indigo-400/50 underline-offset-4 decoration-2 transition-colors duration-300 ${isVisible ? 'text-indigo-600 dark:text-indigo-300 decoration-transparent' : ''}`}>
        {children}
      </span>
      
      {/* Liquid Glass Tooltip */}
      <span className={`
        absolute bottom-full left-1/2 -translate-x-1/2 mb-3 px-4 py-2.5
        bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-white/40 dark:border-white/10
        text-slate-700 dark:text-slate-100 text-xs font-bold rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.12)]
        whitespace-nowrap z-[100] pointer-events-none 
        flex items-center gap-2.5 min-w-max
        transition-all duration-500 cubic-bezier(0.22, 1, 0.36, 1) origin-bottom
        ${isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-90'}
      `}>
          {/* Floating Icon */}
          <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-sm">
            <Languages size={10} className="text-white" />
          </div>
          
          <span className="font-sans tracking-wide">
            {englishText}
          </span>
          
          {/* Liquid Arrow */}
          <span className="absolute top-full left-1/2 -translate-x-1/2 -mt-px w-3 h-3 overflow-hidden">
             <span className="block w-2 h-2 bg-white/90 dark:bg-slate-900/90 rotate-45 transform origin-top-left translate-x-1 -translate-y-1.5 border-b border-r border-white/40 dark:border-white/10"></span>
          </span>
      </span>
    </span>
  );
};
