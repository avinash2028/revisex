
import React, { useState, useEffect } from 'react';
import { 
  Briefcase, CheckSquare, FileText, AlertTriangle, Key, HelpCircle,
  PenTool, ShieldAlert, Scale, ChevronRight
} from 'lucide-react';
import { FeatureLayout } from '../components/FeatureLayout';
import { generateTeacherToolResponse, analyzeAIUsage, generateRubricEvaluation } from '../services/gemini';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { User } from '../types';
import { InputWithOCR } from '../components/InputWithOCR';
import { GlassCard, GlassButton } from '../components/GlassUI';

interface Props { user: User; initialTool?: string; }

export const TeacherTools: React.FC<Props> = ({ user, initialTool }) => {
  const [activeSubTool, setActiveSubTool] = useState<string>('');
  const [context, setContext] = useState('');
  const [rubricType, setRubricType] = useState('Content & Structure');
  const [studentAnswer, setStudentAnswer] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (initialTool) setActiveSubTool(initialTool); }, [initialTool]);

  const getTools = () => {
      type ToolItem = { id: string; label: string; icon: any; desc: string; special?: boolean };
      let commonTools: ToolItem[] = [
          { id: 'ai_check', label: 'AI Authenticity', icon: ShieldAlert, desc: 'Analyze writing patterns.', special: true },
          { id: 'rubric_eval', label: 'Rubric Evaluator', icon: Scale, desc: 'Grade with criteria.', special: true }
      ];
      let specificTools: ToolItem[] = [];
      if (user.language === 'English') {
          specificTools = [
              { id: 'blueprint', label: 'Answer Blueprint', icon: FileText, desc: 'Structure guide.' },
              { id: 'mistakes', label: 'Common Mistakes', icon: AlertTriangle, desc: 'Error identification.' },
              { id: 'keywords', label: 'Keyword Scanner', icon: Key, desc: 'Find scoring points.' },
              { id: 'questions', label: 'Exam Questions', icon: HelpCircle, desc: 'Generate Q&A.' }
          ];
      } else if (user.language === 'Hindi') {
          specificTools = [
              { id: 'model_answer', label: 'आदर्श उत्तर', icon: FileText, desc: 'सही उत्तर संरचना।' },
              { id: 'common_errors', label: 'सामान्य त्रुटियाँ', icon: AlertTriangle, desc: 'छात्रों की गलतियाँ।' },
              { id: 'writing_plan', label: 'लेखन योजना', icon: PenTool, desc: 'लेखन की रूपरेखा।' },
              { id: 'marking', label: 'मूल्यांकन', icon: CheckSquare, desc: 'अंक देने के नियम।' }
          ];
      } else {
          specificTools = [
              { id: 'grammar_traps', label: 'Pièges', icon: AlertTriangle, desc: 'Erreurs fréquentes.' },
              { id: 'patterns', label: 'Modèles', icon: FileText, desc: 'Structures.' },
              { id: 'prediction', label: 'Prédiction', icon: HelpCircle, desc: 'Problèmes.' },
              { id: 'practice', label: 'Activités', icon: PenTool, desc: 'Exercices.' }
          ];
      }
      return [...commonTools, ...specificTools];
  };

  const handleGenerate = async () => {
    if (!context || !activeSubTool) return;
    setLoading(true);
    let res = "";
    if (activeSubTool === 'ai_check') {
        res = await analyzeAIUsage(context, user.language);
    } else if (activeSubTool === 'rubric_eval') {
        res = await generateRubricEvaluation(context, studentAnswer, rubricType, user.language);
    } else {
        res = await generateTeacherToolResponse(activeSubTool, context, user.language);
    }
    setResult(res);
    setLoading(false);
  };

  const tools = getTools();

  return (
    <FeatureLayout 
        title={user.language === 'English' ? 'Teacher Toolkit' : user.language === 'Hindi' ? 'अध्यायपक उपकरण' : 'Boîte à Outils'} 
        icon={<Briefcase size={24}/>} 
        description="Professional assessment and planning utilities." 
        colorClass="bg-slate-700"
    >
       <div className="grid lg:grid-cols-12 gap-8">
           
           {/* Sidebar */}
           <div className="lg:col-span-4 space-y-3">
               <div className="bg-white/40 dark:bg-slate-800/40 p-1.5 rounded-2xl border border-white/20 backdrop-blur-md">
                 {tools.map(tool => (
                     <button
                          key={tool.id}
                          onClick={() => { setActiveSubTool(tool.id); setResult(''); }}
                          className={`w-full text-left p-4 rounded-xl transition-all flex items-center gap-4 mb-1 ${
                              activeSubTool === tool.id 
                              ? 'bg-slate-800 text-white shadow-lg scale-[1.02]' 
                              : tool.special 
                                  ? 'bg-amber-50/50 dark:bg-amber-900/20 text-amber-900 dark:text-amber-100 hover:bg-amber-100/50'
                                  : 'hover:bg-white/50 dark:hover:bg-white/5 text-slate-600 dark:text-slate-300'
                          }`}
                     >
                         <div className={`p-2 rounded-lg ${activeSubTool === tool.id ? 'bg-white/10' : 'bg-white/50 dark:bg-slate-800'}`}>
                             <tool.icon size={18} />
                         </div>
                         <div className="flex-grow">
                             <div className="font-bold text-sm">{tool.label}</div>
                             <div className={`text-xs ${activeSubTool === tool.id ? 'opacity-70' : 'opacity-50'}`}>{tool.desc}</div>
                         </div>
                         {activeSubTool === tool.id && <ChevronRight size={16} className="opacity-50" />}
                     </button>
                 ))}
               </div>
           </div>

           {/* Content */}
           <div className="lg:col-span-8 space-y-6">
               {activeSubTool ? (
                   <>
                        <GlassCard intensity="high" className="p-8" role="teacher">
                            {activeSubTool === 'rubric_eval' ? (
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Question Context</label>
                                        <input type="text" className="w-full p-4 bg-white/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl backdrop-blur-sm focus:ring-2 focus:ring-slate-500 outline-none font-medium" value={context} onChange={(e) => setContext(e.target.value)} placeholder="Enter the question..." />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Evaluation Criteria</label>
                                        <div className="relative">
                                            <select className="w-full p-4 bg-white/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl outline-none appearance-none font-medium" value={rubricType} onChange={(e) => setRubricType(e.target.value)}>
                                                <option>Content & Structure (Standard)</option>
                                                <option>Grammar & Accuracy (Language Focus)</option>
                                                <option>Creativity & Expression (Creative Writing)</option>
                                            </select>
                                            <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-slate-400" size={16} />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Student Answer</label>
                                        <InputWithOCR value={studentAnswer} onChange={setStudentAnswer} placeholder="Paste student answer here..." user={user} minHeight="h-32" className="bg-transparent" />
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
                                        {activeSubTool === 'ai_check' 
                                            ? 'Paste Student Answer for Analysis' 
                                            : (user.language === 'English' ? 'Topic / Chapter / Question' : 'Input Context')
                                        }
                                    </label>
                                    <InputWithOCR 
                                        value={context}
                                        onChange={setContext}
                                        placeholder={activeSubTool === 'ai_check' ? "Paste answer here..." : "Enter topic..."}
                                        user={user}
                                        minHeight="h-48"
                                        className="bg-transparent"
                                    />
                                </div>
                            )}

                            <div className="mt-8 flex justify-end">
                                <GlassButton 
                                    onClick={handleGenerate}
                                    disabled={loading || !context || (activeSubTool === 'rubric_eval' && !studentAnswer)}
                                    loading={loading}
                                    loadingText="Processing..."
                                    className="w-full md:w-auto min-w-[200px]"
                                >
                                    {activeSubTool === 'ai_check' ? 'Analyze Authenticity' : activeSubTool === 'rubric_eval' ? 'Evaluate Answer' : 'Generate'}
                                </GlassButton>
                            </div>
                        </GlassCard>

                        {result && (
                            <GlassCard intensity="medium" className="p-8 min-h-[300px] animate-fade-in" role="teacher">
                                <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-200/50 dark:border-white/5">
                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                        Result Output
                                    </span>
                                </div>
                                <MarkdownRenderer content={result} />
                            </GlassCard>
                        )}
                   </>
               ) : (
                   <div className="h-full flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl min-h-[400px] bg-white/30 dark:bg-slate-900/30">
                       <Briefcase size={48} className="mb-4 opacity-20" />
                       <p className="font-medium text-sm">Select a tool from the sidebar to begin.</p>
                   </div>
               )}
           </div>
       </div>
    </FeatureLayout>
  );
};
