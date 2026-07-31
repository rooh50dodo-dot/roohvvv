import React, { useState } from 'react';
import { Terminal, Copy, Check, Code, Globe, Shield, Sparkles, Cpu, Layers } from 'lucide-react';

interface IntegrationDocsProps {
  masterApiKey: string;
}

export const IntegrationDocs: React.FC<IntegrationDocsProps> = ({ masterApiKey }) => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://your-app.cloudrun.app';
  const proxyUrl = `${origin}/v1`;

  const copySnippet = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const curlCode = `curl ${proxyUrl}/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${masterApiKey}" \\
  -d '{
    "model": "gemini-2.0-flash",
    "messages": [{"role": "user", "content": "مرحباً يا ذكاء اصطناعي!"}]
  }'`;

  const pythonCode = `import openai

client = openai.OpenAI(
    base_url="${proxyUrl}",
    api_key="${masterApiKey}" # المفتاح الفريد الموحد
)

response = client.chat.completions.create(
    model="gemini-2.0-flash",
    messages=[{"role": "user", "content": "مرحباً بك في سيرفر الـ Proxy الموحد!"}]
)

print(response.choices[0].message.content)`;

  const jsCode = `import OpenAI from 'openai';

const openai = new OpenAI({
  baseURL: '${proxyUrl}',
  apiKey: '${masterApiKey}' // المفتاح الفريد الموحد
});

async function main() {
  const completion = await openai.chat.completions.create({
    messages: [{ role: 'user', content: 'كيف يعمل المفتاح الموحد؟' }],
    model: 'gemini-2.0-flash',
  });

  console.log(completion.choices[0].message.content);
}

main();`;

  const cursorSetup = `# إعداد الكود في محررات البرمجة مثل Cursor / VS Code / SillyTavern:

1. Base URL: ${proxyUrl}
2. API Key: ${masterApiKey}
3. Model Name: gemini-2.0-flash (أو أي نموذج تفضله)`;

  return (
    <div className="relative rounded-2xl bg-slate-900/90 border border-cyan-500/30 p-6 shadow-[0_0_30px_rgba(6,182,212,0.12)] backdrop-blur-xl max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-400 via-sky-500 to-indigo-600 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-cyan-500/30">
          <Terminal className="w-5 h-5 text-slate-950" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            دليل الربط بالمفتاح الفريد الموحد (Integration Docs)
          </h2>
          <p className="text-xs text-slate-400">
            ربط جميع تطبيقاتك وبرامجك بـ <code className="text-cyan-300 font-mono">Master Key</code> الموحد بدون تعديل كود الكلاينت!
          </p>
        </div>
      </div>

      {/* Cyber Universal Concept Banner */}
      <div className="bg-slate-950 border border-cyan-500/40 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-[0_0_15px_rgba(6,182,212,0.1)]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-cyan-300">كيف يعمل المفتاح الموحد الفريد؟</h4>
            <p className="text-[11px] text-slate-400 mt-0.5">
              تضع هذا المفتاح الموحد <code className="text-white font-mono bg-slate-900 px-1.5 py-0.5 rounded">{masterApiKey}</code> في أي تطبيق، وسيقوم السيرفر تلقائياً بتوجيه الطلب ودعم تدوير واستبدال أية مفاتيح Google/OpenAI/OpenRouter محزنة خلف الكواليس!
            </p>
          </div>
        </div>

        <button
          onClick={() => copySnippet(masterApiKey, 'masterKeyBanner')}
          className="bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
        >
          {copiedCode === 'masterKeyBanner' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          <span>{copiedCode === 'masterKeyBanner' ? 'تم نسخ المفتاح' : 'نسخ المفتاح الموحد'}</span>
        </button>
      </div>

      {/* Code Snippets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Python */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
          <div className="bg-slate-900/90 px-4 py-3 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
              <Code className="w-4 h-4 text-cyan-400" />
              <span>Python (OpenAI SDK Compatible)</span>
            </div>
            <button
              onClick={() => copySnippet(pythonCode, 'py')}
              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all text-xs flex items-center gap-1 cursor-pointer"
            >
              {copiedCode === 'py' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCode === 'py' ? 'تم' : 'نسخ'}</span>
            </button>
          </div>
          <pre className="p-4 text-xs font-mono text-cyan-200 overflow-x-auto dir-ltr text-left leading-relaxed">
            <code>{pythonCode}</code>
          </pre>
        </div>

        {/* Node.js */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
          <div className="bg-slate-900/90 px-4 py-3 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
              <Code className="w-4 h-4 text-fuchsia-400" />
              <span>Node.js / TypeScript</span>
            </div>
            <button
              onClick={() => copySnippet(jsCode, 'js')}
              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all text-xs flex items-center gap-1 cursor-pointer"
            >
              {copiedCode === 'js' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCode === 'js' ? 'تم' : 'نسخ'}</span>
            </button>
          </div>
          <pre className="p-4 text-xs font-mono text-cyan-200 overflow-x-auto dir-ltr text-left leading-relaxed">
            <code>{jsCode}</code>
          </pre>
        </div>

        {/* cURL */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
          <div className="bg-slate-900/90 px-4 py-3 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
              <Terminal className="w-4 h-4 text-amber-400" />
              <span>cURL Command</span>
            </div>
            <button
              onClick={() => copySnippet(curlCode, 'curl')}
              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all text-xs flex items-center gap-1 cursor-pointer"
            >
              {copiedCode === 'curl' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCode === 'curl' ? 'تم' : 'نسخ'}</span>
            </button>
          </div>
          <pre className="p-4 text-xs font-mono text-cyan-200 overflow-x-auto dir-ltr text-left leading-relaxed">
            <code>{curlCode}</code>
          </pre>
        </div>

        {/* Cursor & External Apps */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
          <div className="bg-slate-900/90 px-4 py-3 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
              <Globe className="w-4 h-4 text-emerald-400" />
              <span>Cursor IDE / SillyTavern / Third-party Apps</span>
            </div>
            <button
              onClick={() => copySnippet(cursorSetup, 'cursor')}
              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all text-xs flex items-center gap-1 cursor-pointer"
            >
              {copiedCode === 'cursor' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCode === 'cursor' ? 'تم' : 'نسخ'}</span>
            </button>
          </div>
          <pre className="p-4 text-xs font-mono text-cyan-200 overflow-x-auto dir-ltr text-left leading-relaxed">
            <code>{cursorSetup}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
