import { LogIn, LogOut } from 'lucide-react';
import type { AdminRole, PageTab } from '../types/futsal';

interface TopBarProps {
  activeTab: PageTab;
  onSelectTab: (tab: PageTab) => void;
  adminRole: AdminRole | null;
  onOpenLoginModal: () => void;
  onLogout: () => void;
}

const NAV_ITEMS: Array<{ id: PageTab; label: string }> = [
  { id: 'jadwal', label: 'Jadwal' },
  { id: 'klasemen', label: 'Klasemen' },
  { id: 'juara', label: 'Juara' },
];

const ADMIN_ROLE_LABELS: Record<AdminRole, string> = {
  senior: 'Admin Senior',
  junior: 'Admin Junior',
  super: 'Super Admin',
};

export function TopBar({
  activeTab,
  onSelectTab,
  adminRole,
  onOpenLoginModal,
  onLogout,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('jadwal')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-emerald-700 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600"
        >
          AFC - Futsal
        </button>

        {/* Zone 2: Clean single-line text navigation */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                  isActive
                    ? 'text-emerald-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-emerald-600 rounded-t-full"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Admin Login or Active Status + Logout */}
        <div className="flex items-center gap-3 shrink-0">
          {adminRole ? (
            <div className="flex items-center gap-3">
              <span className="text-xs sm:text-sm font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                {ADMIN_ROLE_LABELS[adminRole]}
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLoginModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>Login Admin</span>
            </button>
          )}
        </div>
      </div>

      {/* Compact Mobile Navigation Row */}
      <nav
        className="md:hidden border-t border-slate-100 px-3 flex items-center justify-around bg-white overflow-x-auto"
        aria-label="Navigasi mobile"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative py-2.5 px-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isActive ? 'text-emerald-700 font-semibold' : 'text-slate-600'
              }`}
            >
              {item.label}
              {isActive && (
                <span
                  className="absolute inset-x-1 bottom-0 h-0.5 bg-emerald-600"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
