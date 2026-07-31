import React, { useState } from 'react';
import { Play, Send, Bot, Clock, Key, Sparkles, Loader2, AlertCircle, ShieldCheck } from 'lucide-react';
import axios from 'axios';

interface ApiPlaygroundProps {
  masterApiKey: string;
}

export const ApiPlayground: React.FC<ApiPlaygroundProps> = ({ masterApiKey }) => {
  const [model, setModel] = useState('gemini-2.0-flash');
  const [prompt, setPrompt] = useState('اكتب ملخصاً إبداعياً في 3 أسطر عن تكنولوجيا الذكاء الاصطناعي بلغة عربية أنيقة.');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setResult(null);
    setError(null);

    try {
      const resp = await axios.post('/v1/chat/completions', {
        model,
        messages: [
          { role: 'user', content: prompt }
        ],
        temperature: 0.7
      }, {
        headers: {
          'Authorization': `Bearer ${masterApiKey}`
        }
      });

      setResult(resp.data);
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || err.message || 'حدث خطأ أثناء إجراء طلب الـ Proxy';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const choiceContent = result?.choices?.[0]?.message?.content || '';
  const proxyMeta = result?._proxy_meta;

  return (
    <div className="relative rounded-2xl bg-slate-900/90 border border-cyan-500/30 p-6 shadow-[0_0_30px_rgba(6,182,212,0.12)] backdrop-blur-xl max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-400 via-sky-500 to-indigo-600 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-cyan-500/30">
          <Play className="w-5 h-5 text-slate-950" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            اختبار الـ Proxy المباشر (Cyber API Playground)
          </h2>
          <p className="text-xs text-slate-400">
            اختبر استجابة نقطة النهاية <code className="text-cyan-300 font-mono">/v1/chat/completions</code> باستعمال المفتاح الموحد الفريد!
          </p>
        </div>
      </div>

      {/* Master Key Notification Banner */}
      <div className="mb-6 bg-slate-950/90 border border-cyan-500/30 p-3.5 rounded-xl flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-cyan-300">
          <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>يتم الإرسال باستعمال المفتاح الموحد: <strong className="font-mono text-white">{masterApiKey}</strong></span>
        </div>
        <span className="bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded-md font-mono text-[10px] border border-cyan-500/40">
          Master Token Active
        </span>
      </div>

      <form onSubmit={handleSend} className="space-y-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-cyan-400 mb-1.5">
              النموذج المستهدف (Model Name):
            </label>
            <select
              value={model}
              onChange={e => setModel(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-cyan-200 text-xs p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400 font-mono"
            >
              <optgroup label="Google Gemini Models">
                <option value="gemini-2.0-flash">gemini-2.0-flash (الأسرع والأحدث - موصى به)</option>
                <option value="gemini-1.5-pro">gemini-1.5-pro</option>
                <option value="gemini-1.5-flash">gemini-1.5-flash</option>
              </optgroup>
              <optgroup label="OpenRouter & OpenAI Models">
                <option value="google/gemini-2.0-flash-exp:free">google/gemini-2.0-flash-exp:free (OpenRouter)</option>
                <option value="openai/gpt-4o-mini">openai/gpt-4o-mini</option>
                <option value="deepseek/deepseek-r1">deepseek/deepseek-r1</option>
                <option value="meta-llama/llama-3.3-70b-instruct">meta-llama/llama-3.3-70b-instruct</option>
              </optgroup>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-cyan-400 mb-1.5">
              مسار الطلب (Proxy Endpoint):
            </label>
            <div className="w-full bg-slate-950 border border-slate-700 text-cyan-300 text-xs p-3 rounded-xl font-mono flex items-center justify-between">
              <span>POST /v1/chat/completions</span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-md font-bold">
                Rotator Ready
              </span>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-300 mb-1.5">
            نص السؤال أو الأجل (Prompt):
          </label>
          <textarea
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            rows={3}
            placeholder="اكتب رسالتك للتجربة المباشرة..."
            className="w-full bg-slate-950 border border-slate-700 text-slate-100 text-xs p-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400 resize-y"
          ></textarea>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isLoading || !prompt.trim()}
            className="bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-slate-950 font-black px-6 py-2.5 rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.3)] transition-all flex items-center gap-2 text-xs disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جاري تدوير المفتاح وتمرير الطلب...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>تنفيذ الطلب عبر المفتاح الموحد</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Error state */}
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-4 text-rose-300 text-xs mb-6 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-rose-200">فشل تنفيذ الطلب عبر الـ Proxy</h4>
            <p className="mt-1 dir-ltr text-right font-mono text-[11px]">{error}</p>
          </div>
        </div>
      )}

      {/* Success Result Box */}
      {result && (
        <div className="bg-slate-950 border border-cyan-500/40 rounded-xl p-5 space-y-4 shadow-[0_0_20px_rgba(6,182,212,0.1)]">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
              <span className="text-xs font-bold text-emerald-400">استجابة ناجحة من نموذج الذكاء الاصطناعي (200 OK)</span>
            </div>

            {proxyMeta && (
              <div className="flex items-center gap-2 text-xs">
                <span className="bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 px-2.5 py-0.5 rounded-md font-mono text-[11px] flex items-center gap-1">
                  <Key className="w-3 h-3" />
                  المفتاح المستخدم في التدوير: {proxyMeta.rotatedKey}
                </span>

                <span className="bg-fuchsia-500/10 border border-fuchsia-500/30 text-fuchsia-300 px-2.5 py-0.5 rounded-md font-mono text-[11px] flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  الزمن: {proxyMeta.latencyMs}ms
                </span>

                <span className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-2.5 py-0.5 rounded-md font-mono text-[11px]">
                  المزود: {proxyMeta.provider}
                </span>
              </div>
            )}
          </div>

          <div>
            <span className="text-xs font-bold text-cyan-400 block mb-2">النص المنشأ من الـ AI:</span>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 text-slate-100 text-xs leading-relaxed whitespace-pre-wrap">
              {choiceContent}
            </div>
          </div>

          {result.usage && (
            <div className="flex items-center gap-4 text-xs text-slate-400 pt-2 border-t border-slate-800 font-mono">
              <span>Prompt Tokens: <strong className="text-slate-200">{result.usage.prompt_tokens}</strong></span>
              <span>Completion Tokens: <strong className="text-slate-200">{result.usage.completion_tokens}</strong></span>
              <span>Total Tokens: <strong className="text-cyan-300">{result.usage.total_tokens}</strong></span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
