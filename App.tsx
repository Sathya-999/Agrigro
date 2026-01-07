import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { AnalysisResultView } from './components/AnalysisResult';
import { Chatbot } from './components/Chatbot';
import { HistoryView } from './components/HistoryView';
import { ProfileView } from './components/ProfileView';
import { analyzePlantImage } from './services/geminiService';
import { Database } from './services/database';
import { AnalysisResult, AppState, HistoryItem, TRANSLATIONS } from './types';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    image: null,
    isAnalyzing: false,
    result: null,
    error: null,
    view: 'home',
    language: 'en', // Default language
  });

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const t = TRANSLATIONS[state.language];

  // Load history on mount
  useEffect(() => {
    setHistory(Database.getAll());
  }, []);

  const handleImageSelected = async (base64Image: string) => {
    setState(prev => ({ 
      ...prev, 
      image: base64Image, 
      isAnalyzing: true, 
      error: null, 
      result: null,
      view: 'home' 
    }));
    
    try {
      const result = await analyzePlantImage(base64Image, state.language);
      
      // Save to database
      Database.save(result, base64Image);
      // Update local history state
      setHistory(Database.getAll());

      setState(prev => ({ ...prev, isAnalyzing: false, result }));
    } catch (error: any) {
      setState(prev => ({ ...prev, isAnalyzing: false, error: error.message || "An unexpected error occurred. Please try again." }));
    }
  };

  const handleReset = () => {
    setState(prev => ({
      ...prev,
      image: null,
      isAnalyzing: false,
      result: null,
      error: null,
    }));
  };

  const handleHistorySelect = (item: HistoryItem) => {
    setState(prev => ({
      ...prev,
      image: item.thumbnail,
      isAnalyzing: false,
      result: item,
      error: null,
      view: 'home',
    }));
  };

  const handleClearHistory = () => {
    if (window.confirm("Are you sure you want to clear your diagnosis history?")) {
      Database.clear();
      setHistory([]);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <Header 
        onHomeClick={() => setState(prev => ({ ...prev, view: 'home' }))}
        onHistoryClick={() => setState(prev => ({ ...prev, view: 'history' }))}
        onProfileClick={() => setState(prev => ({ ...prev, view: 'profile' }))}
        activeView={state.view}
        language={state.language}
        onLanguageChange={(lang) => setState(prev => ({ ...prev, language: lang }))}
      />
      
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-8 relative">
        
        {/* VIEW: HISTORY */}
        {state.view === 'history' && (
          <HistoryView 
            items={history} 
            onSelect={handleHistorySelect} 
            onClear={handleClearHistory} 
            language={state.language}
          />
        )}

        {/* VIEW: PROFILE */}
        {state.view === 'profile' && (
          <ProfileView 
            history={history}
            language={state.language}
          />
        )}

        {/* VIEW: HOME (Analyzer) */}
        {state.view === 'home' && (
          <>
            {/* Intro / Hero Section */}
            {!state.image && !state.isAnalyzing && (
              <div className="text-center mb-12 animate-fade-in-up">
                <span className="inline-block px-3 py-1 mb-4 text-xs font-semibold tracking-wider text-green-700 uppercase bg-green-100 rounded-full">
                  {t.appTitle}
                </span>
                <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight">
                  {t.introTitle} <br className="hidden md:block"/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-500">
                    {t.introSubtitle}
                  </span>
                </h1>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
                  {t.introDesc}
                </p>
              </div>
            )}

            {/* Error Message */}
            {state.error && (
              <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-100 flex items-center gap-3 text-red-700 max-w-2xl mx-auto animate-fade-in">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 shrink-0">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
                <p className="text-sm font-medium">{state.error}</p>
                <button onClick={handleReset} className="ml-auto text-sm underline hover:text-red-800">{t.tryAgain}</button>
              </div>
            )}

            {/* Upload Area */}
            {!state.image && !state.result && (
              <div className="max-w-xl mx-auto">
                <ImageUploader 
                  onImageSelected={handleImageSelected} 
                  disabled={state.isAnalyzing} 
                  language={state.language}
                />
                
                {/* Features Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-12">
                    <div className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm text-center">
                      <div className="w-10 h-10 mx-auto bg-green-50 rounded-full flex items-center justify-center text-green-600 mb-3">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                        </svg>
                      </div>
                      <h3 className="font-semibold text-gray-900 text-sm">{t.results}</h3>
                    </div>
                    <div className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm text-center">
                      <div className="w-10 h-10 mx-auto bg-blue-50 rounded-full flex items-center justify-center text-blue-600 mb-3">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                        </svg>
                      </div>
                      <h3 className="font-semibold text-gray-900 text-sm">{t.advice}</h3>
                    </div>
                    <div className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm text-center col-span-2 md:col-span-1">
                      <div className="w-10 h-10 mx-auto bg-purple-50 rounded-full flex items-center justify-center text-purple-600 mb-3">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
                        </svg>
                      </div>
                      <h3 className="font-semibold text-gray-900 text-sm">{t.accuracy}</h3>
                    </div>
                </div>
              </div>
            )}

            {/* Loading State */}
            {state.isAnalyzing && (
              <div className="max-w-xl mx-auto text-center py-12 animate-fade-in">
                <div className="relative w-24 h-24 mx-auto mb-6">
                  <div className="absolute inset-0 border-4 border-green-100 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-green-500 rounded-full border-t-transparent animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-green-600 animate-pulse">
                      <path fillRule="evenodd" d="M12.378 1.602a.75.75 0 00-.756 0 8.25 8.25 0 00-4.192 7.07V15.3l-.36.18a3.001 3.001 0 00-1.69 2.626v.077c0 .245.02.486.06.723a.375.375 0 00.37.313h12.38a.375.375 0 00.37-.313 4.493 4.493 0 00.06-.723v-.077a3.001 3.001 0 00-1.69-2.626l-.36-.18V8.672a8.25 8.25 0 00-4.192-7.07zM12 2.25a6.75 6.75 0 013.437 5.792v6.621a.75.75 0 00.336.635l.36.18a1.501 1.501 0 01.846 1.312v.077a2.996 2.996 0 01-.027.382H7.049a2.996 2.996 0 01-.027-.382v-.077a1.501 1.501 0 01.846-1.312l.36-.18a.75.75 0 00.336-.635V8.042A6.75 6.75 0 0112 2.25zM12 11.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0v-3.75a.75.75 0 01.75-.75z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <h2 className="text-xl font-bold text-gray-800 mb-2">{t.analyzing}</h2>
                <p className="text-gray-500">{t.analyzingDesc}</p>
              </div>
            )}

            {/* Results View */}
            {state.result && state.image && (
              <AnalysisResultView 
                result={state.result} 
                image={state.image} 
                onReset={handleReset} 
                language={state.language}
              />
            )}
          </>
        )}
      </main>
      
      {/* Floating Chatbot - Always available unless strictly hidden */}
      <Chatbot context={state.result} language={state.language} />

      <footer className="py-6 text-center text-gray-400 text-sm">
        <p>&copy; {new Date().getFullYear()} {t.appTitle}.</p>
      </footer>
    </div>
  );
};

export default App;