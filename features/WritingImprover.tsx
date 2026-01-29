import React, { useState } from 'react';
import { PenTool, Sparkles, RotateCcw, Save, ListChecks, CheckCircle2, History, Languages, FileText, ClipboardList } from 'lucide-react';
import { FeatureLayout } from '../components/FeatureLayout';
import { improveWriting } from '../services/gemini';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { User } from '../types';
import { InputWithOCR } from '../components/InputWithOCR';
import { GlassCard, GlassButton } from '../components/GlassUI';
import { saveItem } from '../services/storage';

export const WritingImprover: React.FC<{ user: User; isTeacherMode: boolean; isExamMode: boolean; onTrack?: () => void; }> = ({ user, isTeacherMode, isExamMode, onTrack }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  const handleImprove = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setResult('');
    setIsSaved(false);
    try {
        const response = await improveWriting(input, isTeacherMode, isExamMode, user.language);
        setResult(response);
        if (onTrack) onTrack();
    } finally {
        setLoading(false);
    }
  };

  const handleSaveToLibrary = async () => {
    if (!result) return;
    await saveItem(user.id, 'writing', `Draft: ${input.slice(0, 20)}...`, result, user.language, { original: input });
    setIsSaved(true);
  };

  return (
    <FeatureLayout
      title="Writing Lab"
      icon={<PenTool size={28} />}
      description={`Refine your ${user.language} essays, letters, and responses for academic excellence.`}
      colorClass="bg-orange-500"
    >
      <div className="flex flex-col lg:flex-row gap-8 h-full min-h-[750px] items-stretch max-w-7xl mx-auto px-4">
        
        {/* Workspace: Submission */}
        <div className="lg:w-[42%] flex flex-col space-y-6">
            <GlassCard intensity="high" className="flex-1 flex flex-col p-0 overflow-hidden !rounded-[40px] shadow-2xl border-orange-100/50 dark:border-orange-900/20 bg-white/40 dark:bg-slate-900/40">
                <div className="px-8 py-6 border-b border-slate-50 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 flex justify-between items-center backdrop-blur-xl">
                    <div className="flex items-center gap-3">
                       <FileText size={18} className="text-orange-500" />
                       <span className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400">Submission Draft</span>
                    </div>
                    <button onClick={() => setInput('')} className="text-slate-300 hover:text-red-500 transition-colors p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/10"><RotateCcw size={18} /></button>
                </div>
                <div className="flex-1 p-3 bg-slate-50/5 relative">
                    <InputWithOCR value={input} onChange={setInput} placeholder="Paste your draft answer, essay, or creative piece here for AI-driven refinement..." user={user} minHeight="h-full" className="h-full !border-none !bg-transparent" />
                </div>
            </GlassCard>
            
            <GlassButton 
                onClick={handleImprove}
                loading={loading}
                loadingText="Synthesizing Improvements..."
                disabled={!input.trim()}
                className="w-full !py-8 shadow-2xl shadow-orange-500/10 text-xs tracking-[0.4em] !rounded-[24px]"
                icon={<Sparkles size={24} />}
            >
                START REFINEMENT
            </GlassButton>
        </div>

        {/* Console: Analysis */}
        <div className="lg:w-[58%] flex flex-col">
            <GlassCard intensity="high" className="flex-1 flex flex-col overflow-hidden p-0 border-orange-100 dark:border-orange-900/30 !rounded-[40px] shadow-[0_40px_100px_-20px_rgba(249,115,22,0.1)] bg-white dark:bg-slate-950">
                <div className="px-10 py-6 border-b border-slate-50 dark:border-slate-800 bg-orange-50/40 dark:bg-orange-950/30 flex justify-between items-center sticky top-0 z-30 backdrop-blur-2xl">
                    <div className="flex items-center gap-4">
                        <div className="p-2.5 bg-orange-100 dark:bg-orange-900/50 rounded-2xl text-orange-600 dark:text-orange-300 shadow-sm"><ClipboardList size={20} /></div>
                        <span className="text-[12px] font-black uppercase tracking-[0.3em] text-orange-700 dark:text-orange-300">Refinement Log & Result</span>
                    </div>
                    {result && !loading && (
                        <button 
                            onClick={handleSaveToLibrary}
                            disabled={isSaved}
                            className={`flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.25em] px-6 py-2.5 rounded-full border-2 transition-all ${isSaved ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-white dark:bg-slate-800 text-orange-600 border-orange-200 hover:bg-orange-50 hover:shadow-lg active:scale-95'}`}
                        >
                            {isSaved ? <><CheckCircle2 size={16}/> Saved</> : <><Save size={16}/> Persist Session</>}
                        </button>
                    )}
                </div>

                <div className="flex-1 overflow-y-auto p-10 md:p-14 lg:p-20 custom-scrollbar relative">
                    {/* Console Inner Border Console */}
                    <div className="min-h-full border-2 border-orange-500/10 rounded-[32px] p-8 md:p-14 bg-white/30 dark:bg-slate-950/30 shadow-inner relative z-10 overflow-hidden text-white leading-relaxed">
                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/notebook.png')] opacity-[0.02] pointer-events-none"></div>
                        
                        {loading ? (
                            <div className="h-full flex flex-col items-center justify-center space-y-10 py-24">
                                <div className="relative">
                                    <div className="w-24 h-24 border-[6px] border-orange-100 border-t-orange-500 rounded-full animate-spin"></div>
                                    <PenTool className="absolute inset-0 m-auto text-orange-500/50 animate-pulse" size={36} />
                                </div>
                                <div className="text-center space-y-4">
                                    <p className="text-[12px] font-black uppercase tracking-[0.4em] text-slate-300">Auditing Linguistic Integrity</p>
                                    <p className="text-xs font-bold text-slate-400 max-w-[340px] leading-relaxed mx-auto uppercase tracking-widest opacity-80">Enhancing vocabulary depth, grammatical precision, and tone mapping...</p>
                                </div>
                            </div>
                        ) : result ? (
                            <div className="animate-fade-in max-w-4xl mx-auto">
                                <div className="mb-12 flex items-center gap-4 opacity-40">
                                    <History size={18} className="text-orange-500" />
                                    <span className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500">Synthesized Output</span>
                                </div>
                                <div className="prose prose-orange dark:prose-invert prose-xl prose-projector font-serif max-w-none selection:bg-orange-100">
                                    <MarkdownRenderer content={result} />
                                </div>
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-slate-300 dark:text-slate-700 p-16 text-center space-y-12 opacity-50">
                                <div className="p-14 bg-slate-50 dark:bg-slate-900 rounded-[64px] shadow-inner ring-8 ring-white/5">
                                    <PenTool size={96} strokeWidth={1} />
                                </div>
                                <div className="space-y-4">
                                    <h4 className="font-black text-2xl uppercase tracking-tighter text-slate-400">Writing Terminal Offline</h4>
                                    <p className="text-[14px] font-bold text-slate-400 uppercase tracking-[0.2em] max-w-[400px] leading-relaxed mx-auto opacity-70">
                                        Provide your academic draft on the left. The AI will perform a multi-dimensional structural and stylistic audit to achieve excellence.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </GlassCard>
        </div>
      </div>
    </FeatureLayout>
  );
};