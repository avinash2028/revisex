import React, { useState, useRef } from 'react';
import { BookOpen, Sparkles, HelpCircle, ChevronRight, CheckCircle2, RotateCcw, AlertTriangle, FileQuestion, BookMarked, Volume2, Loader2, Play } from 'lucide-react';
import { FeatureLayout } from '../components/FeatureLayout';
import { ExplainerMode, User, AccessibilityConfig } from '../types';
import { generateExplanation, askWhyTutor, generateTTS, decodeBase64, decodeAudioData } from '../services/gemini';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { saveItem } from '../services/storage';
import { InputWithOCR } from '../components/InputWithOCR';
import { GlassCard, GlassButton } from '../components/GlassUI';

interface Props {
  user: User;
  isTeacherMode: boolean;
  isExamMode: boolean;
  accessibility: AccessibilityConfig;
  onTrack?: () => void;
}

export const SmartExplainer: React.FC<Props> = ({ user, isTeacherMode, isExamMode, accessibility, onTrack }) => {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<ExplainerMode>(ExplainerMode.SIMPLE);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [audioLoading, setAudioLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);

  const handleExplain = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setResult('');
    setSaved(false);
    try {
        const response = await generateExplanation(input, mode, isTeacherMode, isExamMode, user.language);
        setResult(response);
        saveItem(user.id, 'explanation', `Explanation: ${input.slice(0, 30)}...`, response, user.language, { mode });
        setSaved(true);
        if (onTrack) onTrack();
    } finally { setLoading(false); }
  };

  const handleReadAloud = async () => {
    if (!result || audioLoading) return;
    setAudioLoading(true);
    try {
      const audioData = await generateTTS(result.slice(0, 1000), user.language);
      if (audioData) {
        if (!audioContextRef.current) audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const ctx = audioContextRef.current;
        if (ctx.state === 'suspended') await ctx.resume();
        const data = decodeBase64(audioData);
        const buffer = await decodeAudioData(data, ctx, 24000, 1);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start();
      }
    } finally { setAudioLoading(false); }
  };

  return (
    <FeatureLayout title="Smart Explainer" icon={<BookOpen />} description="Deep analysis and contextual simplification for middle school texts.">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <GlassCard intensity="high" className="p-6">
            <div className="space-y-6">
                <InputWithOCR value={input} onChange={setInput} placeholder="Paste text here..." user={user} minHeight="h-48" />
                <div className="grid grid-cols-2 gap-2">
                    {Object.values(ExplainerMode).map((m) => (
                        <button key={m} onClick={() => setMode(m)} className={`p-3 rounded-xl text-[9px] font-bold border-2 transition-all text-left ${mode === m ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 border-slate-100 text-slate-500'}`}>{m}</button>
                    ))}
                </div>
                <GlassButton onClick={handleExplain} loading={loading} disabled={!input.trim()} className="w-full !py-4" icon={<Sparkles size={18} />}>Explain Text</GlassButton>
            </div>
          </GlassCard>
        </div>

        <div className="lg:col-span-7 h-full min-h-[500px]">
            {result || loading ? (
                <GlassCard intensity="medium" className="h-full flex flex-col p-0 overflow-hidden">
                    <div className="flex items-center justify-between px-6 py-4 border-b bg-white/80 backdrop-blur-xl">
                        <span className="text-[9px] font-black uppercase tracking-widest text-emerald-600">Neural Synthesis</span>
                        <div className="flex gap-2">
                            {accessibility.readAloud && result && (
                                <button onClick={handleReadAloud} disabled={audioLoading} className="p-2 rounded-full bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-all">
                                    {audioLoading ? <Loader2 size={14} className="animate-spin" /> : <Volume2 size={14} />}
                                </button>
                            )}
                            {saved && <CheckCircle2 size={14} className="text-emerald-500" />}
                        </div>
                    </div>
                    <div className="flex-grow overflow-y-auto p-8 custom-scrollbar">
                        {loading ? (
                            <div className="h-full flex flex-col items-center justify-center space-y-4">
                                <Loader2 className="animate-spin text-emerald-500" size={32} />
                                <p className="text-[9px] font-black uppercase text-slate-300">Unpacking Context...</p>
                            </div>
                        ) : (
                            <div className="animate-fade-in prose-projector"><MarkdownRenderer content={result} /></div>
                        )}
                    </div>
                </GlassCard>
            ) : (
                <div className="h-full flex flex-col items-center justify-center p-12 text-center opacity-40 border-2 border-dashed rounded-3xl">
                    <BookOpen size={48} strokeWidth={1} className="mb-4" />
                    <p className="text-[10px] font-black uppercase tracking-widest">Input source to begin synthesis</p>
                </div>
            )}
        </div>
      </div>
    </FeatureLayout>
  );
};