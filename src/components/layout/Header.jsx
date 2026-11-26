import React, { useState, useEffect } from 'react';
import { Flame, LogOut, ChevronDown } from 'lucide-react';
import RoleNavSwitcher, { getActiveRoleLabel } from './RoleNavSwitcher';
import { useTranslation } from '../../context/LanguageContext';

export default function Header({ onLogout, session }) {
  const { t, language, formatDate } = useTranslation();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const activeRoleLabel = getActiveRoleLabel(session?.role);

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
        {/* Date and Time */}
        <div className="text-right hidden sm:block border-r border-orange-500/20 pr-4">
          <p className="text-xs md:text-sm font-bold tracking-wider text-orange-100 font-mono">
            {currentTime.toLocaleTimeString(language, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
          </p>
          <p className="text-[10px] text-orange-300/60 font-medium">
            {currentTime.toLocaleDateString(language, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
        </div>

        {/* User Profile & Role Switcher Popover Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsProfileOpen((prev) => !prev)}
            className="flex items-center gap-2 bg-orange-500/10 hover:bg-orange-500/20 p-1 pr-3 rounded-full border border-orange-500/20 transition cursor-pointer"
            title="Profile & Role Switcher"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-500 via-orange-500 to-rose-600 flex items-center justify-center font-bold text-[11px] text-white shadow-md shadow-orange-500/30">
              {session?.username ? session.username.slice(0, 2).toUpperCase() : 'PL'}
            </div>
            <div className="text-left leading-tight hidden md:block">
              <p className="text-xs font-semibold text-orange-100">{session?.name || session?.username || 'Staff Officer'}</p>
              <p className="text-[9px] text-amber-400 font-medium">
                {activeRoleLabel}
              </p>
            </div>
            <ChevronDown size={12} className={`text-orange-300/70 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Profile Popover with Embedded Role Switcher and Sign Out */}
          {isProfileOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsProfileOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-slate-950/95 border border-white/15 p-2.5 shadow-2xl backdrop-blur-2xl z-50 animate-in fade-in zoom-in-95 duration-150 space-y-2">
                {/* Profile Header Card */}
                <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/5 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{session?.name || 'Pastor Lead'}</p>
                    <p className="text-[10px] text-slate-400 truncate">{session?.email || session?.username || 'pastor.lead'}</p>
                  </div>
                  <span className="shrink-0 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[9px] font-bold border border-amber-500/30">
                    {activeRoleLabel}
                  </span>
                </div>

                {/* Embedded Role Switcher */}
                <RoleNavSwitcher session={session} variant="dropdown" onClose={() => setIsProfileOpen(false)} />

                {/* Sign Out Button */}
                <div className="pt-1.5 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileOpen(false);
                      onLogout();
                    }}
                    title={t('auth.signOut')}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-rose-400 hover:text-rose-300 hover:bg-rose-500/15 border border-transparent hover:border-rose-500/20 transition cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <LogOut size={14} />
                      <span>{t('auth.signOut') || 'Sign Out'}</span>
                    </span>
                    <span className="text-[10px] text-rose-400/60 font-mono">End Session</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

    </header>
  );
}
