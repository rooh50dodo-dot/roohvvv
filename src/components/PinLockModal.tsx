import React, { useState } from 'react';
import { Lock, Shield, KeyRound, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import axios from 'axios';

interface PinLockModalProps {
  onUnlocked: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const PinLockModal: React.FC<PinLockModalProps> = ({ onUnlocked, showToast }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) return;

    setIsLoading(true);
    setError(false);

    try {
      const resp = await axios.post('/api/verify-pin', { pin: pin.trim() });
      if (resp.data.success) {
        localStorage.setItem('cyber_pin_authenticated', 'true');
        showToast('تم التحقق بنجاح! تم فتح واجهة التطبيق.', 'success');
        onUnlocked();
      }
    } catch (err: any) {
      setError(true);
      const msg = err.response?.data?.message || 'رمز الحماية السري غير صحيح';
      showToast(msg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-2xl animate-fadeIn dir-rtl">
      {/* Background Cyber Glowing Orbs */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-[130px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-fuchsia-500/20 rounded-full blur-[130px] pointer-events-none"></div>

      <div className="relative w-full max-w-md bg-slate-900/95 border-2 border-yellow-400 rounded-3xl p-8 shadow-[0_0_60px_rgba(250,204,21,0.4)] text-center backdrop-blur-xl">
        {/* Animated Cyber Shield Lock Header */}
        <div className="relative mx-auto mb-6 w-20 h-20 rounded-2xl bg-gradient-to-tr from-yellow-400 via-rose-500 to-cyan-400 p-0.5 shadow-[0_0_35px_rgba(250,204,21,0.5)]">
          <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
            <Lock className="w-10 h-10 text-yellow-400 animate-pulse" />
          </div>
          <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-rose-500 border-2 border-slate-950 flex items-center justify-center text-xs text-white font-bold shadow-[0_0_10px_rgba(244,63,94,0.6)]">
            🔒
          </span>
        </div>

        <h2 className="text-2xl font-black text-white tracking-tight mb-2 drop-shadow-[0_0_10px_rgba(255,255,255,0.4)]">
          نظام محمي برمز حماية خاص
        </h2>
        <p className="text-xs text-slate-200 mb-6 leading-relaxed">
          يرجى إدخال رمز الحماية السري للوصول إلى لوحة تدوير وإدارة المفاتيح (الرمز مشفر ومحفوظ في سحابة Firebase).
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type="password"
              maxLength={12}
              value={pin}
              onChange={e => {
                setPin(e.target.value);
                setError(false);
              }}
              placeholder="أدخل رمز الحماية السري..."
              className={`w-full bg-slate-950 border-2 text-center text-xl tracking-[0.3em] font-mono text-cyan-300 py-3.5 px-4 rounded-xl focus:outline-none focus:ring-2 transition-all shadow-inner ${
                error
                  ? 'border-rose-500 focus:ring-rose-500 animate-shake shadow-[0_0_20px_rgba(244,63,94,0.4)]'
                  : 'border-yellow-400/80 focus:ring-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.3)]'
              }`}
            />
            <KeyRound className="w-5 h-5 text-yellow-400 absolute left-4 top-1/2 -translate-y-1/2" />
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-yellow-300 bg-slate-950/90 p-3 rounded-xl border-2 border-yellow-400/60 shadow-[0_0_15px_rgba(250,204,21,0.2)]">
            <Shield className="w-4 h-4 text-yellow-400 shrink-0" />
            <span className="font-bold">الرمز السري وجميع المفاتيح مؤمنة ومشفرة داخل Firebase ولا تظهر للعلن</span>
          </div>

          <button
            type="submit"
            disabled={isLoading || !pin.trim()}
            className="w-full bg-gradient-to-r from-yellow-400 via-rose-500 to-cyan-400 hover:from-yellow-300 hover:to-cyan-300 text-slate-950 font-black py-3.5 rounded-xl border-2 border-yellow-300 shadow-[0_0_30px_rgba(250,204,21,0.5)] transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 cursor-pointer"
          >
            <span>فتح واجهة التطبيق ⚡</span>
            <ArrowRight className="w-4 h-4 rotate-180" />
          </button>
        </form>
      </div>
    </div>
  );
};

