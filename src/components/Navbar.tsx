import React, { useState } from 'react';
import { Bot, ShieldCheck, RefreshCw, Sparkles, Key, Play, Terminal, Settings, Zap, Copy, Check, Lock, Smartphone, Monitor, Palette } from 'lucide-react';
import { NeonThemeMode, ViewMode } from '../types';

interface NavbarProps {
  activeTab: 'keys' | 'playground' | 'docs';
  setActiveTab: (tab: 'keys' | 'playground' | 'docs') => void;
  onOpenSettings: () => void;
  onLock: () => void;
  masterApiKey: string;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  neonTheme: NeonThemeMode;
  setNeonTheme: (theme: NeonThemeMode) => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenSettings,
  onLock,
  masterApiKey,
  showToast,
  neonTheme,
  setNeonTheme,
  viewMode,
  setViewMode
}) => {

  const [copiedHeaderKey, setCopiedHeaderKey] = useState(false);

  const handleCopyHeaderKey = () => {
    navigator.clipboard.writeText(masterApiKey);
    setCopiedHeaderKey(true);
    showToast('تم نسخ المفتاح الموحد من الشريط العلوي!', 'success');
    setTimeout(() => setCopiedHeaderKey(false), 2000);
  };

  const handleCycleTheme = () => {
    if (neonTheme === 'tri-neon') {
      setNeonTheme('yellow-neon');
      showToast('تم التحويل إلى نيون الذهب الملكي (أصفر • أبيض • أسود) ⚡', 'info');
    } else if (neonTheme === 'yellow-neon') {
      setNeonTheme('blue-red-neon');
      showToast('تم التحويل إلى سايبر نيون (أزرق • أحمر • أسود) ⚡', 'info');
    } else {
      setNeonTheme('tri-neon');
      showToast('تم التحويل إلى النيون الثلاثي الملكي (أصفر • أحمر • أزرق) ⚡', 'success');
    }
  };

  const handleToggleView = () => {
    const nextMode = viewMode === 'browser' ? 'mobile' : 'browser';
    setViewMode(nextMode);
    if (nextMode === 'mobile') {
      showToast('تم التبديل لعرض شاشة الهاتف المحمول 📱', 'info');
    } else {
      showToast('تم التبديل لعرض المتصفح الكامل 🖥️', 'info');
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-xl border-b-2 border-yellow-400/80 shadow-[0_4px_30px_rgba(250,204,21,0.35)]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between py-2 sm:h-18 gap-2">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="relative group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-yellow-400 via-rose-500 to-cyan-400 p-0.5 shadow-[0_0_25px_rgba(250,204,21,0.5)]">
                <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                  <Zap className="w-5 h-5 text-yellow-400 group-hover:scale-110 transition-transform" />
                </div>
              </div>
              <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-yellow-400 border-2 border-slate-950 shadow-[0_0_8px_rgba(250,204,21,0.9)]"></span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black text-white tracking-tight">
                  Cyber KeyRotator <span className="text-yellow-400 font-mono text-xs">v3.0 NEON</span>
                </h1>
                <span className="bg-yellow-400/20 text-yellow-300 border border-yellow-400/50 px-2 py-0.5 rounded-full text-[10px] font-black shadow-[0_0_10px_rgba(250,204,21,0.3)]">
                  إطارات نيون ملكية
                </span>
              </div>
              <p className="text-[11px] text-slate-300">
                أصفر • أحمر • أزرق • أسود • أبيض — متوافق مع الهاتف والمتصفح
              </p>
            </div>
          </div>

          {/* Top Neon Switcher Buttons (زر في الأعلى للتحويل) */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleCycleTheme}
              title="تغيير ألوان النيون"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border-2 border-yellow-400 text-yellow-300 hover:bg-yellow-400/15 transition-all text-xs font-black shadow-[0_0_20px_rgba(250,204,21,0.4)] cursor-pointer"
            >
              <Palette className="w-4 h-4 text-rose-400 animate-pulse" />
              <span>
                {neonTheme === 'tri-neon'
                  ? 'نيون ثلاثي ⚡'
                  : neonTheme === 'yellow-neon'
                  ? 'نيون ذهبي ✨'
                  : 'سايبر نيون 🔥'}
              </span>
            </button>

            <button
              onClick={handleToggleView}
              title="تبديل العرض بين شاشة الهاتف والمتصفح"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border-2 border-cyan-400 text-cyan-300 hover:bg-cyan-400/15 transition-all text-xs font-black shadow-[0_0_20px_rgba(6,182,212,0.4)] cursor-pointer"
            >
              {viewMode === 'browser' ? (
                <>
                  <Smartphone className="w-4 h-4 text-cyan-400" />
                  <span>عرض الهاتف 📱</span>
                </>
              ) : (
                <>
                  <Monitor className="w-4 h-4 text-cyan-400" />
                  <span>عرض المتصفح 🖥️</span>
                </>
              )}
            </button>
          </div>

          {/* Master Key Quick Copy in Header */}
          {masterApiKey && (
            <div className="hidden xl:flex items-center gap-2 bg-slate-900/90 border-2 border-rose-500/60 px-3 py-1.5 rounded-xl shadow-[0_0_20px_rgba(244,63,94,0.3)]">
              <span className="text-[11px] text-rose-400 font-black flex items-center gap-1">
                <Key className="w-3.5 h-3.5" />
                المفتاح الموحد:
              </span>
              <code className="text-xs font-mono text-white font-bold max-w-[150px] truncate dir-ltr">
                {masterApiKey}
              </code>
              <button
                onClick={handleCopyHeaderKey}
                title="نسخ المفتاح الموحد"
                className="p-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/40 transition-all cursor-pointer"
              >
                {copiedHeaderKey ? <Check className="w-3.5 h-3.5 text-yellow-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          )}

          {/* Tab Navigation */}
          <nav className="flex items-center gap-1 bg-slate-900/95 p-1 rounded-xl border-2 border-cyan-400/60 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
            <button
              onClick={() => setActiveTab('keys')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
                activeTab === 'keys'
                  ? 'bg-gradient-to-r from-yellow-400 via-rose-500 to-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(250,204,21,0.6)] font-extrabold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Key className="w-3.5 h-3.5" />
              <span>لوحة المفاتيح</span>
            </button>

            <button
              onClick={() => setActiveTab('playground')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
                activeTab === 'playground'
                  ? 'bg-gradient-to-r from-yellow-400 via-rose-500 to-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(250,204,21,0.6)] font-extrabold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              <span>اختبار الـ Proxy</span>
            </button>

            <button
              onClick={() => setActiveTab('docs')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
                activeTab === 'docs'
                  ? 'bg-gradient-to-r from-yellow-400 via-rose-500 to-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(250,204,21,0.6)] font-extrabold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>طريقة الربط</span>
            </button>

            <button
              onClick={onOpenSettings}
              title="إعدادات الـ Proxy"
              className="p-2 rounded-lg text-yellow-400 hover:text-yellow-300 hover:bg-yellow-400/10 transition-all cursor-pointer border border-transparent hover:border-yellow-400/40"
            >
              <Settings className="w-4 h-4" />
            </button>

            <button
              onClick={onLock}
              title="قفل الواجهة (رمز الحماية 5030775)"
              className="p-2 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-all cursor-pointer border border-transparent hover:border-rose-500/40"
            >
              <Lock className="w-4 h-4" />
            </button>

          </nav>
        </div>
      </div>
    </header>
  );
};

