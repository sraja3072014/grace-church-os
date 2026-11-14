import React, { useState, useEffect } from 'react';
import { Flame, LogOut } from 'lucide-react';
import RoleNavSwitcher from './RoleNavSwitcher';
import { useTranslation } from '../../context/LanguageContext';

export default function Header({ onLogout, session }) {
  const { t, language, formatDate } = useTranslation();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-16 classic-glass-header px-6 flex items-center justify-between gap-4 shrink-0 select-none z-10 w-full">
      
      {/* Brand Title */}
      <div className="shrink-0 flex items-center gap-3">
        <div className="flex flex-col">
          <h1 className="text-sm md:text-base font-black text-white tracking-wide flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse shadow-lg shadow-orange-500/80"></span>
            {t('dashboard.churchNetwork')}
          </h1>
          <p className="text-[10px] text-orange-200/60 font-medium">{t('dashboard.coreSystem')}</p>
        </div>
      </div>

      {/* Ticker Notice */}
      <div className="flex-1 max-w-xl mx-2 overflow-hidden rounded-full bg-black/30 border border-orange-500/20 px-4 py-1.5 flex items-center gap-3">
        <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-300 text-[10px] font-semibold flex items-center gap-1.5 border border-orange-500/30">
          <Flame size={12} className="text-orange-400" /> {t('dashboard.notice')}
        </span>
        <div className="w-full overflow-hidden whitespace-nowrap">
          <p className="inline-block animate-marquee text-xs text-orange-100/80 tracking-wide font-normal">
            {t('dashboard.tickerMessage')}
          </p>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3 shrink-0">
        {/* Interactive RBAC Role Switcher */}
        <RoleNavSwitcher session={session} />

        {/* Date and Time */}
        <div className="text-right hidden sm:block border-r border-orange-500/20 pr-4">
          <p className="text-xs md:text-sm font-bold tracking-wider text-orange-100 font-mono">
            {currentTime.toLocaleTimeString(language, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
          </p>
          <p className="text-[10px] text-orange-300/60 font-medium">
            {currentTime.toLocaleDateString(language, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
        </div>

        {/* User Avatar Card */}
        <div className="flex items-center gap-2 bg-orange-500/10 p-1 pr-3 rounded-full border border-orange-500/20">
          <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-500 via-orange-500 to-rose-600 flex items-center justify-center font-bold text-[11px] text-white shadow-md shadow-orange-500/30">
            {session?.username ? session.username.slice(0, 2).toUpperCase() : 'AD'}
          </div>
          <div className="text-left leading-tight hidden md:block">
            <p className="text-xs font-semibold text-orange-100">{session?.username || 'System Admin'}</p>
            <p className="text-[9px] text-amber-400 font-medium">{session?.role || 'Active'}</p>
          </div>
        </div>

        {/* Sign Out */}
        <button
          type="button"
          onClick={onLogout}
          title={t('auth.signOut')}
          className="w-8 h-8 rounded-full bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/20 text-rose-400 hover:text-rose-300 flex items-center justify-center transition active:scale-90 cursor-pointer shadow-sm"
        >
          <LogOut size={14} />
        </button>
      </div>

    </header>
  );
}
