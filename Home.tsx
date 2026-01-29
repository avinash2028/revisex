
import React, { useState, useEffect } from 'react';
import { 
  Users, Plus, LogIn, School, ArrowRight, BookOpen, GraduationCap, X, Key, Layers,
  Sparkles, Stethoscope, PenTool, CheckCheck, Mic, Repeat, Type, MessageSquare,
  Languages, List, Settings, AlertCircle, Brain, Briefcase, Scale, ShieldAlert,
  Globe, Book, Zap, Database, Clapperboard, Loader2, Info, ChevronRight, Clock, Check, Ruler
} from 'lucide-react';
import { User, Classroom, AppLanguage } from '../types';
import { createClassroom, joinClassroom, getUserClassrooms, getAllClassrooms } from '../services/storage';
import { GlassCard, GlassButton } from '../components/GlassUI';
import { LocalizedText } from '../components/LocalizedText';

interface Props {
  user: User;
  onNavigate: (featureId: string, contextId?: string) => void;
  onSubjectChange: (lang: AppLanguage) => void;
}

export const Home: React.FC<Props> = ({ user, onNavigate, onSubjectChange }) => {
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [inputCode, setInputCode] = useState('');
  const [inputName, setInputName] = useState('');
  const [inputSubject, setInputSubject] = useState<AppLanguage>('English');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [availableClasses, setAvailableClasses] = useState<Classroom[]>([]);
  const [joinSuccess, setJoinSuccess] = useState<Classroom | null>(null);

  useEffect(() => {
    refreshClassrooms();
  }, [user.id, user.role]);

  const refreshClassrooms = () => {
      const data = getUserClassrooms(user.id, user.role);
      setClassrooms(data);
  };

  useEffect(() => {
      if (showJoinModal) {
          setAvailableClasses(getAllClassrooms());
          setErrorMsg(null);
          setJoinSuccess(null);
      }
  }, [showJoinModal]);

  const handleCreateClass = async () => {
    if (!inputName.trim()) return;
    setLoading(true);
    setCreateError(null);
    try {
        const newClass = await createClassroom(user.id, inputName, inputSubject);
        setClassrooms(prev => [...prev, newClass]);
        setShowCreateModal(false);
        setInputName('');
    } catch (e) { 
        setCreateError("Unable to create classroom. Please try again.");
    } finally { 
        setLoading(false); 
    }
  };

  const handleJoinClass = async () => {
    if (!inputCode.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    try {
        const result = await joinClassroom(user.id, inputCode);
        if (result.success === true) {
            const { classroom } = result;
            setJoinSuccess(classroom);
            refreshClassrooms();
            setTimeout(() => {
                setShowJoinModal(false);
                setJoinSuccess(null);
                setInputCode('');
            }, 1000);
        } else {
            const { reason } = result;
            switch(reason) {
                case 'NOT_FOUND': setErrorMsg("This class code was not found."); break;
                case 'ALREADY_JOINED': setErrorMsg("You are already enrolled."); break;
                default: setErrorMsg("Unable to join class.");
            }
        }
    } finally { 
        setLoading(false); 
    }
  };

  const getTools = () => {
    const core = [
        { id: 'saved', title: 'nav.library', desc: 'home.desc_library', icon: BookOpen, color: 'text-slate-600', bg: 'bg-slate-100/50 dark:bg-slate-800/40' }
    ];
    if (user.role === 'teacher') core.push({ id: 'teacher_tools', title: 'nav.teacher_tools', desc: 'home.desc_teacher_tools', icon: Briefcase, color: 'text-slate-600', bg: 'bg-slate-100/80 dark:bg-slate-800/60' });
    
    let subject: any[] = [];
    if (user.language === 'English') {
        subject = [
            { id: 'explainer', title: 'nav.explainer', desc: 'home.desc_explainer', icon: BookOpen, color: 'text-emerald-600', bg: 'bg-emerald-50/50 dark:bg-emerald-900/10' },
            { id: 'grammar', title: 'nav.grammar', desc: 'home.desc_grammar', icon: Stethoscope, color: 'text-rose-600', bg: 'bg-rose-50/50 dark:bg-rose-900/10' },
            { id: 'writer', title: 'nav.writer', desc: 'home.desc_writer', icon: PenTool, color: 'text-orange-600', bg: 'bg-orange-50/50 dark:bg-orange-900/10' },
            { id: 'spelling_bee', title: 'Spelling Bee', desc: 'home.desc_spelling', icon: CheckCheck, color: 'text-teal-600', bg: 'bg-teal-50/50 dark:bg-teal-900/10' }
        ];
    } else if (user.language === 'Hindi') {
        subject = [
            { id: 'hindi_bhavarth', title: 'nav.hindi_bhavarth', desc: 'home.desc_hindi_bhavarth', icon: BookOpen, color: 'text-orange-600', bg: 'bg-orange-50/50 dark:bg-orange-900/10' },
            { id: 'hindi_vocab', title: 'nav.hindi_vocab', desc: 'home.desc_hindi_vocab', icon: List, color: 'text-teal-600', bg: 'bg-teal-50/50 dark:bg-teal-900/10' },
            { id: 'hindi_answer', title: 'nav.hindi_answer', desc: 'home.desc_hindi_answer', icon: PenTool, color: 'text-purple-600', bg: 'bg-purple-50/50 dark:bg-purple-900/10' },
            { id: 'hindi_grammar', title: 'nav.hindi_grammar', desc: 'home.desc_hindi_grammar', icon: Settings, color: 'text-red-600', bg: 'bg-red-50/50 dark:bg-red-900/10' },
            { id: 'hindi_error', title: 'nav.hindi_error', desc: 'home.desc_hindi_error', icon: AlertCircle, color: 'text-rose-600', bg: 'bg-rose-50/50 dark:bg-rose-900/10' },
            { id: 'hindi_accent', title: 'nav.hindi_accent', desc: 'home.desc_hindi_accent', icon: Mic, color: 'text-red-500', bg: 'bg-red-50/50 dark:bg-red-900/10' }
        ];
    } else if (user.language === 'French') {
        subject = [
            { id: 'explainer', title: 'nav.explainer', desc: 'home.desc_explainer', icon: BookOpen, color: 'text-emerald-600', bg: 'bg-emerald-50/50 dark:bg-emerald-900/10' },
            { id: 'grammar', title: 'nav.grammar', desc: 'home.desc_grammar', icon: Stethoscope, color: 'text-rose-600', bg: 'bg-rose-50/50 dark:bg-rose-900/10' },
            { id: 'writer', title: 'nav.writer', desc: 'home.desc_writer', icon: PenTool, color: 'text-orange-600', bg: 'bg-orange-50/50 dark:bg-orange-900/10' },
            { id: 'french_conjugation', title: 'nav.french_conjugation', desc: 'home.desc_french_conjugation', icon: Repeat, color: 'text-blue-600', bg: 'bg-blue-50/50 dark:bg-blue-900/10' },
            { id: 'french_context', title: 'nav.french_context', desc: 'home.desc_french_context', icon: Globe, color: 'text-indigo-600', bg: 'bg-indigo-50/50 dark:bg-indigo-900/10' },
            { id: 'french_length', title: 'nav.french_length', desc: 'home.desc_french_length', icon: Ruler, color: 'text-teal-600', bg: 'bg-teal-50/50 dark:bg-teal-900/10' },
            { id: 'french_pronounce', title: 'nav.french_pronounce', desc: 'home.desc_french_pronounce', icon: Mic, color: 'text-purple-600', bg: 'bg-purple-50/50 dark:bg-purple-900/10' },
            { id: 'french_accent', title: 'nav.french_accent', desc: 'home.desc_french_accent', icon: PenTool, color: 'text-pink-600', bg: 'bg-pink-50/50 dark:bg-pink-900/10' }
        ];
    }
    return { core, subject };
  };

  const { core, subject } = getTools();

  return (
    <div className="content-container space-y-10 pb-20 animate-fade-in max-w-5xl">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border-b border-slate-100 dark:border-slate-800/40 pb-6">
          <div className="space-y-0.5">
              <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                <LocalizedText uKey="home.my_classrooms" user={user} />
              </h1>
              <p className="text-slate-400 font-medium text-xs">
                  <LocalizedText uKey={user.role === 'teacher' ? 'home.my_classrooms_desc_teacher' : 'home.my_classrooms_desc_student'} user={user} />
              </p>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
              {user.role === 'student' ? (
                  <GlassButton id="btn-join-class" onClick={() => setShowJoinModal(true)} icon={<LogIn size={14} />}>Join Class</GlassButton>
              ) : (
                  <GlassButton id="btn-create-class" onClick={() => setShowCreateModal(true)} variant="teacher" icon={<Plus size={14} />}>New Class</GlassButton>
              )}
          </div>
      </header>

      <section>
          {classrooms.length === 0 ? (
              <div className="py-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-[20px] bg-slate-50/10 flex flex-col items-center">
                  <School className="text-slate-200 dark:text-slate-700 mb-4" size={28} />
                  <p className="text-slate-400 font-bold text-sm">No classrooms found.</p>
                  <p className="text-slate-400 text-[10px] mt-1 font-medium uppercase tracking-wider">
                    {user.role === 'student' ? 'Ask your teacher for a code.' : 'Create a class to get started.'}
                  </p>
              </div>
          ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {classrooms.map(cls => (
                      <GlassCard 
                        key={cls.id} 
                        className="p-5 cursor-pointer group flex flex-col min-h-[160px]"
                        onClick={() => { onSubjectChange(cls.subject); onNavigate('classroom', cls.id); }}
                        variant={cls.subject === 'Hindi' ? 'hindi' : cls.subject === 'French' ? 'french' : 'english'}
                        hoverEffect
                      >
                          <div className="flex-grow">
                            <div className="flex justify-between items-start mb-3">
                                <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">{cls.subject}</span>
                                {user.role === 'teacher' && (
                                    <div className="px-2 py-0.5 bg-slate-900 text-white rounded text-[9px] font-mono font-bold tracking-widest">
                                        {cls.code}
                                    </div>
                                )}
                            </div>
                            <h3 className="font-bold text-lg text-slate-800 dark:text-white leading-tight group-hover:text-brand-600 transition-colors">{cls.name}</h3>
                          </div>
                          
                          <div className="mt-4 pt-3 border-t border-slate-50 dark:border-slate-800/40 flex items-center justify-between">
                              <div className="flex items-center gap-2 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                                  <Users size={12} />
                                  <span>{(cls.studentIds?.length || 0)} enrolled</span>
                              </div>
                              <ArrowRight size={14} className="text-slate-300 group-hover:text-brand-500 group-hover:translate-x-0.5 transition-all" />
                          </div>
                      </GlassCard>
                  ))}
              </div>
          )}
      </section>

      <section className="pt-4">
        <div className="flex items-center justify-between gap-6 mb-6 border-b border-slate-50 dark:border-slate-800/40 pb-4">
            <div className="flex items-center gap-2">
                <Layers size={14} className="text-slate-400" />
                <h2 className="text-sm font-black uppercase tracking-widest text-slate-900 dark:text-white"><LocalizedText uKey="home.core_toolkit" user={user} /></h2>
            </div>
            <div id="subject-switcher" className="flex bg-slate-100 dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200 dark:border-slate-800">
                {(['English', 'Hindi', 'French'] as AppLanguage[]).map((lang) => (
                    <button 
                        key={lang} 
                        onClick={() => onSubjectChange(lang)} 
                        className={`px-3 py-1 rounded-md text-[9px] font-black tracking-widest uppercase transition-all ${user.language === lang ? 'bg-white dark:bg-slate-800 text-brand-600 shadow-sm border border-slate-200/50 dark:border-slate-700' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        {lang}
                    </button>
                ))}
            </div>
        </div>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {core.map(tool => (
                <GlassCard key={tool.id} onClick={() => onNavigate(tool.id)} className="p-5 cursor-pointer group" hoverEffect>
                    <div className={`p-2.5 rounded-xl w-fit ${tool.bg} mb-3 shadow-sm`}>
                        <tool.icon size={16} className={tool.color} />
                    </div>
                    <h3 className="font-bold text-xs text-slate-800 dark:text-slate-100 mb-0.5 tracking-tight"><LocalizedText uKey={tool.title} user={user} /></h3>
                    <p className="text-[9px] text-slate-400 font-bold leading-relaxed uppercase tracking-wider opacity-80"><LocalizedText uKey={tool.desc} user={user} /></p>
                </GlassCard>
            ))}
        </div>
      </section>

      {subject.length > 0 && (
          <section className="animate-slide-up">
            <div className="mb-6 flex items-center gap-2 border-b border-slate-50 dark:border-slate-800/40 pb-4">
                <Zap size={14} className="text-slate-400" />
                <h2 className="text-sm font-black uppercase tracking-widest text-slate-900 dark:text-white"><LocalizedText uKey="home.specific_tools" user={user} /></h2>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {subject.map(tool => (
                    <GlassCard key={tool.id} onClick={() => onNavigate(tool.id)} className="p-5 cursor-pointer" hoverEffect>
                        <div className={`p-2.5 rounded-xl w-fit ${tool.bg} mb-3 shadow-sm`}>
                            <tool.icon size={16} className={tool.color} />
                        </div>
                        <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200 mb-0.5 tracking-tight"><LocalizedText uKey={tool.title} user={user} /></h4>
                        <p className="text-[9px] text-slate-400 font-bold leading-relaxed uppercase tracking-wider opacity-80"><LocalizedText uKey={tool.desc} user={user} /></p>
                    </GlassCard>
                ))}
            </div>
          </section>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/20 backdrop-blur-[2px] animate-fade-in">
            <GlassCard className="w-full max-w-sm p-6 shadow-xl" intensity="high">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Create Class</h3>
                    <button onClick={() => setShowCreateModal(false)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"><X size={18} className="text-slate-400" /></button>
                </div>
                <div className="space-y-5">
                    <div className="space-y-1.5">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 pl-1">Name</label>
                        <input type="text" placeholder="e.g. English Grade 8" className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none font-bold text-sm" value={inputName} onChange={e => setInputName(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 pl-1">Subject</label>
                        <div className="grid grid-cols-3 gap-2">
                            {(['English', 'Hindi', 'French'] as const).map(s => (
                                <button key={s} onClick={() => setInputSubject(s)} className={`py-1.5 rounded-lg text-[9px] font-black border transition-all ${inputSubject === s ? 'bg-slate-900 text-white border-slate-900 shadow-sm' : 'bg-white text-slate-400 border-slate-200'}`}>
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>
                    <GlassButton onClick={handleCreateClass} loading={loading} className="w-full">Initialize</GlassButton>
                </div>
            </GlassCard>
        </div>
      )}

      {showJoinModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/20 backdrop-blur-[2px] animate-fade-in">
            <GlassCard className="w-full max-w-xs p-6 shadow-xl" intensity="high">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Join Class</h3>
                    <button onClick={() => setShowJoinModal(false)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"><X size={18} className="text-slate-400" /></button>
                </div>
                <div className="space-y-5">
                    {joinSuccess ? (
                        <div className="py-4 text-center animate-fade-in">
                            <div className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                                <Check size={20} strokeWidth={3} />
                            </div>
                            <h4 className="text-sm font-black text-slate-800">Success!</h4>
                            <p className="text-slate-400 text-[10px] uppercase font-bold mt-1">Joined {joinSuccess.name}</p>
                        </div>
                    ) : (
                        <>
                            <div className="space-y-2">
                                <input type="text" maxLength={8} autoFocus className={`w-full p-4 rounded-xl border-2 bg-slate-50 dark:bg-slate-900 text-center font-black text-2xl tracking-[0.4em] uppercase focus:border-brand-500 outline-none transition-all ${errorMsg ? 'border-red-100 text-red-500 animate-shake' : 'border-slate-100 text-brand-600'}`} placeholder="XXXXXX" value={inputCode} onChange={e => { setInputCode(e.target.value); setErrorMsg(null); }} />
                                {errorMsg && <p className="text-center text-[9px] font-bold text-red-500">{errorMsg}</p>}
                            </div>
                            <GlassButton onClick={handleJoinClass} loading={loading} className="w-full lowercase first-letter:uppercase">Authorize</GlassButton>
                            {availableClasses.length > 0 && !errorMsg && (
                                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                                    <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest text-center">Suggested</p>
                                    <div className="max-h-32 overflow-y-auto custom-scrollbar space-y-1.5">
                                        {availableClasses.map(c => (
                                            <button key={c.id} onClick={() => setInputCode(c.code)} className="w-full p-2 text-left bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 rounded-lg flex justify-between items-center transition-all">
                                                <span className="font-bold text-[10px] text-slate-600 dark:text-slate-300 truncate pr-2">{c.name}</span>
                                                <span className="font-mono text-[9px] font-black text-brand-500">{c.code}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </GlassCard>
        </div>
      )}
    </div>
  );
};
