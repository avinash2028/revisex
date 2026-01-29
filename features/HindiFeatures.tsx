
import React, { useState, useRef } from 'react';
import { 
  BookOpen, 
  List, 
  PenTool, 
  Settings, 
  AlertCircle,
  Languages,
  Smile,
  Mic,
  Volume2,
  Play,
  FileText,
  Search,
  Sparkles,
  Info,
  CheckCircle2,
  History
} from 'lucide-react';
import { FeatureLayout } from '../components/FeatureLayout';
import { generateSubjectToolResponse, convertEnglishToHindi as translateToHindi, checkTone, generateTTS, decodeBase64, decodeAudioData } from '../services/gemini';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { User } from '../types';
import { InputWithOCR } from '../components/InputWithOCR';
import { GlassCard, GlassButton } from '../components/GlassUI';

interface Props {
  user: User;
}

// 1. BHAVARTH HELPER
export const HindiBhavarth: React.FC<Props> = ({ user }) => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!input) return;
    setLoading(true);
    const res = await generateSubjectToolResponse('hindi_bhavarth', input, 'Hindi');
    setResult(res);
    setLoading(false);
  };

  return (
    <FeatureLayout title="भावार्थ व व्याख्या" icon={<BookOpen size={24}/>} description="गद्य और पद्य का गहन भावार्थ समझें।" colorClass="bg-orange-600">
       <div className="grid md:grid-cols-2 gap-6">
           <div className="space-y-4">
                <label className="block text-xs font-black uppercase tracking-widest text-slate-400">यहाँ पाठ पेस्ट करें</label>
                <InputWithOCR value={input} onChange={setInput} placeholder="कविता या गद्य की पंक्तियाँ यहाँ लिखें..." user={user} minHeight="h-48" />
                <GlassButton onClick={handleGenerate} disabled={loading || !input} loading={loading} className="w-full !py-4 shadow-xl shadow-orange-500/10" icon={<Sparkles size={18}/>}>
                    व्याख्या करें
                </GlassButton>
           </div>
           <GlassCard intensity="medium" className="p-8 min-h-[400px] bg-white/40 dark:bg-slate-900/40 !rounded-[32px]">
               {result ? <MarkdownRenderer content={result} /> : (
                 <div className="h-full flex flex-col items-center justify-center opacity-20 text-slate-400 space-y-4">
                    <BookOpen size={64} />
                    <p className="font-bold text-sm uppercase tracking-widest">व्याख्या यहाँ दिखाई देगी</p>
                 </div>
               )}
           </GlassCard>
       </div>
    </FeatureLayout>
  );
};

// 2. REFINED HINDI VOCAB
export const HindiVocab: React.FC<Props> = ({ user }) => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!input) return; 
    setLoading(true);
    const res = await generateSubjectToolResponse('hindi_vocab', input, 'Hindi');
    setResult(res); 
    setLoading(false);
  };

  return (
    <FeatureLayout title="शब्दकोश एवं पर्यायवाची" icon={<List size={24}/>} description="कठिन शब्दों के अर्थ, विलोम और पर्यायवाची शब्द जानें।" colorClass="bg-teal-600">
      <div className="flex flex-col lg:flex-row gap-8 items-start max-w-6xl mx-auto">
        
        <div className="w-full lg:w-1/3 space-y-6">
          <GlassCard className="p-8 border-teal-100/50 dark:border-teal-900/20 !rounded-[32px]" intensity="high">
            <div className="space-y-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 rounded-xl">
                  <Search size={18} />
                </div>
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">शब्द खोजें</label>
              </div>
              
              <div className="space-y-4">
                <InputWithOCR 
                  value={input} 
                  onChange={setInput} 
                  placeholder="जैसे: सूर्य, अभिलाषा, चेतना..." 
                  user={user} 
                  minHeight="h-24" 
                  className="!rounded-2xl"
                />
                
                <div className="flex flex-wrap gap-2">
                  {['उत्साह', 'नवल', 'प्रगति'].map(word => (
                    <button 
                      key={word}
                      onClick={() => setInput(word)}
                      className="text-[10px] font-bold px-4 py-2 rounded-full bg-slate-50 dark:bg-slate-800 text-slate-500 hover:bg-teal-600 hover:text-white transition-all border border-slate-100 dark:border-slate-700 active:scale-95"
                    >
                      {word}
                    </button>
                  ))}
                </div>
              </div>

              <GlassButton 
                onClick={handleGenerate} 
                disabled={loading || !input} 
                loading={loading}
                loadingText="खोज रहे हैं..."
                className="w-full !py-4 shadow-xl shadow-teal-500/10 !rounded-2xl"
                icon={<Sparkles size={18} />}
              >
                शब्द विश्लेषण
              </GlassButton>
            </div>
          </GlassCard>

          <div className="p-6 bg-teal-50/30 dark:bg-teal-900/10 rounded-[32px] border border-teal-100/50 dark:border-teal-800/20 flex gap-4 items-start shadow-sm">
            <Info size={18} className="text-teal-500 mt-0.5 shrink-0" />
            <p className="text-[11px] font-bold text-teal-700 dark:text-teal-300 leading-relaxed uppercase tracking-wider">
              ReviseX AI शब्द के अर्थ के साथ-साथ उसके प्रयोग और समानार्थक शब्दों की सूची भी प्रदान करता है।
            </p>
          </div>
        </div>

        <div className="w-full lg:w-2/3">
          <GlassCard intensity="medium" className={`min-h-[500px] flex flex-col p-0 overflow-hidden !rounded-[40px] border-teal-50 dark:border-teal-800/40 shadow-2xl`}>
            <div className="px-10 py-5 border-b border-slate-100 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 flex items-center justify-between backdrop-blur-md">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-teal-600 dark:text-teal-400">शब्द संपदा विवरण</span>
              {result && <CheckCircle2 size={18} className="text-emerald-500" />}
            </div>

            <div className="flex-grow p-10 md:p-14 overflow-y-auto custom-scrollbar bg-white/30 dark:bg-slate-900/30">
              {result ? (
                <div className="prose prose-teal max-w-none prose-projector animate-fade-in">
                  <MarkdownRenderer content={result} />
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-300 dark:text-slate-700 space-y-8 py-20 opacity-30">
                  <div className="p-10 bg-slate-50 dark:bg-slate-800/60 rounded-[48px] shadow-inner">
                    <List size={80} strokeWidth={1} />
                  </div>
                  <div className="text-center space-y-2">
                    <p className="font-black text-base uppercase tracking-[0.3em]">विवरण कंसोल</p>
                    <p className="text-[12px] font-bold uppercase tracking-widest max-w-[280px] leading-relaxed">ऊपर दिए गए बॉक्स में कोई शब्द लिखें और विश्लेषण बटन दबाएं।</p>
                  </div>
                </div>
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </FeatureLayout>
  );
};

// 3. REFINED HINDI ANSWER GUIDE
export const HindiAnswer: React.FC<Props> = ({ user }) => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!input) return; 
    setLoading(true);
    const res = await generateSubjectToolResponse('hindi_answer', input, 'Hindi');
    setResult(res); 
    setLoading(false);
  };

  return (
    <FeatureLayout title="उत्तर लेखन मार्गदर्शक" icon={<PenTool size={24}/>} description="परीक्षा के लिए आदर्श उत्तर तैयार करें और अपनी लेखन शैली सुधारें।" colorClass="bg-purple-600">
      <div className="flex flex-col gap-8 h-full min-h-[700px] max-w-7xl mx-auto px-4">
        
        <div className="flex flex-col lg:flex-row gap-8 items-stretch">
          <div className="w-full lg:w-[45%] flex flex-col space-y-6">
            <GlassCard intensity="medium" className="flex-1 flex flex-col p-0 overflow-hidden !rounded-[40px] border-purple-100 dark:border-purple-900/20 shadow-xl">
              <div className="px-8 py-5 border-b border-slate-100 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 flex justify-between items-center backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <FileText size={16} className="text-purple-500" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">आपका प्रश्न या उत्तर का रफ़ ड्राफ्ट</span>
                </div>
              </div>
              <div className="flex-1 p-2 bg-slate-50/10">
                <InputWithOCR 
                  value={input} 
                  onChange={setInput} 
                  placeholder="अपना प्रश्न यहाँ लिखें या उत्तर का कच्चा ड्राफ्ट पेस्ट करें..." 
                  user={user} 
                  minHeight="h-full" 
                  className="h-full !border-none !bg-transparent" 
                />
              </div>
            </GlassCard>
            
            <GlassButton 
              onClick={handleGenerate} 
              disabled={loading || !input} 
              loading={loading}
              loadingText="उत्तर संवारा जा रहा है..."
              className="w-full !py-7 shadow-2xl shadow-purple-500/10 text-xs tracking-[0.3em] !rounded-2xl"
              variant="primary"
              icon={<Sparkles size={20} />}
            >
              आदर्श उत्तर प्राप्त करें
            </GlassButton>
          </div>

          <div className="w-full lg:w-[55%] flex flex-col">
            <GlassCard intensity="high" className="flex-1 flex flex-col overflow-hidden p-0 border-purple-100 dark:border-purple-800/40 !rounded-[40px] shadow-2xl bg-white dark:bg-slate-950">
              <div className="px-8 py-5 border-b border-slate-100 dark:border-slate-800 bg-purple-50/50 dark:bg-purple-950/30 flex justify-between items-center sticky top-0 z-20 backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-purple-100 dark:bg-purple-900/50 rounded-2xl text-purple-700 dark:text-purple-300 shadow-sm">
                    <History size={18} />
                  </div>
                  <span className="text-[11px] font-black uppercase tracking-[0.2em] text-purple-700 dark:text-purple-300">आदर्श उत्तर एवं संरचना</span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-10 md:p-14 lg:p-16 custom-scrollbar relative">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/lined-paper.png')] opacity-[0.03] pointer-events-none"></div>
                
                {result ? (
                  <div className="animate-fade-in prose-projector prose-purple max-w-none relative z-10">
                    <MarkdownRenderer content={result} />
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-300 dark:text-slate-700 p-16 text-center space-y-10 opacity-50">
                    <div className="p-12 bg-slate-50 dark:bg-slate-800 rounded-[56px] shadow-inner">
                      <PenTool size={96} strokeWidth={1} />
                    </div>
                    <div className="space-y-4">
                      <h4 className="font-black text-lg uppercase tracking-[0.3em] text-slate-400">लेखन कंसोल तैयार</h4>
                      <p className="text-[13px] font-bold text-slate-400 uppercase tracking-[0.2em] max-w-[340px] leading-relaxed mx-auto opacity-70">
                        AI आपको उत्तर की सही संरचना, मुख्य बिंदु और उचित शब्दावली के साथ आदर्श उत्तर प्रदान करेगा।
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </GlassCard>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: 'भूमिका', desc: 'उत्तर की शुरुआत विषय के परिचय से करें।' },
            { title: 'मुख्य भाग', desc: 'महत्वपूर्ण बिंदुओं को पैराग्राफ में विस्तार दें।' },
            { title: 'निष्कर्ष', desc: 'संक्षेप में उत्तर का प्रभावी सार लिखें।' }
          ].map((step, i) => (
            <div key={i} className="p-6 rounded-[28px] bg-white/60 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 flex flex-col gap-2 transition-all hover:shadow-lg">
              <span className="text-[10px] font-black uppercase text-purple-500 tracking-[0.2em]">{step.title}</span>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </FeatureLayout>
  );
};

// 4. HINDI GRAMMAR
export const HindiGrammar: React.FC<Props> = ({ user }) => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const handleGenerate = async () => {
    if (!input) return; setLoading(true);
    const res = await generateSubjectToolResponse('hindi_grammar', input, 'Hindi');
    setResult(res); setLoading(false);
  };
  return (
    <FeatureLayout title="व्याकरण अभ्यास केंद्र" icon={<Settings size={24}/>} description="संधि, समास, काल और अन्य व्याकरण नियमों का अभ्यास करें।" colorClass="bg-red-600">
       <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
           <div className="space-y-6">
                <GlassCard className="p-8 !rounded-[40px] shadow-xl" intensity="high">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 pl-1">विषय या उदाहरण</label>
                    <InputWithOCR value={input} onChange={setInput} placeholder="जैसे: संधि, समास या कोई वाक्य..." user={user} minHeight="h-24" />
                    <GlassButton onClick={handleGenerate} disabled={loading || !input} loading={loading} className="w-full mt-6 !py-5 !rounded-2xl" icon={<Sparkles size={18}/>}>
                        अभ्यास शुरू करें
                    </GlassButton>
                </GlassCard>
           </div>
           <GlassCard intensity="medium" className="p-10 min-h-[400px] !rounded-[40px] bg-white/40 dark:bg-slate-900/40 shadow-2xl border-red-50/30">
               {result ? <MarkdownRenderer content={result} /> : (
                 <div className="h-full flex flex-col items-center justify-center opacity-30 text-slate-400 space-y-6">
                    <Settings size={72} strokeWidth={1} />
                    <p className="font-black text-sm uppercase tracking-widest">अभ्यास रिपोर्ट यहाँ आएगी</p>
                 </div>
               )}
           </GlassCard>
       </div>
    </FeatureLayout>
  );
};

export const HindiError: React.FC<Props> = ({ user }) => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const handleGenerate = async () => {
    if (!input) return; setLoading(true);
    const res = await generateSubjectToolResponse('hindi_error', input, 'Hindi');
    setResult(res); setLoading(false);
  };
  return (
    <FeatureLayout title="त्रुटि सुधार सहायक" icon={<AlertCircle size={24}/>} description="भाषा और व्याकरण संबंधी अशुद्धियों को पहचानें और सुधारें।" colorClass="bg-rose-600">
       <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
           <div className="space-y-4">
                <GlassCard className="p-8 !rounded-[40px] shadow-xl" intensity="high">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 pl-1">अशुद्ध वाक्य या पाठ लिखें</label>
                    <InputWithOCR value={input} onChange={setInput} placeholder="जैसे: मेरे को जाना है, उन्होंने खाना खाया है..." user={user} minHeight="h-48" />
                    <GlassButton onClick={handleGenerate} disabled={loading || !input} loading={loading} className="w-full mt-6 !py-5 !rounded-2xl" icon={<CheckCircle2 size={20}/>}>
                        सुधारें
                    </GlassButton>
                </GlassCard>
           </div>
           <GlassCard intensity="medium" className="p-10 min-h-[400px] !rounded-[40px] bg-white/40 dark:bg-slate-900/40 shadow-2xl border-rose-50/30">
               {result ? <MarkdownRenderer content={result} /> : (
                 <div className="h-full flex flex-col items-center justify-center opacity-30 text-slate-400 space-y-6">
                    <AlertCircle size={72} strokeWidth={1} />
                    <p className="font-black text-sm uppercase tracking-widest">सुधारित पाठ यहाँ दिखाई देगा</p>
                 </div>
               )}
           </GlassCard>
       </div>
    </FeatureLayout>
  );
};

export const HindiTranslator: React.FC<Props> = ({ user }) => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const handleTranslate = async () => {
    if (!input) return; setLoading(true);
    const res = await translateToHindi(input);
    setResult(res); setLoading(false);
  };
  return (
    <FeatureLayout title="अंग्रेज़ी से हिंदी रूपांतरण" icon={<Languages size={24}/>} description="अंग्रेज़ी पाठ का सही और सरल हिंदी में अनुवाद करें।" colorClass="bg-indigo-600">
       <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
           <div className="space-y-4">
                <GlassCard className="p-8 !rounded-[40px] shadow-xl" intensity="high">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 pl-1">अंग्रेज़ी पाठ यहाँ लिखें</label>
                    <InputWithOCR value={input} onChange={setInput} placeholder="Type English text here for translation..." user={user} minHeight="h-56" />
                    <GlassButton onClick={handleTranslate} disabled={loading || !input} loading={loading} className="w-full mt-6 !py-5 !rounded-2xl" icon={<Languages size={20}/>}>
                        हिंदी में बदलें
                    </GlassButton>
                </GlassCard>
           </div>
           <GlassCard intensity="medium" className="p-10 min-h-[400px] !rounded-[40px] bg-white/40 dark:bg-slate-900/40 shadow-2xl border-indigo-50/30">
               {result ? <MarkdownRenderer content={result} /> : (
                 <div className="h-full flex flex-col items-center justify-center opacity-30 text-slate-400 space-y-6">
                    <Languages size={72} strokeWidth={1} />
                    <p className="font-black text-sm uppercase tracking-widest">अनुवाद यहाँ दिखाई देगा</p>
                 </div>
               )}
           </GlassCard>
       </div>
    </FeatureLayout>
  );
};

export const HindiAccentCoach: React.FC<Props> = ({ user }) => {
  const [input, setInput] = useState('');
  const [audioData, setAudioData] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [voice, setVoice] = useState('Kore');
  const audioContextRef = useRef<AudioContext | null>(null);

  const handleGenerate = async () => {
    if (!input) return;
    setLoading(true);
    const res = await generateTTS(input, 'Hindi', voice);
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
    <FeatureLayout title="उच्चारण गुरु" icon={<Mic size={24}/>} description="विभिन्न आवाजों और शैलियों में शुद्ध हिंदी उच्चारण सुनें।" colorClass="bg-red-500">
       <div className="max-w-3xl mx-auto space-y-8 px-4">
            <GlassCard className="p-10 shadow-2xl !rounded-[48px]" intensity="high">
                <div className="space-y-4">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">उच्चारण के लिए पाठ</label>
                    <InputWithOCR value={input} onChange={setInput} placeholder="हिंदी वाक्य यहाँ लिखें..." user={user} minHeight="h-36" />
                </div>
                
                <div className="space-y-5">
                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">आवाज की शैली</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {[
                            { id: 'Kore', label: 'संतुलित (सामान्य)' },
                            { id: 'Puck', label: 'ऊर्जावान (उत्साही)' },
                            { id: 'Charon', label: 'गंभीर (औपचारिक)' },
                            { id: 'Zephyr', label: 'शांत (मधुर)' }
                        ].map(v => (
                            <button key={v.id} onClick={() => setVoice(v.id)} className={`p-5 rounded-2xl border-2 text-[11px] font-black uppercase tracking-widest transition-all ${voice === v.id ? 'bg-red-50 border-red-500 text-red-700 shadow-xl scale-[1.02]' : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-800 text-slate-400 hover:border-red-200'}`}>
                                {v.label}
                            </button>
                        ))}
                    </div>
                </div>

                {!audioData ? ( 
                    <GlassButton onClick={handleGenerate} disabled={loading || !input} loading={loading} className="w-full !py-6 shadow-2xl !rounded-2xl text-xs tracking-[0.2em]" icon={<Volume2 size={20} />}>
                        ऑडियो तैयार करें
                    </GlassButton> 
                ) : ( 
                    <div className="bg-red-50/50 dark:bg-red-900/20 p-12 rounded-[40px] border-2 border-red-100 dark:border-red-800 text-center animate-melt-open shadow-inner">
                        <div className="flex flex-col items-center gap-2 mb-8">
                             <CheckCircle2 size={32} className="text-red-500 mb-2" />
                             <p className="font-black text-red-800 dark:text-red-300 text-[11px] uppercase tracking-[0.4em]">उच्चारण तैयार है</p>
                        </div>
                        <button onClick={playAudio} className="bg-red-600 text-white px-14 py-6 rounded-full font-black text-sm uppercase tracking-[0.2em] hover:bg-red-700 flex items-center justify-center gap-4 mx-auto shadow-2xl hover:scale-105 transition-all active:scale-95 group">
                            <Play size={24} className="group-hover:fill-current" /> उच्चारण सुनें
                        </button>
                        <button onClick={() => setAudioData(null)} className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mt-10 hover:text-red-600 transition-colors underline underline-offset-8">नया पाठ लिखें</button>
                    </div> 
                )}
            </GlassCard>

            <div className="bg-white/40 dark:bg-slate-900/40 p-8 rounded-[40px] border border-slate-100 dark:border-slate-800 flex gap-6 items-center shadow-sm">
                 <div className="w-16 h-16 rounded-3xl bg-red-50 dark:bg-red-900/40 flex items-center justify-center text-red-500 flex-shrink-0 shadow-inner">
                    <Volume2 size={32} strokeWidth={1.5} />
                 </div>
                 <p className="text-sm font-bold text-slate-500 dark:text-slate-400 leading-relaxed uppercase tracking-widest opacity-80 italic">
                    "शुद्ध उच्चारण सुनने से भाषा की लय और उतार-चढ़ाव को समझना सरल हो जाता है।"
                 </p>
            </div>
       </div>
    </FeatureLayout>
  );
};
