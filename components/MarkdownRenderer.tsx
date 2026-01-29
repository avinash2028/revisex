
import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Languages, Eye, Layout as LayoutIcon, SplitSquareVertical, Sparkles } from 'lucide-react';

interface Props {
  content: string;
}

export const MarkdownRenderer: React.FC<Props> = ({ content }) => {
  const hasTranslation = content.includes('|||');
  const [mainContent, translation] = hasTranslation ? content.split('|||') : [content, ''];
  const [viewMode, setViewMode] = useState<'standard' | 'dual'>('standard');

  if (hasTranslation) {
    return (
      <div className="flex flex-col space-y-6">
        {/* Interaction Toolbar */}
        <div className="flex justify-between items-center px-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-500">
                <Sparkles size={16} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Neural Engine Active</span>
          </div>
          <button 
            onClick={() => setViewMode(viewMode === 'standard' ? 'dual' : 'standard')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all border shadow-sm active:scale-95 ${
              viewMode === 'dual' 
                ? 'bg-indigo-600 text-white border-indigo-500 shadow-indigo-200' 
                : 'bg-white dark:bg-slate-800 text-slate-500 border-slate-100 dark:border-slate-700 hover:bg-slate-50'
            }`}
          >
            {viewMode === 'dual' ? <LayoutIcon size={14} /> : <SplitSquareVertical size={14} />}
            <span>{viewMode === 'dual' ? 'Classic View' : 'Reading Assistant'}</span>
          </button>
        </div>

        <div className={`relative transition-all duration-700 ${viewMode === 'dual' ? 'grid grid-cols-1 lg:grid-cols-2 gap-8' : 'w-full'}`}>
          
          {/* Main Content Side */}
          <div className={`relative group ${viewMode === 'standard' ? 'cursor-help' : ''}`}>
            <div className={`transition-all duration-700 ${viewMode === 'standard' ? 'group-hover:opacity-10 group-hover:blur-[1px]' : ''}`}>
              <MarkdownView content={mainContent} title="Source Text" accent="border-indigo-500/20" />
            </div>

            {/* Magic Lens (Hover only in standard mode) */}
            {viewMode === 'standard' && (
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-500 flex items-center justify-center p-6 z-30 pointer-events-none group-hover:pointer-events-auto">
                <div className="w-full max-w-3xl max-h-full overflow-y-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-3xl rounded-[40px] p-10 md:p-14 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.25)] border border-indigo-100/50 dark:border-white/10 transform translate-y-8 group-hover:translate-y-0 transition-transform custom-scrollbar">
                  <div className="flex items-center gap-4 mb-8 text-[11px] font-black uppercase tracking-[0.4em] text-indigo-500 border-b border-indigo-50 dark:border-white/5 pb-5">
                    <Languages size={18} />
                    <span>Neural Translation Layer</span>
                  </div>
                  <div className="prose prose-indigo dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 font-serif leading-relaxed text-xl italic selection:bg-indigo-100">
                    <ReactMarkdown>{translation}</ReactMarkdown>
                  </div>
                </div>
              </div>
            )}

            {viewMode === 'standard' && (
              <div className="absolute top-6 right-6 opacity-100 group-hover:opacity-0 transition-opacity duration-300 pointer-events-none">
                <span className="bg-indigo-600/90 backdrop-blur-md text-white text-[10px] px-5 py-2 rounded-full uppercase font-black tracking-widest shadow-xl border border-white/20 flex items-center gap-3 animate-pulse">
                  <Eye size={12} /> Hover for Translation
                </span>
              </div>
            )}
          </div>

          {/* Dual Pane View - Translation Side */}
          {viewMode === 'dual' && (
            <div className="animate-slide-up">
              <MarkdownView content={translation} title="Translation" accent="border-emerald-500/20" isItalic />
            </div>
          )}
        </div>
      </div>
    );
  }

  return <MarkdownView content={content} />;
};

const MarkdownView: React.FC<{ content: string; title?: string; accent?: string; isItalic?: boolean }> = ({ content, title, accent = "", isItalic = false }) => {
    return (
        <div className={`p-10 md:p-14 rounded-[40px] bg-white/60 dark:bg-slate-900/60 border-2 border-transparent ${accent} backdrop-blur-md shadow-2xl min-h-[500px] transition-all`}>
          {title && (
            <div className="mb-10 flex items-center gap-4 opacity-50">
              <div className="h-[2px] w-10 bg-slate-200 dark:bg-slate-700 rounded-full"></div>
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">{title}</span>
            </div>
          )}
          <div className={`prose prose-slate dark:prose-invert max-w-none 
            font-serif text-slate-800 dark:text-slate-200 leading-[1.9] text-xl
            ${isItalic ? 'italic opacity-80' : ''}
            headings:font-sans headings:font-black headings:tracking-tighter headings:text-slate-900 dark:headings:text-white
            prose-h1:text-4xl md:prose-h1:text-5xl prose-h1:mb-10 prose-h1:mt-0 prose-h1:border-b-4 prose-h1:pb-8 prose-h1:border-slate-50 dark:prose-h1:border-slate-800/50
            prose-h2:text-3xl md:prose-h2:text-4xl prose-h2:mt-16 prose-h2:mb-8
            prose-strong:font-black prose-strong:text-indigo-600 dark:prose-strong:text-indigo-400
            prose-blockquote:border-l-[6px] prose-blockquote:border-indigo-400 prose-blockquote:bg-indigo-50/30 dark:prose-blockquote:bg-indigo-950/20 prose-blockquote:rounded-r-[24px] prose-blockquote:p-8
          `}>
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        </div>
    );
};
