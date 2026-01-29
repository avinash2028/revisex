import React, { useState } from 'react';
import { 
  Sparkles, BookOpen, Save, CheckCircle2, Layout, FileText, ListChecks, RotateCcw,
  Youtube, Presentation, Loader2, X, Trash2, Check, Play, FileQuestion, Target
} from 'lucide-react';
import { User, TeacherContentPackage, Slide, CuratedVideo, AccessibilityConfig } from '../types';
import { GlassCard, GlassButton } from '../components/GlassUI';
import { generateChapterPlan, generateCoreContent, curateYoutubeVideos } from '../services/gemini';
import { updateChapter, createChapter } from '../services/storage';
import { MarkdownRenderer } from '../components/MarkdownRenderer';

type StepID = 'PLAN' | 'CORE' | 'CURATE_VIDEOS' | 'FINAL';
type Status = 'pending' | 'active' | 'done' | 'failed';

interface Props {
  user: User;
  onBack: () => void;
  chapterId?: string;
  classroomId: string;
  accessibility: AccessibilityConfig;
}

export const TeacherContentGenerator: React.FC<Props> = ({ user, onBack, chapterId, classroomId, accessibility }) => {
  const [phase, setPhase] = useState<'SETUP' | 'PRODUCING' | 'REVIEW'>('SETUP');
  const [chapterName, setChapterName] = useState('');
  const [grade, setGrade] = useState('Grade 8');
  
  const [stepStates, setStepStates] = useState<Record<StepID, Status>>({
    PLAN: 'pending', CORE: 'pending', CURATE_VIDEOS: 'pending', FINAL: 'pending'
  });

  const [packageData, setPackageData] = useState<Partial<TeacherContentPackage['modules']>>({ curatedVideos: [], slides: [] });
  const [activeView, setActiveView] = useState<'notes' | 'slides' | 'curation' | 'quiz'>('notes');
  const [isSaving, setIsSaving] = useState(false);

  const updateStep = (id: StepID, s: Status) => setStepStates(prev => ({ ...prev, [id]: s }));

  const handleStartProduction = async () => {
    if (!chapterName.trim()) return;
    setPhase('PRODUCING');
    
    try {
      // Logic respect accessibility settings
      if (!accessibility.lowBandwidth) {
        updateStep('PLAN', 'active');
        await generateChapterPlan(user.language, chapterName, grade, 'CBSE');
        updateStep('PLAN', 'done');
      }

      updateStep('CORE', 'active');
      const core = await generateCoreContent(user.language, chapterName, grade);
      if (core && !core.error) {
        setPackageData(prev => ({
          ...prev,
          studentNotes: core?.notes?.sections?.map((s:any) => `## ${s.title}\n\n${s.content}`).join('\n\n') || "",
          quizPractice: core?.quiz?.questions?.map((q:any, i: number) => ({ id: `q-${i}`, question: q.question, options: q.options, correctAnswer: q.correctIndex, explanation: q.explanation || '', cognitiveTag: 'Recall', whyCorrect: '' })) || [],
          slides: core?.slides?.slides?.map((s:any, i:number) => ({ ...s, id: i })) || []
        }));
        updateStep('CORE', 'done');
      }

      // Skip heavy video tasks in low bandwidth
      if (!accessibility.lowBandwidth) {
        updateStep('CURATE_VIDEOS', 'active');
        const videos = await curateYoutubeVideos(user.language, chapterName, grade);
        setPackageData(prev => ({ ...prev, curatedVideos: videos || [] }));
        updateStep('CURATE_VIDEOS', 'done');
      } else {
        updateStep('CURATE_VIDEOS', 'done'); // Mark done immediately but empty
      }

      updateStep('FINAL', 'done');
      setTimeout(() => setPhase('REVIEW'), 300);
    } catch (e) {
      console.error("Generator failure", e);
    }
  };

  const handleSave = async () => {
    if (!packageData.studentNotes) return;
    setIsSaving(true);
    try {
      const pkg: TeacherContentPackage = {
        meta: { targetGrade: grade, board: 'CBSE', generatedAt: new Date().toISOString() },
        modules: {
          studentNotes: packageData.studentNotes,
          teachingNotes: "Synthesized Materials",
          quizPractice: packageData.quizPractice || [],
          slides: packageData.slides || [],
          audioScript: [],
          curatedVideos: packageData.curatedVideos || []
        },
        visibility: { studentNotes: true, quizPractice: true, slides: true, audio: true, video: true }
      };
      
      if (chapterId) {
        await updateChapter(chapterId, { teacherPackage: pkg, isPublished: true });
      } else {
        const ch = await createChapter(classroomId, chapterName, packageData.studentNotes);
        await updateChapter(ch.id, { teacherPackage: pkg, isPublished: true });
      }
      onBack();
    } finally { setIsSaving(false); }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col px-4">
        {phase === 'SETUP' && (
            <GlassCard className="p-8 max-w-sm mx-auto mt-12" intensity="high">
                <div className="text-center mb-6">
                    <Sparkles size={32} className="mx-auto mb-4 text-indigo-500" />
                    <h2 className="text-xl font-black uppercase">Lesson Gen</h2>
                    {accessibility.lowBandwidth && <p className="text-[7px] text-orange-500 font-black uppercase mt-1">Low Bandwidth Mode: Optimal Speed</p>}
                </div>
                <div className="space-y-4">
                    <input type="text" value={chapterName} onChange={e => setChapterName(e.target.value)} className="w-full p-3 rounded-xl border outline-none font-bold text-sm" placeholder="Chapter Name..." />
                    <GlassButton onClick={handleStartProduction} disabled={!chapterName.trim()} className="w-full !py-4">Synthesize Content</GlassButton>
                </div>
            </GlassCard>
        )}

        {phase === 'PRODUCING' && (
            <div className="max-w-sm mx-auto mt-20 text-center animate-fade-in">
                <Loader2 className="animate-spin text-indigo-600 mx-auto mb-4" size={32} />
                <h2 className="text-sm font-black uppercase">Synthesizing Layers</h2>
                <div className="mt-6 space-y-2">
                    {Object.entries(stepStates).map(([id, status]) => (
                        <div key={id} className={`p-2 rounded-lg text-[8px] font-black uppercase flex justify-between border ${status === 'active' ? 'border-indigo-500 text-indigo-600 bg-indigo-50' : 'border-transparent text-slate-300'}`}>
                            {id.replace('_', ' ')}
                            {status === 'done' && <Check size={10}/>}
                        </div>
                    ))}
                </div>
            </div>
        )}

        {phase === 'REVIEW' && (
            <div className="flex flex-col animate-fade-in pb-20">
                <div className="flex justify-between items-center mb-4 border-b pb-2">
                    <h2 className="text-sm font-black uppercase text-slate-400">{chapterName}</h2>
                    <div className="flex gap-2">
                        <button onClick={() => setPhase('SETUP')} className="text-[8px] font-black uppercase text-slate-400">Discard</button>
                        <GlassButton onClick={handleSave} loading={isSaving} className="!py-1 !px-4 !text-[8px]">Publish Now</GlassButton>
                    </div>
                </div>
                <div className="flex gap-4 border-b mb-4">
                    {['notes', 'slides', 'quiz'].map(t => (
                        <button key={t} onClick={() => setActiveView(t as any)} className={`py-2 text-[8px] font-black uppercase ${activeView === t ? 'text-indigo-600 border-b-2 border-indigo-500' : 'text-slate-400'}`}>{t}</button>
                    ))}
                </div>
                <div className="min-h-[400px]">
                    {activeView === 'notes' ? <MarkdownRenderer content={packageData.studentNotes || ''} /> : <div className="italic text-center py-20 opacity-20">Review mode active. Content generated successfully.</div>}
                </div>
            </div>
        )}
    </div>
  );
};