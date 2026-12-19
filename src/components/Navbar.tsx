import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useT } from '../i18n/translations';
import { AppPage } from '../types';

export const Navbar: React.FC = () => {
  const { page, setPage, language, setLanguage, currentUser, logout } = useApp();
  const t = useT(language);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: AppPage; label: string }[] = [
    { id: 'home', label: t('navHome') },
    { id: 'about', label: t('navAbout') },
    { id: 'farming-guide', label: t('navGuide') },
    { id: 'marketplace', label: t('navMarketplace') },
    { id: 'contact', label: t('navContact') },
  ];

  const handleNav = (id: AppPage) => {
    setPage(id);
    setMobileOpen(false);
  };

  const dashPage: AppPage =
    currentUser?.role === 'buyer'
      ? 'buyer-dashboard'
      : currentUser?.role === 'admin'
      ? 'admin-dashboard'
      : 'farmer-dashboard';

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#174D32]/12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          onClick={() => handleNav('home')}
          className="text-xl font-bold tracking-tight text-[#174D32] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 rounded"
        >
          {t('brand')}
        </button>

        {/* Zone 2: 5 clean single-line text nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#526358]">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 transition-colors ${
                page === item.id
                  ? 'text-[#174D32] border-[#174D32] font-semibold'
                  : 'border-transparent hover:text-[#174D32]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Primary action */}
        <div className="hidden md:flex items-center shrink-0">
          {currentUser ? (
            <button
              onClick={() => handleNav(dashPage)}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#174D32] rounded-lg hover:bg-[#103824] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t('dashboard')}
            </button>
          ) : (
            <button
              onClick={() => handleNav('login')}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#174D32] rounded-lg hover:bg-[#103824] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t('login')} / {t('register')}
            </button>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle navigation menu"
          className="md:hidden p-2.5 text-[#174D32] rounded-lg hover:bg-[#F5F4EC] cursor-pointer"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-[#174D32]/15 px-4 pb-5 pt-2 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`block w-full text-left px-3 py-3 rounded-lg text-base font-medium cursor-pointer ${
                page === item.id
                  ? 'bg-[#EEF5E7] text-[#174D32] font-semibold'
                  : 'text-[#17281E] hover:bg-[#F5F4EC]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-3 border-t border-[#174D32]/10 flex items-center gap-2">
            <button
              onClick={() => setLanguage(language === 'en' ? 'te' : 'en')}
              className="px-4 py-3 text-sm font-medium rounded-lg bg-[#F5F4EC] text-[#174D32] cursor-pointer"
            >
              {language === 'en' ? 'తెలుగు' : 'English'}
            </button>
            {currentUser ? (
              <>
                <button
                  onClick={() => handleNav(dashPage)}
                  className="flex-1 py-3 text-sm font-semibold rounded-lg bg-[#174D32] text-white cursor-pointer"
                >
                  {t('dashboard')}
                </button>
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="px-4 py-3 text-sm font-medium rounded-lg text-[#526358] hover:bg-[#F5F4EC] cursor-pointer"
                >
                  {t('logout')}
                </button>
              </>
            ) : (
              <button
                onClick={() => handleNav('login')}
                className="flex-1 py-3 text-sm font-semibold rounded-lg bg-[#174D32] text-white cursor-pointer"
              >
                {t('login')} / {t('register')}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
