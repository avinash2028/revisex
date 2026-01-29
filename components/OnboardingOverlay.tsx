
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  X, ChevronRight, ChevronLeft, Check, Layout, 
  School, Sparkles, BookOpen, Briefcase, ArrowRight
} from 'lucide-react';
import { User } from '../types';
import { GlassCard, GlassButton } from './GlassUI';

interface Props {
  user: User;
  onComplete: () => void;
}

interface Step {
  targetId: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  position: 'center' | 'auto';
}

const TEACHER_STEPS: Step[] = [
  {
    targetId: 'root', 
    title: 'Welcome to ReviseX',
    description: 'Your AI partner for smarter teaching. Let\'s get oriented with the platform.',
    icon: <Sparkles size={20} className="text-amber-500" />,
    position: 'center'
  },
  {
    targetId: 'app-sidebar',
    title: 'Navigation Console',
    description: 'Quickly access your Dashboard, Library, and specific Teacher Tools from here.',
    icon: <Layout size={20} className="text-indigo-500" />,
    position: 'auto'
  },
  {
    targetId: 'btn-create-class',
    title: 'Establish Your First Class',
    description: 'Start here. Create a digital classroom and share the unique code with your students.',
    icon: <School size={20} className="text-emerald-500" />,
    position: 'auto'
  },
  {
    targetId: 'subject-switcher',
    title: 'Language Context',
    description: 'Switch between English, Hindi, and French. The AI adjusts its tools and accent instantly.',
    icon: <BookOpen size={20} className="text-blue-500" />,
    position: 'auto'
  },
  {
    targetId: 'nav-teacher-tools',
    title: 'Professional Toolkit',
    description: 'Ready to grade? Access rubrics, AI detection, and exam planners designed for teachers.',
    icon: <Briefcase size={20} className="text-purple-500" />,
    position: 'auto'
  }
];

const STUDENT_STEPS: Step[] = [
  {
    targetId: 'root',
    title: 'Welcome to ReviseX',
    description: 'Your personal language lab. We use AI to help you master languages faster.',
    icon: <Sparkles size={20} className="text-amber-500" />,
    position: 'center'
  },
  {
    targetId: 'btn-join-class',
    title: 'Join Your Class',
    description: 'Paste the 6-digit code shared by your teacher here to see your assigned lessons.',
    icon: <School size={20} className="text-indigo-500" />,
    position: 'auto'
  },
  {
    targetId: 'subject-switcher',
    title: 'Subject Hub',
    description: 'Studying for a different subject? Toggle languages here to change your active revision tools.',
    icon: <BookOpen size={20} className="text-blue-500" />,
    position: 'auto'
  },
  {
    targetId: 'nav-library',
    title: 'Personal Library',
    description: 'Every explanation you generate and every quiz result is saved here for later review.',
    icon: <BookOpen size={20} className="text-emerald-500" />,
    position: 'auto'
  }
];

export const OnboardingOverlay: React.FC<Props> = ({ user, onComplete }) => {
  const [active, setActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [spotlightStyle, setSpotlightStyle] = useState<React.CSSProperties>({ opacity: 0 });
  const [cardStyle, setCardStyle] = useState<React.CSSProperties>({ opacity: 0 });
  
  const steps = user.role === 'teacher' ? TEACHER_STEPS : STUDENT_STEPS;
  const storageKey = `revisex_onboarding_v3_${user.id}`;

  useEffect(() => {
    const hasSeen = localStorage.getItem(storageKey);
    if (!hasSeen) {
      const timer = setTimeout(() => setActive(true), 1200);
      return () => clearTimeout(timer);
    }
  }, [user.id, storageKey]);

  const calculatePositions = useCallback(() => {
    const isMobile = window.innerWidth < 768;
    const step = steps[currentStep];
    const el = document.getElementById(step.targetId);

    // Default Card (Center)
    if (step.position === 'center' || !el || step.targetId === 'root') {
      // Fix: cast the style object to React.CSSProperties
      setSpotlightStyle({ opacity: 0, pointerEvents: 'none' } as React.CSSProperties);
      setCardStyle({
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: isMobile ? 'calc(100% - 48px)' : '420px',
        opacity: 1,
        zIndex: 1000,
        transition: 'all 0.5s cubic-bezier(0.22, 1, 0.36, 1)'
      } as React.CSSProperties);
      return;
    }

    const rect = el.getBoundingClientRect();
    const pad = 8;

    // 1. Update Spotlight
    // Fix: cast the style object to React.CSSProperties and ensure numeric values are properly handled
    setSpotlightStyle({
      opacity: 1,
      position: 'fixed',
      top: rect.top - pad,
      left: rect.left - pad,
      width: rect.width + (pad * 2),
      height: rect.height + (pad * 2),
      borderRadius: '16px',
      boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.7)',
      pointerEvents: 'none',
      zIndex: 998,
      transition: 'all 0.5s cubic-bezier(0.22, 1, 0.36, 1)'
    } as React.CSSProperties);

    // 2. Update Card
    if (isMobile) {
      // Anchored to bottom on mobile
      // Fix: cast the style object to React.CSSProperties
      setCardStyle({
        position: 'fixed',
        bottom: '24px',
        left: '12px',
        right: '12px',
        opacity: 1,
        zIndex: 1000,
        transition: 'all 0.5s cubic-bezier(0.22, 1, 0.36, 1)'
      } as React.CSSProperties);
    } else {
      // Intelligent side positioning for Desktop
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const cardWidth = 340;
      const gap = 20;

      let top = rect.top;
      let left = rect.right + gap;

      // Prevent going off right edge
      if (left + cardWidth > viewportWidth) {
        left = rect.left - cardWidth - gap;
      }

      // Prevent going off left edge
      if (left < 0) {
        left = 20;
        top = rect.bottom + gap;
      }

      // Prevent going off bottom edge
      if (top + 250 > viewportHeight) {
        top = viewportHeight - 300;
      }

      // Fix: cast the style object to React.CSSProperties
      setCardStyle({
        position: 'fixed',
        top: Math.max(20, top),
        left: Math.max(20, left),
        width: `${cardWidth}px`,
        opacity: 1,
        zIndex: 1000,
        transition: 'all 0.5s cubic-bezier(0.22, 1, 0.36, 1)'
      } as React.CSSProperties);
    }
  }, [currentStep, steps]);

  useEffect(() => {
    if (!active) return;
    calculatePositions();
    window.addEventListener('resize', calculatePositions);
    return () => window.removeEventListener('resize', calculatePositions);
  }, [active, calculatePositions]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      finish();
    }
  };

  const finish = () => {
    localStorage.setItem(storageKey, 'true');
    setActive(false);
    onComplete();
  };

  if (!active) return null;

  const step = steps[currentStep];
  const isLast = currentStep === steps.length - 1;

  return (
    <div className="fixed inset-0 z-[999] pointer-events-none overflow-hidden">
      {/* Dimmed Background if no spotlight */}
      {spotlightStyle.opacity === 0 && (
        <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px] transition-opacity duration-700 pointer-events-auto"></div>
      )}

      {/* Spotlight Frame */}
      <div style={spotlightStyle} className="pointer-events-none ring-2 ring-indigo-400 ring-offset-4 ring-offset-transparent">
        <div className="absolute inset-0 border border-white/20 rounded-2xl"></div>
      </div>

      {/* Guide Card */}
      <div style={cardStyle} className="pointer-events-auto">
        <GlassCard intensity="high" className="p-6 md:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.3)] border-white/40 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-50 dark:bg-indigo-900/40 rounded-xl text-indigo-600 dark:text-indigo-300">
                {step.icon}
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Orientation</span>
                <span className="text-xs font-bold text-slate-500">Step {currentStep + 1} of {steps.length}</span>
              </div>
            </div>
            <button 
              onClick={finish} 
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <h3 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white mb-2 leading-tight">
            {step.title}
          </h3>
          <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-8 font-medium">
            {step.description}
          </p>

          <div className="flex items-center justify-between gap-4">
            {/* Simple Dots Progress */}
            <div className="flex gap-1.5">
              {steps.map((_, i) => (
                <div 
                  key={i} 
                  className={`h-1.5 rounded-full transition-all duration-500 ${i === currentStep ? 'bg-indigo-600 w-6' : 'bg-slate-200 dark:bg-slate-700 w-1.5'}`} 
                />
              ))}
            </div>

            <div className="flex gap-2 shrink-0">
              {currentStep > 0 && (
                <button 
                  onClick={() => setCurrentStep(prev => prev - 1)}
                  className="px-4 py-2.5 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-sm transition-all"
                >
                  <ChevronLeft size={20} />
                </button>
              )}
              <GlassButton 
                onClick={handleNext} 
                className="!py-2.5 !px-6 !text-sm shadow-indigo-500/20"
                icon={isLast ? <Check size={18} /> : <ArrowRight size={18} />}
              >
                {isLast ? 'Get Started' : 'Continue'}
              </GlassButton>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
