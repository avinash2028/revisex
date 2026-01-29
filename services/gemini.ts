import { GoogleGenAI, Type, Modality, GenerateContentResponse } from "@google/genai";
import { 
    ExplainerMode, AppLanguage, QuizConfig, SpellingResponse, 
    ExamLensPoint, QuizQuestion, CuratedVideo, Slide 
} from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_TEXT = 'gemini-3-flash-preview';
const MODEL_RESEARCH = 'gemini-3-pro-preview'; 
const MODEL_AUDIO = 'gemini-2.5-flash-preview-tts';
const MODEL_IMAGE = 'gemini-2.5-flash-image';

// --- UTILITY: RETRY LOGIC & ERROR HANDLING ---

const withRetry = async <T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> => {
    try {
        return await fn();
    } catch (e: any) {
        const isRateLimit = e?.status === 429 || e?.message?.includes("429") || e?.message?.includes("quota");
        const isOverloaded = e?.status === 503 || e?.message?.includes("503") || e?.message?.includes("overloaded");
        
        if (retries > 0 && (isRateLimit || isOverloaded)) {
            console.warn(`Gemini API rate limited/overloaded. Retrying in ${delay}ms... (${retries} left)`);
            await new Promise(r => setTimeout(r, delay));
            return withRetry(fn, retries - 1, delay * 2);
        }
        throw e;
    }
};

/**
 * Helper to generate content with retry and proper typing for GenerateContentResponse
 */
const safeGenerateContent = async (params: any): Promise<GenerateContentResponse> => {
    return withRetry(() => ai.models.generateContent(params));
};

const safeParse = <T>(text: string | undefined): T | null => {
    if (!text) return null;
    try {
        let cleaned = text.trim();
        if (cleaned.startsWith('```')) {
            cleaned = cleaned.replace(/^```[a-z]*\n/i, '').replace(/\n```$/m, '');
        }
        return JSON.parse(cleaned) as T;
    } catch (e) {
        console.error("JSON Parse Error:", e, "Raw text:", text);
        return null;
    }
};

const ERROR_STATE = (reason: string, error?: any) => {
    let message = reason;
    if (error?.status === 429 || error?.message?.includes("429") || error?.message?.includes("quota")) {
        message = "Daily AI quota reached. Please try again in a few minutes.";
    } else if (error?.status === 503 || error?.message?.includes("503")) {
        message = "AI server is currently busy. Retrying...";
    }
    return { status: "failed", error: message };
};

// --- AUDIO UTILITIES ---
export function decodeBase64(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

// --- CORE CURRICULUM GENERATION ---

export const generateChapterPlan = async (subject: string, chapter: string, grade: string, board: string) => {
    const prompt = `Act as an expert curriculum designer. Create a detailed lesson plan for the topic '${chapter}' for ${grade} (${board} board) in ${subject}. 
    Focus on learning objectives, required time, and a step-by-step teaching methodology.`;
    
    try {
        const response: GenerateContentResponse = await safeGenerateContent({ 
            model: MODEL_TEXT, 
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        objectives: { type: Type.ARRAY, items: { type: Type.STRING } },
                        methodology: { type: Type.ARRAY, items: { type: Type.STRING } },
                        estimatedTime: { type: Type.STRING }
                    },
                    required: ["objectives", "methodology", "estimatedTime"]
                }
            }
        });
        return safeParse<any>(response.text);
    } catch (e) { return ERROR_STATE("Plan generation failed", e); }
};

export const generateCoreContent = async (subject: string, chapter: string, grade: string) => {
    const prompt = `Act as a world-class textbook author and instructional designer. Generate high-quality educational material for the topic '${chapter}' for ${grade} in ${subject}. 

    1. Detailed study notes with clear subheadings in Markdown.
    2. A set of 5 MCQs with explanations.
    3. A set of 6-8 presentation slides with diverse pedagogical layouts:
       - 'title-only': High-impact opening.
       - 'bullets': Key concept breakdown.
       - 'comparison': Contrasting two ideas (bullets should contain the two items and their points).
       - 'quote': A powerful definition or statement.
       - 'highlight': A critical "Must Know" fact.

    Ensure the language is clear, age-appropriate, and professional. For comparison slides, provide bullet points that clearly contrast two entities.`;

    try {
        const response: GenerateContentResponse = await safeGenerateContent({ 
            model: MODEL_TEXT, 
            contents: prompt, 
            config: { 
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        notes: {
                            type: Type.OBJECT,
                            properties: {
                                sections: {
                                    type: Type.ARRAY,
                                    items: {
                                        type: Type.OBJECT,
                                        properties: {
                                            title: { type: Type.STRING },
                                            content: { type: Type.STRING }
                                        },
                                        required: ["title", "content"]
                                    }
                                }
                            },
                            required: ["sections"]
                        },
                        quiz: {
                            type: Type.OBJECT,
                            properties: {
                                questions: {
                                    type: Type.ARRAY,
                                    items: {
                                        type: Type.OBJECT,
                                        properties: {
                                            question: { type: Type.STRING },
                                            options: { type: Type.ARRAY, items: { type: Type.STRING } },
                                            correctIndex: { type: Type.INTEGER },
                                            explanation: { type: Type.STRING }
                                        },
                                        required: ["question", "options", "correctIndex", "explanation"]
                                    }
                                }
                            },
                            required: ["questions"]
                        },
                        slides: {
                            type: Type.OBJECT,
                            properties: {
                                slides: {
                                    type: Type.ARRAY,
                                    items: {
                                        type: Type.OBJECT,
                                        properties: {
                                            title: { type: Type.STRING },
                                            bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                                            layout: { type: Type.STRING, description: "title-only, bullets, comparison, quote, or highlight" },
                                            accent: { type: Type.STRING, description: "indigo, emerald, amber, rose, or slate" },
                                            speakerNotes: { type: Type.STRING }
                                        },
                                        required: ["title", "bullets", "layout", "accent", "speakerNotes"]
                                    }
                                }
                            },
                            required: ["slides"]
                        }
                    },
                    required: ["notes", "quiz", "slides"]
                }
            } 
        });
        return safeParse<any>(response.text);
    } catch (e) { 
        console.error("Core content gen error:", e);
        return ERROR_STATE("Core content failed", e); 
    }
};

// --- TEACHER & SUBJECT TOOLS ---

export const analyzeAIUsage = async (text: string, lang: AppLanguage) => {
    try {
        const prompt = `Act as an academic integrity specialist. Analyze this ${lang} text for potential AI generation patterns, stylistic inconsistencies, and lexical diversity. 
        Text: "${text}"
        Provide a professional assessment report in Markdown with a percentage-based confidence level and specific reasoning.`;
        const r: GenerateContentResponse = await safeGenerateContent({ model: MODEL_TEXT, contents: prompt });
        return r.text || "Analysis could not be completed.";
    } catch (e) { return ERROR_STATE("AI Analysis failed", e).error; }
};

export const generateRubricEvaluation = async (question: string, answer: string, rubricType: string, lang: AppLanguage) => {
    try {
        const prompt = `Act as a senior examiner. Evaluate the following ${lang} answer based on the rubric focus: '${rubricType}'.
        Question: ${question}
        Student Answer: ${answer}
        
        Provide a structured feedback report in Markdown including:
        1. Score breakdown (0-10)
        2. Strengths
        3. Weaknesses
        4. Improvement advice for the student.`;
        const res: GenerateContentResponse = await safeGenerateContent({ model: MODEL_TEXT, contents: prompt });
        return res.text || "Evaluation unavailable.";
    } catch (e) { return ERROR_STATE("Rubric evaluation failed", e).error; }
};

export const generateSubjectToolResponse = async (type: string, ctx: string, lang: AppLanguage) => {
    let instruction = "";
    switch(type) {
        case 'blueprint': instruction = `Generate a 'Model Answer Blueprint' for the topic: '${ctx}'. Show what a perfect answer looks like, highlighting key sections.`; break;
        case 'mistakes': instruction = `Identify 5 'Common Student Pitfalls' for the topic: '${ctx}'. Explain why students get these wrong and how to fix them.`; break;
        case 'keywords': instruction = `Extract essential 'Score-Weightage Keywords' for the topic: '${ctx}'. Explain why each keyword is vital for a marking scheme.`; break;
        case 'questions': instruction = `Generate 3 'Predicted Exam Questions' for the topic: '${ctx}'. Include one short (2m), one medium (5m), and one critical thinking (8m) question.`; break;
        
        // Subject-specific tools
        case 'hindi_bhavarth': instruction = `Analyze the 'Bhavarth' (deep poetic meaning) of this Hindi text: '${ctx}'. Analyze imagery and tone.`; break;
        case 'hindi_vocab': instruction = `Analyze Hindi vocabulary for: '${ctx}'. Provide meanings, synonyms, and usage.`; break;
        case 'hindi_answer': instruction = `Guide on structuring a high-scoring Hindi answer for: '${ctx}'.`; break;
        case 'hindi_grammar': instruction = `Explain Hindi grammar concepts regarding: '${ctx}'.`; break;
        case 'hindi_error': instruction = `Correct Hindi grammatical or spelling errors in: '${ctx}'.`; break;
        case 'french_conjugation': instruction = `Provide a full conjugation and usage guide for the French verb: '${ctx}'.`; break;
        
        default: instruction = `Provide professional educational advice for '${ctx}' regarding '${type}' in the context of ${lang}.`;
    }
    
    try {
        const prompt = enforceTranslation(lang, instruction);
        const r: GenerateContentResponse = await safeGenerateContent({ model: MODEL_TEXT, contents: prompt });
        return r.text || "";
    } catch (e) { return ERROR_STATE("Subject tool failed", e).error; }
};

export const generateTeacherToolResponse = generateSubjectToolResponse;

export const askWhyTutor = async (question: string, isT: boolean, isE: boolean, lang: AppLanguage) => {
    try {
        const prompt = enforceTranslation(lang, `Act as a supportive academic tutor. Explain the "Why" behind this ${lang} rule or concept: ${question}`);
        const res: GenerateContentResponse = await safeGenerateContent({ model: MODEL_TEXT, contents: prompt });
        return res.text || "";
    } catch (e) { return ERROR_STATE("Tutor response failed", e).error; }
};

// --- HELPING BUDDY ---

export const askHelpingBuddy = async (query: string, contextTitle: string, contextContent: string, role: 'teacher' | 'student', lang: AppLanguage) => {
    const roleInstruction = role === 'teacher' 
        ? `You are a pedagogical assistant. Your goal is to help the teacher explain the chapter content more effectively. 
           Suggest explanation strategies, provide real-world analogies, and offer examples for different student levels (strong vs. weak). 
           Stay strictly bound to the content of the chapter titled "${contextTitle}".`
        : `You are a quiet, knowledgeable teaching assistant for a student. 
           Your goal is to help the student understand concepts from the chapter titled "${contextTitle}". 
           Answer questions in simple, step-by-step, and encouraging language. 
           IMPORTANT: Do not give direct answers to exam questions or complete homework. Use hints and analogies to lead the student to the answer.`;

    const prompt = `
      ${roleInstruction}
      
      CHAPTER CONTEXT:
      Title: ${contextTitle}
      Content: ${contextContent.substring(0, 3000)}
      
      USER QUERY: "${query}"
      
      RESPONSE RULES:
      - Respond ONLY in ${lang}.
      - If the user asks something completely unrelated to this chapter, politely refuse and remind them you are here for this specific lesson.
      - Keep the UI style in mind: output should be text-first, calm, and academic.
    `;

    try {
        const res: GenerateContentResponse = await safeGenerateContent({ 
            model: MODEL_TEXT, 
            contents: prompt,
            config: {
              temperature: 0.7,
              topP: 0.95,
            }
        });
        return res.text || "I am currently unable to process your request.";
    } catch (e) { 
        return "The Helping Buddy is having technical difficulties. Please try again later."; 
    }
};

// --- MISC UTILITIES ---

const enforceTranslation = (lang: AppLanguage, prompt: string) => {
    if (lang === 'French') {
        return `${prompt}. IMPORTANT: Provide the response in TWO sections separated by '|||'. Section 1: Detailed response in French. Section 2: Accurate translation in English. Format: [French] ||| [English]`;
    }
    return prompt;
};

export const generateExplanation = async (text: string, mode: ExplainerMode, isT: boolean, isE: boolean, lang: AppLanguage) => {
    try {
        const prompt = enforceTranslation(lang, `Explain this ${lang} text using ${mode} mode: ${text}. Focus on clarity and concept mastery.`);
        const res: GenerateContentResponse = await safeGenerateContent({ model: MODEL_TEXT, contents: prompt });
        return res.text || "";
    } catch (e) { return ERROR_STATE("Explanation failed", e).error; }
};

export const checkGrammar = async (t: string, isT: boolean, isE: boolean, l: AppLanguage) => {
    try {
        const prompt = enforceTranslation(l, `Act as a professional language doctor. Detect and fix grammar, spelling, and punctuation errors in this ${l} text: ${t}. 
        Provide the corrected version and a bulleted list explaining each change.`);
        const res: GenerateContentResponse = await safeGenerateContent({ model: MODEL_TEXT, contents: prompt });
        return res.text || "";
    } catch (e) { return ERROR_STATE("Grammar check failed", e).error; }
};

export const improveWriting = async (t: string, isT: boolean, isE: boolean, l: AppLanguage) => {
    try {
        const prompt = enforceTranslation(l, `Act as an expert writing editor. Refine this ${l} draft for better flow, sophisticated vocabulary, and academic tone: ${t}. 
        Provide the improved version followed by a section on 'Stylistic Enhancements' made.`);
        const res: GenerateContentResponse = await safeGenerateContent({ model: MODEL_TEXT, contents: prompt });
        return res.text || "";
    } catch (e) { return ERROR_STATE("Writing improvement failed", e).error; }
};

export const generateQuiz = async (topic: string, language: AppLanguage) => {
    const prompt = `Generate 5 challenging multiple-choice questions about '${topic}' in ${language}. 
    Each question must have 4 options, a correct answer index, and a clear explanation.`;
    
    try {
        const response: GenerateContentResponse = await safeGenerateContent({ 
            model: MODEL_TEXT, 
            contents: prompt, 
            config: { 
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        questions: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    question: { type: Type.STRING },
                                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                                    correctAnswer: { type: Type.INTEGER },
                                    explanation: { type: Type.STRING }
                                },
                                required: ["question", "options", "correctAnswer", "explanation"]
                            }
                        }
                    },
                    required: ["questions"]
                }
            } 
        });
        return safeParse<any>(response.text);
    } catch (e) { return ERROR_STATE("Quiz generation failed", e); }
};

export const generateChapterQuiz = async (text: string, config: QuizConfig, l: AppLanguage) => {
    const prompt = `Act as an examiner. Based on the provided source text, generate ${config.count} MCQs with ${config.difficulty} difficulty.
    Source: "${text.slice(0, 4000)}"`;
    
    try {
        const res: GenerateContentResponse = await safeGenerateContent({ 
            model: MODEL_TEXT, 
            contents: prompt, 
            config: { 
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        questions: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    question: { type: Type.STRING },
                                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                                    correctAnswer: { type: Type.INTEGER },
                                    explanation: { type: Type.STRING }
                                },
                                required: ["question", "options", "correctAnswer", "explanation"]
                            }
                        }
                    },
                    required: ["questions"]
                }
            } 
        });
        return safeParse<any>(res.text);
    } catch (e) { return ERROR_STATE("Chapter quiz failed", e); }
};

export const generateQuizFeedback = async (questions: any[], answers: any[], l: AppLanguage) => {
    const prompt = `Act as a supportive tutor. Analyze the student's quiz performance.
    Questions & Answers: ${JSON.stringify(questions.map((q, i) => ({ q: q.question, result: q.correctAnswer === answers[i] ? 'Correct' : 'Incorrect' })))}
    
    Return JSON with fields: score, total, strengths (array), gaps (array), actionableTip (string).`;
    
    try {
        const res: GenerateContentResponse = await safeGenerateContent({ 
            model: MODEL_TEXT, 
            contents: prompt, 
            config: { 
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        score: { type: Type.INTEGER },
                        total: { type: Type.INTEGER },
                        strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                        gaps: { type: Type.ARRAY, items: { type: Type.STRING } },
                        actionableTip: { type: Type.STRING }
                    },
                    required: ["score", "total", "strengths", "gaps", "actionableTip"]
                }
            } 
        });
        return safeParse<any>(res.text);
    } catch (e) { return ERROR_STATE("Quiz analysis failed", e); }
};

export const checkSpelling = async (text: string, language: AppLanguage): Promise<SpellingResponse | any> => {
    const prompt = `Perform an intensive spell check on this ${language} text: "${text}". 
    Return a list of errors with suggestions and explanations. Also provide the fully corrected 'improvedText'.`;
    
    try {
        const response: GenerateContentResponse = await safeGenerateContent({ 
            model: MODEL_TEXT, 
            contents: prompt, 
            config: { 
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        errors: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    original: { type: Type.STRING },
                                    suggestion: { type: Type.STRING },
                                    explanation: { type: Type.STRING },
                                    context: { type: Type.STRING }
                                },
                                required: ["original", "suggestion", "explanation", "context"]
                            }
                        },
                        improvedText: { type: Type.STRING }
                    },
                    required: ["errors", "improvedText"]
                }
            } 
        });
        return safeParse<SpellingResponse>(response.text);
    } catch (e) { return ERROR_STATE("Spelling check failed", e); }
};

// CURATE VIDEOS with search grounding
export const curateYoutubeVideos = async (subject: string, chapter: string, grade: string): Promise<CuratedVideo[] | any> => {
    const prompt = `Search for educational YouTube videos explaining the topic '${chapter}' for ${grade} in ${subject}. 
    Return a list of exactly 4 highly relevant videos.
    CRITICAL: For the embedUrl, use the format https://www.youtube.com/embed/[VIDEO_ID].
    Ensure the JSON response strictly matches the CuratedVideo interface.`;
    try {
        const response: GenerateContentResponse = await safeGenerateContent({
            model: MODEL_RESEARCH,
            contents: prompt,
            config: { 
                tools: [{ googleSearch: {} }], 
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            id: { type: Type.STRING },
                            title: { type: Type.STRING },
                            channel: { type: Type.STRING },
                            url: { type: Type.STRING },
                            embedUrl: { type: Type.STRING },
                            duration: { type: Type.STRING },
                            focus: { type: Type.STRING },
                            description: { type: Type.STRING },
                            whyRecommended: { type: Type.STRING },
                            isApproved: { type: Type.BOOLEAN }
                        },
                        required: ["id", "title", "channel", "url", "embedUrl"]
                    }
                }
            }
        });
        return safeParse<CuratedVideo[]>(response.text) || [];
    } catch (e) { return ERROR_STATE("Video curation failed", e); }
};

export const generateTTS = async (text: string, language: string, voice: string = 'Kore') => {
    if (!text || text.trim().length === 0) return null;
    try {
        const response: GenerateContentResponse = await withRetry(() => ai.models.generateContent({
          model: MODEL_AUDIO,
          contents: [{ parts: [{ text: `Say clearly in ${language}: ${text.slice(0, 1000)}` }] }],
          config: { 
              responseModalalities: [Modality.AUDIO],
              speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } 
          },
        }));
        const audioPart = response.candidates?.[0]?.content?.parts?.find(p => !!p.inlineData?.data);
        return audioPart?.inlineData?.data || null;
    } catch (e) { return null; }
};

export const performOCR = async (base64Image: string, language: AppLanguage): Promise<string> => {
    const prompt = `Extract all text from this image as accurately as possible. The text is in ${language}.`;
    try {
        const response: GenerateContentResponse = await safeGenerateContent({
            model: MODEL_IMAGE,
            contents: { parts: [{ inlineData: { mimeType: 'image/jpeg', data: base64Image } }, { text: prompt }] }
        });
        return response.text || "";
    } catch (e) { return ""; }
};

export const generateExamLensAnalysis = async (c: string, l: AppLanguage): Promise<ExamLensPoint[] | any> => {
    const prompt = `Act as an examiner. Analyze the following chapter text in ${l} and identify key points students must remember for their exams.
    Return JSON list of key points.
    Text: "${c.slice(0, 4000)}"`;

    try {
        const response: GenerateContentResponse = await safeGenerateContent({ 
            model: MODEL_TEXT, 
            contents: prompt, 
            config: { 
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            textSnippet: { type: Type.STRING },
                            importance: { type: Type.STRING, description: "High or Medium" },
                            type: { type: Type.STRING, description: "Recall, Inference, or Analysis" },
                            note: { type: Type.STRING }
                        },
                        required: ["textSnippet", "importance", "type", "note"]
                    }
                }
            } 
        });
        return safeParse<ExamLensPoint[]>(response.text) || [];
    } catch (e) { return ERROR_STATE("Exam lens analysis failed", e); }
};

export const generateStructuredAnswer = async (topic: string, draft: string, marks: string, lang: AppLanguage) => {
    try {
        const prompt = enforceTranslation(lang, `Topic: ${topic}\nDraft: ${draft}\nMarks: ${marks}\n\nHelp the student structure this into a high-scoring answer. Provide sub-headings and bullet points.`);
        const r: GenerateContentResponse = await safeGenerateContent({ model: MODEL_TEXT, contents: prompt });
        return r.text || "";
    } catch (e) { return ERROR_STATE("Answer structuring failed", e).error; }
};

export const convertEnglishToHindi = async (text: string) => {
    try {
        const res: GenerateContentResponse = await safeGenerateContent({ model: MODEL_TEXT, contents: `Translate to Hindi: ${text}` });
        return res.text || text;
    } catch (e) { return text; }
};

export const convertEnglishToFrench = async (text: string) => {
    try {
        const res: GenerateContentResponse = await safeGenerateContent({ model: MODEL_TEXT, contents: `Translate the following English text into natural French: ${text}` });
        return res.text || text;
    } catch (e) { return text; }
};

export const checkTone = async (t: string) => {
    try {
        const res: GenerateContentResponse = await safeGenerateContent({ model: MODEL_TEXT, contents: `Analyze the emotional tone of this text: ${t}. Return a brief assessment.` });
        return res.text || "";
    } catch (e) { return ""; }
};

export const checkAccent = async (t: string) => {
    try {
        const res: GenerateContentResponse = await safeGenerateContent({ model: MODEL_TEXT, contents: `Fix French accents in this text: ${t} ||| Fix accents and explain the rules for é, è, ê, etc.` });
        return res.text || "";
    } catch (e) { return ""; }
};

export const generateWordContext = async (w: string, l: AppLanguage) => {
    try {
        const prompt = enforceTranslation(l, `Show 3 different usage contexts for the word '${w}' in ${l} (Formal, Casual, Literary).`);
        const r: GenerateContentResponse = await safeGenerateContent({ model: MODEL_TEXT, contents: prompt });
        return r.text || "";
    } catch (e) { return ERROR_STATE("Word context failed", e).error; }
};

export const generateAnswerLengthAdvice = async (q: string, a: string, m: string, l: AppLanguage) => {
    try {
        const prompt = enforceTranslation(l, `Advise if this ${l} answer for a ${m}-mark question is the correct length and depth: Question: ${q} Answer: ${a}`);
        const r: GenerateContentResponse = await safeGenerateContent({ model: MODEL_TEXT, contents: prompt });
        return r.text || "";
    } catch (e) { return ERROR_STATE("Length advice failed", e).error; }
};

/**
 * Generates an animation/video from an image using the Veo 3.1 model.
 * As per guidelines, a new GoogleGenAI instance is created right before making the call.
 */
export const generateVeoAnimate = async (base64Image: string, prompt: string, aspectRatio: '16:9' | '9:16'): Promise<string | null> => {
    // Creating a fresh instance for video generation tasks to ensure key freshness
    const veoAi = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
        let operation = await veoAi.models.generateVideos({
            model: 'veo-3.1-fast-generate-preview',
            prompt: prompt,
            image: {
                imageBytes: base64Image,
                mimeType: 'image/jpeg',
            },
            config: {
                numberOfVideos: 1,
                resolution: '720p',
                aspectRatio: aspectRatio
            }
        });

        // Polling loop for video generation completion
        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 10000));
            operation = await veoAi.operations.getVideosOperation({ operation: operation });
        }

        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (!downloadLink) return null;

        // Fetching the video from the resulting signed URI
        const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        if (!videoResponse.ok) throw new Error("Failed to download generated video content.");
        
        const blob = await videoResponse.blob();
        return URL.createObjectURL(blob);
    } catch (e: any) {
        console.error("Veo Animation Error:", e);
        // Bubble up specific entity errors which often indicate API key or billing issues
        if (e?.message?.includes("Requested entity was not found")) {
            throw e;
        }
        return null;
    }
};