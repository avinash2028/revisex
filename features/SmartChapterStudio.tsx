import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Sparkles, BookOpen, Brain, Users,
  ChevronRight, Layers, ChevronLeft, Check, Target, GraduationCap, 
  FileText, Trophy, Play, Plus, RotateCcw,
  School, Presentation, ChevronsRight, ChevronsLeft, Quote, Bookmark,
  Youtube, FileQuestion, Eye, EyeOff, Maximize, Pencil, Eraser, Trash2, 
  LifeBuoy, Send, Bot, Loader2, ShieldAlert, Zap
} from 'lucide-react';
import { FeatureLayout } from '../components/FeatureLayout';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { InputWithOCR } from '../components/InputWithOCR';
import { 
  generateExamLensAnalysis, generateStructuredAnswer, generateChapterQuiz, 
  generateQuizFeedback, askHelpingBuddy
} from '../services/gemini';
import { createChapter, getClassroomChapters, updateChapter, getUserClassrooms } from '../services/storage';
import { User, Chapter, QuizQuestion, QuizFeedback, QuizConfig, CuratedVideo, Classroom, Slide, AccessibilityConfig } from '../types';
import { GlassButton, GlassCard } from '../components/GlassUI';

interface Props {
  user: User;
  classroomId?: string; 
  isTeacherMode: boolean;
  isExamMode: boolean;
  accessibility: AccessibilityConfig;
  onBack: () => void;
  onOpenTeacherGenerator?: (chapterId: string) => void;
}

export const SmartChapterStudio: React.FC<Props> = ({ user, classroomId: initialClassroomId, isTeacherMode, accessibility, onBack, onOpenTeacherGenerator }) => {
  const [loading, setLoading] = useState(false);
  const [publishLoading, setPublishLoading] = useState(false);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [activeTool, setActiveTool] = useState<'read' | 'quiz' | 'videos' | 'slides' | 'buddy'>('read');
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [activeVideo, setActiveVideo] = useState<CuratedVideo | null>(null);
  
  const [currentClassroomId, setCurrentClassroomId] = useState<string | undefined>(initialClassroomId);
  const [availableClassrooms, setAvailableClassrooms] = useState<Classroom[]>([]);

  const [quizQ, setQuizQ] = useState<QuizQuestion[]>([]);
  const [quizA, setQuizA] = useState<number[]>([]);
  const [quizFeedback, setQuizFeedback] = useState<QuizFeedback | null>(null);

  const [isPresenting, setIsPresenting] = useState(false);
  const presentationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!initialClassroomId) {
      setAvailableClassrooms(getUserClassrooms(user.id, user.role));
    } else {
      setCurrentClassroomId(initialClassroomId);
    }
  }, [initialClassroomId, user.id, user.role]);

  const refreshChaptersList = useCallback(() => {
    if (currentClassroomId) {
      let data = getClassroomChapters(currentClassroomId);
      // STRENGHTENED FILTER: Students only see published content
      if (!isTeacherMode) {
        data = data.filter(c => c.isPublished);
      }
      setChapters(data);
    }
  }, [currentClassroomId, isTeacherMode]);

  useEffect(() => { 
    refreshChaptersList();
  }, [refreshChaptersList]);

  const handleCreateChapter = async () => {
    if (!currentClassroomId || !newTitle.trim() || !newContent.trim()) return;
    setLoading(true);
    try {
      const ch = await createChapter(currentClassroomId, newTitle, newContent);
      setChapters(prev => [ch, ...prev]);
      setIsCreating(false);
      setNewContent(''); 
      setNewTitle('');
      const lens = await generateExamLensAnalysis(newContent, user.language);
      await updateChapter(ch.id, { examLensData: lens });
      refreshChaptersList();
    } catch (e) {
      console.error("Studio creation failure", e);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenChapter = (ch: Chapter) => {
    setSelectedChapter(ch);
    setActiveTool('read');
    setQuizQ([]);
    setCurrentSlideIndex(0);
    setActiveVideo(null);
  };

  const handlePublishToggle = async () => {
    if (!selectedChapter) return;
    setPublishLoading(true);
    try {
      const newState = !selectedChapter.isPublished;
      // Atomic state update
      await updateChapter(selectedChapter.id, { isPublished: newState });
      setSelectedChapter({ ...selectedChapter, isPublished: newState });
      refreshChaptersList();
    } catch (e) {
      alert("Connectivity error: Publishing failed. Please try again.");
    } finally {
      setPublishLoading(false);
    }
  };

  const startQuizGen = async (text: string, config: QuizConfig) => {
    if (selectedChapter?.teacherPackage?.modules?.quizPractice) {
      setQuizQ(selectedChapter.teacherPackage.modules.quizPractice);
      setQuizA(new Array(selectedChapter.teacherPackage.modules.quizPractice.length).fill(-1));
      setQuizFeedback(null);
      return;
    }
    setLoading(true);
    try {
      const res = await generateChapterQuiz(text, config, user.language);
      if (res?.questions) { 
        setQuizQ(res.questions); 
        setQuizA(new Array(res.questions.length).fill(-1)); 
        setQuizFeedback(null); 
      }
    } finally {
      setLoading(false);
    }
  };

  const finishQuiz = async () => {
    setLoading(true);
    try {
      const fb = await generateQuizFeedback(quizQ, quizA, user.language);
      setQuizFeedback(fb);
    } finally {
      setLoading(false);
    }
  };

  if (!currentClassroomId) {
    return (
      <FeatureLayout title="Classroom Selection" icon={<Layers />} description="Choose a subject group to enter the learning studio.">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 px-4 pb-20">
          {availableClassrooms.map(cls => (
            <GlassCard key={cls.id} onClick={() => setCurrentClassroomId(cls.id)} className="p-4 cursor-pointer" variant={cls.subject === 'Hindi' ? 'hindi' : cls.subject === 'French' ? 'french' : 'english'} hoverEffect>
              <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest mb-1 block">{cls.subject}</span>
              <h3 className="font-bold text-base text-slate-900 leading-tight mb-4">{cls.name}</h3>
              <div className="flex items-center justify-between border-t pt-3 mt-auto border-slate-50">
                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1"><Users size={10} /> {cls.studentIds.length} Joined</span>
                <ChevronRight size={14} className="text-slate-300" />
              </div>
            </GlassCard>
          ))}
        </div>
      </FeatureLayout>
    );
  }

  if (!selectedChapter) {
    return (
      <FeatureLayout title="Module Library" icon={<GraduationCap />} description={isTeacherMode ? "Compose and explicitly publish lessons for students." : "Access lessons published by your teacher."}>
        <div className="space-y-4 max-w-4xl mx-auto px-4">
          <div className="flex justify-between items-center border-b pb-3 border-slate-100">
            <button onClick={() => setCurrentClassroomId(undefined)} className="text-[8px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1">
              <ChevronLeft size={12} /> Back to Classes
            </button>
            {isTeacherMode && !isCreating && (
              <div className="flex gap-2">
                <GlassButton onClick={() => setIsCreating(true)} variant="secondary" className="!py-1.5 !px-3 !text-[8px]">New Draft</GlassButton>
                <GlassButton onClick={() => onOpenTeacherGenerator?.('')} variant="teacher" icon={<Sparkles size={12} />} className="!py-1.5 !px-3 !text-[8px]">AI Gen</GlassButton>
              </div>
            )}
          </div>

          {isCreating ? (
            <GlassCard className="p-6 animate-melt-open" intensity="high">
              <div className="space-y-4">
                <input type="text" placeholder="Chapter Title..." className="w-full p-2.5 rounded-lg border bg-slate-50 outline-none font-bold text-sm" value={newTitle} onChange={e => setNewTitle(e.target.value)} />
                <InputWithOCR value={newContent} onChange={setNewContent} placeholder="Chapter text..." user={user} minHeight="min-h-[10rem]" />
                <div className="flex gap-2">
                  <GlassButton onClick={() => setIsCreating(false)} variant="ghost" className="flex-1 !py-2 !text-[9px]">Cancel</GlassButton>
                  <GlassButton onClick={handleCreateChapter} loading={loading} className="flex-[2] !py-2 !text-[9px]">Create Draft</GlassButton>
                </div>
              </div>
            </GlassCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {chapters.length === 0 ? (
                <div className="col-span-full py-12 text-center opacity-40 italic">No modules available.</div>
              ) : (
                chapters.map(ch => (
                  <GlassCard key={ch.id} onClick={() => handleOpenChapter(ch)} className="p-4" hoverEffect>
                    <div className="flex justify-between items-start mb-3">
                      <div className={`p-2 rounded-lg ${ch.teacherPackage ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-50 text-slate-300'}`}><BookOpen size={14} /></div>
                      {isTeacherMode && (
                        <div className={`text-[7px] font-black px-1.5 py-0.5 rounded-full border ${ch.isPublished ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-slate-100 text-slate-400 border-slate-200'}`}>
                          {ch.isPublished ? 'LIVE' : 'DRAFT'}
                        </div>
                      )}
                    </div>
                    <h4 className="font-bold text-sm text-slate-900 leading-tight line-clamp-2">{ch.title}</h4>
                  </GlassCard>
                ))
              )}
            </div>
          )}
        </div>
      </FeatureLayout>
    );
  }

  const slides = selectedChapter.teacherPackage?.modules.slides || [];
  const approvedVideos = selectedChapter.teacherPackage?.modules.curatedVideos.filter(v => v.isApproved) || [];

  return (
    <div className="h-full flex flex-col animate-fade-in max-w-5xl mx-auto px-4 pb-6 overflow-hidden">
      <div className="flex justify-between items-center mb-1.5 border-b pb-1.5 shrink-0 px-1 border-slate-100">
        <div className="flex items-center gap-2">
          <button onClick={() => setSelectedChapter(null)} className="w-6 h-6 flex items-center justify-center text-slate-400 bg-white border rounded-lg hover:text-indigo-500"><ChevronLeft size={14} /></button>
          <h2 className="text-[8px] font-black text-slate-400 uppercase tracking-widest truncate max-w-[150px]">{selectedChapter.title}</h2>
        </div>

        {isTeacherMode && (
          <div className="flex items-center gap-2">
            <GlassButton onClick={handlePublishToggle} loading={publishLoading} variant={selectedChapter.isPublished ? "secondary" : "primary"} className="!py-1 !px-2.5 !text-[7px] !rounded-md">
              {selectedChapter.isPublished ? <><EyeOff size={10} /> Unpublish</> : <><Eye size={10} /> Publish to Class</>}
            </GlassButton>
            {selectedChapter.teacherPackage && <button onClick={() => onOpenTeacherGenerator?.(selectedChapter.id)} className="p-1 text-slate-400 hover:text-indigo-600"><RotateCcw size={14}/></button>}
          </div>
        )}
      </div>

      <div className="flex gap-0.5 border-b mb-2 shrink-0 border-slate-100">
        {[
          { id: 'read', label: 'NOTES', icon: BookOpen },
          { id: 'buddy', label: 'BUDDY AI', icon: LifeBuoy },
          { id: 'slides', label: 'SLIDES', icon: Presentation, hidden: slides.length === 0 },
          { id: 'videos', label: 'MEDIA', icon: Youtube, hidden: approvedVideos.length === 0 },
          { id: 'quiz', label: 'QUIZ', icon: FileQuestion },
        ].filter(t => !t.hidden).map(t => (
          <button key={t.id} onClick={() => setActiveTool(t.id as any)} className={`px-4 py-2 text-[8px] font-black uppercase tracking-widest relative ${activeTool === t.id ? 'text-indigo-600' : 'text-slate-400'}`}>
            {t.label}
            {activeTool === t.id && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500 rounded-t-full" />}
          </button>
        ))}
      </div>

      <div className="flex-grow overflow-y-auto custom-scrollbar">
        {activeTool === 'buddy' ? (
          <HelpingBuddy chapter={selectedChapter} user={user} isTeacher={isTeacherMode} />
        ) : activeTool === 'read' ? (
          <div className="max-w-3xl mx-auto py-2"><MarkdownRenderer content={selectedChapter.teacherPackage?.modules.studentNotes || selectedChapter.content} /></div>
        ) : activeTool === 'slides' && slides[currentSlideIndex] ? (
          <div className="space-y-4 flex flex-col h-full items-center">
             <div className="aspect-video w-full max-w-3xl bg-slate-900 rounded-2xl p-4 flex items-center justify-center border-slate-800 border">
                <div className="slide-content w-full h-full bg-white dark:bg-slate-950 rounded-xl p-8 flex flex-col justify-center text-center relative overflow-hidden">
                    <h2 className="font-black uppercase mb-4 text-indigo-600 leading-tight">{slides[currentSlideIndex].title}</h2>
                    <ul className="space-y-2 inline-block mx-auto text-left">
                        {slides[currentSlideIndex].bullets.map((b, i) => (
                          <li key={i} className="flex gap-2 items-start"><div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1 shrink-0"></div><span className="font-bold">{b}</span></li>
                        ))}
                    </ul>
                </div>
             </div>
             <div className="flex gap-4 items-center">
                <button onClick={() => setCurrentSlideIndex(Math.max(0, currentSlideIndex - 1))} className="p-2 border rounded-xl"><ChevronsLeft size={20}/></button>
                <span className="text-[9px] font-bold">Slide {currentSlideIndex + 1} / {slides.length}</span>
                <button onClick={() => setCurrentSlideIndex(Math.min(slides.length - 1, currentSlideIndex + 1))} className="p-2 border rounded-xl"><ChevronsRight size={20}/></button>
             </div>
          </div>
        ) : activeTool === 'videos' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             {approvedVideos.map(v => (
               <GlassCard key={v.id} onClick={() => setActiveVideo(v)} className="p-3" hoverEffect>
                  <div className="aspect-video bg-slate-200 rounded-lg mb-2 overflow-hidden flex items-center justify-center"><Play size={32} className="text-white opacity-40" /></div>
                  <h4 className="font-bold text-xs line-clamp-1">{v.title}</h4>
               </GlassCard>
             ))}
          </div>
        ) : activeTool === 'quiz' ? (
          <div className="max-w-2xl mx-auto py-4">
            {quizQ.length === 0 ? (
              <GlassButton onClick={() => startQuizGen(selectedChapter.content, { difficulty: 'Medium', count: 5, timerMode: 'Standard' })} className="mx-auto block">Start Mastery Quiz</GlassButton>
            ) : !quizFeedback ? (
              <div className="space-y-4">
                {quizQ.map((q, idx) => (
                  <div key={idx} className="p-5 bg-slate-50 rounded-2xl">
                    <p className="font-bold text-sm mb-4">{q.question}</p>
                    <div className="grid gap-2">
                      {q.options.map((o, oi) => (
                        <button key={oi} onClick={() => { const n = [...quizA]; n[idx] = oi; setQuizA(n); }} className={`p-3 text-left rounded-xl border text-xs font-bold ${quizA[idx] === oi ? 'bg-indigo-50 border-indigo-500' : 'bg-white'}`}>{o}</button>
                      ))}
                    </div>
                  </div>
                ))}
                <GlassButton onClick={finishQuiz} disabled={quizA.includes(-1)} className="w-full">Submit</GlassButton>
              </div>
            ) : (
              <div className="text-center p-8 bg-emerald-50 rounded-3xl">
                <Trophy size={48} className="mx-auto text-emerald-500 mb-2" />
                <h3 className="text-2xl font-black">{quizFeedback.score} / {quizFeedback.total}</h3>
                <p className="text-xs font-bold mt-2 opacity-60">"{quizFeedback.actionableTip}"</p>
                <GlassButton onClick={() => setQuizQ([])} className="mt-6">Try Again</GlassButton>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};

// --- HELPING BUDDY ---
const HelpingBuddy: React.FC<{ chapter: Chapter; user: User; isTeacher: boolean }> = ({ chapter, user, isTeacher }) => {
    const [query, setQuery] = useState('');
    const [history, setHistory] = useState<{ role: 'user' | 'buddy'; text: string }[]>([]);
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    const handleAsk = async (q?: string) => {
        const textToAsk = q || query;
        if (!textToAsk.trim() || loading) return;
        setQuery('');
        setLoading(true);
        setHistory(prev => [...prev, { role: 'user', text: textToAsk }]);
        try {
            const res = await askHelpingBuddy(textToAsk, chapter.title, chapter.content, isTeacher ? 'teacher' : 'student', user.language);
            setHistory(prev => [...prev, { role: 'buddy', text: res }]);
        } finally { setLoading(false); }
    };

    return (
        <div className="flex flex-col h-[60vh] bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-xl">
            <div className="px-4 py-2 border-b bg-slate-50 flex justify-between items-center">
                <span className="text-[10px] font-black uppercase text-indigo-600">Buddy AI Academic Copilot</span>
                <ShieldAlert size={12} className="text-emerald-500" />
            </div>
            <div className="flex-grow overflow-y-auto p-4 space-y-4 custom-scrollbar" ref={scrollRef}>
                {history.length === 0 && <div className="text-center py-10 opacity-30 text-[9px] font-black uppercase tracking-widest">Context Bound Session Ready</div>}
                {history.map((m, i) => (
                    <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`p-3 max-w-[85%] text-xs font-bold shadow-sm ${m.role === 'user' ? 'bg-slate-900 text-white bubble-user' : 'bg-slate-50 text-slate-800 bubble-buddy'}`}>
                            <MarkdownRenderer content={m.text} />
                        </div>
                    </div>
                ))}
                {loading && <div className="text-[8px] animate-pulse font-black uppercase text-indigo-400">Processing...</div>}
            </div>
            <div className="p-3 border-t bg-white">
                <div className="relative flex items-center">
                    <input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAsk()} className="w-full pl-4 pr-10 py-2.5 rounded-xl bg-slate-50 border-none outline-none font-bold text-xs" placeholder="Ask about this chapter..." />
                    <button onClick={() => handleAsk()} className="absolute right-2 text-indigo-600"><Send size={16}/></button>
                </div>
            </div>
        </div>
    );
};
