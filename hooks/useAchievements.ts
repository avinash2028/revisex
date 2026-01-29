
import { useState, useEffect } from 'react';
import { UserStats, Badge } from '../types';
import { BADGES } from '../services/achievementData';

const INITIAL_STATS: UserStats = {
  streakDays: 0,
  lastVisit: new Date(0).toISOString(),
  totalQuizzes: 0,
  totalQuestionsAnswered: 0,
  perfectScores: 0,
  grammarUses: 0,
  writerUses: 0,
  explainerUses: 0,
  totalWordsExplained: 0,
  earnedBadges: []
};

export const useAchievements = (userId: string = 'guest') => {
  const [stats, setStats] = useState<UserStats>(INITIAL_STATS);
  const [newBadge, setNewBadge] = useState<Badge | null>(null);

  // Determine storage key based on user ID. This ensures data is saved PER USER.
  // If the user logs in on a "second device" (simulation), they would use the same email, thus loading their specific stats.
  const storageKey = `revisex_stats_${userId}`;

  // Load stats when the userId changes (e.g., login/logout)
  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setStats({ ...INITIAL_STATS, ...parsed }); // Merge with initial to ensure new fields exist
        checkStreak({ ...INITIAL_STATS, ...parsed }, storageKey);
      } catch (e) {
        console.error("Failed to load stats", e);
      }
    } else {
      // New user or guest without data
      checkStreak(INITIAL_STATS, storageKey);
    }
  }, [userId, storageKey]);

  // Save stats on change
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(stats));
  }, [stats, storageKey]);

  // Streak Logic
  const checkStreak = (currentStats: UserStats, key: string) => {
    const today = new Date().toDateString();
    const lastVisitDate = new Date(currentStats.lastVisit).toDateString();
    
    if (today === lastVisitDate) {
        setStats(currentStats); // No change needed if already visited today
        return;
    }

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    let newStreak = currentStats.streakDays;

    if (lastVisitDate === yesterday.toDateString()) {
        newStreak += 1;
    } else if (lastVisitDate !== today) {
        // Only reset if last visit wasn't yesterday AND wasn't today (handled above)
        // If it's a new user (date is epoch), streak starts at 1
        newStreak = 1; 
    }

    const updatedStats = {
        ...currentStats,
        streakDays: newStreak,
        lastVisit: new Date().toISOString()
    };
    
    setStats(updatedStats);
    // We don't save to localStorage here explicitly because the effect hook above handles it when state updates
    checkForBadges(updatedStats, 'streak');
  };

  // The core tracking function called by components
  const trackAction = (action: 'quiz_complete' | 'grammar_use' | 'writer_use' | 'explainer_use', data?: any) => {
    setStats(prev => {
        const next = { ...prev };
        
        switch (action) {
            case 'quiz_complete':
                next.totalQuizzes += 1;
                next.totalQuestionsAnswered += (data?.questions || 0);
                if (data?.score === 100) next.perfectScores += 1;
                break;
            case 'grammar_use':
                next.grammarUses += 1;
                break;
            case 'writer_use':
                next.writerUses += 1;
                break;
            case 'explainer_use':
                next.explainerUses += 1;
                break;
        }

        checkForBadges(next, getCategoryForAction(action));
        return next;
    });
  };

  const getCategoryForAction = (action: string) => {
      if (action.includes('quiz')) return 'performance';
      if (action.includes('grammar') || action.includes('writer') || action.includes('explainer')) return 'mastery';
      return 'milestone';
  };

  const checkForBadges = (currentStats: UserStats, categoryHint?: string) => {
      const earnedIds = new Set(currentStats.earnedBadges.map(b => b.id));
      
      BADGES.forEach(badge => {
          if (earnedIds.has(badge.id)) return; // Already earned

          let unlocked = false;

          // Mapping badge logic to stats
          switch (badge.id) {
              case 'streak_3': unlocked = currentStats.streakDays >= 3; break;
              case 'streak_7': unlocked = currentStats.streakDays >= 7; break;
              case 'streak_30': unlocked = currentStats.streakDays >= 30; break;
              
              case 'score_perfect_1': unlocked = currentStats.perfectScores >= 1; break;
              case 'score_perfect_5': unlocked = currentStats.perfectScores >= 5; break;
              case 'questions_100': unlocked = currentStats.totalQuestionsAnswered >= 100; break;

              case 'mastery_grammar_10': unlocked = currentStats.grammarUses >= 10; break;
              case 'mastery_writer_15': unlocked = currentStats.writerUses >= 15; break;
              case 'mastery_explainer_25': unlocked = currentStats.explainerUses >= 25; break;
              
              case 'milestone_first_step': unlocked = currentStats.totalQuizzes >= 1; break;
          }

          if (unlocked) {
              currentStats.earnedBadges.push({
                  id: badge.id,
                  date: new Date().toISOString()
              });
              setNewBadge(badge);
              // Auto-dismiss notification after 5s
              setTimeout(() => setNewBadge(null), 5000);
          }
      });
  };

  return {
    stats,
    trackAction,
    newBadge,
    clearNotification: () => setNewBadge(null)
  };
};
