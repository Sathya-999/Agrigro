import React, { useState, useEffect, useRef } from 'react';
import { createAgroChat } from '../services/geminiService';
import { AnalysisResult, ChatMessage, Language } from '../types';
import { Chat } from "@google/genai";

interface ChatbotProps {
  context: AnalysisResult | null;
  language: Language;
}

export const Chatbot: React.FC<ChatbotProps> = ({ context, language }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatSessionRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const contextRef = useRef<AnalysisResult | null>(null);
  const langRef = useRef<Language>(language);

  // Initial greeting
  useEffect(() => {
    const greeting = language === 'te' 
        ? 'నమస్కారం! నేను ఆగ్రోబాట్. మీ పంటలు లేదా వ్యవసాయం గురించి నన్ను ఏమైనా అడగండి!'
        : 'Hi! I\'m AgroBot. Ask me anything about your plants or farming!';
    setMessages([{ id: 'init', role: 'model', text: greeting }]);
  }, [language]); // Reset if language changes? maybe not, just update context

  useEffect(() => {
    // Re-initialize chat if context or language changes drastically
    if (context !== contextRef.current || language !== langRef.current) {
        chatSessionRef.current = createAgroChat(context || undefined, language);
        contextRef.current = context;
        langRef.current = language;

        if (context) {
            const followUp = language === 'te'
                ? `నేను చూస్తున్నాను, మీ మొక్క ${context.plantName} కు ${context.diseaseName || 'సమస్య'} ఉందని నిర్ధారించబడింది. చికిత్స గురించి మీకు ఎలా సహాయపడగలను?`
                : `I see you've diagnosed ${context.plantName} with ${context.diseaseName || 'an issue'}. How can I assist you with the treatment?`;
            
            setMessages(prev => [
                ...prev, 
                { 
                    id: Date.now().toString(), 
                    role: 'model', 
                    text: followUp
                }
            ]);
            setIsOpen(true);
        }
    } else if (!chatSessionRef.current) {
        chatSessionRef.current = createAgroChat(undefined, language);
    }
  }, [context, language]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || !chatSessionRef.current || isTyping) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await chatSessionRef.current.sendMessage({ message: userMsg.text });
      const text = response.text || (language === 'te' ? "క్షమించండి, నాకు అర్థం కాలేదు." : "I'm not sure how to answer that right now.");
      
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'model', text }]);
    } catch (error) {
      console.error("Chat error", error);
      const errMsg = language === 'te' ? "క్షమించండి, నెట్‌వర్క్ సమస్య ఉంది." : "Sorry, I'm having trouble connecting to the network.";
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'model', text: errMsg }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none">
      
      {/* Chat Window */}
      <div 
        className={`
          pointer-events-auto bg-white rounded-2xl shadow-2xl border border-green-100 w-80 sm:w-96 flex flex-col transition-all duration-300 origin-bottom-right overflow-hidden mb-4
          ${isOpen ? 'scale-100 opacity-100 translate-y-0 h-[500px]' : 'scale-90 opacity-0 translate-y-8 h-0'}
        `}
      >
        {/* Header */}
        <div className="bg-green-600 p-4 flex items-center justify-between text-white shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.001 6.001 0 00-5.304-7.658T6 6a6.001 6.001 0 00-4.696 9.092m10.696-6.842a6.001 6.001 0 015.304 7.658T18 18a6.001 6.001 0 01-4.696-9.092M12 5.25v.008v-.008z" />
              </svg>
            </div>
            <div>
              <h3 className="font-bold text-sm">AgroBot</h3>
              <p className="text-xs text-green-100">AI Assistant</p>
            </div>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="p-1 hover:bg-white/20 rounded-full transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
          {messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div 
                className={`
                  max-w-[80%] p-3 rounded-2xl text-sm shadow-sm
                  ${msg.role === 'user' 
                    ? 'bg-green-600 text-white rounded-br-none' 
                    : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'}
                `}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white border border-gray-100 p-3 rounded-2xl rounded-bl-none shadow-sm flex gap-1 items-center">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="p-3 bg-white border-t border-gray-100 shrink-0 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={language === 'te' ? "ప్రశ్న అడగండి..." : "Ask something..."}
            className="flex-1 bg-gray-100 border-transparent focus:bg-white focus:border-green-500 focus:ring-0 rounded-xl px-4 py-2 text-sm transition-all outline-none border"
          />
          <button 
            type="submit"
            disabled={!input.trim() || isTyping}
            className="p-2 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
            </svg>
          </button>
        </form>
      </div>

      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          pointer-events-auto w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all duration-300 hover:scale-110
          ${isOpen ? 'bg-gray-700 text-white rotate-90' : 'bg-green-600 text-white hover:bg-green-700'}
        `}
      >
        {isOpen ? (
           <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-7 h-7">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
          </svg>
        )}
      </button>

    </div>
  );
};