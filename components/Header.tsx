import React from 'react';
import { Language, TRANSLATIONS } from '../types';

interface HeaderProps {
  onHistoryClick: () => void;
  onHomeClick: () => void;
  onProfileClick: () => void;
  activeView: 'home' | 'history' | 'profile';
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

export const Header: React.FC<HeaderProps> = ({ onHistoryClick, onHomeClick, onProfileClick, activeView, language, onLanguageChange }) => {
  const t = TRANSLATIONS[language];

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-green-100 shadow-sm transition-all duration-300">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <button onClick={onHomeClick} className="flex items-center gap-2 group focus:outline-none">
          <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center text-white font-bold group-hover:bg-green-700 transition-colors shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 3v1.5M4.5 8.25H3m18 0h-1.5M4.5 12h1.5m-1.5 3.75H3m18 0h-1.5M8.25 19.5V21M12 3v1.5m0 15V21m3.75-18v1.5m0 15V21m-9-1.5h10.5a2.25 2.25 0 002.25-2.25V6.75a2.25 2.25 0 00-2.25-2.25H6.75A2.25 2.25 0 004.5 6.75v10.5a2.25 2.25 0 002.25 2.25zm.75-12h9v9h-9v-9z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-gray-800 tracking-tight hidden xs:block">{t.appTitle}</h1>
        </button>
        
        <div className="flex items-center gap-2 md:gap-4">
           {/* Language Toggle */}
          <button 
            onClick={() => onLanguageChange(language === 'en' ? 'te' : 'en')}
            className="px-3 py-1.5 rounded-full text-xs font-bold bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-colors"
          >
            {language === 'en' ? 'తెలుగు' : 'English'}
          </button>

          <nav className="flex items-center gap-1 md:gap-2 border-l border-gray-200 pl-2 md:pl-4">
            <button 
              onClick={onHomeClick}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${activeView === 'home' ? 'text-green-700 bg-green-50' : 'text-gray-500 hover:text-green-600 hover:bg-gray-50'}`}
            >
              {t.scan}
            </button>
            <button 
              onClick={onHistoryClick}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${activeView === 'history' ? 'text-green-700 bg-green-50' : 'text-gray-500 hover:text-green-600 hover:bg-gray-50'}`}
            >
              {t.history}
            </button>
            <button 
              onClick={onProfileClick}
              className={`p-2 rounded-full transition-all ${activeView === 'profile' ? 'text-green-700 bg-green-50 ring-2 ring-green-100' : 'text-gray-400 hover:text-green-600 hover:bg-gray-50'}`}
              aria-label={t.profile}
            >
               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                  <path fillRule="evenodd" d="M18.685 19.097A9.723 9.723 0 0021.75 12c0-5.385-4.365-9.75-9.75-9.75S2.25 6.615 2.25 12a9.723 9.723 0 003.065 7.097A9.716 9.716 0 0012 21.75a9.716 9.716 0 006.685-2.653zm-12.54-1.285A7.486 7.486 0 0112 15a7.486 7.486 0 015.855 2.812A8.224 8.224 0 0112 20.25a8.224 8.224 0 01-5.855-2.438zM15.75 9a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" clipRule="evenodd" />
                </svg>
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};
