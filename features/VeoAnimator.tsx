
import React, { useState, useRef } from 'react';
import { Clapperboard, Upload, Sparkles, Monitor, Smartphone, RefreshCw, Play, Download, Save, AlertTriangle } from 'lucide-react';
import { FeatureLayout } from '../components/FeatureLayout';
import { User } from '../types';
import { generateVeoAnimate } from '../services/gemini';
import { GlassCard, GlassButton } from '../components/GlassUI';
import { saveItem } from '../services/storage';

interface Props {
  user: User;
}

export const VeoAnimator: React.FC<Props> = ({ user }) => {
  const [image, setImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [loading, setLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setVideoUrl(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnimate = async () => {
    if (!image || !prompt.trim()) return;

    // Mandatory API key check
    if (!(window as any).aistudio?.hasSelectedApiKey()) {
        const proceed = confirm("Veo generations require a selected API key. Open selection dialog?");
        if (proceed) {
            await (window as any).aistudio?.openSelectKey();
        } else {
            return;
        }
    }

    setLoading(true);
    setError(null);
    setVideoUrl(null);

    try {
      const base64 = image.split(',')[1];
      const result = await generateVeoAnimate(base64, prompt, aspectRatio);
      if (result) {
        setVideoUrl(result);
      } else {
        setError("Failed to generate video. Please try again with a different prompt.");
      }
    } catch (e: any) {
      setError(e.message || "An unexpected error occurred during generation.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToLibrary = async () => {
      if (!videoUrl) return;
      await saveItem(
          user.id, 
          'video', 
          `Animated: ${prompt.slice(0, 30)}...`, 
          videoUrl, 
          user.language, 
          { prompt, type: 'veo_generation' }
      );
      alert("Video link saved to library!");
  };

  return (
    <FeatureLayout
      title="Veo Image Animator"
      icon={<Clapperboard size={28} />}
      description="Transform static images into cinematic 4K video clips using Veo 3.1 Neural engine."
      colorClass="bg-indigo-600"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-12">
        
        {/* Left: Configuration */}
        <div className="space-y-6">
          <GlassCard intensity="high" className="p-8 space-y-6">
            <div>
              <label className="block text-xs font-black uppercase text-slate-400 mb-4 tracking-widest">
                1. Upload Reference Photo
              </label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`w-full aspect-video rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden relative ${
                  image ? 'border-indigo-500' : 'border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                }`}
              >
                {image ? (
                  <>
                    <img src={image} alt="Reference" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-white font-bold text-sm bg-black/60 px-4 py-2 rounded-full">Change Photo</span>
                    </div>
                  </>
                ) : (
                  <>
                    <Upload size={32} className="text-slate-300 mb-2" />
                    <span className="text-xs font-bold text-slate-400">Click to upload image</span>
                  </>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-400 mb-4 tracking-widest">
                2. Animation Instructions
              </label>
              <textarea 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe how the image should move... (e.g. 'Gentle pan across the landscape with sunlight shifting')"
                className="w-full p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl font-medium outline-none focus:ring-2 focus:ring-indigo-500 transition-all h-32"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase text-slate-400 mb-4 tracking-widest">
                3. Aspect Ratio
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button 
                    onClick={() => setAspectRatio('16:9')}
                    className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${aspectRatio === '16:9' ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' : 'border-slate-100 dark:border-slate-800 hover:border-indigo-200'}`}
                >
                    <Monitor size={24} />
                    <span className="text-xs font-black">Landscape (16:9)</span>
                </button>
                <button 
                    onClick={() => setAspectRatio('9:16')}
                    className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${aspectRatio === '9:16' ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' : 'border-slate-100 dark:border-slate-800 hover:border-indigo-200'}`}
                >
                    <Smartphone size={24} />
                    <span className="text-xs font-black">Portrait (9:16)</span>
                </button>
              </div>
            </div>

            <GlassButton 
                onClick={handleAnimate} 
                loading={loading} 
                disabled={!image || !prompt.trim()} 
                className="w-full py-5 text-lg"
                icon={<Sparkles size={24} />}
            >
              Generate Neural Video
            </GlassButton>
            
            <p className="text-[10px] text-center text-slate-400 font-medium">
              Neural generation takes 1-2 minutes. Stay active on this tab for the prompt-to-video assembly.
            </p>
          </GlassCard>
        </div>

        {/* Right: Output */}
        <div className="flex flex-col gap-6">
            {loading ? (
                <GlassCard intensity="low" className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-6">
                    <div className="relative">
                        <div className="w-24 h-24 rounded-full border-4 border-slate-100 dark:border-slate-800 shadow-inner" />
                        <div className="absolute inset-0 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" />
                        <Clapperboard className="absolute inset-0 m-auto text-indigo-500 animate-pulse" size={32} />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-slate-800 dark:text-white">Neural Production in Progress</h3>
                        <p className="text-sm text-slate-500 max-w-xs mx-auto mt-2">Veo 3.1 is analyzing your photo and synthesizing motion frames...</p>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden max-w-sm">
                        <div className="h-full bg-indigo-500 animate-liquid-shimmer" />
                    </div>
                </GlassCard>
            ) : videoUrl ? (
                <div className="space-y-6 animate-fade-in">
                    <GlassCard intensity="high" className="overflow-hidden border-indigo-500/30 shadow-2xl">
                        <div className={`w-full bg-black relative ${aspectRatio === '9:16' ? 'aspect-[9/16]' : 'aspect-video'}`}>
                            <video 
                                src={videoUrl} 
                                controls 
                                className="w-full h-full object-contain"
                                autoPlay
                                loop
                            />
                        </div>
                    </GlassCard>
                    <div className="flex gap-4">
                        <GlassButton onClick={handleSaveToLibrary} variant="secondary" className="flex-1" icon={<Save size={18}/>}>Save to Library</GlassButton>
                        <GlassButton onClick={() => setVideoUrl(null)} variant="ghost" className="flex-1" icon={<RefreshCw size={18}/>}>New Animation</GlassButton>
                    </div>
                </div>
            ) : error ? (
                <GlassCard intensity="low" className="flex-1 flex flex-col items-center justify-center p-12 text-center text-red-500 border-red-100">
                    <AlertTriangle size={48} className="mb-4" />
                    <h3 className="font-bold text-lg">Generation Error</h3>
                    <p className="text-sm opacity-80 mt-2">{error}</p>
                    <button onClick={handleAnimate} className="mt-6 text-indigo-600 font-bold underline">Retry Generation</button>
                </GlassCard>
            ) : (
                <GlassCard intensity="low" className="flex-1 flex flex-col items-center justify-center p-12 text-center text-slate-400 border-dashed border-2 border-slate-200 dark:border-slate-800">
                    <Clapperboard size={64} className="mb-6 opacity-20" />
                    <h3 className="text-lg font-bold">Waiting for Production</h3>
                    <p className="max-w-xs mx-auto text-sm mt-2">Configure your animation settings on the left to start generating.</p>
                </GlassCard>
            )}
        </div>

      </div>
    </FeatureLayout>
  );
};
