
import React, { useState, useEffect } from 'react';
import { Book, Trash2, FileText, Headphones, Image as ImageIcon, PenTool, Clock, Search, X } from 'lucide-react';
import { FeatureLayout } from '../components/FeatureLayout';
import { User, SavedItem, SavedItemType } from '../types';
import { getItems, deleteItem } from '../services/storage';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { GlassCard } from '../components/GlassUI';

interface Props { user: User; }

export const SavedNotebook: React.FC<Props> = ({ user }) => {
  const [items, setItems] = useState<SavedItem[]>([]);
  const [filterType, setFilterType] = useState<SavedItemType | 'all'>('all');
  const [search, setSearch] = useState('');
  const [selectedItem, setSelectedItem] = useState<SavedItem | null>(null);

  useEffect(() => { setItems(getItems(user.id)); }, [user.id]);

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm("Delete this item permanently?")) {
        deleteItem(user.id, id);
        setItems(prev => prev.filter(i => i.id !== id));
        if (selectedItem?.id === id) setSelectedItem(null);
    }
  };

  const filteredItems = items.filter(item => {
      const matchesType = filterType === 'all' || item.type === filterType;
      const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase()) || item.content.toLowerCase().includes(search.toLowerCase());
      return matchesType && matchesSearch;
  });

  const getIcon = (type: SavedItemType) => {
      switch(type) {
          case 'note': return <FileText size={16} />;
          case 'audio': return <Headphones size={16} />;
          case 'image': return <ImageIcon size={16} />;
          case 'writing': return <PenTool size={16} />;
          default: return <Book size={16} />;
      }
  };

  return (
    <FeatureLayout title="My Library" icon={<Book size={24} />} description="Access your saved notes and generated resources." colorClass="bg-slate-600">
      {/* 
          Robust Layout Architecture:
          - h-[calc(100vh-200px)]: Constrains height to viewport minus headers/padding
          - min-h-[500px]: Prevents collapse on small screens
          - flex-col lg:flex-row: Stacks on mobile, side-by-side on desktop
      */}
      <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-200px)] min-h-[500px]">
        
        {/* Left Sidebar: List View */}
        <div className="lg:w-1/3 flex flex-col h-full min-h-0 flex-shrink-0">
            <GlassCard intensity="medium" className="flex flex-col h-full overflow-hidden p-0">
                <div className="p-4 border-b border-slate-200/50 dark:border-white/10 space-y-3 flex-shrink-0 bg-white/40 dark:bg-slate-900/40 backdrop-blur-md z-10">
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-3 text-slate-400" />
                        <input 
                            type="text" 
                            placeholder="Search library..." 
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 p-2.5 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-slate-200/50 dark:border-slate-700/50 text-sm outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium text-slate-700 dark:text-slate-200"
                        />
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar mask-linear-fade">
                        {(['all', 'note', 'audio', 'image', 'writing'] as const).map(t => (
                            <button key={t} onClick={() => setFilterType(t)} className={`px-3 py-1 rounded-lg text-xs font-bold capitalize whitespace-nowrap border transition-all ${filterType === t ? 'bg-slate-800 text-white border-slate-800 shadow-md' : 'bg-white/40 border-white/40 text-slate-500 hover:bg-white/60 dark:text-slate-400 dark:hover:bg-slate-800'}`}>
                                {t}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex-grow overflow-y-auto p-2 space-y-2 custom-scrollbar">
                    {filteredItems.length === 0 ? (
                        <div className="text-center py-12 text-slate-400 flex flex-col items-center">
                            <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-full mb-3 opacity-50">
                                <Book size={24} />
                            </div>
                            <p className="text-sm font-medium">No items found</p>
                        </div>
                    ) : (
                        filteredItems.map(item => (
                            <div key={item.id} onClick={() => setSelectedItem(item)} className={`p-4 rounded-xl cursor-pointer transition-all group relative border ${selectedItem?.id === item.id ? 'bg-white/80 dark:bg-slate-800/90 border-indigo-200 dark:border-indigo-900 shadow-sm' : 'bg-transparent border-transparent hover:bg-white/40 dark:hover:bg-slate-800/40'}`}>
                                <div className="flex justify-between items-start mb-2">
                                    <span className={`p-1.5 rounded-md border text-[10px] uppercase font-bold tracking-wider flex items-center gap-1.5 ${selectedItem?.id === item.id ? 'bg-indigo-50 text-indigo-700 border-indigo-100' : 'bg-white/50 text-slate-500 border-slate-200/50'}`}>
                                        {getIcon(item.type)} {item.type}
                                    </span>
                                    <span className="text-[10px] text-slate-400 flex items-center gap-1 font-medium"><Clock size={10} />{new Date(item.createdAt).toLocaleDateString()}</span>
                                </div>
                                <h4 className={`font-bold text-sm line-clamp-1 mb-1 ${selectedItem?.id === item.id ? 'text-indigo-900 dark:text-indigo-100' : 'text-slate-700 dark:text-slate-300'}`}>{item.title}</h4>
                                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 opacity-80 leading-relaxed">{item.type === 'image' ? 'Visual content' : item.content.slice(0, 80)}</p>
                                <button onClick={(e) => handleDelete(e, item.id)} className="absolute right-2 bottom-2 p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </GlassCard>
        </div>

        {/* Right Panel: Content Viewer */}
        <div className="lg:w-2/3 flex flex-col h-full min-h-0">
            <GlassCard intensity="high" className="flex flex-col h-full overflow-hidden p-0 relative border-opacity-60">
                {selectedItem ? (
                    <>
                        <div className="p-6 border-b border-slate-200/50 dark:border-slate-700/50 flex justify-between items-start bg-white/50 dark:bg-slate-900/50 flex-shrink-0 backdrop-blur-md z-10">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">{selectedItem.language}</span>
                                </div>
                                <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white leading-tight">{selectedItem.title}</h2>
                            </div>
                            <div className="flex gap-2">
                                <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm text-slate-600 dark:text-slate-300">
                                    {getIcon(selectedItem.type)}
                                </div>
                                <button onClick={() => setSelectedItem(null)} className="lg:hidden p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm text-slate-400">
                                    <X size={20} />
                                </button>
                            </div>
                        </div>
                        
                        <div className="flex-grow overflow-y-auto p-8 custom-scrollbar bg-white/30 dark:bg-slate-900/30">
                            {selectedItem.type === 'image' ? (
                                <div className="flex flex-col items-center justify-center min-h-full">
                                    <div className="p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl max-w-lg rounded-2xl">
                                        <img src={`data:image/jpeg;base64,${selectedItem.content}`} alt="Saved" className="w-full h-auto rounded-xl" />
                                    </div>
                                    <p className="text-sm font-medium text-slate-500 mt-4 text-center italic bg-white/50 dark:bg-slate-800/50 px-4 py-2 rounded-lg">{selectedItem.metadata?.caption || "No caption provided"}</p>
                                </div>
                            ) : selectedItem.type === 'audio' ? (
                                <div className="flex flex-col items-center justify-center h-full p-10">
                                    <div className="w-24 h-24 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center mb-8 shadow-xl border border-slate-100 dark:border-slate-700 text-indigo-500">
                                        <Headphones size={40} />
                                    </div>
                                    <div className="w-full max-w-md bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
                                        <audio controls src={`data:audio/wav;base64,${selectedItem.content}`} className="w-full accent-indigo-600" />
                                    </div>
                                </div>
                            ) : (
                                <div className="max-w-3xl mx-auto prose prose-indigo dark:prose-invert">
                                    <MarkdownRenderer content={selectedItem.content} />
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="flex-grow flex flex-col items-center justify-center text-slate-300 dark:text-slate-600 p-8 text-center">
                        <Book size={64} className="mb-4 opacity-20" />
                        <h3 className="text-lg font-bold text-slate-400 dark:text-slate-500">Select an Item</h3>
                        <p className="text-sm font-medium opacity-70">Choose a note or resource from the left to view details.</p>
                    </div>
                )}
            </GlassCard>
        </div>

      </div>
    </FeatureLayout>
  );
};
