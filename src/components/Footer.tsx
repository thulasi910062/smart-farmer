import React from 'react';
import { useApp } from '../context/AppContext';
import { useT } from '../i18n/translations';

export const Footer: React.FC = () => {
  const { setPage, language, setLanguage, setAuthPresetRole } = useApp();
  const t = useT(language);

  return (
    <footer className="bg-[#174D32] text-[#F5F4EC] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2 space-y-4">
          <div className="text-2xl font-bold tracking-tight text-white">{t('brand')}</div>
          <p className="text-sm text-[#F5F4EC]/85 max-w-md leading-relaxed">
            {t('tagline')} — {t('heroSubtitle')}
          </p>
          <div className="flex items-center gap-2 pt-2">
            <span className="text-xs text-[#F5F4EC]/75">Language:</span>
            <div className="inline-flex bg-[#103824] p-1 rounded-lg">
              <button
                onClick={() => setLanguage('en')}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                  language === 'en' ? 'bg-white text-[#174D32]' : 'text-[#F5F4EC]/80 hover:text-white'
                }`}
              >
                English
              </button>
              <button
                onClick={() => setLanguage('te')}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                  language === 'te' ? 'bg-white text-[#174D32]' : 'text-[#F5F4EC]/80 hover:text-white'
                }`}
              >
                తెలుగు
              </button>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white mb-4">Platform</h4>
          <ul className="space-y-2.5 text-sm text-[#F5F4EC]/80">
            <li>
              <button onClick={() => setPage('home')} className="hover:text-white cursor-pointer">
                {t('navHome')}
              </button>
            </li>
            <li>
              <button onClick={() => setPage('farming-guide')} className="hover:text-white cursor-pointer">
                {t('navGuide')}
              </button>
            </li>
            <li>
              <button onClick={() => setPage('marketplace')} className="hover:text-white cursor-pointer">
                {t('navMarketplace')}
              </button>
            </li>
            <li>
              <button onClick={() => setPage('about')} className="hover:text-white cursor-pointer">
                {t('navAbout')}
              </button>
            </li>
            <li>
              <button onClick={() => setPage('contact')} className="hover:text-white cursor-pointer">
                {t('navContact')}
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white mb-4">Accounts</h4>
          <ul className="space-y-2.5 text-sm text-[#F5F4EC]/80">
            <li>
              <button
                onClick={() => {
                  setAuthPresetRole('farmer');
                  setPage('register');
                }}
                className="hover:text-white cursor-pointer"
              >
                Farmer Registration
              </button>
            </li>
            <li>
              <button
                onClick={() => {
                  setAuthPresetRole('buyer');
                  setPage('register');
                }}
                className="hover:text-white cursor-pointer"
              >
                Buyer Registration
              </button>
            </li>
            <li>
              <button
                onClick={() => {
                  setAuthPresetRole('admin');
                  setPage('login');
                }}
                className="hover:text-white cursor-pointer"
              >
                Admin Sign In
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs text-[#F5F4EC]/75">
          <span>© 2026 Smart Farmer. {t('tagline')}</span>
          <span className="max-w-xl sm:text-right">{t('disclaimerShort')}</span>
        </div>
      </div>
    </footer>
  );
};
