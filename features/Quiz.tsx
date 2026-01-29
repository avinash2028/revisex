
import React, { useState, useEffect } from 'react';
import { Timer, Trophy, AlertCircle, Play, RefreshCw, Check, X, Loader2 } from 'lucide-react';
import { FeatureLayout } from '../components/FeatureLayout';
import { generateQuiz } from '../services/gemini';
import { QuizQuestion, User } from '../types';

interface Props {
    user: User;
    onComplete: (score: number, total: number) => void;
}

export const Quiz: React.FC<Props> = ({ user, onComplete }) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loadingText, setLoadingText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [quizState, setQuizState] = useState<'start' | 'playing' | 'end'>('start');
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [timer, setTimer] = useState(15);
  const [topic, setTopic] = useState('');

  useEffect(() => {
    if (user.language === 'English') setTopic('General Grammar');
    else if (user.language === 'Hindi') setTopic('Vyakaran (General Grammar)');
    else if (user.language === 'French') setTopic('Grammaire de base');
  }, [user.language]);

  const loadingMessages = ["Drafting...", "Polishing...", "Readying..."];

  useEffect(() => {
    let interval: any;
    if (quizState === 'playing' && !showExplanation && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0 && !showExplanation) {
       // Only auto-show if time runs out, but don't auto-select if user hasn't clicked
       setShowExplanation(true);
    }
    return () => clearInterval(interval);
  }, [quizState, timer, showExplanation]);

  const startQuiz = async () => {
    setLoading(true);
    setError(null);
    setProgress(20);
    setLoadingText(loadingMessages[0]);
    
    const progressInterval = setInterval(() => {
        setProgress(prev => {
            if (prev >= 95) return 95;
            return prev + Math.random() * 10;
        });
    }, 200);

    let msgIndex = 0;
    const msgInterval = setInterval(() => {
        msgIndex = (msgIndex + 1) % loadingMessages.length;
        setLoadingText(loadingMessages[msgIndex]);
    }, 800);

    try {
        const data = await generateQuiz(topic, user.language);
        clearInterval(progressInterval);
        clearInterval(msgInterval);
        setProgress(100);

        if (data && data.questions && data.questions.length > 0) {
            setQuestions(data.questions);
            setCurrentIndex(0);
            setScore(0);
            setTimer(15);
            setSelectedOption(null);
            setShowExplanation(false);
            setQuizState('playing'); 
            setLoading(false); 
        } else {
            setError("Could not generate a quiz. Please try again.");
            setLoading(false);
        }
    } catch (e) {
        clearInterval(progressInterval);
        clearInterval(msgInterval);
        setError("Network error. Please check your connection.");
        setLoading(false);
    }
  };

  const handleOptionClick = (index: number) => {
    if (showExplanation) return;
    setSelectedOption(index);
    setShowExplanation(true);
    if (index === questions[currentIndex].correctAnswer) {
      setScore((prev) => prev + 1);
    }
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setShowExplanation(false);
      setTimer(15);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
      setQuizState('end');
      if (questions.length > 0) {
          onComplete(score, questions.length);
      }
  };

  const currentQ = questions[currentIndex];

  const getTopicOptions = () => {
      if (user.language === 'English') {
          return ['General Grammar', 'Prepositions', 'Tenses', 'Active & Passive Voice', 'Vocabulary', 'Figures of Speech'];
      } else if (user.language === 'Hindi') {
          return ['Vyakaran (General Grammar)', 'Sangya & Sarvanam (Nouns/Pronouns)', 'Karak', 'Muhavare', 'Visheshan'];
      } else {
          return ['Grammaire de base', 'Verbes (Conjugation)', 'Articles', 'Adjectifs', 'Vocabulaire'];
      }
  };

  const renderGameContent = () => {
      if (!currentQ) return <div className="flex flex-col items-center justify-center h-64 text-slate-400"><Loader2 className="animate-spin mb-2" /><p>Loading question...</p></div>;

      return (
        <div className="space-y-6 animate-fade-in pb-12">
            <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                    Question {currentIndex + 1}/{questions.length}
                </span>
                <div className={`flex items-center space-x-2 font-mono text-xl font-bold ${timer < 5 && !showExplanation ? 'text-red-500' : 'text-amber-500'}`}>
                    <Timer size={20} />
                    <span>00:{timer < 10 ? `0${timer}` : timer}</span>
                </div>
            </div>

            <div className="backdrop-blur-xl bg-white/80 dark:bg-slate-900/80 rounded-3xl shadow-lg p-6 md:p-8 border border-white/50 dark:border-slate-700/50">
                <h3 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white mb-8">
                    {currentQ.question}
                </h3>

                <div className="space-y-3">
                    {currentQ.options.map((opt, idx) => {
                        let btnClass = "bg-white/40 dark:bg-slate-800/40 border-white/40 dark:border-slate-700 hover:bg-amber-50/50 dark:hover:bg-amber-900/20 hover:border-amber-300";
                        
                        if (showExplanation) {
                            if (idx === currentQ.correctAnswer) {
                                btnClass = "bg-green-100/60 dark:bg-green-900/40 border-green-500 text-green-800 dark:text-green-300 ring-2 ring-green-500/20";
                            } else if (idx === selectedOption) {
                                btnClass = "bg-red-100/60 dark:bg-red-900/40 border-red-500 text-red-800 dark:text-red-300";
                            } else {
                                btnClass = "opacity-50 border-transparent cursor-not-allowed";
                            }
                        }
                        
                        return (
                            <button
                                key={idx}
                                onClick={() => handleOptionClick(idx)}
                                disabled={showExplanation}
                                className={`w-full text-left p-5 rounded-2xl border-2 font-medium transition-all flex justify-between items-center backdrop-blur-sm ${btnClass} text-slate-800 dark:text-slate-200 shadow-sm`}
                            >
                                <span>{opt}</span>
                                {showExplanation && idx === currentQ.correctAnswer && <Check size={20} />}
                                {showExplanation && idx === selectedOption && idx !== currentQ.correctAnswer && <X size={20} />}
                            </button>
                        );
                    })}
                </div>

                {showExplanation && (
                    <div className="mt-8 p-6 bg-amber-50/60 dark:bg-amber-900/20 rounded-2xl border border-amber-100/50 dark:border-amber-800/30 animate-fade-in backdrop-blur-sm">
                        <div className="flex items-start space-x-3 text-amber-800 dark:text-amber-200">
                            <AlertCircle size={20} className="mt-1 flex-shrink-0" />
                            <div>
                                <p className="font-bold mb-1">Explanation</p>
                                <p className="text-sm opacity-90 leading-relaxed">{currentQ.explanation}</p>
                            </div>
                        </div>
                        <button 
                            onClick={nextQuestion}
                            className="mt-6 w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-4 rounded-xl font-bold hover:shadow-lg transition-all text-lg"
                        >
                            {currentIndex === questions.length - 1 ? "Finish Quiz" : "Next Question"}
                        </button>
                    </div>
                )}
            </div>
        </div>
      );
  };

  return (
    <FeatureLayout title="Flash-Recall Quiz" icon={<Timer size={28} />} description={`Test your ${user.language} knowledge.`} colorClass="bg-amber-500">
      <div className="max-w-2xl mx-auto">
        {quizState === 'start' && (
          <div className="backdrop-blur-xl bg-white/70 dark:bg-slate-900/70 rounded-3xl shadow-lg border border-white/50 dark:border-slate-700/50 p-10 text-center space-y-8">
            <Trophy size={64} className="mx-auto text-amber-500 drop-shadow-sm" />
            <h3 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">Ready to challenge yourself?</h3>
            
            <div className="text-left max-w-xs mx-auto">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 pl-1">Select Topic</label>
                <div className="relative">
                    <select 
                        value={topic} 
                        onChange={(e) => setTopic(e.target.value)}
                        className="w-full p-3 border border-white/60 dark:border-slate-600 rounded-xl bg-white/50 dark:bg-slate-800/50 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-500 appearance-none backdrop-blur-sm"
                    >
                        {getTopicOptions().map(t => (<option key={t}>{t}</option>))}
                    </select>
                </div>
            </div>

            {error && <div className="p-3 bg-red-100/80 text-red-700 rounded-xl text-sm font-bold">{error}</div>}

            {loading ? (
                <div className="w-full max-w-xs mx-auto space-y-3">
                    <div className="flex justify-between text-xs font-bold text-slate-500 uppercase tracking-wide">
                        <span>{loadingText}</span>
                        <span>{Math.round(progress)}%</span>
                    </div>
                    <div className="w-full bg-slate-200/50 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                        <div className="bg-amber-500 h-2 rounded-full transition-all duration-300 ease-out" style={{ width: `${progress}%` }}></div>
                    </div>
                </div>
            ) : (
                <button onClick={startQuiz} className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-4 px-10 rounded-full shadow-xl shadow-amber-500/20 transition-all w-full md:w-auto flex items-center justify-center space-x-2 mx-auto transform hover:scale-105 active:scale-95">
                  <Play size={20} /> <span>Start Quiz</span>
                </button>
            )}
          </div>
        )}

        {quizState === 'playing' && renderGameContent()}

        {quizState === 'end' && (
           <div className="backdrop-blur-xl bg-white/80 dark:bg-slate-900/80 rounded-3xl shadow-xl border border-white/50 dark:border-slate-700/50 p-10 text-center space-y-6 animate-slide-up">
             <Trophy size={80} className="mx-auto text-yellow-500 drop-shadow-md" />
             <div>
                <h3 className="text-3xl font-bold text-slate-900 dark:text-white">Quiz Complete!</h3>
                <p className="text-xl mt-2 text-slate-600 dark:text-slate-400">
                    You scored <span className="text-amber-500 font-bold">{score}</span> out of {questions.length}
                </p>
             </div>
             <button onClick={() => setQuizState('start')} className="bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 px-8 rounded-full shadow-lg transition-all flex items-center justify-center space-x-2 mx-auto">
              <RefreshCw size={20} /> <span>Try Again</span>
            </button>
           </div>
        )}
      </div>
    </FeatureLayout>
  );
};
