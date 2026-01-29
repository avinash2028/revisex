
import React, { useState } from 'react';
import { Stethoscope, CheckCircle2 } from 'lucide-react';
import { FeatureLayout } from '../components/FeatureLayout';
import { checkGrammar } from '../services/gemini';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { User } from '../types';
import { InputWithOCR } from '../components/InputWithOCR';

interface Props {
  user: User;
  isTeacherMode: boolean;
  isExamMode: boolean;
  onTrack?: () => void;
}

export const GrammarDoctor: React.FC<Props> = ({ user, isTeacherMode, isExamMode, onTrack }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');

  const handleCheck = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setResult('');
    const response = await checkGrammar(input, isTeacherMode, isExamMode, user.language);
    setResult(response);
    setLoading(false);
    if (onTrack) onTrack();
  };

  const getPlaceholder = () => {
      switch(user.language) {
          case 'Hindi': return "एक वाक्य टाइप करें: 'राम ने खाना खाई।'";
          case 'French': return "Tapez une phrase: 'Elle est allé au cinéma.'";
          default: return "Type a sentence like: 'She don't like playing football.'";
      }
  };

  return (
    <FeatureLayout
      title="Grammar Doctor"
      icon={<Stethoscope size={28} />}
      description={`Fix mistakes and learn the rules behind them in ${user.language}.`}
      colorClass="bg-rose-500"
    >
      <div className="space-y-6">
        <div className="backdrop-blur-xl bg-white/70 dark:bg-slate-900/70 rounded-3xl shadow-sm border border-white/50 dark:border-slate-700/50 p-6">
          <InputWithOCR value={input} onChange={setInput} placeholder={getPlaceholder()} user={user} minHeight="h-32" />
          <div className="flex justify-end mt-4">
             <button
              onClick={handleCheck}
              disabled={loading || !input.trim()}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-3 px-8 rounded-full shadow-lg shadow-rose-500/20 transform active:scale-95 transition-all flex items-center space-x-2 disabled:opacity-50"
            >
              {loading ? <span>Diagnosing...</span> : <><CheckCircle2 size={20} /><span>Check Grammar</span></>}
            </button>
          </div>
        </div>

        {result && (
          <div className="backdrop-blur-xl bg-white/80 dark:bg-slate-900/80 rounded-3xl shadow-md border-l-8 border-rose-500 p-8 animate-slide-up border-y border-r border-white/50 dark:border-slate-700/50">
            <MarkdownRenderer content={result} />
          </div>
        )}
      </div>
    </FeatureLayout>
  );
};
