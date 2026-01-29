import React, { useState, useEffect } from 'react';
import { 
  Menu, GraduationCap, Settings, ChevronLeft,
  X, Briefcase, Moon, Sun, Book, Layers, Sparkles, Globe, ArrowLeft,
  Compass, Cpu, CheckCircle2, Loader2
} from 'lucide-react';
import { Home } from './features/Home'; 
import { SmartExplainer } from './features/SmartExplainer';
import { GrammarDoctor } from './features/GrammarDoctor';
import { WritingImprover } from './features/WritingImprover';
import { SmartChapterStudio } from './features/SmartChapterStudio';
import { TeacherContentGenerator } from './features/TeacherContentGenerator';
import { SavedNotebook } from './features/SavedNotebook';
import { SpellingBee } from './features/SpellingBee';
import { EnglishContextTrainer, EnglishLengthCoach, EnglishAccentCoach } from './features/EnglishFeatures';
import { FrenchConjugation, FrenchContextTrainer, FrenchLengthCoach, FrenchPronounce, FrenchAccentCoach } from './features/FrenchFeatures';
import { HindiBhavarth, HindiVocab, HindiAnswer, HindiGrammar, HindiError, HindiTranslator, HindiAccentCoach } from './features/HindiFeatures';
import { TeacherTools } from './features/TeacherTools';
import { Quiz } from './features/Quiz';
import { NotebookWorkspace } from './features/NotebookWorkspace';
import { useAchievements } from './hooks/useAchievements';
import { BadgeNotification, AchievementModal } from './components/AchievementSystem';
import { useAuth } from './hooks/useAuth';
import { LoginPage, UserMenu } from './components/AuthSystem';
import { AppLanguage, AccessibilityConfig } from './types';
import { AccessibilityControls } from './components/AccessibilityControls';

const App: React.FC = () => {
  const [activeSubject, setActiveSubject] = useState<AppLanguage>('English');
  const [activeFeature, setActiveFeature] = useState('home');
  const [activeContextId, setActiveContextId] = useState<string | undefined>(undefined); 
  const [activeChapterId, setActiveChapterId] = useState<string | undefined>(undefined);
  const [isTeacherMode, setIsTeacherMode] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [showAccessibility, setShowAccessibility] = useState(false);
  const [accessibility, setAccessibility] = useState<AccessibilityConfig>({
      dyslexiaFriendly: false,
      readAloud: false,
      lowBandwidth: false
  });

  const { user, login, logout, isLoading, updateProfile } = useAuth();
  const { trackAction, newBadge, clearNotification, stats } = useAchievements(user?.id || 'guest');
  const [showAchievements, setShowAchievements] = useState(false);

  useEffect(() => {
    const storedTheme = localStorage.getItem('revisex_theme');
    const targetTheme = storedTheme === 'dark' || (!storedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    setTheme(targetTheme);
    document.documentElement.classList.toggle('dark', targetTheme === 'dark');
  }, []);

  // Sync Dyslexia mode with HTML class
  useEffect(() => {
    document.documentElement.classList.toggle('dyslexia-mode', accessibility.dyslexiaFriendly);
  }, [accessibility.dyslexiaFriendly]);

  const toggleTheme = () => {
      const newTheme = theme === 'light' ? 'dark' : 'light';
      setTheme(newTheme);
      localStorage.setItem('revisex_theme', newTheme);
      document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  useEffect(() => {
    if (user) {
      if (user.role === 'teacher') setIsTeacherMode(true);
      if (user.language) setActiveSubject(user.language);
    }
  }, [user]);

  const handleLogout = () => { logout(); setActiveFeature('home'); };
  const handleNavigate = (featureId: string, contextId?: string) => {
      setActiveFeature(featureId);
      if (contextId) setActiveContextId(contextId);
      setIsSidebarOpen(false);
  };
  
  const handleOpenTeacherGenerator = (chapterId: string) => {
      setActiveChapterId(chapterId);
      setActiveFeature('teacher_generator');
  };

  if (isLoading) return (
    <div className="h-full bg-white dark:bg-slate-950 flex flex-col items-center justify-center">
      <Loader2 className="animate-spin text-brand-600" size={32} />
    </div>
  );

  if (!user) return <LoginPage onLogin={login} theme={theme} onToggleTheme={toggleTheme} />;

  const currentUser = { ...user, language: activeSubject };

  const renderContent = () => {
    const isStudioMode = activeFeature === 'classroom' || activeFeature === 'teacher_generator';
    
    return (
      <div key={`${activeFeature}-${activeContextId}`} className={`animate-fade-in w-full max-w-7xl mx-auto px-6 ${isStudioMode ? 'py-2' : 'py-8'}`}>
        {(() => {
          switch (activeFeature) {
            case 'home': return <Home user={currentUser} onNavigate={handleNavigate} onSubjectChange={(l) => { setActiveSubject(l); updateProfile({ language: l }); }} />;
            case 'classroom': return <SmartChapterStudio user={currentUser} classroomId={activeContextId} isTeacherMode={isTeacherMode} isExamMode={false} accessibility={accessibility} onBack={() => setActiveFeature('home')} onOpenTeacherGenerator={handleOpenTeacherGenerator} />;
            case 'teacher_generator': return <TeacherContentGenerator user={currentUser} onBack={() => setActiveFeature('classroom')} chapterId={activeChapterId} classroomId={activeContextId!} accessibility={accessibility} />;
            case 'saved': return <SavedNotebook user={currentUser} />;
            case 'teacher_tools': return <TeacherTools user={currentUser} />;
            case 'quiz': return <Quiz user={currentUser} onComplete={(s, t) => trackAction('quiz_complete', { score: (s/t)*100, questions: t })} />;
            case 'notebook': return <NotebookWorkspace />;
            case 'explainer': return <SmartExplainer user={currentUser} isTeacherMode={isTeacherMode} isExamMode={false} accessibility={accessibility} onTrack={() => trackAction('explainer_use')} />;
            case 'grammar': return <GrammarDoctor user={currentUser} isTeacherMode={isTeacherMode} isExamMode={false} onTrack={() => trackAction('grammar_use')} />;
            case 'writer': return <WritingImprover user={currentUser} isTeacherMode={isTeacherMode} isExamMode={false} onTrack={() => trackAction('writer_use')} />;
            case 'french_conjugation': return <FrenchConjugation user={currentUser} />;
            case 'french_context': return <FrenchContextTrainer user={currentUser} />;
            case 'french_length': return <FrenchLengthCoach user={currentUser} />;
            case 'french_pronounce': return <FrenchPronounce user={currentUser} />;
            case 'french_accent': return <FrenchAccentCoach user={currentUser} />;
            case 'spelling_bee': return <SpellingBee user={currentUser} />;
            case 'english_context': return <EnglishContextTrainer user={currentUser} />;
            case 'english_length': return <EnglishLengthCoach user={currentUser} />;
            case 'english_accent': return <EnglishAccentCoach user={currentUser} />;
            case 'hindi_translate': return <HindiTranslator user={currentUser} />;
            case 'hindi_bhavarth': return <HindiBhavarth user={currentUser} />;
            case 'hindi_vocab': return <HindiVocab user={currentUser} />;
            case 'hindi_answer': return <HindiAnswer user={currentUser} />;
            case 'hindi_grammar': return <HindiGrammar user={currentUser} />;
            case 'hindi_error': return <HindiError user={currentUser} />;
            case 'hindi_accent': return <HindiAccentCoach user={currentUser} />;
            default: return <Home user={currentUser} onNavigate={handleNavigate} onSubjectChange={setActiveSubject} />;
          }
        })()}
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-[#020617] font-sans transition-colors duration-200">
      <BadgeNotification badge={newBadge} onClose={clearNotification} />
      <AchievementModal isOpen={showAchievements} onClose={() => setShowAchievements(false)} stats={stats} />
      <AccessibilityControls isOpen={showAccessibility} onClose={() => setShowAccessibility(false)} config={accessibility} onChange={(k, v) => setAccessibility(p => ({ ...p, [k]: v }))} />
      
      <aside id="app-sidebar" className={`fixed lg:relative z-[60] w-[240px] h-full transition-all duration-500 ease-liquid ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} flex flex-col bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800`}>
        <div className="h-16 flex items-center px-6 shrink-0">
          <div className="flex items-center gap-2 cursor-pointer group" onClick={() => handleNavigate('home')}>
            <div className="w-8 h-8 bg-slate-900 dark:bg-white rounded-xl flex items-center justify-center text-white dark:text-slate-900 shadow-lg">
              <GraduationCap size={18} strokeWidth={2.5} />
            </div>
            <span className="block font-black text-lg tracking-tighter text-slate-900 dark:text-white uppercase italic">Revise<span className="text-brand-600 not-italic">X</span></span>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden ml-auto p-2 text-slate-400"><X size={18} /></button>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
          <div className="space-y-1">
            <p className="px-4 text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2">Command</p>
            <button onClick={() => handleNavigate('home')} className={`w-full group flex items-center gap-3 px-4 py-2.5 rounded-xl text-[9px] font-black tracking-widest uppercase transition-all ${activeFeature === 'home' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-white/5'}`}><Compass size={14} /><span>Dashboard</span></button>
            <button id="nav-library" onClick={() => handleNavigate('saved')} className={`w-full group flex items-center gap-3 px-4 py-2.5 rounded-xl text-[9px] font-black tracking-widest uppercase transition-all ${activeFeature === 'saved' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-white/5'}`}><Book size={14} /><span>Library</span></button>
          </div>
          {user?.role === 'teacher' && (
             <div className="space-y-1 pt-2">
               <p className="px-4 text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2">Instruction</p>
               <button id="nav-teacher-tools" onClick={() => handleNavigate('teacher_tools')} className={`w-full group flex items-center gap-3 px-4 py-2.5 rounded-xl text-[9px] font-black tracking-widest uppercase transition-all ${activeFeature === 'teacher_tools' ? 'bg-emerald-600 text-white' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-white/5'}`}><Briefcase size={14} /><span>Teaching Hub</span></button>
             </div>
          )}
        </nav>

        <div className="p-4 mt-auto shrink-0">
            <div className="bg-slate-900 p-3 rounded-2xl border border-white/5 shadow-xl">
              <p className="text-[7px] font-black uppercase text-slate-500 mb-1 tracking-widest flex items-center gap-1"><Cpu size={8} /> Context</p>
              <h4 className="text-white text-xs font-black tracking-tight uppercase">{activeSubject}</h4>
            </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative">
        <header className="h-20 flex items-center justify-between px-6 bg-white/80 dark:bg-[#1e1b2e]/60 backdrop-blur-3xl border-b border-slate-100 dark:border-slate-800 sticky top-0 z-40">
           <div className="flex items-center gap-6">
             <button onClick={() => setIsSidebarOpen(true)} className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 shadow-sm hover:shadow-md transition-all"><Menu size={22} /></button>
             {activeFeature !== 'home' ? (
                <button onClick={() => setActiveFeature('home')} className="group px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-[9px] font-black uppercase tracking-widest text-white dark:text-slate-900 flex items-center gap-2 shadow-xl hover:-translate-x-1 transition-all"><ArrowLeft size={14} /><span>Exit</span></button>
             ) : (
                <div className="flex flex-col"><h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-[0.1em] leading-none">Nexus Board</h2></div>
             )}
           </div>
           
           <div className="flex items-center gap-4">
              {/* Controls Pill */}
              <div className="hidden md:flex items-center bg-slate-100 dark:bg-white/10 p-1.5 rounded-[20px] border border-slate-200 dark:border-white/10 shadow-inner">
                <button onClick={toggleTheme} className="p-2.5 rounded-full text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-white/20 transition-all hover:shadow-sm">
                  {theme === 'light' ? <Moon size={16}/> : <Sun size={16}/>}
                </button>
                <button onClick={() => setShowAccessibility(true)} className="p-2.5 rounded-full text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-white/20 transition-all hover:shadow-sm">
                  <Settings size={16} />
                </button>
              </div>

              {/* User Pill - Styled based on screenshot */}
              <UserMenu user={currentUser} onLogout={handleLogout} onOpenAchievements={() => setShowAchievements(true)} />
           </div>
        </header>
        <main className="flex-1 overflow-y-auto custom-scrollbar bg-transparent relative z-10">{renderContent()}</main>
      </div>
    </div>
  );
};

export default App;