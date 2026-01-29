
import { Badge } from '../types';

export const BADGES: Badge[] = [
  // --- STREAK BADGES ---
  {
    id: 'streak_3',
    title: 'Warming Up',
    description: 'Visit ReviseX for 3 consecutive days.',
    icon: 'Flame',
    tier: 'bronze',
    category: 'streak',
    threshold: 3
  },
  {
    id: 'streak_7',
    title: 'Week Warrior',
    description: 'Visit ReviseX for 7 consecutive days.',
    icon: 'Zap',
    tier: 'silver',
    category: 'streak',
    threshold: 7
  },
  {
    id: 'streak_30',
    title: 'Month Master',
    description: 'Visit ReviseX for 30 consecutive days.',
    icon: 'Calendar',
    tier: 'gold',
    category: 'streak',
    threshold: 30
  },

  // --- PERFORMANCE BADGES ---
  {
    id: 'score_perfect_1',
    title: 'First Perfection',
    description: 'Get a 100% score on any quiz.',
    icon: 'Star',
    tier: 'bronze',
    category: 'performance',
    threshold: 1
  },
  {
    id: 'score_perfect_5',
    title: 'Consistent Ace',
    description: 'Get 5 perfect scores on quizzes.',
    icon: 'Trophy',
    tier: 'silver',
    category: 'performance',
    threshold: 5
  },
  {
    id: 'questions_100',
    title: 'Century',
    description: 'Answer 100 total questions across all quizzes.',
    icon: 'Target',
    tier: 'gold',
    category: 'performance',
    threshold: 100
  },

  // --- FEATURE MASTERY BADGES ---
  {
    id: 'mastery_grammar_10',
    title: 'Grammar Guru',
    description: 'Use the Grammar Doctor 10 times.',
    icon: 'Stethoscope',
    tier: 'silver',
    category: 'mastery',
    threshold: 10
  },
  {
    id: 'mastery_explainer_25',
    title: 'Explainer Expert',
    description: 'Analyze 25 texts with Smart Explainer.',
    icon: 'BookOpen',
    tier: 'gold',
    category: 'mastery',
    threshold: 25
  },
  {
    id: 'mastery_writer_15',
    title: 'Writing Pro',
    description: 'Improve 15 essays in the Writing Lab.',
    icon: 'PenTool',
    tier: 'silver',
    category: 'mastery',
    threshold: 15
  },

  // --- MILESTONES ---
  {
    id: 'milestone_first_step',
    title: 'First Step',
    description: 'Complete your first quiz.',
    icon: 'Flag',
    tier: 'bronze',
    category: 'milestone',
    threshold: 1
  }
];
