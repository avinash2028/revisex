
import React, { useState } from 'react';
import { CheckCheck, Sparkles, RefreshCw, AlertCircle, ThumbsUp } from 'lucide-react';
import { FeatureLayout } from '../components/FeatureLayout';
import { checkSpelling } from '../services/gemini';
import { User, SpellingResponse } from '../types';
import { InputWithOCR } from '../components/InputWithOCR';

interface Props { user: User; }

export const SpellingBee: React.FC<Props> = ({ user }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SpellingResponse | null>(null);

  const handleCheck = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setResult(null);
    const response = await checkSpelling(input, user.language);
    setResult(response);
    setLoading(false);
  };

  return (
    <FeatureLayout title="Spelling Bee Helper" icon={<CheckCheck size={24} />} description={`Improve your ${user.language} spelling.`} colorClass="bg-teal-500">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="backdrop-blur-xl bg-white/70 dark:bg-slate-900/70 rounded-3xl shadow-sm border border-white/50 dark:border-slate-700/50 p-6">
            <label className="block text-sm font-bold text-slate-500 mb-2 uppercase tracking-wide pl-1">Type or Scan text</label>
            <InputWithOCR value={input} onChange={setInput} placeholder={user.language === 'French' ? "Tapez votre texte ici..." : "Type your sentences here..."} user={user} minHeight="h-48" />
            <button onClick={handleCheck} disabled={loading || !input.trim()} className="w-full mt-6 bg-teal-600 hover:bg-teal-700 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-teal-500/20 disabled:opacity-50 transition-all flex items-center justify-center space-x-2">
              {loading ? <span className="animate-pulse">Checking Spelling...</span> : <><Sparkles size={20} /><span>Check My Spelling</span></>}
            </button>
          </div>
        </div>

        <div className="backdrop-blur-xl bg-white/70 dark:bg-slate-900/70 rounded-3xl shadow-sm border border-white/50 dark:border-slate-700/50 p-8 min-h-[400px]">
           {!result && !loading && (
             <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center"><CheckCheck size={64} className="mb-4 opacity-20" /><p className="text-lg font-medium">Corrections appear here.</p></div>
           )}
           {loading && (
             <div className="h-full flex flex-col items-center justify-center space-y-4"><RefreshCw className="animate-spin text-teal-500" size={48} /><p className="text-slate-500 font-medium">Finding helpful tips...</p></div>
           )}
           {result && (
             <div className="space-y-6 animate-fade-in">
                {result.errors.length === 0 ? (
                    <div className="text-center py-10"><ThumbsUp size={64} className="mx-auto text-teal-500 mb-4" /><h3 className="text-2xl font-bold text-slate-800 dark:text-white">Great Job!</h3><p className="text-slate-500">No spelling errors found.</p></div>
                ) : (
                    <>
                        <div className="bg-teal-50/50 dark:bg-teal-900/20 p-6 rounded-2xl border border-teal-100/50 dark:border-teal-800/30 backdrop-blur-sm">
                             <h3 className="font-bold text-teal-800 dark:text-teal-300 mb-3 flex items-center gap-2"><Sparkles size={18} /> Improved Text</h3>
                             <p className="text-lg leading-relaxed text-slate-800 dark:text-slate-200 font-serif">{result.improvedText}</p>
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-4 uppercase text-xs tracking-wider">Suggestions & Tips</h3>
                            <div className="space-y-4">
                                {result.errors.map((error, idx) => (
                                    <div key={idx} className="p-4 rounded-xl border border-white/50 dark:border-slate-700 bg-white/40 dark:bg-slate-800/40 flex flex-col md:flex-row gap-4 items-start backdrop-blur-sm">
                                        <div className="flex-shrink-0 pt-1"><AlertCircle size={20} className="text-red-500" /></div>
                                        <div>
                                            <div className="flex flex-wrap items-baseline gap-2 mb-1">
                                                <span className="line-through text-slate-400 font-medium">{error.original}</span><span className="text-slate-400">→</span><span className="text-teal-600 dark:text-teal-400 font-bold text-lg">{error.suggestion}</span>
                                            </div>
                                            <p className="text-sm text-slate-600 dark:text-slate-400 italic mb-2">"{error.explanation}"</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}
             </div>
           )}
        </div>
      </div>
    </FeatureLayout>
  );
};
