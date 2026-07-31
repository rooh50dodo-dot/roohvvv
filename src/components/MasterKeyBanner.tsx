import React, { useState } from 'react';
import { Key, Copy, Check, RefreshCw, Edit3, ShieldCheck, Sparkles, Zap, Lock } from 'lucide-react';
import axios from 'axios';

interface MasterKeyBannerProps {
  masterApiKey: string;
  onRefreshMasterKey: () => Promise<void>;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const MasterKeyBanner: React.FC<MasterKeyBannerProps> = ({
  masterApiKey,
  onRefreshMasterKey,
  showToast
}) => {
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [customInput, setCustomInput] = useState(masterApiKey);

  const handleCopy = () => {
    navigator.clipboard.writeText(masterApiKey);
    setCopied(true);
    showToast('تم نسخ المفتاح الموحد بنجاح!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRegenerate = async () => {
    if (!confirm('هل أنت تأكد من تغيير المفتاح الموحد؟ سيتعين عليك تحديثه في التطبيقات المرتبطة.')) return;
    setIsGenerating(true);
    try {
      const resp = await axios.post('/api/master-key/generate');
      if (resp.data.success) {
        showToast(resp.data.message || 'تم توليد مفتاح فريد جديد بنجاح!', 'success');
        await onRefreshMasterKey();
      }
    } catch (err) {
      showToast('فشل توليد المفتاح الموحد', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    try {
      const resp = await axios.post('/api/master-key/set', { customKey: customInput });
      if (resp.data.success) {
        showToast(resp.data.message || 'تم حفظ المفتاح الموحد الجديد!', 'success');
        setIsEditing(false);
        await onRefreshMasterKey();
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'فشل حفظ المفتاح الموحد', 'error');
    }
  };

  return (
    <div className="relative mb-8 rounded-2xl bg-slate-900/95 border-2 border-yellow-400 p-6 shadow-[0_0_35px_rgba(250,204,21,0.4)] overflow-hidden backdrop-blur-xl">
      {/* Background Neon Gradients */}
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-yellow-400/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-rose-500/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
        {/* Left Side: Title & Description */}
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-400/15 border-2 border-yellow-400 text-yellow-300 text-xs font-black tracking-wide shadow-[0_0_15px_rgba(250,204,21,0.4)]">
            <Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-pulse" />
            <span>المفتاح الموحد الفريد (Master Gateway Key)</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2 drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
            مفتاح API واحد فريد لجميع المفاتيح والشركات
          </h2>

          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            استخدم هذا المفتاح الفريد الموحد في أي تطبيق خارجي (Cursor, Python, SillyTavern, Node.js...) وسيقوم السيرفر بتوزيع وتدوير جميع طلباتك تلقائياً عبر مفاتيح Gemini و OpenRouter و OpenAI المخزنة!
          </p>
        </div>

        {/* Right Side: Key Box & Actions */}
        <div className="w-full lg:w-auto flex-1 max-w-lg bg-slate-950/95 border-2 border-cyan-400 rounded-xl p-4 shadow-[0_0_20px_rgba(6,182,212,0.35)]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-black text-cyan-300 uppercase tracking-wider flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-cyan-400" />
              المفتاح الموحد النشط (Universal Token):
            </span>
            <span className="text-[10px] bg-rose-500/20 text-rose-300 border-2 border-rose-500 px-2 py-0.5 rounded-full font-black shadow-[0_0_10px_rgba(244,63,94,0.4)]">
              جاهز للربط 100%
            </span>
          </div>

          {!isEditing ? (
            <div className="flex items-center justify-between gap-2 bg-slate-900/90 border border-slate-700/80 p-3 rounded-lg font-mono text-xs text-cyan-300 dir-ltr text-right">
              <span className="truncate font-bold tracking-wider">{masterApiKey}</span>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={handleCopy}
                  title="نسخ المفتاح الموحد"
                  className="p-1.5 rounded-md bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 transition-all cursor-pointer flex items-center gap-1"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span className="text-[10px] font-bold">{copied ? 'تم' : 'نسخ'}</span>
                </button>

                <button
                  onClick={() => {
                    setCustomInput(masterApiKey);
                    setIsEditing(true);
                  }}
                  title="تخصيص المفتاح"
                  className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-600 transition-all cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                </button>

                <button
                  onClick={handleRegenerate}
                  disabled={isGenerating}
                  title="توليد مفتاح موحد جديد"
                  className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-600 transition-all cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin text-cyan-400' : ''}`} />
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveCustom} className="flex items-center gap-2">
              <input
                type="text"
                value={customInput}
                onChange={e => setCustomInput(e.target.value)}
                className="flex-1 bg-slate-900 border border-cyan-500/50 text-cyan-200 text-xs p-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400 font-mono dir-ltr text-right"
                placeholder="أدخل مفتاحك الموحد المخصص..."
              />
              <button
                type="submit"
                className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-3 py-2 rounded-lg text-xs transition-all cursor-pointer"
              >
                حفظ
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-2 rounded-lg text-xs transition-all cursor-pointer"
              >
                إلغاء
              </button>
            </form>
          )}

          <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1 text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              آمن ومشفر تلقائياً
            </span>
            <span className="text-cyan-400 font-medium">يغطي جميع المزودين تلقائياً</span>
          </div>
        </div>
      </div>
    </div>
  );
};
