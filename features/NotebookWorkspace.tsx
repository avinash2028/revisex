
import React, { useState } from 'react';
import { 
  Brain, ExternalLink, Check, AlertCircle, Layers, ArrowRight, Sparkles, 
  BookText, PlayCircle, GraduationCap, SpellCheck, Info, Terminal, 
  Cpu, Activity, Globe, Zap, Clipboard
} from 'lucide-react';
import { FeatureLayout } from '../components/FeatureLayout';
import { GlassCard, GlassButton } from '../components/GlassUI';

export const NotebookWorkspace: React.FC = () => {
  const [chapterName, setChapterName] = useState('');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const getPrompt = (template: string) => {
    return template.replace('[CHAPTER NAME]', chapterName.trim() || '[CHAPTER NAME]');
  };

  const prompts = [
    {
      id: 'notes',
      label: "Revision Protocol",
      subLabel: "Summary & Synthesis",
      icon: <BookText size={20} />,
      color: "text-blue-500",
      accent: "bg-blue-500",
      bg: "bg-blue-50 dark:bg-blue-900/20",
      template: "Find school-level explanations, summaries, and revision notes for the English chapter '[CHAPTER NAME]' suitable for Grades 6–8. Avoid advanced literary criticism."
    },
    {
      id: 'media',
      label: "Visual Intelligence",
      subLabel: "Multimedia Curation",
      icon: <PlayCircle size={20} />,
      color: "text-purple-500",
      accent: "bg-purple-500",
      bg: "bg-purple-50 dark:bg-purple-900/20",
      template: "Find simple explainer videos and audio lessons for the English chapter '[CHAPTER NAME]' designed for middle school students."
    },
    {
      label: "Exam Readiness",
      subLabel: "Assessment Prep",
      icon: <GraduationCap size={20} />,
      color: "text-orange-500",
      accent: "bg-orange-500",
      bg: "bg-orange-50 dark:bg-orange-900/20",
      template: "Find exam-oriented questions, extracts, short answers, and long answers for the English chapter '[CHAPTER NAME]' based on school exams."
    },
    {
      label: "Lexical Engine",
      subLabel: "Vocabulary & Terms",
      icon: <SpellCheck size={20} />,
      color: "text-emerald-500",
      accent: "bg-emerald-500",
      bg: "bg-emerald-50 dark:bg-emerald-900/20",
      template: "Find meanings of difficult words, literary devices, and important phrases from the English chapter '[CHAPTER NAME]'."
    }
  ];

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const isContextReady = chapterName.trim().length > 2;

  return (
    <FeatureLayout
      title="Neural Research Terminal"
      icon={<Terminal size={28} />}
      description="Deploy Google's NotebookLM engine to generate deep-context study materials and interactive guides."
      colorClass="bg-slate-900"
    >
      <div className="max-w-[1400px] mx-auto space-y-6 pb-20">
        
        {/* --- DYNAMIC STATUS HEADER --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-in">
            <GlassCard className="p-4 flex items-center gap-4 bg-white/40 dark:bg-slate-900/40 border-slate-200/50" intensity="low">
                <div className={`w-3 h-3 rounded-full ${isContextReady ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Bridge Status</p>
                    <p className={`text-xs font-bold ${isContextReady ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                        {isContextReady ? 'Neural Link Active' : 'Waiting for Parameters'}
                    </p>
                </div>
            </GlassCard>
            <GlassCard className="p-4 flex items-center gap-4 bg-white/40 dark:bg-slate-900/40 border-slate-200/50" intensity="low">
                <Globe size={18} className="text-indigo-500" />
                <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Network Domain</p>
                    <p className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">notebooklm.google</p>
                </div>
            </GlassCard>
            <GlassCard className="p-4 flex items-center gap-4 bg-white/40 dark:bg-slate-900/40 border-slate-200/50" intensity="low">
                <Cpu size={18} className="text-purple-500" />
                <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Neural Engine</p>
                    <p className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase">Multi-Modal V1</p>
                </div>
            </GlassCard>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
            
            {/* --- LEFT: MISSION PARAMETERS --- */}
            <div className="xl:col-span-4 space-y-6">
                <div className="flex flex-col h-full space-y-6">
                    <GlassCard intensity="high" className="p-8 border-indigo-500/20 flex-grow relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                            <Activity size={120} />
                        </div>
                        
                        <div className="relative z-10 space-y-8">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="w-8 h-1 bg-indigo-500 rounded-full" />
                                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-500">Mission Identity</h3>
                                </div>
                                <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight leading-tight">ACTIVE RESEARCH CONTEXT</h2>
                            </div>

                            <div className="space-y-4">
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-relaxed">
                                    Enter the specific chapter or topic name to calibrate all neural prompts for your mission.
                                </p>
                                <div className="relative group/input">
                                    <input 
                                        type="text" 
                                        value={chapterName}
                                        onChange={(e) => setChapterName(e.target.value)}
                                        placeholder="Target Topic Name..."
                                        className="w-full p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border-2 border-slate-100 dark:border-slate-700 text-lg font-black focus:border-indigo-500 focus:ring-8 focus:ring-indigo-500/5 outline-none transition-all text-slate-900 dark:text-white shadow-inner placeholder:text-slate-300"
                                    />
                                    <Zap size={18} className={`absolute right-5 top-1/2 -translate-y-1/2 transition-colors ${isContextReady ? 'text-amber-500' : 'text-slate-300'}`} />
                                </div>
                            </div>

                            <div className="pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
                                <div className="flex items-start gap-4">
                                    <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg text-indigo-500 shrink-0"><Info size={14} /></div>
                                    <p className="text-[10px] font-bold text-slate-500 uppercase leading-relaxed tracking-wide">
                                        Once set, select a mission from the center panel to extract high-quality data.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </GlassCard>
                </div>
            </div>

            {/* --- CENTER: NEURAL OPERATIONS --- */}
            <div className="xl:col-span-5 space-y-4 flex flex-col">
                <div className="px-2 mb-2 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg"><Layers size={14} className="text-slate-500" /></div>
                        <h3 className="text-[11px] font-black uppercase tracking-[0.25em] text-slate-400">Available Operations</h3>
                    </div>
                    <span className="text-[9px] font-black uppercase tracking-widest text-slate-300 bg-slate-50 dark:bg-slate-800 px-2 py-1 rounded">V 2.0</span>
                </div>

                <div className="grid grid-cols-1 gap-3 flex-grow">
                    {prompts.map((p, idx) => (
                        <button 
                            key={idx} 
                            disabled={!isContextReady}
                            onClick={() => handleCopy(getPrompt(p.template), idx)}
                            className={`group text-left p-5 rounded-3xl border-2 transition-all duration-500 relative overflow-hidden ${
                                copiedIndex === idx 
                                ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500 shadow-xl scale-[0.98]' 
                                : !isContextReady 
                                    ? 'bg-slate-50/50 dark:bg-slate-900/20 border-transparent opacity-40 grayscale cursor-not-allowed'
                                    : 'bg-white dark:bg-slate-900/60 border-slate-100 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-800 hover:shadow-2xl hover:-translate-y-0.5 active:scale-95'
                            }`}
                        >
                            {/* Mission Accent Strip */}
                            <div className={`absolute top-0 left-0 bottom-0 w-1 ${copiedIndex === idx ? 'bg-emerald-500' : p.accent} opacity-30`} />

                            <div className="flex items-center gap-5">
                                <div className={`p-3.5 rounded-2xl w-fit ${copiedIndex === idx ? 'bg-emerald-100 text-emerald-600' : `${p.bg} ${p.color}`} transition-colors duration-500 shadow-sm`}>
                                    {copiedIndex === idx ? <Check size={22} /> : p.icon}
                                </div>
                                
                                <div className="flex-grow">
                                    <div className="flex items-center justify-between mb-0.5">
                                        <h4 className={`font-black text-sm uppercase tracking-tight ${copiedIndex === idx ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-800 dark:text-slate-100'}`}>
                                            {p.label}
                                        </h4>
                                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Deploy</span>
                                            <Clipboard size={10} className="text-slate-300" />
                                        </div>
                                    </div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest opacity-80">{p.subLabel}</p>
                                </div>
                            </div>

                            {/* Prompt Preview Overlay */}
                            <div className={`mt-4 overflow-hidden transition-all duration-500 ${copiedIndex === idx ? 'max-h-20' : 'max-h-0'}`}>
                                <div className="p-3 bg-white/50 dark:bg-black/20 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
                                    <p className="text-[9px] font-mono font-medium text-emerald-800 dark:text-emerald-300 break-all leading-relaxed">
                                        Copied: "{getPrompt(p.template).substring(0, 120)}..."
                                    </p>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* --- RIGHT: THE GATEWAY --- */}
            <div className="xl:col-span-3 flex flex-col h-full space-y-4">
                <div className="px-2 mb-2 flex items-center gap-3">
                    <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg"><ExternalLink size={14} className="text-slate-500" /></div>
                    <h3 className="text-[11px] font-black uppercase tracking-[0.25em] text-slate-400">Bridge Interface</h3>
                </div>

                <GlassCard intensity="high" className="flex-1 flex flex-col items-center justify-center text-center p-8 border-indigo-500/10 shadow-2xl relative overflow-hidden group !rounded-[40px] bg-slate-900 dark:bg-black/40">
                    {/* Animated Circuit Background */}
                    <div className="absolute inset-0 opacity-10 pointer-events-none overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(99,102,241,0.3),transparent_70%)] animate-pulse" />
                        <svg className="w-full h-full" viewBox="0 0 100 100">
                           <line x1="0" y1="50" x2="100" y2="50" stroke="white" strokeWidth="0.1" strokeDasharray="1 2" />
                           <line x1="50" y1="0" x2="50" y2="100" stroke="white" strokeWidth="0.1" strokeDasharray="1 2" />
                        </svg>
                    </div>
                    
                    <div className="bg-white/5 dark:bg-white/10 p-10 rounded-[48px] backdrop-blur-3xl mb-10 relative z-10 border border-white/10 shadow-[0_0_100px_rgba(99,102,241,0.1)] group-hover:scale-110 transition-transform duration-700">
                        <Sparkles size={48} className="text-indigo-400 animate-pulse" />
                    </div>

                    <div className="space-y-4 mb-12 relative z-10">
                        <h2 className="text-3xl font-black text-white tracking-tighter uppercase leading-none">
                            EXTERNAL <br/> <span className="text-indigo-400">SESSION</span>
                        </h2>
                        <div className="h-1 w-12 bg-indigo-500 mx-auto rounded-full" />
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-relaxed max-w-[200px] mx-auto">
                            Bridge your local context to the Google Research cloud.
                        </p>
                    </div>

                    <a 
                        href="https://notebooklm.google/" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className={`w-full inline-flex items-center justify-center space-x-4 px-8 py-6 rounded-2xl font-black text-sm uppercase tracking-[0.25em] transition-all duration-500 group/btn shadow-[0_32px_64px_-12px_rgba(79,70,229,0.5)] ${
                            isContextReady 
                            ? 'bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer hover:shadow-indigo-500/40 hover:-translate-y-1' 
                            : 'bg-slate-800 text-slate-600 cursor-not-allowed border border-white/5'
                        }`}
                    >
                        <span>Initiate Bridge</span>
                        <ExternalLink size={20} className="group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
                    </a>

                    <div className="mt-12 flex flex-col items-center gap-4 relative z-10">
                        <div className="flex items-center gap-2 px-4 py-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10">
                            <AlertCircle size={14} className="text-indigo-400" />
                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Google Auth Required</span>
                        </div>
                    </div>
                </GlassCard>
            </div>

        </div>

        {/* --- FOOTER TRACE --- */}
        <div className="flex justify-between items-center px-4 py-6 border-t border-slate-100 dark:border-slate-800/40">
            <div className="flex gap-8">
                <div className="space-y-1">
                    <p className="text-[8px] font-black uppercase tracking-widest text-slate-400">Latency</p>
                    <p className="text-xs font-mono font-bold text-slate-600 dark:text-slate-300">0.04ms</p>
                </div>
                <div className="space-y-1">
                    <p className="text-[8px] font-black uppercase tracking-widest text-slate-400">Encryption</p>
                    <p className="text-xs font-mono font-bold text-slate-600 dark:text-slate-300">AES-256</p>
                </div>
            </div>
            <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                <span className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-400">Neural Sync Synchronized</span>
            </div>
        </div>

      </div>
    </FeatureLayout>
  );
};
