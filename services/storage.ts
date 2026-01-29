
import { SavedItem, SavedItemType, AppLanguage, Classroom, Chapter, User } from '../types';

const CLASSROOMS_KEY = 'revisex_classrooms';
const CHAPTERS_KEY = 'revisex_chapters';

const normalizeCode = (code: string): string => {
    if (!code) return '';
    return code.toString().trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
};

const getStorage = <T>(key: string): T[] => {
    try {
        const data = localStorage.getItem(key);
        if (!data) return [];
        return JSON.parse(data);
    } catch (e) { 
        console.error(`[Storage] Failed to read key ${key}:`, e);
        return []; 
    }
};

const setStorage = <T>(key: string, data: T[]) => {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (e) {
        console.error(`[Storage] Persistence error for key ${key}:`, e);
        return false;
    }
};

const generateClassCode = (): string => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return normalizeCode(result);
};

const generateSafeId = () => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    return 'id_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
};

export const getAllClassrooms = (): Classroom[] => getStorage<Classroom>(CLASSROOMS_KEY);

export const createClassroom = async (teacherId: string, name: string, subject: AppLanguage): Promise<Classroom> => {
    const classrooms = getStorage<Classroom>(CLASSROOMS_KEY);
    let code = generateClassCode();
    while (classrooms.some(c => normalizeCode(c.code) === code)) {
        code = generateClassCode();
    }
    
    const newClass: Classroom = {
        id: generateSafeId(),
        code: code, 
        name: name.trim(),
        subject,
        teacherId,
        studentIds: [],
        createdAt: new Date().toISOString()
    };

    setStorage(CLASSROOMS_KEY, [...classrooms, newClass]);
    await new Promise(r => setTimeout(r, 400));
    return newClass;
};

export type JoinResult = 
  | { success: true; classroom: Classroom }
  | { success: false; reason: 'NOT_FOUND' | 'ALREADY_JOINED' | 'STORAGE_ERROR' };

export const joinClassroom = async (userId: string, rawCode: string): Promise<JoinResult> => {
    const classrooms = getStorage<Classroom>(CLASSROOMS_KEY);
    const cleanCode = normalizeCode(rawCode);
    if (!cleanCode) return { success: false, reason: 'NOT_FOUND' };

    const targetIndex = classrooms.findIndex(c => normalizeCode(c.code) === cleanCode);
    if (targetIndex === -1) return { success: false, reason: 'NOT_FOUND' };

    const targetClass = classrooms[targetIndex];
    if (targetClass.studentIds.includes(userId)) return { success: true, classroom: targetClass };

    try {
        targetClass.studentIds.push(userId);
        classrooms[targetIndex] = targetClass;
        setStorage(CLASSROOMS_KEY, classrooms);
        await new Promise(r => setTimeout(r, 400));
        return { success: true, classroom: targetClass };
    } catch (e) {
        return { success: false, reason: 'STORAGE_ERROR' };
    }
};

export const getUserClassrooms = (userId: string, role: 'teacher' | 'student'): Classroom[] => {
    const classrooms = getStorage<Classroom>(CLASSROOMS_KEY);
    return role === 'teacher' ? classrooms.filter(c => c.teacherId === userId) : classrooms.filter(c => c.studentIds.includes(userId));
};

export const createChapter = async (classroomId: string, title: string, content: string): Promise<Chapter> => {
    const chapters = getStorage<Chapter>(CHAPTERS_KEY);
    const newChapter: Chapter = {
        id: generateSafeId(),
        classroomId,
        title: title.trim(),
        content: content.trim(),
        difficulty: 'Standard',
        isPublished: false,
        createdAt: new Date().toISOString()
    };
    const updated = [...chapters, newChapter];
    setStorage(CHAPTERS_KEY, updated);
    await new Promise(r => setTimeout(r, 200));
    return newChapter;
};

export const updateChapter = async (chapterId: string, updates: Partial<Chapter>): Promise<void> => {
    const chapters = getStorage<Chapter>(CHAPTERS_KEY);
    const idx = chapters.findIndex(c => c.id === chapterId);
    if (idx !== -1) {
        chapters[idx] = { ...chapters[idx], ...updates };
        setStorage(CHAPTERS_KEY, chapters);
    }
};

export const getClassroomChapters = (classroomId: string): Chapter[] => {
    return getStorage<Chapter>(CHAPTERS_KEY).filter(c => c.classroomId === classroomId);
};

export const saveItem = (
  userId: string,
  type: SavedItemType,
  title: string,
  content: string,
  language: AppLanguage,
  metadata: any = {},
  tags: string[] = []
): Promise<SavedItem> => {
  return new Promise((resolve) => {
    const isGuest = userId.includes('guest');
    const storageKey = isGuest ? 'revisex_guest_data' : `revisex_user_${userId}_data`;
    const newItem: SavedItem = {
      id: generateSafeId(),
      userId, type, title, content, language, metadata, tags, synced: !isGuest,
      createdAt: new Date().toISOString(),
    };

    setTimeout(() => {
      const existing = getItemsInternal(storageKey);
      const updated = [newItem, ...existing];
      localStorage.setItem(storageKey, JSON.stringify(updated.slice(0, 100)));
      resolve(newItem);
    }, isGuest ? 0 : 300);
  });
};

const getItemsInternal = (key: string): SavedItem[] => {
  const stored = localStorage.getItem(key);
  if (!stored) return [];
  try { return JSON.parse(stored); } catch (e) { return []; }
};

export const getItems = (userId: string): SavedItem[] => {
  const isGuest = userId.includes('guest');
  const storageKey = isGuest ? 'revisex_guest_data' : `revisex_user_${userId}_data`;
  return getItemsInternal(storageKey);
};

export const deleteItem = (userId: string, itemId: string) => {
  const isGuest = userId.includes('guest');
  const storageKey = isGuest ? 'revisex_guest_data' : `revisex_user_${userId}_data`;
  const existing = getItemsInternal(storageKey);
  setStorage(storageKey, existing.filter(i => i.id !== itemId));
};
