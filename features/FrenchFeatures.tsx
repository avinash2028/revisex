
import React, { useState, useRef } from 'react';
import { 
  Repeat, 
  Mic, 
  Play,
  Volume2,
  PenTool,
  BookOpen,
  Ruler,
  Sparkles,
  Info,
  Search,
  CheckCircle2,
  History,
  FileText,
  Languages
} from 'lucide-react';
import { FeatureLayout } from '../components/FeatureLayout';
import { 
    generateSubjectToolResponse, generateTTS, checkAccent, 
    decodeBase64, decodeAudioData, generateWordContext, generateAnswerLengthAdvice 
} from '../services/gemini';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { User } from '../types';
import { InputWithOCR } from '../components/InputWithOCR';
import { GlassCard, GlassButton } from '../components/GlassUI';

interface Props {
  user: User;
}

// 1. CONJUGATION TRAINER
export const FrenchConjugation: React.FC<Props> = ({ user }) => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => { 
    if (!input) return; 
    setLoading(true); 
    const res = await generateSubjectToolResponse('french_conjugation', input, 'French'); 
    setResult(res); 
    setLoading(false); 
  };

  return (
    <FeatureLayout title="French Verb Trainer" icon={<Repeat size={24}/>} description="Master complex French tenses and conjugations with instant dual-pane translations." colorClass="bg-blue-600">
       <div className="flex flex-col lg:flex-row gap-8 items-start max-w-7xl mx-auto px-4">
           
           <div className="w-full lg:w-1/3 space-y-6">
                <GlassCard className="p-8 shadow-xl border-blue-50/50 dark:border-blue-900/20" intensity="high">
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2.5 bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-xl">
                                <Search size={18} />
                            </div>
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Search Verb</label>
                        </div>
                        
                        <div className="space-y-4">
                            <InputWithOCR 
                                value={input} 
                                onChange={setInput} 
                                placeholder="Enter a verb like 'Manger' or 'Être'..." 
                                user={user} 
                                minHeight="h-24" 
                                className="!rounded-3xl"
                            />
                            
                            <div className="flex flex-wrap gap-2">
                                {['Finir', 'Aller', 'Prendre'].map(word => (
                                    <button 
                                        key={word}
                                        onClick={() => setInput(word)}
                                        className="text-[10px] font-bold px-4 py-2 rounded-full bg-slate-50 dark:bg-slate-800 text-slate-500 hover:bg-blue-600 hover:text-white transition-all border border-slate-100 dark:border-slate-700 hover:border-blue-500 hover:shadow-lg active:scale-95"
                                    >
                                        {word}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <GlassButton onClick={handleGenerate} disabled={loading || !input} loading={loading} className="w-full !py-5 shadow-2xl !rounded-2xl" icon={<Sparkles size={18} />}>
                            Analyze Conjugation
                        </GlassButton>
                    </div>
                </GlassCard>

                <div className="p-6 bg-blue-50/30 dark:bg-blue-900/10 rounded-[32px] border border-blue-100/50 dark:border-blue-800/20 flex gap-4 items-start shadow-sm">
                    <div className="p-2 bg-blue-500 rounded-full text-white shrink-0"><Info size={14}/></div>
                    <p className="text-[11px] font-bold text-blue-700 dark:text-blue-300 uppercase tracking-widest leading-relaxed">
                        Tip: Hover over specific tenses in the results to see their English equivalents instantly.
                    </p>
                </div>
           </div>

           <div className="w-full lg:w-2/3">
                <GlassCard intensity="medium" className={`min-h-[500px] flex flex-col p-0 overflow-hidden !rounded-[40px] border-blue-50 dark:border-blue-800/40 shadow-2xl bg-white/40 dark:bg-slate-900/40`}>
                    <div className="px-10 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between backdrop-blur-xl bg-white/60 dark:bg-slate-950/40 sticky top-0 z-20">
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-600 dark:text-blue-400">Verb Analytics Dashboard</span>
                        </div>
                        {result && <CheckCircle2 size={18} className="text-emerald-500" />}
                    </div>
                    <div className="flex-grow p-10 md:p-14 overflow-y-auto custom-scrollbar">
                        {result ? (
                            <div className="animate-fade-in">
                                <MarkdownRenderer content={result} />
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-slate-300 dark:text-slate-700 space-y-8 py-20 opacity-50">
                                <div className="p-10 bg-slate-50 dark:bg-slate-800 rounded-[48px] shadow-inner">
                                    <Repeat size={80} strokeWidth={1} />
                                </div>
                                <div className="text-center space-y-3">
                                    <p className="font-black text-base uppercase tracking-[0.3em]">Conjugation Ready</p>
                                    <p className="text-[12px] font-bold uppercase tracking-widest max-w-[320px] leading-relaxed">Input a French verb to explore its structure and social usage contexts.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </GlassCard>
           </div>
       </div>
    </FeatureLayout>
  );
};

// 2. CONTEXT TRAINER
export const FrenchContextTrainer: React.FC<Props> = ({ user }) => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!input) return;
    setLoading(true);
    const res = await generateWordContext(input, 'French');
    setResult(res);
    setLoading(false);
  };

  return (
    <FeatureLayout title="French Context Master" icon={<BookOpen size={24}/>} description="Learn how to adapt your French vocabulary across Formal, Casual, and Literary social registers." colorClass="bg-indigo-600">
       <div className="flex flex-col lg:flex-row gap-8 items-start max-w-7xl mx-auto px-4">
           
           <div className="w-full lg:w-[40%] space-y-6">
                <GlassCard className="p-8 md:p-10 shadow-xl border-indigo-50/50" intensity="high">
                    <div className="space-y-8">
                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 pl-1">Word or Idiom</label>
                            <InputWithOCR value={input} onChange={setInput} placeholder="e.g. 'Boulot' (Job), 'Gagner'..." user={user} minHeight="h-28" />
                        </div>
                        <GlassButton onClick={handleGenerate} disabled={loading || !input} loading={loading} className="w-full !py-6 shadow-2xl !rounded-2xl" icon={<Sparkles size={20} />}>
                            Identify Registers
                        </GlassButton>
                    </div>
                </GlassCard>
                
                <div className="grid grid-cols-1 gap-4">
                    {[
                        { title: 'Soutenu (Formal)', desc: 'Official letters and academic papers.' },
                        { title: 'Courant (Standard)', desc: 'Professional environments and strangers.' },
                        { title: 'Familier (Casual)', desc: 'Friends, family, and street talk.' }
                    ].map((step, i) => (
                        <div key={i} className="group p-5 rounded-[24px] bg-white/60 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 flex flex-col gap-2 transition-all hover:border-indigo-300 dark:hover:border-indigo-800 hover:shadow-lg">
                            <span className="text-[10px] font-black uppercase text-indigo-500 tracking-[0.2em] group-hover:translate-x-1 transition-transform">{step.title}</span>
                            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 leading-relaxed">{step.desc}</p>
                        </div>
                    ))}
                </div>
           </div>

           <div className="w-full lg:w-[60%] flex flex-col">
                <GlassCard intensity="high" className="flex-1 flex flex-col overflow-hidden p-0 border-indigo-50 dark:border-indigo-800/40 !rounded-[40px] shadow-[0_32px_80px_rgba(0,0,0,0.1)] bg-white dark:bg-slate-950">
                    <div className="px-10 py-6 border-b border-slate-50 dark:border-slate-800 bg-indigo-50/40 dark:bg-indigo-950/30 flex justify-between items-center sticky top-0 z-20 backdrop-blur-3xl">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-indigo-100 dark:bg-indigo-900/50 rounded-2xl text-indigo-600 dark:text-indigo-300 shadow-sm">
                                <History size={18} />
                            </div>
                            <span className="text-[11px] font-black uppercase tracking-[0.3em] text-indigo-700 dark:text-indigo-300">Social Register Mapping</span>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-10 md:p-14 lg:p-20 custom-scrollbar">
                        {result ? (
                            <div className="animate-fade-in">
                                <MarkdownRenderer content={result} />
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-slate-300 dark:text-slate-700 p-16 text-center space-y-10">
                                <div className="p-12 bg-slate-50 dark:bg-slate-900 rounded-[56px] shadow-inner opacity-40">
                                    <BookOpen size={96} strokeWidth={1} />
                                </div>
                                <div className="space-y-4">
                                    <h4 className="font-black text-lg uppercase tracking-[0.3em] text-slate-400">Contextual Lab Active</h4>
                                    <p className="text-[13px] font-bold text-slate-400 uppercase tracking-[0.2em] max-w-[340px] leading-relaxed mx-auto opacity-70">
                                        French is a language of registers. Enter a word to see how its soul changes across social classes.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </GlassCard>
           </div>
       </div>
    </FeatureLayout>
  );
};

// 3. LENGTH COACH
export const FrenchLengthCoach: React.FC<Props> = ({ user }) => {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [marks, setMarks] = useState<'2' | '5'>('2');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!question || !answer) return;
    setLoading(true);
    const res = await generateAnswerLengthAdvice(question, answer, marks, 'French');
    setResult(res);
    setLoading(false);
  };

  return (
    <FeatureLayout title="French Exam Auditor" icon={<Ruler size={24}/>} description="Validate if your French response has the necessary depth, grammar, and nuance for 2-mark or 5-mark exams." colorClass="bg-emerald-600">
       <div className="flex flex-col lg:flex-row gap-8 h-full min-h-[700px] max-w-7xl mx-auto px-4 items-stretch">
           
           <div className="w-full lg:w-[45%] flex flex-col space-y-6">
                <GlassCard className="flex-grow p-10 space-y-8 shadow-xl !rounded-[40px]" intensity="high">
                    <div className="space-y-2">
                        <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">Target Question</label>
                        <input type="text" value={question} onChange={e => setQuestion(e.target.value)} className="w-full p-5 rounded-[20px] border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 outline-none font-bold text-sm focus:border-emerald-500 transition-all shadow-inner" placeholder="e.g. Pourquoi Victor Hugo est-il célèbre?" />
                    </div>
                    <div className="space-y-3">
                        <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">Target Points</label>
                        <div className="flex gap-4">
                            {(['2', '5'] as const).map(m => (
                                <button key={m} onClick={() => setMarks(m)} className={`flex-1 py-4 rounded-2xl font-black text-xs transition-all border-2 ${marks === m ? 'bg-emerald-600 text-white border-emerald-500 shadow-xl' : 'bg-white dark:bg-slate-800 text-slate-400 border-slate-100 dark:border-slate-800 hover:border-emerald-200'}`}>{m} Point Logic</button>
                            ))}
                        </div>
                    </div>
                    <div className="flex-grow flex flex-col space-y-2">
                        <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">Your Draft Response</label>
                        <InputWithOCR value={answer} onChange={setAnswer} placeholder="Paste your French draft here for auditing..." user={user} minHeight="h-56" className="flex-grow" />
                    </div>
                </GlassCard>
                
                <GlassButton onClick={handleGenerate} disabled={loading || !answer || !question} loading={loading} className="w-full !py-7 shadow-2xl shadow-emerald-500/10 text-xs tracking-[0.3em] !rounded-2xl" variant="primary" icon={<CheckCircle2 size={20} />}>
                    Start Structural Audit
                </GlassButton>
           </div>

           <div className="w-full lg:w-[55%] flex flex-col">
                <GlassCard intensity="medium" className="flex-1 flex flex-col overflow-hidden p-0 !rounded-[40px] shadow-2xl bg-white/50 dark:bg-slate-900/50">
                    <div className="px-10 py-6 border-b border-slate-100 dark:border-slate-800 bg-emerald-50/40 dark:bg-emerald-950/20 flex justify-between items-center backdrop-blur-2xl">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 bg-emerald-100 dark:bg-emerald-900/40 rounded-2xl text-emerald-600 dark:text-emerald-400 shadow-sm"><FileText size={18} /></div>
                            <span className="text-[11px] font-black uppercase tracking-[0.3em] text-emerald-700 dark:text-emerald-300">Auditor's Findings</span>
                        </div>
                    </div>
                    <div className="flex-grow p-10 md:p-14 lg:p-16 overflow-y-auto custom-scrollbar">
                        {result ? (
                            <div className="animate-fade-in">
                                <MarkdownRenderer content={result} />
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-slate-300 dark:text-slate-700 p-16 text-center space-y-10 opacity-60">
                                <div className="p-12 bg-slate-50 dark:bg-slate-800/80 rounded-[56px] shadow-inner">
                                    <Ruler size={96} strokeWidth={1} />
                                </div>
                                <div className="space-y-4">
                                    <h4 className="font-black text-lg uppercase tracking-[0.3em] text-slate-400">Auditor Standby</h4>
                                    <p className="text-[13px] font-bold text-slate-400 uppercase tracking-[0.2em] max-w-[360px] leading-relaxed mx-auto">
                                        The auditor will examine your French word choice and sentence density against standard marking schemes.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </GlassCard>
           </div>
       </div>
    </FeatureLayout>
  );
};

// 4. ACCENT & PHONETICS COACH
export const FrenchAccentCoach: React.FC<Props> = ({ user }) => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => { 
    if (!input) return; 
    setLoading(true); 
    const res = await checkAccent(input); 
    setResult(res); 
    setLoading(false); 
  };

  return (
    <FeatureLayout title="French Orthography Coach" icon={<PenTool size={24}/>} description="Automatically fix missing accents (é, è, ê, ç) and learn the phonetic logic behind them." colorClass="bg-purple-600">
       <div className="flex flex-col lg:flex-row gap-8 items-start max-w-7xl mx-auto px-4">
           <div className="w-full lg:w-1/2 space-y-6">
                <GlassCard className="p-10 shadow-xl !rounded-[40px]" intensity="high">
                    <div className="space-y-8">
                        <div className="space-y-2">
                            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">French Text (Standard Input)</label>
                            <InputWithOCR value={input} onChange={setInput} placeholder="e.g. 'J'ai ete a la foret' (Missing accents)..." user={user} minHeight="h-56" />
                        </div>
                        <GlassButton onClick={handleGenerate} disabled={loading || !input} loading={loading} className="w-full !py-6 shadow-2xl !rounded-2xl text-xs tracking-widest" icon={<Sparkles size={20} />}>
                            Fix Accents & Explain Rules
                        </GlassButton>
                    </div>
                </GlassCard>
                <div className="p-6 bg-purple-50/40 dark:bg-purple-900/10 rounded-[32px] border border-purple-100/50 flex gap-5 items-center shadow-sm">
                    <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-2xl text-purple-600 shadow-inner"><Info size={20}/></div>
                    <p className="text-[11px] font-bold text-purple-700 dark:text-purple-300 uppercase tracking-widest leading-relaxed">
                        Master the difference between Grave (è) and Acute (é) phonetics.
                    </p>
                </div>
           </div>
           
           <div className="w-full lg:w-1/2">
                <GlassCard intensity="medium" className="min-h-[500px] p-10 md:p-14 !rounded-[40px] bg-white/40 dark:bg-slate-900/40 shadow-2xl border-purple-50/30">
                    {result ? (
                        <div className="animate-fade-in">
                            <MarkdownRenderer content={result} />
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-slate-300 dark:text-slate-700 py-12 text-center space-y-8 opacity-40">
                             <div className="p-10 bg-slate-50 dark:bg-slate-800 rounded-[48px] shadow-inner">
                                <PenTool size={80} strokeWidth={1} />
                             </div>
                             <p className="font-black text-base uppercase tracking-[0.3em]">Orthography Output</p>
                        </div>
                    )}
                </GlassCard>
           </div>
       </div>
    </FeatureLayout>
  );
};

// 5. PRONUNCIATION STUDIO
export const FrenchPronounce: React.FC<Props> = ({ user }) => {
  const [input, setInput] = useState('');
  const [audioData, setAudioData] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [voice, setVoice] = useState('Kore');
  const audioContextRef = useRef<AudioContext | null>(null);

  const handleGenerate = async () => {
    if (!input) return;
    setLoading(true);
    const res = await generateTTS(input, 'French', voice);
    setAudioData(res);
    setLoading(false);
  };

  const playAudio = async () => {
    if (!audioData) return;
    if (!audioContextRef.current) { 
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 }); 
    }
    const ctx = audioContextRef.current;
    if (ctx.state === 'suspended') await ctx.resume();
    const data = decodeBase64(audioData);
    const buffer = await decodeAudioData(data, ctx, 24000, 1);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start();
  };

  return (
    <FeatureLayout title="French Phonetics Studio" icon={<Mic size={24}/>} description="Refine your French accent by listening to native-grade vocal personas across different speaking styles." colorClass="bg-indigo-600">
       <div className="max-w-3xl mx-auto space-y-8 px-4">
            <GlassCard className="p-10 space-y-10 shadow-2xl !rounded-[48px]" intensity="high">
                <div className="space-y-4">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">Phonetics Lab Input</label>
                    <InputWithOCR value={input} onChange={setInput} placeholder="Paste French sentences here to hear the proper cadence and liaison..." user={user} minHeight="h-36" />
                </div>
                
                <div className="space-y-5">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">Vocal Profile</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {[
                            { id: 'Kore', label: 'Balanced (Neutral French)' },
                            { id: 'Puck', label: 'Energetic (Dynamic Style)' },
                            { id: 'Charon', label: 'Deep (Broadcast News)' },
                            { id: 'Zephyr', label: 'Soft (Intimate/Casual)' }
                        ].map(v => (
                            <button key={v.id} onClick={() => setVoice(v.id)} className={`p-5 rounded-2xl border-2 text-[11px] font-black uppercase tracking-widest transition-all ${voice === v.id ? 'bg-indigo-50 border-indigo-500 text-indigo-700 shadow-xl scale-[1.02]' : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-800 text-slate-400 hover:border-indigo-200'}`}>
                                {v.label}
                            </button>
                        ))}
                    </div>
                </div>

                {!audioData ? ( 
                    <GlassButton onClick={handleGenerate} disabled={loading || !input} loading={loading} className="w-full !py-6 shadow-2xl !rounded-2xl text-xs tracking-[0.2em]" icon={<Volume2 size={20} />}>
                        Generate French Audio
                    </GlassButton> 
                ) : ( 
                    <div className="bg-indigo-50/50 dark:bg-indigo-900/20 p-12 rounded-[40px] border-2 border-indigo-100 dark:border-indigo-800 text-center animate-melt-open shadow-inner">
                        <div className="flex flex-col items-center gap-2 mb-8">
                             <CheckCircle2 size={32} className="text-indigo-500 mb-2" />
                             <p className="font-black text-indigo-800 dark:text-indigo-300 text-[11px] uppercase tracking-[0.4em]">Audio Masterpiece Ready</p>
                        </div>
                        <button onClick={playAudio} className="bg-indigo-600 text-white px-14 py-6 rounded-full font-black text-sm uppercase tracking-[0.2em] hover:bg-indigo-700 flex items-center justify-center gap-4 mx-auto shadow-[0_20px_50px_rgba(79,70,229,0.3)] hover:scale-105 transition-all active:scale-95 group">
                            <Play size={24} className="group-hover:fill-current" /> Hear Phonetics
                        </button>
                        <button onClick={() => setAudioData(null)} className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mt-10 hover:text-indigo-600 transition-colors underline underline-offset-8 decoration-indigo-200">Start New Lesson</button>
                    </div> 
                )}
            </GlassCard>

            <div className="bg-white/40 dark:bg-slate-900/40 p-8 rounded-[40px] border border-slate-100 dark:border-slate-800 flex gap-6 items-center shadow-sm">
                 <div className="w-16 h-16 rounded-3xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-500 flex-shrink-0 shadow-inner">
                    <Languages size={32} strokeWidth={1.5} />
                 </div>
                 <p className="text-sm font-bold text-slate-500 dark:text-slate-400 leading-relaxed uppercase tracking-widest opacity-80 italic">
                    "Listening to native cadence is the fastest path to internalizing the silent consonants and liaison rules of the French language."
                 </p>
            </div>
       </div>
    </FeatureLayout>
  );
};
