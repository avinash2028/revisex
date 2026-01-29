
import React, { useState } from 'react';
import { HelpCircle, Lightbulb } from 'lucide-react';
import { FeatureLayout } from '../components/FeatureLayout';
import { askWhyTutor } from '../services/gemini';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { User } from '../types';

interface Props {
  user: User;
  isTeacherMode: boolean;
  isExamMode: boolean;
}

export const WhyTutor: React.FC<Props> = ({ user, isTeacherMode, isExamMode }) => {
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');

  const handleAsk = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setResult('');
    const response = await askWhyTutor(question, isTeacherMode, isExamMode, user.language);
    setResult(response);
    setLoading(false);
  };

  const getSuggestions = () => {
    if (user.language === 'Hindi') {
        return [
            "संज्ञा और सर्वनाम में क्या अंतर है?",
            "मुहावरे का प्रयोग क्यों होता है?",
            "कारक के कितने भेद हैं?"
        ];
    } else if (user.language === 'French') {
        return [
            "Pourquoi utilise-t-on 'être' ici?",
            "C'est quoi le Passé Composé?",
            "Masculin ou Féminin?"
        ];
    }
    return [
        "Why do we use 'an' before hour?",
        "Why did the poet use the word 'wandered'?",
        "Why is Present Perfect Tense used here?"
    ];
  };

  return (
    <FeatureLayout
      title="AI 'Why?' Tutor"
      icon={<HelpCircle size={28} />}
      description={`Ask questions about ${user.language} rules and literary meanings.`}
      colorClass="bg-violet-600"
    >
      <div className="max-w-3xl mx-auto space-y-8">
        
        <div className="relative">
          <input
            type="text"
            className="w-full p-6 pr-32 text-xl rounded-full border-2 border-gray-200 dark:border-gray-700 focus:border-violet-500 focus:ring-4 focus:ring-violet-100 dark:focus:ring-violet-900/30 outline-none shadow-xl bg-white dark:bg-darkcard text-slate-800 dark:text-white placeholder-gray-400"
            placeholder="Ask a question..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
          />
          <button
            onClick={handleAsk}
            disabled={loading || !question.trim()}
            className="absolute right-2 top-2 bottom-2 bg-violet-600 hover:bg-violet-700 text-white px-6 rounded-full font-bold transition-all disabled:opacity-50"
          >
            {loading ? '...' : 'Ask'}
          </button>
        </div>

        {!result && (
          <div className="flex flex-wrap justify-center gap-3">
            {getSuggestions().map((s, i) => (
              <button
                key={i}
                onClick={() => setQuestion(s)}
                className="bg-white dark:bg-slate-800 text-violet-600 dark:text-violet-400 px-4 py-2 rounded-full text-sm font-medium border border-violet-100 dark:border-slate-700 hover:border-violet-300 transition-colors"
              >
                "{s}"
              </button>
            ))}
          </div>
        )}

        {result && (
          <div className="bg-white dark:bg-darkcard rounded-3xl p-8 shadow-2xl border border-violet-100 dark:border-slate-700 animate-fade-in relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
               <Lightbulb size={120} className="text-violet-600" />
            </div>
            <div className="relative z-10">
              <MarkdownRenderer content={result} />
            </div>
          </div>
        )}
      </div>
    </FeatureLayout>
  );
};
