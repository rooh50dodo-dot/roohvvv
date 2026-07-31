import React, { useState } from 'react';
import { KeyStatus, KeyProvider } from '../types';
import {
  Search,
  RefreshCw,
  CheckCircle,
  XCircle,
  Trash2,
  Power,
  Zap,
  Loader2,
  Trash,
  SlidersHorizontal,
  Bot,
  Cpu,
  Sparkles,
  Layers
} from 'lucide-react';

interface KeysTableProps {
  keys: KeyStatus[];
  onToggleKey: (id: string) => Promise<void>;
  onDeleteKey: (id: string) => Promise<void>;
  onTestKey: (id: string) => Promise<void>;
  onClearDeadKeys: () => Promise<void>;
  onResetCounts: () => Promise<void>;
  onRefresh: () => Promise<void>;
  testingKeyId: string | null;
  isLoading: boolean;
}

export const KeysTable: React.FC<KeysTableProps> = ({
  keys,
  onToggleKey,
  onDeleteKey,
  onTestKey,
  onClearDeadKeys,
  onResetCounts,
  onRefresh,
  testingKeyId,
  isLoading
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [providerFilter, setProviderFilter] = useState<string>('all');

  const filteredKeys = keys.filter(item => {
    const matchesSearch = item.key.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.fullKey.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    if (providerFilter === 'all') return true;
    if (providerFilter === 'dead') return !item.active;
    return item.provider === providerFilter;
  });

  const getProviderBadge = (provider: KeyProvider) => {
    switch (provider) {
      case 'gemini':
        return (
          <span className="bg-blue-500/15 text-blue-300 border border-blue-500/40 text-[11px] font-bold px-2.5 py-0.5 rounded-md flex items-center gap-1 w-max shadow-[0_0_10px_rgba(59,130,246,0.2)]">
            <Bot className="w-3.5 h-3.5 text-blue-400" />
            Google Gemini
          </span>
        );
      case 'openrouter':
        return (
          <span className="bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/40 text-[11px] font-bold px-2.5 py-0.5 rounded-md flex items-center gap-1 w-max shadow-[0_0_10px_rgba(217,70,239,0.2)]">
            <Zap className="w-3.5 h-3.5 text-fuchsia-400" />
            OpenRouter
          </span>
        );
      case 'openai':
        return (
          <span className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 text-[11px] font-bold px-2.5 py-0.5 rounded-md flex items-center gap-1 w-max shadow-[0_0_10px_rgba(16,185,129,0.2)]">
            <Cpu className="w-3.5 h-3.5 text-emerald-400" />
            OpenAI
          </span>
        );
      case 'groq':
        return (
          <span className="bg-amber-500/15 text-amber-300 border border-amber-500/40 text-[11px] font-bold px-2.5 py-0.5 rounded-md flex items-center gap-1 w-max shadow-[0_0_10px_rgba(245,158,11,0.2)]">
            Groq Llama
          </span>
        );
      case 'anthropic':
        return (
          <span className="bg-purple-500/15 text-purple-300 border border-purple-500/40 text-[11px] font-bold px-2.5 py-0.5 rounded-md flex items-center gap-1 w-max shadow-[0_0_10px_rgba(168,85,247,0.2)]">
            Anthropic Claude
          </span>
        );
      case 'deepseek':
        return (
          <span className="bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 text-[11px] font-bold px-2.5 py-0.5 rounded-md flex items-center gap-1 w-max shadow-[0_0_10px_rgba(6,182,212,0.2)]">
            DeepSeek AI
          </span>
        );
      case 'huggingface':
        return (
          <span className="bg-yellow-500/15 text-yellow-300 border border-yellow-500/40 text-[11px] font-bold px-2.5 py-0.5 rounded-md flex items-center gap-1 w-max shadow-[0_0_10px_rgba(234,179,8,0.2)]">
            HuggingFace
          </span>
        );
      case 'cohere':
        return (
          <span className="bg-orange-500/15 text-orange-300 border border-orange-500/40 text-[11px] font-bold px-2.5 py-0.5 rounded-md flex items-center gap-1 w-max shadow-[0_0_10px_rgba(249,115,22,0.2)]">
            Cohere AI
          </span>
        );
      case 'mistral':
        return (
          <span className="bg-sky-500/15 text-sky-300 border border-sky-500/40 text-[11px] font-bold px-2.5 py-0.5 rounded-md flex items-center gap-1 w-max shadow-[0_0_10px_rgba(14,165,233,0.2)]">
            Mistral AI
          </span>
        );
      case 'replicate':
        return (
          <span className="bg-violet-500/15 text-violet-300 border border-violet-500/40 text-[11px] font-bold px-2.5 py-0.5 rounded-md flex items-center gap-1 w-max shadow-[0_0_10px_rgba(139,92,246,0.2)]">
            Replicate
          </span>
        );
      case 'perplexity':
        return (
          <span className="bg-teal-500/15 text-teal-300 border border-teal-500/40 text-[11px] font-bold px-2.5 py-0.5 rounded-md flex items-center gap-1 w-max shadow-[0_0_10px_rgba(20,184,166,0.2)]">
            Perplexity
          </span>
        );
      default:
        return (
          <span className="bg-slate-800 text-slate-300 border border-slate-700 text-[11px] font-bold px-2.5 py-0.5 rounded-md w-max">
            Custom API ({provider})
          </span>
        );
    }
  };


  return (
    <div className="relative rounded-2xl bg-slate-900/95 border-2 border-yellow-400 p-6 shadow-[0_0_35px_rgba(250,204,21,0.35)] backdrop-blur-xl">
      {/* Controls Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-6">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-yellow-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="بحث في المفاتيح..."
            className="w-full bg-slate-950 border-2 border-cyan-400/80 text-cyan-100 placeholder-slate-400 text-xs pr-10 pl-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400 font-mono shadow-[0_0_15px_rgba(6,182,212,0.25)]"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1 bg-slate-950/90 p-1 rounded-xl border-2 border-cyan-400/60 text-xs overflow-x-auto shadow-[0_0_15px_rgba(6,182,212,0.25)]">
          <button
            onClick={() => setProviderFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-black transition-all ${
              providerFilter === 'all'
                ? 'bg-yellow-400 text-slate-950 shadow-[0_0_15px_rgba(250,204,21,0.6)] font-extrabold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            الكل ({keys.length})
          </button>

          <button
            onClick={() => setProviderFilter('gemini')}
            className={`px-3 py-1.5 rounded-lg font-black transition-all ${
              providerFilter === 'gemini'
                ? 'bg-yellow-400 text-slate-950 shadow-[0_0_15px_rgba(250,204,21,0.6)] font-extrabold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Gemini
          </button>

          <button
            onClick={() => setProviderFilter('openrouter')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              providerFilter === 'openrouter'
                ? 'bg-fuchsia-500 text-slate-950 shadow-[0_0_10px_rgba(217,70,239,0.4)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            OpenRouter
          </button>

          <button
            onClick={() => setProviderFilter('openai')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              providerFilter === 'openai'
                ? 'bg-emerald-500 text-slate-950 shadow-[0_0_10px_rgba(16,185,129,0.4)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            OpenAI
          </button>

          <button
            onClick={() => setProviderFilter('dead')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              providerFilter === 'dead'
                ? 'bg-rose-500 text-white shadow-[0_0_10px_rgba(244,63,94,0.4)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            المعطلة ({keys.filter(k => !k.active).length})
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={onRefresh}
            title="تحديث القائمة"
            className="p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/50 transition-all cursor-pointer shadow-sm"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
          </button>

          <button
            onClick={onClearDeadKeys}
            title="حذف كل المفاتيح المعطلة"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold hover:bg-rose-500/20 transition-all cursor-pointer shadow-[0_0_10px_rgba(244,63,94,0.1)]"
          >
            <Trash className="w-3.5 h-3.5" />
            <span>تنظيف المعطلة</span>
          </button>

          <button
            onClick={onResetCounts}
            title="تنشيط الكل وإعادة ضبط العدادات"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold hover:bg-amber-500/20 transition-all cursor-pointer shadow-[0_0_10px_rgba(245,158,11,0.1)]"
          >
            <Power className="w-3.5 h-3.5" />
            <span>تنشيط الكل</span>
          </button>
        </div>
      </div>

      {/* Cyber Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-right border-collapse text-xs">
          <thead>
            <tr className="bg-slate-950/90 text-slate-400 font-bold border-b border-slate-800">
              <th className="p-3.5">#</th>
              <th className="p-3.5">المزود (Auto)</th>
              <th className="p-3.5">المفتاح المخفي</th>
              <th className="p-3.5">الطلبات</th>
              <th className="p-3.5 min-w-[170px]">نسبة الرصيد المتبقي</th>
              <th className="p-3.5">الحالة</th>
              <th className="p-3.5 max-w-[200px]">آخر تشخيص</th>
              <th className="p-3.5 text-center">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-200">
            {filteredKeys.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-10 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <SlidersHorizontal className="w-8 h-8 text-slate-600" />
                    <p className="font-bold text-slate-300">لا توجد أية مفاتيح مطابقة في هذه الفئة</p>
                    <p className="text-xs text-slate-500">قم بإضافة مفاتيح جديدة أو اختيار تصفية أخرى.</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredKeys.map((item, index) => {
                const isTesting = testingKeyId === item.id;
                const remPct = item.remainingPercentage;

                let progressColor = 'bg-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.8)]';
                if (!item.active || remPct === 0) progressColor = 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.8)]';
                else if (remPct <= 20) progressColor = 'bg-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.8)]';

                return (
                  <tr
                    key={item.id}
                    className={`hover:bg-slate-800/40 transition-colors ${
                      !item.active ? 'bg-rose-950/20' : ''
                    }`}
                  >
                    <td className="p-3.5 font-mono text-slate-500">{index + 1}</td>

                    <td className="p-3.5">{getProviderBadge(item.provider)}</td>

                    <td className="p-3.5 font-mono text-cyan-300 font-semibold dir-ltr text-right">
                      <code>{item.key}</code>
                    </td>

                    <td className="p-3.5 font-mono">
                      <span className="font-bold text-white">{item.useCount}</span>
                      <span className="text-slate-500 mr-1">/ {item.maxRequests || 100}</span>
                    </td>

                    <td className="p-3.5">
                      <div className="flex items-center gap-3">
                        <span className={`font-bold w-10 text-left dir-ltr font-mono ${remPct <= 20 ? 'text-rose-400' : 'text-cyan-300'}`}>
                          {remPct}%
                        </span>
                        <div className="flex-1 bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800">
                          <div
                            className={`h-full transition-all duration-500 rounded-full ${progressColor}`}
                            style={{ width: `${remPct}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>

                    <td className="p-3.5">
                      {item.active ? (
                        <span className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 px-2.5 py-1 rounded-md text-[11px] font-bold inline-flex items-center gap-1 shadow-[0_0_8px_rgba(16,185,129,0.2)]">
                          <CheckCircle className="w-3 h-3 text-emerald-400" />
                          يعمل بكفاءة
                        </span>
                      ) : (
                        <span className="bg-rose-500/15 text-rose-300 border border-rose-500/40 px-2.5 py-1 rounded-md text-[11px] font-bold inline-flex items-center gap-1 shadow-[0_0_8px_rgba(244,63,94,0.2)]">
                          <XCircle className="w-3 h-3 text-rose-400" />
                          متوقف / نفد الرصيد
                        </span>
                      )}
                    </td>

                    <td className="p-3.5 max-w-[200px] truncate text-slate-400 dir-ltr text-right font-mono text-[11px]" title={item.lastError || 'سليم 100%'}>
                      {item.lastError ? (
                        <span className="text-rose-400 font-medium">{item.lastError}</span>
                      ) : (
                        <span className="text-slate-500">لا توجد أخطاء</span>
                      )}
                    </td>

                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => onTestKey(item.id)}
                          disabled={isTesting}
                          title="اختبار المفتاح مباشر"
                          className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 border border-cyan-500/30 transition-all cursor-pointer disabled:opacity-50"
                        >
                          {isTesting ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Zap className="w-3.5 h-3.5" />
                          )}
                        </button>

                        <button
                          onClick={() => onToggleKey(item.id)}
                          title={item.active ? 'إيقاف المفتاح' : 'تفعيل المفتاح'}
                          className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                            item.active
                              ? 'bg-amber-500/10 text-amber-300 border-amber-500/30 hover:bg-amber-500/20'
                              : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20'
                          }`}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => onDeleteKey(item.id)}
                          title="حذف المفتاح"
                          className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/30 transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
