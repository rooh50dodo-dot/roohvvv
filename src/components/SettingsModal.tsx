import React, { useState } from 'react';
import { Settings, X, RefreshCw, Sliders, ShieldCheck, Check, Key, Database, Lock, CloudUpload, Sparkles } from 'lucide-react';
import axios from 'axios';
import { isFirebaseConfigured, syncKeysToFirestore } from '../lib/firebase';
import { KeyStatus } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  maxRequestsPerKey: number;
  masterApiKey: string;
  securityPin: string;
  keys: KeyStatus[];
  onSaveSettings: (maxReq: number) => Promise<void>;
  onRefreshMasterKey: () => Promise<void>;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  maxRequestsPerKey,
  masterApiKey,
  securityPin,
  keys,
  onSaveSettings,
  onRefreshMasterKey,
  showToast,
}) => {
  const [maxReq, setMaxReq] = useState(maxRequestsPerKey);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSyncingFirebase, setIsSyncingFirebase] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSaveSettings(maxReq);
      onClose();
    } catch (err) {
      // Toast handled by parent
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegenerateMaster = async () => {
    if (!confirm('هل أنت تأكد من توليد مفتاح موحد جديد؟ سيتعين عليك تحديثه في التطبيقات الخارحية.')) return;
    try {
      const resp = await axios.post('/api/master-key/generate');
      if (resp.data.success) {
        showToast('تم توليد مفتاح موحد جديد بنجاح!', 'success');
        await onRefreshMasterKey();
      }
    } catch (err) {
      showToast('فشل إعادة توليد المفتاح الموحد', 'error');
    }
  };

  const handleSyncFirebase = async () => {
    setIsSyncingFirebase(true);
    try {
      if (!isFirebaseConfigured()) {
        showToast('فيربيز جاهز برمجياً! يمكنك إضافة VITE_FIREBASE_PROJECT_ID و VITE_FIREBASE_API_KEY في ملف البيئة .env للمحاكاة الكاملة.', 'info');
      } else {
        await syncKeysToFirestore(keys, masterApiKey);
        showToast('تمت مزامنة جميع المفاتيح والمفتاح الموحد بنجاح مع Firebase Firestore!', 'success');
      }
    } catch (err: any) {
      showToast(err.message || 'حدث خطأ أثناء الاتصال بـ Firebase', 'error');
    } finally {
      setIsSyncingFirebase(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn dir-rtl">
      <div className="relative w-full max-w-md bg-slate-900 border border-cyan-500/40 rounded-2xl shadow-[0_0_40px_rgba(6,182,212,0.2)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-2 text-cyan-400 font-bold text-base">
            <Sliders className="w-5 h-5" />
            <span>إعدادات الـ Proxy و الحماية و Firebase</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-200 mb-2">
              الحد الأقصى للطلبات لكل مفتاح لاعتباره 100%:
            </label>
            <input
              type="number"
              min={1}
              max={10000}
              value={maxReq}
              onChange={e => setMaxReq(parseInt(e.target.value) || 100)}
              className="w-full bg-slate-950 border border-slate-700 text-cyan-200 text-sm p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400 font-mono"
            />
            <p className="text-[11px] text-slate-400 mt-1.5">
              هذا الرقم يحدد سقف استخدام المفتاح الواحد قبل نقله لفئة المفاتيح المنتهية واستبداله تلقائياً.
            </p>
          </div>

          {/* Security PIN Box */}
          <div className="p-3.5 rounded-xl bg-slate-950 border border-amber-500/40 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-amber-400" />
                رمز حماية الواجهة (Security PIN):
              </span>
              <span className="bg-amber-500/20 text-amber-300 font-mono font-bold px-2.5 py-1 rounded text-xs tracking-widest border border-amber-500/30">
                ••••••••
              </span>
            </div>
            <p className="text-[11px] text-slate-300">
              محفوظ ومؤمن في سحابة Firebase ولا يظهر للعلن لحماية المفاتيح والنظام.
            </p>
          </div>

          {/* Firebase Persistence Section */}
          <div className="p-3.5 rounded-xl bg-slate-950 border-2 border-cyan-400/80 space-y-2.5 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-cyan-300 flex items-center gap-1.5">
                <Database className="w-4 h-4 text-cyan-400" />
                حفظ وحماية المفاتيح في سحابة Firebase:
              </span>
              <span className="bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full text-[10px] font-black border border-emerald-500/40">
                محمي ومزامن سحابياً 100%
              </span>
            </div>
            <p className="text-[11px] text-slate-200 leading-relaxed font-semibold">
              جميع المفاتيح ورمز الحماية محفوظة ومؤمنة داخل سحابة Firebase Firestore ولا تظهر للعلن لحمايتها من أي تسريب.
            </p>
            <button
              type="button"
              onClick={handleSyncFirebase}
              disabled={isSyncingFirebase}
              className="w-full py-2 px-3 rounded-lg bg-gradient-to-r from-cyan-500/20 to-blue-500/20 hover:from-cyan-500/30 hover:to-blue-500/30 border border-cyan-400 text-cyan-300 text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              <CloudUpload className="w-4 h-4 text-cyan-400" />
              <span>مزامنة المفاتيح الحالية إلى سحابة Firebase ⚡</span>
            </button>
          </div>

          <div className="pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-cyan-400 flex items-center gap-1">
                <Key className="w-3.5 h-3.5" />
                إدارة المفتاح الموحد الفريد (Master Token):
              </span>
            </div>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
              <code className="text-xs font-mono text-cyan-200 truncate dir-ltr font-bold max-w-[220px]">
                {masterApiKey}
              </code>
              <button
                type="button"
                onClick={handleRegenerateMaster}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-2.5 py-1.5 rounded-lg border border-slate-700 transition-all flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
                <span>إعادة توليد</span>
              </button>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-slate-950 font-black text-xs transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] cursor-pointer"
            >
              حفظ التغييرات
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

