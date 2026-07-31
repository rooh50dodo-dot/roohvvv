import React from 'react';
import { Stats } from '../types';
import { CheckCircle2, XCircle, Database, Activity, Sparkles, Cpu, Bot } from 'lucide-react';

interface StatsOverviewProps {
  stats: Stats;
  totalRequestsHandled: number;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ stats, totalRequestsHandled }) => {
  const byProv = stats.byProvider || {};

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4 mb-6">
      {/* Total Keys - Neon Yellow Border */}
      <div className="relative group rounded-xl sm:rounded-2xl bg-slate-900/95 border-2 border-yellow-400/80 p-3 sm:p-5 shadow-[0_0_20px_rgba(250,204,21,0.35)] transition-all hover:border-yellow-300 hover:shadow-[0_0_35px_rgba(250,204,21,0.5)] backdrop-blur-xl">
        <div className="flex items-center justify-between gap-1">
          <div>
            <p className="text-[10px] sm:text-xs font-black text-yellow-400 tracking-wider flex items-center gap-1">
              <span>إجمالي المفاتيح</span>
              <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-ping"></span>
            </p>
            <h3 className="text-xl sm:text-3xl font-black text-white mt-0.5 sm:mt-1 tracking-tight drop-shadow-[0_0_10px_rgba(255,255,255,0.4)]">{stats.total}</h3>
            <p className="text-[9px] sm:text-[11px] text-slate-300 mt-1 sm:mt-2 flex flex-wrap items-center gap-1 font-mono">
              <span className="text-yellow-300 font-bold">Gemini: {byProv.gemini || 0}</span>
              <span>•</span>
              <span className="text-cyan-300 font-bold">OR: {byProv.openrouter || 0}</span>
            </p>
          </div>
          <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-yellow-400/15 border-2 border-yellow-400 flex items-center justify-center text-yellow-300 shadow-[0_0_15px_rgba(250,204,21,0.4)] shrink-0">
            <Database className="w-4 h-4 sm:w-6 sm:h-6" />
          </div>
        </div>
        <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-yellow-400 via-rose-500 to-cyan-400 rounded-t-xl sm:rounded-t-2xl"></div>
      </div>

      {/* Active Keys - Neon Blue Border */}
      <div className="relative group rounded-xl sm:rounded-2xl bg-slate-900/95 border-2 border-cyan-400/80 p-3 sm:p-5 shadow-[0_0_20px_rgba(6,182,212,0.35)] transition-all hover:border-cyan-300 hover:shadow-[0_0_35px_rgba(6,182,212,0.5)] backdrop-blur-xl">
        <div className="flex items-center justify-between gap-1">
          <div>
            <p className="text-[10px] sm:text-xs font-black text-cyan-300 tracking-wider">نشطة (100%)</p>
            <h3 className="text-xl sm:text-3xl font-black text-cyan-400 mt-0.5 sm:mt-1 tracking-tight drop-shadow-[0_0_10px_rgba(6,182,212,0.6)]">{stats.active}</h3>
            <p className="text-[9px] sm:text-[11px] text-cyan-200 mt-1 sm:mt-2 flex items-center gap-1 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping"></span>
              <span>{stats.total > 0 ? Math.round((stats.active / stats.total) * 100) : 0}% جاهزة</span>
            </p>
          </div>
          <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-cyan-400/15 border-2 border-cyan-400 flex items-center justify-center text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.4)] shrink-0">
            <CheckCircle2 className="w-4 h-4 sm:w-6 sm:h-6" />
          </div>
        </div>
        <div className="absolute top-0 right-0 left-0 h-1 bg-cyan-400 rounded-t-xl sm:rounded-t-2xl"></div>
      </div>

      {/* Exhausted / Dead Keys - Neon Red Border */}
      <div className="relative group rounded-xl sm:rounded-2xl bg-slate-900/95 border-2 border-rose-500/80 p-3 sm:p-5 shadow-[0_0_20px_rgba(244,63,94,0.35)] transition-all hover:border-rose-400 hover:shadow-[0_0_35px_rgba(244,63,94,0.5)] backdrop-blur-xl">
        <div className="flex items-center justify-between gap-1">
          <div>
            <p className="text-[10px] sm:text-xs font-black text-rose-400 tracking-wider">منتهية / معطلة</p>
            <h3 className="text-xl sm:text-3xl font-black text-rose-400 mt-0.5 sm:mt-1 tracking-tight drop-shadow-[0_0_10px_rgba(244,63,94,0.6)]">{stats.dead}</h3>
            <p className="text-[9px] sm:text-[11px] text-rose-200 mt-1 sm:mt-2">
              {stats.dead > 0 ? 'تم تجاوزها' : 'لا توجد أخطاء'}
            </p>
          </div>
          <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-rose-500/15 border-2 border-rose-500 flex items-center justify-center text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.4)] shrink-0">
            <XCircle className="w-4 h-4 sm:w-6 sm:h-6" />
          </div>
        </div>
        <div className="absolute top-0 right-0 left-0 h-1 bg-rose-500 rounded-t-xl sm:rounded-t-2xl"></div>
      </div>

      {/* Total Requests Executed - Neon White/Yellow Border */}
      <div className="relative group rounded-xl sm:rounded-2xl bg-slate-900/95 border-2 border-white/80 p-3 sm:p-5 shadow-[0_0_20px_rgba(255,255,255,0.25)] transition-all hover:border-white hover:shadow-[0_0_35px_rgba(255,255,255,0.4)] backdrop-blur-xl">
        <div className="flex items-center justify-between gap-1">
          <div>
            <p className="text-[10px] sm:text-xs font-black text-white tracking-wider">الطلبات المنفذة</p>
            <h3 className="text-xl sm:text-3xl font-black text-yellow-400 mt-0.5 sm:mt-1 tracking-tight drop-shadow-[0_0_10px_rgba(250,204,21,0.6)]">{totalRequestsHandled}</h3>
            <p className="text-[9px] sm:text-[11px] text-slate-200 mt-1 sm:mt-2 flex items-center gap-1 font-bold">
              <Sparkles className="w-3 h-3 text-yellow-400 animate-pulse" />
              <span>تدوير مباشر</span>
            </p>
          </div>
          <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-white/10 border-2 border-white/80 flex items-center justify-center text-white shadow-[0_0_15px_rgba(255,255,255,0.3)] shrink-0">
            <Activity className="w-4 h-4 sm:w-6 sm:h-6" />
          </div>
        </div>
        <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-white via-yellow-400 to-rose-500 rounded-t-xl sm:rounded-t-2xl"></div>
      </div>
    </div>
  );
};

