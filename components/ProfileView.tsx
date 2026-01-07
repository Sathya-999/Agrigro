import React from 'react';
import { HistoryItem, DiagnosisStatus, Language, TRANSLATIONS } from '../types';

interface ProfileViewProps {
  history: HistoryItem[];
  language: Language;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ history, language }) => {
  const t = TRANSLATIONS[language];
  const totalScans = history.length;
  const healthyCount = history.filter(h => h.status === DiagnosisStatus.HEALTHY).length;
  const diseasedCount = history.filter(h => h.status === DiagnosisStatus.DISEASED).length;

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
       {/* User Header */}
       <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 mb-8 flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center text-green-600 text-3xl font-bold shadow-inner">
             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12">
               <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
             </svg>
          </div>
          <div className="flex-1">
             <h2 className="text-2xl font-bold text-gray-900">{t.guestUser}</h2>
             <p className="text-gray-500">{t.memberStatus}</p>
          </div>
          <div className="px-6 py-2 bg-green-50 text-green-700 rounded-full text-sm font-semibold border border-green-100">
             Active
          </div>
       </div>

       {/* Stats Grid */}
       <h3 className="text-xl font-bold text-gray-900 mb-4 px-2">{t.yourStats}</h3>
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
             <div className="w-12 h-12 mb-3 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                   <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                </svg>
             </div>
             <p className="text-4xl font-bold text-gray-900 mb-1">{totalScans}</p>
             <p className="text-gray-500 text-sm">{t.totalScans}</p>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
             <div className="w-12 h-12 mb-3 rounded-full bg-green-50 text-green-600 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                   <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
                </svg>
             </div>
             <p className="text-4xl font-bold text-green-600 mb-1">{healthyCount}</p>
             <p className="text-gray-500 text-sm">{t.healthyPlants}</p>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
             <div className="w-12 h-12 mb-3 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                   <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.008v.008H12v-.008z" />
                </svg>
             </div>
             <p className="text-4xl font-bold text-red-600 mb-1">{diseasedCount}</p>
             <p className="text-gray-500 text-sm">{t.diseasedPlants}</p>
          </div>
       </div>
    </div>
  );
};
