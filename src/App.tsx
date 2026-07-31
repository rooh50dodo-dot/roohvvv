import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ApiResponse, KeyStatus, Stats } from './types';
import { Navbar } from './components/Navbar';
import { MasterKeyBanner } from './components/MasterKeyBanner';
import { StatsOverview } from './components/StatsOverview';
import { KeyAddSection } from './components/KeyAddSection';
import { KeysTable } from './components/KeysTable';
import { ApiPlayground } from './components/ApiPlayground';
import { IntegrationDocs } from './components/IntegrationDocs';
import { SettingsModal } from './components/SettingsModal';
import { PinLockModal } from './components/PinLockModal';
import { Sparkles, ShieldCheck, Zap, Bot, Terminal, Activity } from 'lucide-react';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export function App() {
  const [activeTab, setActiveTab] = useState<'keys' | 'playground' | 'docs'>('keys');
  const [keys, setKeys] = useState<KeyStatus[]>([]);
  const [stats, setStats] = useState<Stats>({
    total: 0,
    active: 0,
    dead: 0,
    byProvider: {}
  });
  const [maxRequestsPerKey, setMaxRequestsPerKey] = useState<number>(100);
  const [totalRequestsHandled, setTotalRequestsHandled] = useState<number>(0);
  const [masterApiKey, setMasterApiKey] = useState<string>('');
  const [securityPin, setSecurityPin] = useState<string>('5030775');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('cyber_pin_authenticated') === 'true';
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [testingKeyId, setTestingKeyId] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  const fetchKeysData = async () => {
    try {
      setIsLoading(true);
      const resp = await axios.get<ApiResponse>('/api/keys');
      if (resp.data.success) {
        setKeys(resp.data.keys || []);
        setStats(resp.data.stats || { total: 0, active: 0, dead: 0, byProvider: {} });
        setMaxRequestsPerKey(resp.data.maxRequestsPerKey || 100);
        setTotalRequestsHandled(resp.data.totalRequestsHandled || 0);
        setMasterApiKey(resp.data.masterApiKey || '');
        if (resp.data.securityPin) {
          setSecurityPin(resp.data.securityPin);
        }
      }
    } catch (err) {
      console.error('Failed to fetch keys data:', err);
      showToast('تعذر الاتصال بالسيرفر وجلب بيانات المفاتيح', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchKeysData();
    const interval = setInterval(fetchKeysData, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleLock = () => {
    localStorage.removeItem('cyber_pin_authenticated');
    setIsAuthenticated(false);
    showToast('تم إقفال الواجهة وحمايتها برمز 5030775', 'info');
  };

  const handleToggleKey = async (id: string) => {
    try {
      const resp = await axios.post('/api/keys/toggle', { id });
      if (resp.data.success) {
        showToast(resp.data.key ? `تم تغيير حالة المفتاح` : 'تم تغيير الحالة', 'info');
        await fetchKeysData();
      }
    } catch (err) {
      showToast('حدث خطأ أثناء تغيير حالة المفتاح', 'error');
    }
  };

  const handleDeleteKey = async (id: string) => {
    if (!confirm('هل أنت تأكد من حذف هذا المفتاح نهائياً؟')) return;
    try {
      const resp = await axios.post('/api/keys/delete', { id });
      if (resp.data.success) {
        showToast(resp.data.message || 'تم حذف المفتاح بنجاح', 'success');
        await fetchKeysData();
      }
    } catch (err) {
      showToast('فشل حذف المفتاح', 'error');
    }
  };

  const handleTestKey = async (id: string) => {
    setTestingKeyId(id);
    try {
      const resp = await axios.post('/api/keys/test', { id });
      if (resp.data.success) {
        showToast(resp.data.message || 'المفتاح يعمل بكفاءة عالية!', 'success');
      } else {
        showToast(resp.data.message || 'فشل الاختبار للمفتاح', 'error');
      }
      await fetchKeysData();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'فشل اختبار المفتاح', 'error');
    } finally {
      setTestingKeyId(null);
    }
  };

  const handleAddKeys = async (text: string) => {
    try {
      setIsLoading(true);
      const resp = await axios.post('/api/keys/add', { text });
      if (resp.data.success) {
        showToast(resp.data.message || 'تمت إضافة المفاتيح بنجاح!', 'success');
        await fetchKeysData();
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'فشل إضافة المفاتيح', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearDeadKeys = async () => {
    if (!confirm('هل تريد حذف جميع المفاتيح المعطلة التي انتهى رصيدها؟')) return;
    try {
      const resp = await axios.post('/api/keys/clear-dead');
      if (resp.data.success) {
        showToast(resp.data.message || 'تم حذف المفاتيح المعطلة بنجاح', 'success');
        await fetchKeysData();
      }
    } catch (err) {
      showToast('حدث خطأ أثناء تنظيف المفاتيح المعطلة', 'error');
    }
  };

  const handleResetCounts = async () => {
    if (!confirm('هل تريد تنشيط جميع المفاتيح وإعادة ضبط عدادات الاستخدام لـ 0؟')) return;
    try {
      const resp = await axios.post('/api/keys/reset-counts');
      if (resp.data.success) {
        showToast(resp.data.message || 'تم إعادة ضبط وتنشيط جميع المفاتيح!', 'success');
        await fetchKeysData();
      }
    } catch (err) {
      showToast('حدث خطأ أثناء اعادة ضبط العدادات', 'error');
    }
  };

  const handleSaveSettings = async (newMaxReq: number) => {
    try {
      const resp = await axios.post('/api/settings', { maxRequests: newMaxReq });
      if (resp.data.success) {
        showToast(resp.data.message || 'تم حفظ الإعدادات بنجاح!', 'success');
        await fetchKeysData();
      }
    } catch (err) {
      showToast('فشل حفظ الإعدادات', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950 dir-rtl">
      {/* Security PIN Lock Overlay */}
      {!isAuthenticated && (
        <PinLockModal
          onUnlocked={() => setIsAuthenticated(true)}
          showToast={showToast}
        />
      )}

      {/* Background Cyber Glow Effects */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/20 via-slate-950 to-slate-950 pointer-events-none z-0"></div>
      <div className="fixed top-1/4 -right-48 w-96 h-96 bg-fuchsia-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="fixed bottom-10 left-10 w-96 h-96 bg-cyan-600/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Navigation Bar */}
        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onLock={handleLock}
          masterApiKey={masterApiKey}
          showToast={showToast}
        />

        {/* Main Content Area */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Universal Master Key Banner */}
          <MasterKeyBanner
            masterApiKey={masterApiKey}
            onRefreshMasterKey={fetchKeysData}
            showToast={showToast}
          />

          {activeTab === 'keys' && (
            <>
              {/* Stats Cards */}
              <StatsOverview
                stats={stats}
                totalRequestsHandled={totalRequestsHandled}
              />

              {/* Add Key Input */}
              <KeyAddSection
                onAddKeys={handleAddKeys}
                isLoading={isLoading}
              />

              {/* Keys Table */}
              <KeysTable
                keys={keys}
                onToggleKey={handleToggleKey}
                onDeleteKey={handleDeleteKey}
                onTestKey={handleTestKey}
                onClearDeadKeys={handleClearDeadKeys}
                onResetCounts={handleResetCounts}
                onRefresh={fetchKeysData}
                testingKeyId={testingKeyId}
                isLoading={isLoading}
              />
            </>
          )}

          {activeTab === 'playground' && (
            <ApiPlayground masterApiKey={masterApiKey} />
          )}

          {activeTab === 'docs' && (
            <IntegrationDocs masterApiKey={masterApiKey} />
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-900 bg-slate-950/80 py-6 text-center text-xs text-slate-500 relative z-10">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span>Cyber AI Studio Key Rotator Proxy Engine • محمي برمز 5030775</span>
            </p>
            <p className="text-slate-500 font-mono">
              تحديد تلقائي ومزامنة مع Firebase ومفتاح موحد شغال 100%
            </p>
          </div>
        </footer>
      </div>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        maxRequestsPerKey={maxRequestsPerKey}
        masterApiKey={masterApiKey}
        securityPin={securityPin}
        keys={keys}
        onSaveSettings={handleSaveSettings}
        onRefreshMasterKey={fetchKeysData}
        showToast={showToast}
      />

      {/* Cyber Toast Notifications Container */}
      <div className="fixed bottom-5 left-5 z-50 flex flex-col gap-2 max-w-sm w-full">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`p-3.5 rounded-xl border text-xs font-bold shadow-2xl backdrop-blur-md flex items-center justify-between transition-all animate-bounceIn ${
              toast.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                : toast.type === 'error'
                ? 'bg-rose-950/90 border-rose-500/50 text-rose-200 shadow-[0_0_15px_rgba(244,63,94,0.3)]'
                : 'bg-cyan-950/90 border-cyan-500/50 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.3)]'
            }`}
          >
            <span className="leading-snug">{toast.message}</span>
            <button
              onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
              className="opacity-70 hover:opacity-100 mr-2 text-white"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;

