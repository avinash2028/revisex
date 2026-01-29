
import React from 'react';
import { 
  Trophy, 
  Flame, 
  Star, 
  Zap, 
  Target, 
  Stethoscope, 
  BookOpen, 
  PenTool, 
  Calendar, 
  Flag, 
  Lock,
  X
} from 'lucide-react';
import { Badge, BadgeTier, UserStats } from '../types';
import { BADGES } from '../services/achievementData';

const IconMap: Record<string, React.ReactNode> = {
  Flame: <Flame />,
  Star: <Star />,
  Zap: <Zap />,
  Target: <Target />,
  Stethoscope: <Stethoscope />,
  BookOpen: <BookOpen />,
  PenTool: <PenTool />,
  Calendar: <Calendar />,
  Flag: <Flag />,
  Trophy: <Trophy />
};

const getTierColor = (tier: BadgeTier) => {
  switch (tier) {
    case 'bronze': return 'bg-orange-100 text-orange-700 border-orange-300';
    case 'silver': return 'bg-slate-100 text-slate-700 border-slate-300';
    case 'gold': return 'bg-yellow-100 text-yellow-700 border-yellow-300';
    case 'platinum': return 'bg-cyan-100 text-cyan-700 border-cyan-300';
  }
};

const getTierHex = (tier: BadgeTier) => {
    switch (tier) {
      case 'bronze': return '#c2410c'; 
      case 'silver': return '#334155'; 
      case 'gold': return '#a16207'; 
      default: return '#0f172a';
    }
};

export const BadgeNotification: React.FC<{ badge: Badge | null; onClose: () => void }> = ({ badge, onClose }) => {
  if (!badge) return null;

  return (
    <div className="fixed bottom-8 right-8 z-50 animate-bounce-in">
      <div className={`p-6 rounded-2xl shadow-2xl border-2 flex items-center space-x-4 max-w-sm ${getTierColor(badge.tier)} bg-white relative overflow-hidden transition-all duration-300 ease-liquid`}>
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full animate-[shimmer_1s_infinite]"></div>
        
        <div className="p-3 bg-white rounded-full shadow-md z-10">
          {React.cloneElement(IconMap[badge.icon] as React.ReactElement<any>, { size: 32, color: getTierHex(badge.tier) })}
        </div>
        <div className="z-10">
          <p className="text-xs font-bold uppercase tracking-wider opacity-80">Badge Unlocked!</p>
          <h3 className="text-xl font-bold">{badge.title}</h3>
          <p className="text-sm leading-tight opacity-90">{badge.description}</p>
        </div>
        <button onClick={onClose} className="absolute top-2 right-2 opacity-50 hover:opacity-100 transition-opacity">
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    stats: UserStats;
}

export const AchievementModal: React.FC<ModalProps> = ({ isOpen, onClose, stats }) => {
  if (!isOpen) return null;

  const earnedSet = new Set(stats.earnedBadges.map(b => b.id));
  
  const getProgress = (badge: Badge) => {
      let current = 0;
      switch (badge.id) {
          case 'streak_3': case 'streak_7': case 'streak_30': current = stats.streakDays; break;
          case 'score_perfect_1': case 'score_perfect_5': current = stats.perfectScores; break;
          case 'questions_100': current = stats.totalQuestionsAnswered; break;
          case 'mastery_grammar_10': current = stats.grammarUses; break;
          case 'mastery_explainer_25': current = stats.explainerUses; break;
          case 'mastery_writer_15': current = stats.writerUses; break;
          case 'milestone_first_step': current = stats.totalQuizzes; break;
          default: current = 0;
      }
      return Math.min(100, (current / badge.threshold) * 100);
  };

  const categories = ['streak', 'performance', 'mastery', 'milestone'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-500" onClick={onClose}></div>
      <div className="bg-paper dark:bg-slate-900 w-full max-w-4xl h-[85vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col relative animate-melt-open border border-gray-200 dark:border-slate-700 glass-accelerate">
        
        <div className="bg-ink text-white p-8 flex justify-between items-start flex-shrink-0">
            <div>
                <h2 className="text-3xl font-serif font-bold flex items-center gap-3">
                    <Trophy size={32} className="text-yellow-400" />
                    Achievements
                </h2>
                <p className="text-slate-300 mt-2">
                    Level {Math.floor(stats.earnedBadges.length / 3) + 1} • {stats.earnedBadges.length}/{BADGES.length} Badges
                </p>
            </div>
            <button onClick={onClose} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors">
                <X size={24} />
            </button>
        </div>

        <div className="grid grid-cols-4 gap-4 p-6 bg-slate-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 flex-shrink-0">
            <div className="text-center border-r border-gray-200 dark:border-slate-600 last:border-0">
                <div className="flex justify-center text-orange-500 mb-1"><Flame size={24} /></div>
                <div className="text-2xl font-bold text-gray-800 dark:text-white">{stats.streakDays}</div>
                <div className="text-xs text-gray-500 uppercase">Day Streak</div>
            </div>
            <div className="text-center border-r border-gray-200 dark:border-slate-600 last:border-0">
                <div className="flex justify-center text-yellow-500 mb-1"><Star size={24} /></div>
                <div className="text-2xl font-bold text-gray-800 dark:text-white">{stats.perfectScores}</div>
                <div className="text-xs text-gray-500 uppercase">Perfect Scores</div>
            </div>
            <div className="text-center border-r border-gray-200 dark:border-slate-600 last:border-0">
                <div className="flex justify-center text-blue-500 mb-1"><Target size={24} /></div>
                <div className="text-2xl font-bold text-gray-800 dark:text-white">{stats.totalQuestionsAnswered}</div>
                <div className="text-xs text-gray-500 uppercase">Questions</div>
            </div>
            <div className="text-center">
                <div className="flex justify-center text-purple-500 mb-1"><Flag size={24} /></div>
                <div className="text-2xl font-bold text-gray-800 dark:text-white">{stats.earnedBadges.length}</div>
                <div className="text-xs text-gray-500 uppercase">Badges</div>
            </div>
        </div>

        <div className="overflow-y-auto p-8 flex-grow bg-paper dark:bg-slate-900 custom-scrollbar">
            {categories.map(cat => (
                <div key={cat} className="mb-10">
                    <h3 className="text-lg font-bold text-gray-400 uppercase tracking-widest mb-4 border-b border-gray-200 dark:border-slate-700 pb-2">
                        {cat} Badges
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {BADGES.filter(b => b.category === cat).map(badge => {
                            const isUnlocked = earnedSet.has(badge.id);
                            const progress = getProgress(badge);
                            
                            return (
                                <div key={badge.id} className={`relative p-4 rounded-xl border-2 transition-all duration-300 ease-liquid hover:scale-[1.02] ${
                                    isUnlocked 
                                    ? `bg-white dark:bg-slate-800 ${getTierColor(badge.tier)} border-transparent shadow-sm` 
                                    : 'bg-gray-50 dark:bg-slate-900 border-dashed border-gray-200 dark:border-slate-700 opacity-60'
                                }`}>
                                    <div className="flex items-start justify-between mb-2">
                                        <div className={`p-2 rounded-full ${isUnlocked ? 'bg-white/50' : 'bg-gray-200 dark:bg-slate-800'}`}>
                                            {React.cloneElement(IconMap[badge.icon] as React.ReactElement<any>, { 
                                                size: 20, 
                                                className: isUnlocked ? '' : 'text-gray-400' 
                                            })}
                                        </div>
                                        {isUnlocked ? (
                                             <span className="text-xs font-bold px-2 py-1 rounded-full bg-white/50 uppercase">{badge.tier}</span>
                                        ) : (
                                            <Lock size={16} className="text-gray-400" />
                                        )}
                                    </div>
                                    
                                    <h4 className={`font-bold ${isUnlocked ? '' : 'text-gray-500'}`}>{badge.title}</h4>
                                    <p className="text-xs mt-1 mb-3 opacity-80">{badge.description}</p>
                                    
                                    {!isUnlocked && (
                                        <div className="w-full bg-gray-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden mt-auto">
                                            <div 
                                                className="bg-green-500 h-full rounded-full transition-all duration-1000 ease-soft" 
                                                style={{ width: `${progress}%` }}
                                            ></div>
                                        </div>
                                    )}
                                    {isUnlocked && (
                                        <div className="text-xs font-mono opacity-60 mt-2">
                                            Unlocked {new Date(stats.earnedBadges.find(b => b.id === badge.id)?.date || '').toLocaleDateString()}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};
