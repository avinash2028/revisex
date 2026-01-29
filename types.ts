
export type FeatureId = 'home' | 'classroom' | 'chapter_studio' | 'teacher_generator' | 'explainer' | 'grammar' | 'whytutor' | 'quiz' | 'writer' | 'saved' | 'teacher_tools' | 'hindi_translate' | 'hindi_bhavarth' | 'hindi_vocab' | 'hindi_answer' | 'hindi_grammar' | 'hindi_error' | 'french_conjugation' | 'french_gender' | 'french_phrase' | 'french_pronounce' | 'spelling_bee' | 'english_context' | 'english_length' | 'english_accent';

export enum ExplainerMode {
  SIMPLE = 'Simple Explanation',
  EXAM = 'Exam-Ready Answer',
  STORY = 'Story Version',
  TEACHER = 'Teacher Explanation'
}

export type CognitiveLevel = 'Recall' | 'Understanding' | 'Application' | 'Reasoning';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  whyCorrect: string;
  cognitiveTag: CognitiveLevel;
}

export interface CuratedVideo {
  id: string;
  title: string;
  channel: string;
  url: string;
  embedUrl: string;
  duration: string;
  focus: string;
  description: string;
  whyRecommended: string;
  isApproved: boolean;
}

export interface TeacherContentPackage {
  meta: {
    targetGrade: string;
    board: string;
    generatedAt: string;
  };
  modules: {
    studentNotes: string;
    teachingNotes: string;
    quizPractice: QuizQuestion[];
    slides: Slide[];
    audioScript: AudioScriptSection[];
    curatedVideos: CuratedVideo[];
  };
  visibility: {
    studentNotes: boolean;
    quizPractice: boolean;
    slides: boolean;
    audio: boolean;
    video: boolean;
  };
}

export interface Chapter {
  id: string;
  classroomId: string;
  title: string;
  content: string;
  createdAt: string;
  isPublished: boolean;
  difficulty?: 'Easy' | 'Medium' | 'Hard' | 'Standard';
  examLensData?: ExamLensPoint[];
  teacherPackage?: TeacherContentPackage;
}

export interface ExamLensPoint {
  textSnippet: string;
  importance: 'High' | 'Medium';
  type: 'Recall' | 'Inference' | 'Analysis';
  note: string;
}

export type SavedItemType = 'note' | 'audio' | 'image' | 'quiz' | 'writing' | 'explanation' | 'video';

export interface SavedItem {
  id: string;
  userId: string;
  type: SavedItemType;
  title: string;
  content: string; 
  metadata?: any; 
  language: AppLanguage;
  createdAt: string;
  tags?: string[];
  synced?: boolean;
}

export interface UserStats {
  streakDays: number;
  lastVisit: string; 
  totalQuizzes: number;
  totalQuestionsAnswered: number;
  perfectScores: number;
  grammarUses: number;
  writerUses: number;
  explainerUses: number;
  totalWordsExplained: number;
  earnedBadges: { id: string; date: string }[];
}

export type BadgeTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string; 
  tier: BadgeTier;
  category: 'streak' | 'performance' | 'mastery' | 'milestone';
  threshold: number; 
}

export interface Slide {
  id: number;
  title: string;
  bullets: string[];
  layout: 'title-only' | 'bullets' | 'comparison' | 'quote' | 'highlight';
  accent: 'indigo' | 'emerald' | 'amber' | 'rose' | 'slate';
  speakerNotes: string;
}

export interface AudioScriptSection {
    section: string;
    text: string;
    audioData?: string; // Base64 PCM
    status?: 'pending' | 'ready' | 'error';
    duration?: number;
}

export interface QuizConfig {
    difficulty: 'Easy' | 'Medium' | 'Hard' | 'Adaptive';
    count: number;
    timerMode: 'None' | 'Standard' | 'Adaptive'; 
}

export interface SpellingResponse {
    errors: {
        original: string;
        suggestion: string;
        explanation: string;
        context: string;
    }[];
    improvedText: string;
}

export interface AccessibilityConfig {
    dyslexiaFriendly: boolean;
    readAloud: boolean;
    lowBandwidth: boolean;
}

export type UserRole = 'student' | 'teacher';
export type AppLanguage = 'English' | 'Hindi' | 'French';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  language: AppLanguage;
  email?: string;
  joinedDate: string;
  classrooms: string[];
}

export interface Classroom {
  id: string;
  code: string;
  name: string;
  subject: AppLanguage;
  teacherId: string;
  studentIds: string[];
  createdAt: string;
}

export interface QuizFeedback {
  score: number;
  total: number;
  strengths: string[];
  gaps: string[];
  actionableTip: string;
}
