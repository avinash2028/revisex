import React, { useState } from 'react';
import { 
  ArrowRight, GraduationCap, School, CheckCircle2, User, Loader2, Shield, 
  Moon, Sun, Sparkles, ChevronRight, Layout, LogOut, Award, Settings
} from 'lucide-react';
import { UserRole, AppLanguage, User as UserType } from '../types';
import { GlassCard } from './GlassUI';

interface LoginPageProps {
    onLogin: (name: string, role: UserRole, language: AppLanguage, isGuest: boolean) => void;
    theme: 'light' | 'dark';
    onToggleTheme: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin, theme, onToggleTheme }) => {
    const [step, setStep] = useState<'METHOD' | 'ROLE' | 'PROFILE'>('METHOD');
    const [authType, setAuthType] = useState<'google' | 'guest' | null>(null);
    const [loading, setLoading] = useState(false);
    const [name, setName] = useState('');
    const [role, setRole] = useState<UserRole | null>(null);

    const handleMethodSelect = (type: 'google' | 'guest') => {
        setAuthType(type);
        if (type === 'google') {
            setLoading(true);
            setTimeout(() => {
                setName("ATHARV'S STUDENT"); 
                setLoading(false);
                setStep('ROLE');
            }, 800);
        } else {
            setName('');
            setStep('ROLE');
        }
    };

    const handleRoleSelect = (selectedRole: UserRole) => {
        setRole(selectedRole);
        setStep('PROFILE'); 
    };

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !role) return;
        
        setLoading(true);
        setTimeout(() => {
            onLogin(name, role, 'English', authType === 'guest');
        }, 600);
    };

    const renderMethod = () => (
        <div className="space-y-6 animate-fade-in">
            <div className="space-y-3">
                <button 
                    onClick={() => handleMethodSelect('google')}
                    className="w-full bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white font-bold py-4 px-6 rounded-2xl transition-all duration-300 ease-liquid flex items-center justify-between group shadow-sm hover:shadow-md"
                >
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-white rounded-full shadow-sm border border-slate-100">
                            <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                        </div>
                        <span className="text-sm font-bold">Continue with Google</span>
                    </div>
                    <ChevronRight className="text-slate-300 group-hover:text-slate-500 transition-colors" size={20} />
                </button>

                <button 
                    onClick={() => handleMethodSelect('guest')}
                    className="w-full bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent text-slate-600 dark:text-slate-300 font-bold py-4 px-6 rounded-2xl transition-all duration-300 ease-liquid flex items-center justify-between group"
                >
                    <div className="flex items-center gap-3">
                        <User size={20} className="text-slate-400" />
                        <span className="text-sm font-medium">Continue as Guest</span>
                    </div>
                    <ChevronRight className="text-slate-300 group-hover:text-slate-500 transition-colors" size={20} />
                </button>
            </div>
            
            <div className="text-center">
                <p className="text-[10px] text-slate-400 font-medium bg-slate-100 dark:bg-slate-800/50 inline-block px-3 py-1 rounded-full">
                    <Shield size={10} className="inline mr-1" />
                    Secure & Private Environment
                </p>
            </div>
        </div>
    );

    const renderRole = () => (
        <div className="space-y-4 animate-fade-in">
            <button 
                onClick={() => setStep('METHOD')} 
                className="text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 mb-2 flex items-center gap-1"
            >
                ← Back
            </button>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">I am a...</h3>
            
            <div className="grid grid-cols-2 gap-4">
                <button
                    onClick={() => handleRoleSelect('student')}
                    className="p-6 rounded-2xl border-2 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-indigo-200 dark:hover:border-indigo-900 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10 transition-all duration-300 group flex flex-col items-center gap-3 shadow-sm hover:shadow-md"
                >
                    <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full group-hover:scale-110 transition-transform">
                        <School size={24} />
                    </div>
                    <span className="font-bold text-slate-700 dark:text-slate-200 group-hover:text-indigo-700 dark:group-hover:text-indigo-300">Student</span>
                </button>

                <button
                    onClick={() => handleRoleSelect('teacher')}
                    className="p-6 rounded-2xl border-2 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:border-emerald-200 dark:hover:border-emerald-900 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/10 transition-all duration-300 group flex flex-col items-center gap-3 shadow-sm hover:shadow-md"
                >
                    <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full group-hover:scale-110 transition-transform">
                        <Layout size={24} />
                    </div>
                    <span className="font-bold text-slate-700 dark:text-slate-200 group-hover:text-emerald-700 dark:group-hover:text-emerald-300">Teacher</span>
                </button>
            </div>
        </div>
    );

    const renderProfile = () => (
        <form onSubmit={handleLogin} className="space-y-6 animate-fade-in">
            <button 
                type="button"
                onClick={() => setStep('ROLE')} 
                className="text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 mb-2 flex items-center gap-1"
            >
                ← Back
            </button>

            <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 pl-1">
                    Display Name
                </label>
                <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value.toUpperCase())}
                    className="w-full px-5 py-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-900 dark:text-white transition-all placeholder:text-slate-400"
                    placeholder="e.g. ALEX STUDENT"
                    required
                    autoFocus={authType === 'guest'}
                />
            </div>

            <button 
                type="submit"
                disabled={loading || !name}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-500/20 disabled:opacity-50 disabled:shadow-none transition-all duration-300 ease-liquid flex items-center justify-center gap-2 group"
            >
                {loading ? <Loader2 className="animate-spin" /> : (
                    <>
                        <span>Launch Dashboard</span>
                        <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </>
                )}
            </button>
        </form>
    );

    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors duration-700 ease-liquid p-6">
            <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-indigo-500/10 rounded-full blur-[100px] animate-[pulse_8s_infinite] pointer-events-none"></div>
            <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[100px] animate-[pulse_10s_infinite] pointer-events-none"></div>
            
            <div className="absolute top-6 right-6 z-30">
                <button 
                    onClick={onToggleTheme}
                    className="p-3 rounded-full bg-white/50 dark:bg-slate-800/50 backdrop-blur-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-amber-400 hover:scale-110 transition-transform"
                >
                    {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                </button>
            </div>

            <div className="relative z-20 w-full max-w-md">
                <div className="mb-10 text-center">
                    <div className="w-16 h-16 mx-auto bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-500/30 mb-6 rotate-3">
                        <GraduationCap size={32} className="text-white" />
                    </div>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-2">
                        Revise<span className="text-indigo-600 dark:text-indigo-400">X</span>
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 font-medium">
                        Language Revision Lab
                    </p>
                </div>

                <GlassCard intensity="high" className="p-8 md:p-10 border-white/60 dark:border-slate-800 shadow-2xl relative overflow-hidden">
                    {loading && (
                        <div className="absolute inset-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center">
                            <Loader2 size={32} className="text-indigo-600 animate-spin mb-3" />
                            <p className="text-sm font-bold text-indigo-900 dark:text-indigo-300 animate-pulse">Initializing Lab...</p>
                        </div>
                    )}
                    
                    {step === 'METHOD' && renderMethod()}
                    {step === 'ROLE' && renderRole()}
                    {step === 'PROFILE' && renderProfile()}
                </GlassCard>

                <div className="mt-8 text-center">
                    <p className="text-[10px] uppercase font-bold tracking-widest text-slate-300 dark:text-slate-700">
                        v2.0 • AI-Native Education
                    </p>
                </div>
            </div>
        </div>
    );
};

export const UserMenu: React.FC<{ user: UserType; onLogout: () => void; onOpenAchievements: () => void }> = ({ user, onLogout, onOpenAchievements }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-4 p-2.5 pr-6 rounded-[28px] bg-slate-900 dark:bg-[#2b2542] hover:bg-black dark:hover:bg-[#342e4d] text-white transition-all duration-300 ease-out border border-white/10 shadow-xl group"
      >
        <div className="w-11 h-11 bg-[#5b51ff] rounded-full flex items-center justify-center text-white text-base font-black shadow-[0_0_15px_rgba(91,81,255,0.4)] group-hover:scale-105 transition-transform">
          {user.name.charAt(0)}
        </div>
        <div className="text-left hidden sm:block">
          <p className="text-[12px] font-black uppercase tracking-widest leading-none mb-1.5">{user.name}</p>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{user.role}</p>
        </div>
        <ChevronRight size={16} className={`text-slate-500 transition-transform duration-300 ${isOpen ? 'rotate-90' : 'rotate-0'}`} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>
          <div className="absolute right-0 top-full mt-4 w-72 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-[32px] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.15)] border border-slate-100 dark:border-slate-800 p-3 z-50 animate-melt-open origin-top-right">
             <div className="p-6 bg-slate-50 dark:bg-slate-950/50 rounded-[24px] mb-2 border border-slate-100 dark:border-slate-800">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2"><Layout size={10} /> Profile Data</p>
                <p className="text-sm font-black text-slate-900 dark:text-white mb-0.5 truncate">{user.name}</p>
                <p className="text-[11px] font-medium text-slate-500 truncate">{user.email}</p>
             </div>
             
             <div className="space-y-1">
                <button onClick={() => { onOpenAchievements(); setIsOpen(false); }} className="w-full text-left px-5 py-4 text-[11px] font-black uppercase tracking-widest text-slate-700 dark:text-slate-300 hover:bg-brand-50 dark:hover:bg-brand-900/20 hover:text-brand-600 rounded-2xl transition-all flex items-center justify-between group">
                    <div className="flex items-center gap-3">
                      <Award size={18} className="text-amber-500" /> 
                      Achievements
                    </div>
                    <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </button>
                
                <button onClick={onLogout} className="w-full text-left px-5 py-4 text-[11px] font-black uppercase tracking-widest text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-2xl transition-all flex items-center justify-between group">
                    <div className="flex items-center gap-3">
                      <LogOut size={18} /> 
                      De-authorize
                    </div>
                    <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </button>
             </div>
          </div>
        </>
      )}
    </div>
  );
};
