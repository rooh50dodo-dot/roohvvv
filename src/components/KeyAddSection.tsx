import React, { useState } from 'react';
import { PlusCircle, Key, Sparkles, Loader2, Bot, Zap, Cpu, Terminal } from 'lucide-react';

interface KeyAddSectionProps {
  onAddKeys: (text: string) => Promise<void>;
  isLoading: boolean;
}

export const KeyAddSection: React.FC<KeyAddSectionProps> = ({ onAddKeys, isLoading }) => {
  const [keysInput, setKeysInput] = useState('');
  const [detectedTypes, setDetectedTypes] = useState<Record<string, number>>({
    gemini: 0,
    openrouter: 0,
    openai: 0,
    groq: 0,
    anthropic: 0,
    deepseek: 0,
    huggingface: 0,
    custom: 0,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setKeysInput(val);

    const lines = val.split(/[\n,;]+/).map(s => s.trim()).filter(Boolean);
    const counts: Record<string, number> = {
      gemini: 0,
      openrouter: 0,
      openai: 0,
      groq: 0,
      anthropic: 0,
      deepseek: 0,
      huggingface: 0,
      custom: 0,
    };

    lines.forEach(line => {
      const k = line.trim();
      if (k.startsWith('AIza')) counts.gemini = (counts.gemini || 0) + 1;
      else if (k.startsWith('sk-or-v1-')) counts.openrouter = (counts.openrouter || 0) + 1;
      else if (k.startsWith('sk-ant-')) counts.anthropic = (counts.anthropic || 0) + 1;
      else if (k.startsWith('gsk_')) counts.groq = (counts.groq || 0) + 1;
      else if (k.startsWith('hf_')) counts.huggingface = (counts.huggingface || 0) + 1;
      else if (k.toLowerCase().includes('deepseek') || k.startsWith('sk-ds-')) counts.deepseek = (counts.deepseek || 0) + 1;
      else if (k.startsWith('co-') || k.startsWith('cmpl-')) counts.cohere = (counts.cohere || 0) + 1;
      else if (k.startsWith('mistral-')) counts.mistral = (counts.mistral || 0) + 1;
      else if (k.startsWith('r8_')) counts.replicate = (counts.replicate || 0) + 1;
      else if (k.startsWith('pplx-')) counts.perplexity = (counts.perplexity || 0) + 1;
      else if (k.startsWith('sk-') || k.startsWith('sess-') || k.startsWith('proj-')) counts.openai = (counts.openai || 0) + 1;
      else counts.custom = (counts.custom || 0) + 1;
    });


    setDetectedTypes(counts);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keysInput.trim()) return;
    await onAddKeys(keysInput);
    setKeysInput('');
    setDetectedTypes({
      gemini: 0,
      openrouter: 0,
      openai: 0,
      groq: 0,
      anthropic: 0,
      deepseek: 0,
      huggingface: 0,
      custom: 0,
    });
  };

  const totalDetected = (Object.values(detectedTypes) as number[]).reduce((a: number, b: number) => a + b, 0);

  return (
    <div className="relative mb-8 rounded-2xl bg-slate-900/95 border-2 border-cyan-400 p-6 shadow-[0_0_30px_rgba(6,182,212,0.35)] backdrop-blur-xl transition-all hover:border-yellow-400 hover:shadow-[0_0_35px_rgba(250,204,21,0.4)]">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-yellow-400 via-rose-500 to-cyan-400 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-yellow-400/40">
            <PlusCircle className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <h3 className="text-base font-black text-white flex items-center gap-2 drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">
              إضافة مفاتيح جديدة (تحديد نوع المفتاح تلقائياً ⚡)
            </h3>
            <p className="text-xs text-slate-200">
              الصق قائمة مفاتيح من أي شركة (Gemini, OpenAI, OpenRouter, Groq, Anthropic...) وسيتعرف النظام عليها فوراً!
            </p>
          </div>
        </div>

        {totalDetected > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs bg-slate-950/80 p-2 rounded-xl border border-slate-800">
            <span className="text-slate-400 font-semibold text-[11px]">مكتشف تلقائياً:</span>
            {detectedTypes.gemini > 0 && (
              <span className="bg-blue-500/20 text-blue-300 border border-blue-500/40 px-2 py-0.5 rounded-md font-bold text-[10px]">
                Gemini: {detectedTypes.gemini}
              </span>
            )}
            {detectedTypes.openrouter > 0 && (
              <span className="bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/40 px-2 py-0.5 rounded-md font-bold text-[10px]">
                OpenRouter: {detectedTypes.openrouter}
              </span>
            )}
            {detectedTypes.openai > 0 && (
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-md font-bold text-[10px]">
                OpenAI: {detectedTypes.openai}
              </span>
            )}
            {detectedTypes.groq > 0 && (
              <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-md font-bold text-[10px]">
                Groq: {detectedTypes.groq}
              </span>
            )}
            {detectedTypes.anthropic > 0 && (
              <span className="bg-purple-500/20 text-purple-300 border border-purple-500/40 px-2 py-0.5 rounded-md font-bold text-[10px]">
                Anthropic: {detectedTypes.anthropic}
              </span>
            )}
            {detectedTypes.custom > 0 && (
              <span className="bg-slate-700 text-slate-300 px-2 py-0.5 rounded-md font-bold text-[10px]">
                أخرى: {detectedTypes.custom}
              </span>
            )}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit}>
        <div className="relative group">
          <textarea
            value={keysInput}
            onChange={handleInputChange}
            placeholder={`الصق أية مفاتيح هنا (كل مفتاح في سطر)...\nAIzaSy... (Google Gemini)\nsk-or-v1-... (OpenRouter)\nsk-... (OpenAI)\ngsk_... (Groq)\nsk-ant-... (Anthropic Claude)`}
            rows={4}
            className="w-full bg-slate-950 border-2 border-yellow-400/60 text-cyan-200 placeholder-slate-400 text-xs p-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-300 transition-all resize-y font-mono dir-ltr text-right shadow-[0_0_15px_rgba(250,204,21,0.2)]"
          ></textarea>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4">
          <p className="text-xs text-slate-200 flex items-center gap-1.5 font-bold">
            <Sparkles className="w-4 h-4 text-yellow-400 animate-pulse" />
            <span>يتم تحليل وتأكيد أنواع المفاتيح المستلمة ودمجها في حوض التدوير الموحد فوراً.</span>
          </p>

          <button
            type="submit"
            disabled={isLoading || !keysInput.trim()}
            className="w-full sm:w-auto bg-gradient-to-r from-yellow-400 via-rose-500 to-cyan-400 hover:from-yellow-300 hover:to-cyan-300 text-slate-950 font-black px-6 py-3 rounded-xl border-2 border-yellow-300 shadow-[0_0_25px_rgba(250,204,21,0.5)] transition-all flex items-center justify-center gap-2 text-xs disabled:opacity-50 cursor-pointer tracking-wide"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جاري حفظ وتجهيز المفاتيح...</span>
              </>
            ) : (
              <>
                <Key className="w-4 h-4" />
                <span>حفظ وتنشيط المفاتيح ({totalDetected || 0}) ⚡</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
