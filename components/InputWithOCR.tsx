import React, { useState, useRef } from 'react';
import { Camera, Upload, ScanText, Languages, Keyboard, RefreshCw, Loader2 } from 'lucide-react';
import { performOCR, convertEnglishToHindi, convertEnglishToFrench } from '../services/gemini';
import { User } from '../types';
import { GlassInputWrapper } from './GlassUI';

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  user: User;
  className?: string;
  minHeight?: string;
}

export const InputWithOCR: React.FC<Props> = ({ 
  value, 
  onChange, 
  placeholder, 
  user, 
  className = "",
  minHeight = "h-48"
}) => {
  const [loading, setLoading] = useState(false);
  const [conversionLoading, setConversionLoading] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isHindi = user.language === 'Hindi';
  const isFrench = user.language === 'French';
  
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      if (typeof reader.result === 'string') {
        const base64 = reader.result.split(',')[1];
        const extractedText = await performOCR(base64, user.language);
        if (extractedText) {
            onChange(extractedText);
            setShowReview(true);
            setTimeout(() => setShowReview(false), 5000);
        } else {
            alert("Could not extract text. Please try a clearer image.");
        }
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleTranslationConversion = async () => {
      if (!value.trim()) return;
      setConversionLoading(true);
      try {
          const translatedText = isHindi 
            ? await convertEnglishToHindi(value) 
            : await convertEnglishToFrench(value);
          onChange(translatedText);
      } catch (e) {
          console.error("Translation failed", e);
      } finally {
          setConversionLoading(false);
      }
  };

  const colorScheme = isHindi 
    ? { 
        bg: 'bg-orange-50 dark:bg-orange-900/20', 
        border: 'border-orange-100 dark:border-orange-800/30',
        text: 'text-orange-700 dark:text-orange-300',
        accent: 'text-orange-600 dark:text-orange-300',
        hover: 'hover:bg-orange-50',
        btnBorder: 'border-orange-200 dark:border-orange-800'
    } 
    : { 
        bg: 'bg-indigo-50 dark:bg-indigo-900/20', 
        border: 'border-indigo-100 dark:border-indigo-800/30',
        text: 'text-indigo-700 dark:text-indigo-300',
        accent: 'text-indigo-600 dark:text-indigo-300',
        hover: 'hover:bg-indigo-50',
        btnBorder: 'border-indigo-200 dark:border-indigo-800'
    };

  return (
    <div className={`relative flex flex-col group ${className}`}>
        
        {/* Language Helper Header */}
        {(isHindi || isFrench) && (
            <div className={`${colorScheme.bg} px-4 py-2 rounded-t-[20px] border-t border-x ${colorScheme.border} flex items-center justify-between mb-[-1px] z-10 mx-1`}>
                <span className={`text-[10px] font-bold ${colorScheme.text} flex items-center gap-2 uppercase tracking-wide`}>
                    <Keyboard size={12} /> {isHindi ? 'Hindi' : 'French'} Input Helper
                </span>
                <button 
                    onClick={handleTranslationConversion}
                    disabled={conversionLoading || !value}
                    className={`text-[10px] font-bold bg-white dark:bg-slate-800 ${colorScheme.accent} px-3 py-1 rounded-full shadow-sm ${colorScheme.hover} transition-colors disabled:opacity-50 flex items-center gap-1.5 border ${colorScheme.btnBorder}`}
                >
                    {conversionLoading ? <Loader2 size={10} className="animate-spin" /> : <Languages size={10} />}
                    Convert English to {isHindi ? 'Hindi' : 'French'}
                </button>
            </div>
        )}

        <div className={`${minHeight} ${(isHindi || isFrench) ? 'rounded-b-[24px]' : ''}`}>
            <GlassInputWrapper progress={loading || conversionLoading}>
                <textarea
                    className="w-full h-full p-6 text-base md:text-lg bg-transparent border-none outline-none resize-none text-slate-800 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-600 font-medium leading-relaxed custom-scrollbar relative z-10 focus:ring-0"
                    placeholder={(isHindi || isFrench) ? `Type in English (e.g. 'I want to eat...') then click Convert, OR scan your handwritten note.` : placeholder}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    disabled={loading || conversionLoading}
                />
                
                {/* Loading Overlay */}
                {loading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center z-20 backdrop-blur-sm bg-white/50 dark:bg-black/50">
                        <Loader2 className="animate-spin text-indigo-600 mb-2" size={32} />
                        <p className="text-xs font-bold text-indigo-800 dark:text-white uppercase tracking-wider">
                            AI Scanning...
                        </p>
                    </div>
                )}

                {/* Toolbar */}
                <div className="absolute bottom-4 right-4 flex items-center space-x-2 z-20 pointer-events-none">
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        accept="image/*" 
                        className="hidden" 
                    />
                    
                    {showReview && (
                        <div className="px-3 py-1.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-lg animate-fade-in flex items-center shadow-sm border border-emerald-200 gap-1.5 backdrop-blur-md">
                            <RefreshCw size={10} /> Text Extracted
                        </div>
                    )}

                    <div className="flex gap-1 p-1 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm pointer-events-auto">
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            disabled={loading}
                            className="p-2 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg text-slate-500 transition-colors"
                            title="Upload Image"
                        >
                            <Upload size={18} />
                        </button>
                        <div className="w-px bg-slate-200 dark:bg-slate-700 my-1"></div>
                        <button 
                            onClick={() => {
                                if (fileInputRef.current) {
                                    fileInputRef.current.setAttribute("capture", "environment");
                                    fileInputRef.current.click();
                                    fileInputRef.current.removeAttribute("capture");
                                }
                            }}
                            disabled={loading}
                            className="p-2 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg text-indigo-500 transition-colors"
                            title="Scan Camera"
                        >
                            <Camera size={18} />
                        </button>
                    </div>
                </div>
            </GlassInputWrapper>
        </div>
    </div>
  );
};