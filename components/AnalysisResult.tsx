import React from 'react';
import { AnalysisResult, DiagnosisStatus, Language, TRANSLATIONS } from '../types';

interface AnalysisResultProps {
  result: AnalysisResult;
  onReset: () => void;
  image: string;
  language: Language;
}

export const AnalysisResultView: React.FC<AnalysisResultProps> = ({ result, onReset, image, language }) => {
  const t = TRANSLATIONS[language];

  const getStatusColor = (status: DiagnosisStatus) => {
    switch (status) {
      case DiagnosisStatus.HEALTHY: return 'bg-green-100 text-green-800 border-green-200';
      case DiagnosisStatus.DISEASED: return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  // Map backend status to localized string
  const localizedStatus = {
    [DiagnosisStatus.HEALTHY]: t.healthy,
    [DiagnosisStatus.DISEASED]: t.diseased,
    [DiagnosisStatus.UNKNOWN]: t.unknown
  }[result.status];

  return (
    <div className="w-full max-w-4xl mx-auto animate-fade-in">
      {/* Overview Card */}
      <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 mb-6">
        <div className="md:flex">
          <div className="md:w-1/3 h-64 md:h-auto relative">
            <img src={image} alt="Analyzed Plant" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent md:hidden"></div>
          </div>
          <div className="p-6 md:p-8 md:w-2/3">
            <div className="flex items-center justify-between mb-4">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${getStatusColor(result.status)}`}>
                {localizedStatus}
              </span>
              <span className="text-sm text-gray-500 font-medium">
                {Math.round(result.confidence * 100)}% {t.confidence}
              </span>
            </div>
            
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              {result.plantName}
            </h2>
            {result.diseaseName && (
               <h3 className="text-xl font-semibold text-red-600 mb-3">
                 {result.diseaseName}
               </h3>
            )}
            
            <p className="text-gray-600 leading-relaxed mb-6">
              {result.description}
            </p>

            {/* Symptoms Tags */}
            {result.symptoms && result.symptoms.length > 0 && (
              <div className="mb-6">
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{t.symptoms}</h4>
                <div className="flex flex-wrap gap-2">
                  {result.symptoms.map((symptom, idx) => (
                    <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-600 text-sm rounded-md border border-gray-200">
                      {symptom}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Treatments Section */}
        {result.status === DiagnosisStatus.DISEASED && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-900">{t.treatment}</h3>
            </div>
            <div className="space-y-4">
              {result.treatments.map((item, idx) => (
                <div key={idx} className="flex gap-4 p-4 rounded-xl bg-blue-50/50 border border-blue-100">
                   <div className="shrink-0 w-8 h-8 flex items-center justify-center bg-blue-100 text-blue-600 rounded-full text-sm font-bold">
                     {idx + 1}
                   </div>
                   <div>
                     <span className="block text-xs font-bold text-blue-500 uppercase mb-1">{item.type}</span>
                     <p className="text-gray-700 text-sm">{item.instruction}</p>
                   </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Preventative Measures Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
           <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-900">{t.prevention}</h3>
            </div>
             <ul className="space-y-3">
              {result.preventativeMeasures.map((measure, idx) => (
                <li key={idx} className="flex gap-3 text-gray-700 text-sm">
                  <svg className="w-5 h-5 text-emerald-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {measure}
                </li>
              ))}
            </ul>
        </div>
      </div>

      {/* Action Bar */}
      <div className="mt-8 flex justify-center">
        <button
          onClick={onReset}
          className="flex items-center gap-2 px-6 py-3 bg-gray-900 hover:bg-black text-white rounded-full font-medium transition-colors shadow-lg shadow-gray-200"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
             <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
          </svg>
          {t.scanAnother}
        </button>
      </div>
    </div>
  );
};