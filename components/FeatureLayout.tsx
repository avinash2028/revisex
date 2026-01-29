
import React from 'react';

interface FeatureLayoutProps {
  title: string;
  icon: React.ReactNode;
  description: string;
  children: React.ReactNode;
  colorClass?: string;
}

export const FeatureLayout: React.FC<FeatureLayoutProps> = ({ 
  title, 
  icon, 
  description, 
  children,
  colorClass
}) => {
  const baseColor = colorClass?.replace('bg-', '') || 'brand-500';

  return (
    <div className="animate-fade-in w-full pb-20 relative">
      
      {/* --- ATMOSPHERIC ACCENTS (RESTRAINED) --- */}
      <div className={`fixed top-0 right-0 w-[40vw] h-[40vh] bg-gradient-to-bl from-${baseColor}/5 to-transparent blur-[100px] pointer-events-none opacity-20 transition-opacity duration-1000`}></div>

      {/* Feature Header */}
      <div className="mb-10 px-2 sm:px-0">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6 text-center sm:text-left border-b border-slate-200 dark:border-slate-800/50 pb-8">
              
              {/* Refined Icon Container */}
              <div className="relative p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-slate-800 dark:text-white flex-shrink-0 flex items-center justify-center transition-all">
                {/* Fix: cast icon to ReactElement<any> to allow the 'size' prop when cloning */}
                {React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement<any>, { size: 28 }) : icon}
              </div>
              
              <div className="flex-grow pt-1">
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-2">
                    {title}
                </h2>
                <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed font-medium">
                    {description}
                </p>
              </div>
          </div>
      </div>

      {/* Content Area */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};
