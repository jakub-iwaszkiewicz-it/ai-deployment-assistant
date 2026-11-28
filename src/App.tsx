import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, Trash2, Sun, Moon, CheckCircle, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type Message = { id: string; role: 'user' | 'model'; text: string };
const greeting: Message = { id: 'welcome', role: 'model', text: 'Tryb demonstracyjny. Używaj wyłącznie fikcyjnych danych. Jak masz na imię?' };
const entry = (role: Message['role'], text: string): Message => ({ id: crypto.randomUUID(), role, text });
export default function App() {
  const [messages, setMessages] = useState<Message[]>([greeting]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [isDark, setIsDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const currentStep = answers.length;
  useEffect(() => { document.documentElement.classList.toggle('dark', isDark); }, [isDark]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isLoading]);
  const handleReset = () => {
    if (isLoading) return;
    setMessages([greeting]); setAnswers([]); setInputValue(''); setCompleted(false);
  };
  const request = async (endpoint: string, body: object) => {
    const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
    const data = await response.json();
    if (!response.ok) throw new Error(typeof data.error === 'string' ? data.error : 'Błąd połączenia.');
    return data;
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading || currentStep >= 6) return;
    const message = inputValue.trim(); setInputValue(''); setIsLoading(true);
    setMessages(prev => [...prev, entry('user', message)]);
    try {
      const data = await request('/api/chat', { answers, message });
      if (!Array.isArray(data.answers) || data.answers.length !== currentStep + 1 || typeof data.text !== 'string') throw new Error('Nieprawidłowa odpowiedź serwera.');
      setAnswers(data.answers); setMessages(prev => [...prev, entry('model', data.text)]);
    } catch (err) { setMessages(prev => [...prev, entry('model', err instanceof Error ? err.message : 'Błąd połączenia.')]); }
    finally { setIsLoading(false); }
  };
  const handleConfirm = async () => {
    if (isLoading || completed || currentStep !== 6) return;
    setIsLoading(true);
    try {
      const data = await request('/api/confirm', { answers, confirm: true });
      if (data.simulated !== true || data.delivered !== false) throw new Error('Niepotwierdzona symulacja.');
      setCompleted(true); setMessages(prev => [...prev, entry('model', data.text)]);
    } catch (err) { setMessages(prev => [...prev, entry('model', err instanceof Error ? err.message : 'Błąd połączenia.')]); }
    finally { setIsLoading(false); }
  };
  const handleAdvice = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try { const data = await request('/api/advice', {}); setMessages(prev => [...prev, entry('model', `Porada (${data.source}): ${data.text}`)]); }
    catch (err) { setMessages(prev => [...prev, entry('model', err instanceof Error ? err.message : 'Błąd połączenia.')]); }
    finally { setIsLoading(false); }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-[#0a0a0a] text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300 relative overflow-hidden">
      <div className="absolute inset-0 bg-noise pointer-events-none z-0"></div>
      
      {/* Glowing orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-400/20 dark:bg-blue-600/10 blur-[100px] pointer-events-none z-0"></div>
      <div className="absolute top-[20%] right-[-10%] w-[30%] h-[30%] rounded-full bg-purple-400/20 dark:bg-purple-600/10 blur-[100px] pointer-events-none z-0"></div>

      <header className="fixed w-full top-0 bg-white/70 dark:bg-[#0a0a0a]/70 backdrop-blur-2xl border-b border-slate-200/50 dark:border-white/5 px-6 py-4 z-20 transition-colors duration-300">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 dark:from-white dark:to-slate-200 shadow-sm text-white dark:text-black">
              <Bot className="w-5 h-5 flex-shrink-0" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-[17px] font-semibold tracking-tight text-slate-900 dark:text-white leading-tight">JAKEN</h1>
              <p className="text-[13px] text-slate-500 dark:text-slate-400 font-medium tracking-wide">AI Deployment Assistant</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsDark(!isDark)}
              className="w-9 h-9 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors rounded-full hover:bg-black/5 dark:hover:bg-white/5"
              aria-label="Zmień motyw"
              title="Zmień motyw"
            >
              {isDark ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
            </button>
            <button
              onClick={handleReset}
              disabled={isLoading}
              className="w-9 h-9 flex items-center justify-center text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 transition-colors rounded-full hover:bg-black/5 dark:hover:bg-white/5"
              aria-label="Resetuj rozmowę"
              title="Resetuj rozmowę"
            >
              <Trash2 className="w-[18px] h-[18px]" />
            </button>
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/5 dark:bg-white/5 ml-2 border border-black/5 dark:border-white/5">
              <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse"></div>
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">DEMO</span>
            </div>
          </div>
        </div>
        <div className="max-w-3xl mx-auto mt-4">
          <div className="flex justify-between text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 font-semibold">
            <span>Postęp kwalifikacji</span>
            <span>{currentStep} / 6 kroków</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-white/5 rounded-full h-1 overflow-hidden flex">
            <motion.div
              className="bg-slate-900 dark:bg-white h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${(currentStep / 6) * 100}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 pt-32 pb-32 sm:px-6 flex flex-col justify-end z-10 relative">
        <div className="flex flex-col space-y-8 pb-2">
          {messages.length === 0 && !isLoading && (
            <div className="flex-1 flex items-center justify-center min-h-[40vh]">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="text-center p-8 max-w-md"
              >
                <div className="w-16 h-16 rounded-2xl bg-white dark:bg-[#111] shadow-lg shadow-black/5 border border-slate-200/50 dark:border-white/5 flex items-center justify-center mx-auto mb-6">
                   <Bot className="w-8 h-8 text-slate-900 dark:text-white opacity-80" />
                </div>
                <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white mb-3">Rozpocznij proces</h2>
                <p className="text-slate-500 dark:text-slate-400 text-[15px] max-w-[280px] mx-auto leading-relaxed">
                   Nasz asystent ds. wdrożeń przeprowadzi z Tobą krótką rozmowę, aby poznać Twoje potrzeby.
                </p>
              </motion.div>
            </div>
          )}

          <AnimatePresence initial={false}>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.4, type: "spring", stiffness: 400, damping: 30 }}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex flex-col max-w-[90%] sm:max-w-lg group`}>
                   {message.role === 'model' && (
                     <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 ml-1 mb-1.5 tracking-wide uppercase">
                       Asystent
                     </span>
                   )}
                  <div 
                    className={`px-5 py-4 text-[15px] font-medium leading-[1.6] tracking-[-0.01em] shadow-sm transform-gpu ${
                      message.role === 'user'
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-3xl rounded-br-sm'
                        : 'bg-white/80 dark:bg-[#111]/80 backdrop-blur-md text-slate-700 dark:text-slate-300 border border-slate-200/50 dark:border-white/5 rounded-3xl rounded-bl-sm shadow-[0_4px_24px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.4)] transition-colors'
                    }`}
                  >
                    {message.role === 'model' && message.text === '' ? (
                      <div className="flex items-center gap-1.5 h-5 px-1 py-1">
                         <motion.div className="w-1.5 h-1.5 bg-slate-400 dark:bg-slate-500 rounded-full" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut', delay: 0 }} />
                         <motion.div className="w-1.5 h-1.5 bg-slate-400 dark:bg-slate-500 rounded-full" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }} />
                         <motion.div className="w-1.5 h-1.5 bg-slate-400 dark:bg-slate-500 rounded-full" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }} />
                      </div>
                    ) : (
                      <span className="whitespace-pre-wrap">{message.text}</span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
            
            {isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-start"
              >
                <div className="flex flex-col max-w-[90%] sm:max-w-lg">
                  <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 ml-1 mb-1.5 tracking-wide uppercase">
                     Asystent pisze
                  </span>
                  <div className="px-5 py-4 rounded-3xl bg-white/80 dark:bg-[#111]/80 backdrop-blur-md border border-slate-200/50 dark:border-white/5 rounded-bl-sm shadow-[0_4px_24px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.4)] transition-colors">
                    <div className="flex space-x-1.5 items-center h-2">
                       <motion.div className="w-1.5 h-1.5 bg-slate-400 dark:bg-slate-500 rounded-full" animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }} transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut', delay: 0 }} />
                       <motion.div className="w-1.5 h-1.5 bg-slate-400 dark:bg-slate-500 rounded-full" animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }} transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut', delay: 0.15 }} />
                       <motion.div className="w-1.5 h-1.5 bg-slate-400 dark:bg-slate-500 rounded-full" animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }} transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }} />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {currentStep >= 6 && completed && !isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.5, duration: 0.7, type: "spring", stiffness: 300, damping: 25 }}
              className="flex justify-center mt-8 mb-4"
            >
              <div className="flex flex-col items-center justify-center p-6 bg-white/60 dark:bg-[#111]/60 backdrop-blur-xl border border-emerald-500/20 dark:border-emerald-500/10 rounded-[32px] shadow-[0_8px_40px_rgba(16,185,129,0.08)] dark:shadow-[0_8px_40px_rgba(16,185,129,0.15)] text-center max-w-[280px]">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.8, type: "spring", stiffness: 400, damping: 20 }}
                  className="w-14 h-14 rounded-full bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center mb-4 relative"
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 rounded-full border border-emerald-500/30 border-dashed"
                  />
                  <CheckCircle className="w-7 h-7 text-emerald-500 dark:text-emerald-400" />
                </motion.div>
                <h3 className="text-[17px] font-semibold text-slate-900 dark:text-white tracking-tight mb-2 flex items-center gap-1.5 justify-center">
                  Świetnie! <Sparkles className="w-4 h-4 text-emerald-500" />
                </h3>
                <p className="text-[13px] text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                  Symulacja potwierdzona. Żadne dane nie zostały wysłane do CRM.
                </p>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} className="h-4" />
        </div>
      </main>

      <div className="fixed bottom-0 w-full left-0 z-30 transition-colors duration-300 pointer-events-none">
        <div className="h-24 bg-gradient-to-t from-slate-50 to-transparent dark:from-[#0a0a0a] w-full absolute bottom-0 pointer-events-none"></div>
        
        <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 pb-6 pt-2 pointer-events-auto relative">
          <div className="flex flex-wrap gap-2 mb-2">
            <button type="button" onClick={handleAdvice} disabled={isLoading} className="rounded-lg border px-3 py-2 text-sm">Ogólna porada</button>
            {currentStep === 6 && !completed && <button type="button" onClick={handleConfirm} disabled={isLoading} className="rounded-lg bg-blue-700 text-white px-4 py-2 text-sm">Zatwierdź symulację</button>}
          </div>
          <form onSubmit={handleSubmit} className="flex relative">
            <div className="relative w-full bg-white/80 dark:bg-[#111]/80 backdrop-blur-2xl border border-slate-200/60 dark:border-white/10 rounded-[28px] overflow-hidden focus-within:ring-4 focus-within:ring-slate-900/5 dark:focus-within:ring-white/5 transition-all shadow-[0_8px_32px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.4)] flex items-end">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Wpisz fikcyjną odpowiedź..."
                aria-label="Odpowiedź"
                maxLength={160}
                className="w-full bg-transparent px-6 py-4 min-h-[56px] outline-none text-[15px] placeholder-slate-400 dark:placeholder-slate-500 text-slate-800 dark:text-slate-100 font-medium"
                disabled={isLoading || currentStep >= 6}
              />
              <div className="p-2">
                 <button
                   type="submit"
                   aria-label="Wyślij odpowiedź"
                   disabled={!inputValue.trim() || isLoading || currentStep >= 6}
                   className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 dark:text-slate-900 text-white rounded-full transition-all disabled:opacity-30 disabled:scale-95 disabled:hover:bg-slate-900 dark:disabled:hover:bg-white shadow-sm"
                 >
                   <Send className="w-[18px] h-[18px] ml-0.5" />
                 </button>
              </div>
            </div>
          </form>
          <div className="text-center mt-3 h-4">
             <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium tracking-wide">
                JAKEN STUDIO | Tryb demonstracyjny - bez wysyłki danych
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}
