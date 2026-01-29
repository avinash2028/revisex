
import React, { useState, useRef } from 'react';
import { BookOpen, Ruler, Sparkles, Mic, Volume2, Play } from 'lucide-react';
import { FeatureLayout } from '../components/FeatureLayout';
import { generateWordContext, generateAnswerLengthAdvice, generateTTS, decodeBase64, decodeAudioData } from '../services/gemini';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { User } from '../types';
import { InputWithOCR } from '../components/InputWithOCR';

interface Props {
  user: User;
}

export const EnglishContextTrainer: React.FC<Props> = ({ user }) => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!input) return;
    setLoading(true);
    const res = await generateWordContext(input, 'English');
    setResult(res);
    setLoading(false);
  };

  return (
    <FeatureLayout title="Word-in-Context Trainer" icon={<BookOpen size={24}/>} description="Learn usage in formal, informal, and literary contexts." colorClass="bg-blue-600">
       <div className="grid md:grid-cols-2 gap-6">
           <div className="space-y-4">
                <label className="block text-sm font-bold text-gray-500">Enter a Word</label>
                <InputWithOCR value={input} onChange={setInput} placeholder="e.g. 'Bear' or 'Run'" user={user} minHeight="h-16" />
                <button onClick={handleGenerate} disabled={loading || !input} className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50">
                    {loading ? 'Analyzing...' : 'Show Contexts'}
                </button>
           </div>
           <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-gray-200 dark:border-slate-800 min-h-[300px]">
               <MarkdownRenderer content={result} />
           </div>
       </div>
    </FeatureLayout>
  );
};

export const EnglishLengthCoach: React.FC<Props> = ({ user }) => {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [marks, setMarks] = useState<'2' | '5'>('2');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!question || !answer) return;
    setLoading(true);
    // Fix: Pass required user.language as 4th argument
    const res = await generateAnswerLengthAdvice(question, answer, marks, user.language);
    setResult(res);
    setLoading(false);
  };

  return (
    <FeatureLayout title="Answer Length Coach" icon={<Ruler size={24}/>} description="Check if your answer fits 2-mark or 5-mark limits." colorClass="bg-green-600">
       <div className="grid md:grid-cols-2 gap-6">
           <div className="space-y-4">
                <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-500">Question</label>
                    <input type="text" value={question} onChange={e => setQuestion(e.target.value)} className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" placeholder="Question text..." />
                </div>
                
                <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-500">Target Marks</label>
                    <div className="flex gap-2">
                        <button onClick={() => setMarks('2')} className={`px-4 py-2 rounded-lg font-bold border ${marks === '2' ? 'bg-green-100 text-green-700 border-green-500' : 'bg-white border-slate-300'}`}>2 Marks</button>
                        <button onClick={() => setMarks('5')} className={`px-4 py-2 rounded-lg font-bold border ${marks === '5' ? 'bg-green-100 text-green-700 border-green-500' : 'bg-white border-slate-300'}`}>5 Marks</button>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="block text-sm font-bold text-gray-500">Your Answer Draft</label>
                    <InputWithOCR value={answer} onChange={setAnswer} placeholder="Type your answer..." user={user} minHeight="h-32" />
                </div>

                <button onClick={handleGenerate} disabled={loading || !answer} className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 disabled:opacity-50">
                    {loading ? 'Checking...' : 'Check Length & Depth'}
                </button>
           </div>
           <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-gray-200 dark:border-slate-800 min-h-[300px]">
               <MarkdownRenderer content={result} />
           </div>
       </div>
    </FeatureLayout>
  );
};

export const EnglishAccentCoach: React.FC<Props> = ({ user }) => {
  const [input, setInput] = useState('');
  const [audioData, setAudioData] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [voice, setVoice] = useState('Kore');
  const audioContextRef = useRef<AudioContext | null>(null);

  const handleGenerate = async () => {
    if (!input) return;
    setLoading(true);
    const res = await generateTTS(input, 'English', voice);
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
    <FeatureLayout title="Pro Pronunciation Studio" icon={<Mic size={24}/>} description="Hear text spoken in different styles and intonations." colorClass="bg-purple-600">
       <div className="max-w-xl mx-auto space-y-6">
            <div className="space-y-4">
                <label className="block text-sm font-bold text-gray-500">Text to Pronounce</label>
                <InputWithOCR value={input} onChange={setInput} placeholder="Enter English text..." user={user} minHeight="h-32" />
                
                <div>
                    <label className="block text-sm font-bold text-gray-500 mb-2">Select Style/Voice</label>
                    <div className="grid grid-cols-2 gap-3">
                        {[
                            { id: 'Kore', label: 'Balanced (Neutral)' },
                            { id: 'Puck', label: 'Energetic' },
                            { id: 'Charon', label: 'Deep (Formal)' },
                            { id: 'Zephyr', label: 'Soft (Calm)' }
                        ].map(v => (
                            <button 
                                key={v.id} 
                                onClick={() => setVoice(v.id)}
                                className={`p-3 rounded-xl border text-sm font-bold transition-all ${voice === v.id ? 'bg-purple-100 border-purple-500 text-purple-700' : 'bg-white border-slate-200 text-slate-600'}`}
                            >
                                {v.label}
                            </button>
                        ))}
                    </div>
                </div>

                {!audioData ? ( 
                    <button onClick={handleGenerate} disabled={loading || !input} className="w-full bg-purple-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center gap-2">
                        {loading ? <span className="animate-spin">...</span> : <Volume2 size={20} />}
                        <span>Generate Audio</span>
                    </button> 
                ) : ( 
                    <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-xl border border-green-200 dark:border-green-800 text-center">
                        <p className="font-bold text-green-800 dark:text-green-300 mb-4">Audio Ready</p>
                        <button onClick={playAudio} className="bg-green-600 text-white px-8 py-3 rounded-full font-bold hover:bg-green-700 flex items-center justify-center gap-2 mx-auto shadow-lg hover:scale-105 transition-transform">
                            <Play size={24} /> <span>Play Pronunciation</span>
                        </button>
                        <button onClick={() => setAudioData(null)} className="text-sm text-gray-400 mt-4 underline hover:text-gray-600">Try new text</button>
                    </div> 
                )}
            </div>
       </div>
    </FeatureLayout>
  );
};
