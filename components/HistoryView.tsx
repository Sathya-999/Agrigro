import React from 'react';
import { HistoryItem, DiagnosisStatus, Language, TRANSLATIONS } from '../types';

interface HistoryViewProps {
  items: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
  language: Language;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ items, onSelect, onClear, language }) => {
  const t = TRANSLATIONS[language];

  const getStatusColor = (status: DiagnosisStatus) => {
    switch (status) {
      case DiagnosisStatus.HEALTHY: return 'bg-green-100 text-green-800';
      case DiagnosisStatus.DISEASED: return 'bg-red-100 text-red-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">{t.noHistory}</h3>
        <p className="text-gray-500 max-w-sm mx-auto">
          {t.noHistoryDesc}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">{t.history}</h2>
        <button 
          onClick={onClear}
          className="text-sm text-red-500 hover:text-red-700 font-medium px-3 py-1 rounded-lg hover:bg-red-50 transition-colors"
        >
          {t.clearHistory}
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => (
          <div 
            key={item.id}
            onClick={() => onSelect(item)}
            className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer hover:shadow-md transition-shadow group"
          >
            <div className="h-48 overflow-hidden relative">
              <img src={item.thumbnail} alt={item.plantName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute top-2 right-2">
                 <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase tracking-wide border border-white/50 backdrop-blur-sm ${getStatusColor(item.status)}`}>
                  {item.status === 'UNKNOWN' ? t.unknown : (item.status === 'HEALTHY' ? t.healthy : t.diseased)}
                </span>
              </div>
            </div>
            <div className="p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-bold text-gray-900 line-clamp-1">{item.plantName}</h3>
                  <p className="text-xs text-gray-500">{new Date(item.timestamp).toLocaleDateString()}</p>
                </div>
                {item.diseaseName && (
                  <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded">
                    {item.diseaseName}
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-600 line-clamp-2">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};