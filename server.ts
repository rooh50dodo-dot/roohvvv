import express from 'express';
import path from 'path';
import fs from 'fs';
import axios from 'axios';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Persistence file path
const DATA_FILE = path.join(process.cwd(), 'keys_data.json');

export type KeyProvider =
  | 'gemini'
  | 'openrouter'
  | 'openai'
  | 'groq'
  | 'anthropic'
  | 'deepseek'
  | 'huggingface'
  | 'cohere'
  | 'mistral'
  | 'replicate'
  | 'perplexity'
  | 'custom';

export interface KeyStatus {
  id: string;
  key: string;
  fullKey: string;
  provider: KeyProvider;
  active: boolean;
  useCount: number;
  maxRequests: number;
  lastError: string | null;
  lastUsedAt: string | null;
  createdAt: string;
}

const SECURITY_PIN = process.env.SECURITY_PIN || '5030775';
let masterApiKey = 'sk-unified-proxy-' + Math.random().toString(36).substring(2, 10) + '-' + Math.random().toString(36).substring(2, 10);
let maxRequestsPerKey = 100;
let totalRequestsHandled = 0;
let keyStatuses: KeyStatus[] = [];
let currentKeyIndex = 0;

function generateMasterKey(): string {
  const rand1 = Math.random().toString(36).substring(2, 8);
  const rand2 = Math.random().toString(36).substring(2, 8);
  return `sk-unified-master-${rand1}-${rand2}`;
}

function detectProvider(key: string): KeyProvider {
  const k = key.trim();
  if (k.startsWith('AIza')) return 'gemini';
  if (k.startsWith('sk-or-v1-')) return 'openrouter';
  if (k.startsWith('sk-ant-')) return 'anthropic';
  if (k.startsWith('gsk_')) return 'groq';
  if (k.startsWith('hf_')) return 'huggingface';
  if (k.toLowerCase().includes('deepseek') || k.startsWith('sk-ds-')) return 'deepseek';
  if (k.startsWith('co-') || k.startsWith('cmpl-')) return 'cohere';
  if (k.startsWith('mistral-')) return 'mistral';
  if (k.startsWith('r8_')) return 'replicate';
  if (k.startsWith('pplx-')) return 'perplexity';
  if (k.startsWith('sk-') || k.startsWith('sess-') || k.startsWith('proj-')) return 'openai';
  return 'custom';
}


function maskKey(key: string): string {
  const k = key.trim();
  if (k.length <= 12) return k;
  return `${k.substring(0, 7)}...${k.substring(k.length - 4)}`;
}

// Load data from file if present
function loadSavedData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.keyStatuses)) {
        keyStatuses = parsed.keyStatuses;
      }
      if (typeof parsed.maxRequestsPerKey === 'number') {
        maxRequestsPerKey = parsed.maxRequestsPerKey;
      }
      if (typeof parsed.totalRequestsHandled === 'number') {
        totalRequestsHandled = parsed.totalRequestsHandled;
      }
      if (parsed.masterApiKey && typeof parsed.masterApiKey === 'string') {
        masterApiKey = parsed.masterApiKey;
      } else {
        masterApiKey = generateMasterKey();
      }
      console.log(`Loaded ${keyStatuses.length} keys from disk. Master Key: ${masterApiKey}`);
      return;
    }
  } catch (err) {
    console.error('Failed to load saved keys data:', err);
  }

  masterApiKey = generateMasterKey();
  // Initial sample keys if empty
  const defaultRawKeys = [
    "AIzaSyExampleGoogleKey1",
    "AIzaSyExampleGoogleKey2",
    "sk-or-v1-ExampleOpenRouterKey1"
  ];
  addKeysFromList(defaultRawKeys);
}

function saveData() {
  try {
    const payload = {
      masterApiKey,
      keyStatuses,
      maxRequestsPerKey,
      totalRequestsHandled,
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(payload, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to save keys data to disk:', err);
  }
}

function addKeysFromList(keysList: string[]): number {
  let addedCount = 0;
  const existingSet = new Set(keyStatuses.map(k => k.fullKey));

  for (const raw of keysList) {
    const trimmed = raw.trim();
    if (!trimmed || existingSet.has(trimmed)) continue;

    const id = 'key_' + Math.random().toString(36).substring(2, 9);
    const provider = detectProvider(trimmed);

    keyStatuses.push({
      id,
      key: maskKey(trimmed),
      fullKey: trimmed,
      provider,
      active: true,
      useCount: 0,
      maxRequests: maxRequestsPerKey,
      lastError: null,
      lastUsedAt: null,
      createdAt: new Date().toISOString()
    });
    existingSet.add(trimmed);
    addedCount++;
  }

  saveData();
  return addedCount;
}

function getNextActiveKey(): KeyStatus | null {
  if (keyStatuses.length === 0) return null;
  let checkedCount = 0;
  while (checkedCount < keyStatuses.length) {
    const current = keyStatuses[currentKeyIndex];
    currentKeyIndex = (currentKeyIndex + 1) % keyStatuses.length;
    if (current && current.active) {
      return current;
    }
    checkedCount++;
  }
  return null;
}

loadSavedData();

// --- API ROUTES ---

// 0. Security PIN Verification Endpoint
app.post('/api/verify-pin', (req, res) => {
  const { pin } = req.body;
  if (pin === SECURITY_PIN) {
    return res.json({ success: true, message: 'رمز الحماية 5030775 صحيح! تم فتح الواجهة بنجاح.' });
  }
  return res.status(401).json({ success: false, message: 'رمز الحماية 5030775 غير صحيح! تم رفض الوصول.' });
});

// 1. Get Keys and System Overview
app.get('/api/keys', (req, res) => {
  const activeCount = keyStatuses.filter(k => k.active).length;
  const deadCount = keyStatuses.length - activeCount;

  const byProviderObj: Record<string, number> = {};
  keyStatuses.forEach(k => {
    byProviderObj[k.provider] = (byProviderObj[k.provider] || 0) + 1;
  });

  res.json({
    success: true,
    maxRequestsPerKey,
    totalRequestsHandled,
    masterApiKey,
    securityPin: SECURITY_PIN,
    firebaseEnabled: !!(process.env.VITE_FIREBASE_API_KEY && process.env.VITE_FIREBASE_PROJECT_ID),
    stats: {
      total: keyStatuses.length,
      active: activeCount,
      dead: deadCount,
      byProvider: byProviderObj
    },

    keys: keyStatuses.map(k => {
      let remainingPercentage = 100;
      if (!k.active) {
        remainingPercentage = 0;
      } else {
        const limit = k.maxRequests || maxRequestsPerKey;
        remainingPercentage = Math.max(0, 100 - Math.round((k.useCount / limit) * 100));
      }

      return {
        ...k,
        remainingPercentage
      };
    })
  });
});

// Master Key endpoints
app.get('/api/master-key', (req, res) => {
  res.json({ success: true, masterApiKey });
});

app.post('/api/master-key/generate', (req, res) => {
  masterApiKey = generateMasterKey();
  saveData();
  res.json({ success: true, masterApiKey, message: 'تم توليد مفتاح موحد جديد بنجاح!' });
});

app.post('/api/master-key/set', (req, res) => {
  const { customKey } = req.body;
  if (!customKey || typeof customKey !== 'string' || customKey.trim().length < 5) {
    return res.status(400).json({ success: false, message: 'يرجى إدخال مفتاح موحد صالح (5 أحرف على الأقل).' });
  }
  masterApiKey = customKey.trim();
  saveData();
  res.json({ success: true, masterApiKey, message: 'تم تحديث المفتاح الموحد بنجاح!' });
});

// 2. Add New Keys
app.post('/api/keys/add', (req, res) => {
  const { keys, text } = req.body;
  let list: string[] = [];

  if (Array.isArray(keys)) {
    list = keys;
  } else if (typeof text === 'string') {
    list = text.split(/[\n,;]+/).map(s => s.trim()).filter(Boolean);
  }

  if (list.length === 0) {
    return res.status(400).json({ success: false, message: 'لم يتم توفير أية مفاتيح صالحة للإضافة.' });
  }

  const added = addKeysFromList(list);
  res.json({
    success: true,
    message: `تم إضافة ${added} مفتاح جديد بنجاح!`,
    addedCount: added,
    totalKeys: keyStatuses.length
  });
});

// Backward compatibility HTML POST endpoint
app.post('/add-keys', (req, res) => {
  const rawKeys = req.body.keys;
  if (rawKeys && typeof rawKeys === 'string') {
    const newKeysList = rawKeys.split('\n').map(k => k.trim()).filter(k => k.length > 0);
    if (newKeysList.length > 0) {
      addKeysFromList(newKeysList);
    }
  }
  res.redirect('/');
});

// 3. Toggle Key Active Status
app.post('/api/keys/toggle', (req, res) => {
  const { id } = req.body;
  const target = keyStatuses.find(k => k.id === id);
  if (!target) {
    return res.status(404).json({ success: false, message: 'المفتاح غير موجود' });
  }

  target.active = !target.active;
  if (target.active) {
    target.lastError = null; // reset error on manual re-enable
  }
  saveData();

  res.json({ success: true, active: target.active, key: target.key });
});

// 4. Delete Key
app.post('/api/keys/delete', (req, res) => {
  const { id } = req.body;
  const initialLength = keyStatuses.length;
  keyStatuses = keyStatuses.filter(k => k.id !== id);
  
  if (keyStatuses.length < initialLength) {
    saveData();
    return res.json({ success: true, message: 'تم حذف المفتاح بنجاح' });
  }
  res.status(404).json({ success: false, message: 'المفتاح غير موجود' });
});

// 5. Clear Dead/Inactive Keys
app.post('/api/keys/clear-dead', (req, res) => {
  const deadCount = keyStatuses.filter(k => !k.active).length;
  keyStatuses = keyStatuses.filter(k => k.active);
  saveData();

  res.json({ success: true, message: `تم تنظيف ${deadCount} مفتاح معطل!`, clearedCount: deadCount });
});

// 6. Reset Usage Counts
app.post('/api/keys/reset-counts', (req, res) => {
  keyStatuses.forEach(k => {
    k.useCount = 0;
    k.active = true;
    k.lastError = null;
  });
  saveData();

  res.json({ success: true, message: 'تم إعادة ضبط جميع عدادات الاستخدام وتنشيط جميع المفاتيح.' });
});

// 7. Test Specific Key Live
app.post('/api/keys/test', async (req, res) => {
  const { id } = req.body;
  const target = keyStatuses.find(k => k.id === id);
  if (!target) {
    return res.status(404).json({ success: false, message: 'المفتاح غير موجود' });
  }

  const apiKey = target.fullKey;
  const isGemini = target.provider === 'gemini';

  try {
    if (isGemini) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
      const resp = await axios.post(url, {
        contents: [{ parts: [{ text: "Hello, reply with OK" }] }]
      }, { timeout: 8000 });

      if (resp.data && resp.data.candidates) {
        target.active = true;
        target.lastError = null;
        saveData();
        return res.json({ success: true, message: 'المفتاح يعمل بكفاءة عالية (Google Gemini)!', response: 'OK' });
      }
    } else {
      const url = target.provider === 'groq'
        ? 'https://api.groq.com/openai/v1/chat/completions'
        : 'https://openrouter.ai/api/v1/chat/completions';

      const resp = await axios.post(url, {
        model: target.provider === 'groq' ? 'llama-3.1-8b-instant' : 'google/gemini-2.0-flash-exp:free',
        messages: [{ role: 'user', content: 'hi' }],
        max_tokens: 10
      }, {
        headers: { 'Authorization': `Bearer ${apiKey}` },
        timeout: 8000
      });

      if (resp.status === 200) {
        target.active = true;
        target.lastError = null;
        saveData();
        return res.json({ success: true, message: `المفتاح يعمل بنجاح (${target.provider.toUpperCase()})!`, response: 'OK' });
      }
    }
  } catch (err: any) {
    const status = err.response ? err.response.status : 500;
    const errorMsg = err.response?.data?.error?.message || err.message || 'خطأ أثناء الاتصال';
    
    target.active = false;
    target.lastError = `Status ${status}: ${errorMsg}`;
    saveData();

    return res.status(400).json({
      success: false,
      message: `المفتاح غير صالح أو متوقف! (${status})`,
      error: target.lastError
    });
  }

  res.status(400).json({ success: false, message: 'فشل اختبار المفتاح.' });
});

// 8. Update Global Settings
app.post('/api/settings', (req, res) => {
  const { maxRequests } = req.body;
  if (typeof maxRequests === 'number' && maxRequests > 0) {
    maxRequestsPerKey = maxRequests;
    keyStatuses.forEach(k => {
      k.maxRequests = maxRequests;
    });
    saveData();
    return res.json({ success: true, message: `تم تحديث الحد الأقصى إلى ${maxRequests} طلب لكل مفتاح.` });
  }
  res.status(400).json({ success: false, message: 'قيمة غير صالحة.' });
});

// --- CORE SMART PROXY ENDPOINT (/v1/chat/completions) ---
app.post('/v1/chat/completions', async (req, res) => {
  let attempts = 0;
  const totalKeysAvailable = keyStatuses.length;

  if (totalKeysAvailable === 0) {
    return res.status(500).json({
      error: {
        message: "لا توجد أية مفاتيح API مسجلة في السيرفر! يرجى إضافة مفاتيح من لوحة التحكم.",
        type: "no_keys_available"
      }
    });
  }

  while (attempts < totalKeysAvailable) {
    const keyObj = getNextActiveKey();

    if (!keyObj) {
      return res.status(500).json({
        error: {
          message: "للأسف، جميع المفاتيح المسجلة نفد رصيدها أو توقفت عن العمل!",
          type: "all_keys_exhausted"
        }
      });
    }

    const apiKey = keyObj.fullKey;
    const isGemini = keyObj.provider === 'gemini' || apiKey.startsWith('AIza');

    try {
      let targetUrl = '';
      let requestBody: any = req.body;
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };

      if (isGemini) {
        let rawModel = req.body.model || 'gemini-2.0-flash';
        // Normalize model name for Gemini endpoint
        if (rawModel.includes('/')) {
          rawModel = rawModel.split('/')[1];
        }
        if (!rawModel.startsWith('gemini-')) {
          rawModel = 'gemini-2.0-flash';
        }

        targetUrl = `https://generativelanguage.googleapis.com/v1beta/models/${rawModel}:generateContent?key=${apiKey}`;

        // Convert OpenAI messages format to Gemini contents format
        const messages = req.body.messages || [];
        const contents = messages
          .filter((m: any) => m.role !== 'system')
          .map((m: any) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: typeof m.content === 'string' ? m.content : JSON.stringify(m.content) }]
          }));

        const systemMsg = messages.find((m: any) => m.role === 'system');

        requestBody = {
          contents: contents.length > 0 ? contents : [{ role: 'user', parts: [{ text: 'Hello' }] }],
          ...(systemMsg ? { systemInstruction: { parts: [{ text: systemMsg.content }] } } : {}),
          ...(req.body.temperature !== undefined ? { generationConfig: { temperature: req.body.temperature } } : {})
        };
      } else {
        // OpenRouter or OpenAI compatible
        targetUrl = 'https://openrouter.ai/api/v1/chat/completions';
        headers['Authorization'] = `Bearer ${apiKey}`;
        
        if (keyObj.provider === 'groq') {
          targetUrl = 'https://api.groq.com/openai/v1/chat/completions';
        } else if (keyObj.provider === 'openai') {
          targetUrl = 'https://api.openai.com/v1/chat/completions';
        }
      }

      const startTime = Date.now();
      const response = await axios.post(targetUrl, requestBody, { headers, timeout: 45000 });
      const latencyMs = Date.now() - startTime;

      keyObj.useCount++;
      keyObj.lastUsedAt = new Date().toISOString();
      totalRequestsHandled++;

      // Check if useCount reached max limit
      if (keyObj.useCount >= (keyObj.maxRequests || maxRequestsPerKey)) {
        console.log(`Key ${keyObj.key} reached its quota limit of ${keyObj.maxRequests}.`);
      }
      saveData();

      let responseData = response.data;

      // If Gemini response, convert back to OpenAI completion format
      if (isGemini && response.data?.candidates) {
        const candidate = response.data.candidates[0];
        const textResult = candidate?.content?.parts?.map((p: any) => p.text).join('\n') || '';

        responseData = {
          id: 'chatcmpl-' + Math.random().toString(36).substring(2, 12),
          object: 'chat.completion',
          created: Math.floor(Date.now() / 1000),
          model: req.body.model || 'gemini-2.0-flash',
          choices: [
            {
              index: 0,
              message: {
                role: 'assistant',
                content: textResult
              },
              finish_reason: candidate?.finishReason?.toLowerCase() || 'stop'
            }
          ],
          usage: {
            prompt_tokens: response.data.usageMetadata?.promptTokenCount || 0,
            completion_tokens: response.data.usageMetadata?.candidatesTokenCount || 0,
            total_tokens: response.data.usageMetadata?.totalTokenCount || 0
          },
          _proxy_meta: {
            rotatedKey: keyObj.key,
            provider: keyObj.provider,
            latencyMs,
            useCount: keyObj.useCount
          }
        };
      } else if (typeof responseData === 'object' && responseData !== null) {
        responseData._proxy_meta = {
          rotatedKey: keyObj.key,
          provider: keyObj.provider,
          latencyMs,
          useCount: keyObj.useCount
        };
      }

      return res.json(responseData);

    } catch (error: any) {
      const status = error.response ? error.response.status : 500;
      const errorMsg = error.response?.data?.error?.message || error.message || 'Error occurred';

      console.warn(`Key ${keyObj.key} failed with status ${status}: ${errorMsg}`);

      // Deactivate key on auth / rate limit / quota errors
      if ([401, 402, 403, 429].includes(status) || errorMsg.includes('quota') || errorMsg.includes('API key')) {
        keyObj.active = false;
        keyObj.lastError = `[Status ${status}] ${errorMsg.substring(0, 80)}`;
        currentKeyIndex = (currentKeyIndex + 1) % keyStatuses.length;
        saveData();
        attempts++;
      } else {
        // Return non-key-auth errors directly
        return res.status(status).json(error.response ? error.response.data : { error: { message: errorMsg } });
      }
    }
  }

  return res.status(500).json({
    error: {
      message: "فشلت جميع محاولات الاتصال عبر جميع مفاتيح API المتاحة.",
      type: "all_attempts_failed"
    }
  });
});

// Setup Vite Development Server or Static Serving
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Smart AI Key Rotator Proxy Server listening on http://0.0.0.0:${PORT}`);
  });
}

start();
