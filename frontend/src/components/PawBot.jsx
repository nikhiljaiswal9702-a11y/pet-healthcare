import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, PawPrint, RotateCcw, Send, X } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../utils/format';

/**
 * PawBot chat widget.
 *   <PawBot mode="public" />    landing page, before login (general pet care + how PawCare works)
 *   <PawBot mode="personal" />  after login (knows the owner's pets, appointments, prescriptions)
 * Open it from anywhere with: window.dispatchEvent(new CustomEvent('pawbot:open'))
 */
const CONFIG = {
  public: {
    title: 'PawBot',
    subtitle: 'General pet-care help',
    launcher: 'Ask PawBot',
    placeholder: 'Ask about pet care or PawCare…',
    greeting: () => 'Hi, I\'m PawBot! Ask me about everyday pet care, or how PawCare works. Create a free account and you get a personal PawBot that knows your pets and appointments.',
    chips: ['How does PawCare work?', 'Foods dogs should never eat', 'When should a puppy get vaccinated?', 'How do I book a vet visit?'],
  },
  personal: {
    title: 'Your PawBot',
    subtitle: 'Knows your pets and appointments',
    launcher: 'Your PawBot',
    placeholder: 'Ask about your pets…',
    greeting: (name) => `Hi ${name}! I'm your personal PawBot. I can look up your pets, appointments, prescriptions and vaccine dates, and answer everyday pet-care questions.`,
    chips: ['When is my next appointment?', 'Which medicines are active?', 'Are any vaccines due?', 'Show my pets'],
  },
};

export default function PawBot({ mode = 'public' }) {
  const cfg = CONFIG[mode];
  const { user } = useAuth();
  const firstName = user?.fullName?.split(' ')[0] || 'there';
  const greeting = { role: 'assistant', content: cfg.greeting(firstName), greeting: true };

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([greeting]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  // Chats live only in memory: closing the tab, or logging out, clears them.
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [messages, loading, open]);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);
  useEffect(() => {
    const openBot = () => setOpen(true);
    window.addEventListener('pawbot:open', openBot);
    return () => window.removeEventListener('pawbot:open', openBot);
  }, []);

  const send = async (text) => {
    const content = (text ?? input).trim();
    if (!content || loading) return;
    const next = [...messages, { role: 'user', content }];
    setMessages(next);
    setInput('');
    setLoading(true);
    try {
      const history = next.filter((m) => !m.error).map(({ role, content: c }) => ({ role, content: c }));
      const { data } = await api.post(`/chat/${mode}`, { messages: history });
      const { reply, actions, emergency } = data.data;
      setMessages([...next, { role: 'assistant', content: reply, actions, emergency }]);
    } catch (e) {
      setMessages([...next, { role: 'assistant', content: errMsg(e), error: true }]);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => setMessages([greeting]);
  const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
  const showChips = messages.length === 1;

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-[60] flex items-center gap-2.5 rounded-full bg-brand-700 py-3 pl-4 pr-5 text-sm font-semibold text-white shadow-xl shadow-brand-900/25 transition hover:bg-brand-800 focus:outline-none focus:ring-4 focus:ring-brand-300"
          aria-label={`Open ${cfg.title}`}
        >
          <PawPrint className="h-5 w-5" />
          <span className="hidden sm:inline">{cfg.launcher}</span>
        </button>
      )}

      {open && (
        <section
          role="dialog"
          aria-label={cfg.title}
          onKeyDown={onKey}
          className="pawbot-panel fixed inset-x-3 bottom-3 z-[60] flex h-[min(34rem,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[24rem]"
        >
          <header className="flex items-center gap-3 bg-brand-700 px-4 py-3.5 text-white">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15"><PawPrint className="h-5 w-5" /></span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold leading-tight">{cfg.title}</p>
              <p className="truncate text-xs text-white/75">{cfg.subtitle}</p>
            </div>
            <button onClick={reset} className="rounded-lg p-2 text-white/80 transition hover:bg-white/10 hover:text-white" aria-label="Start a new chat" title="New chat"><RotateCcw className="h-4 w-4" /></button>
            <button onClick={() => setOpen(false)} className="rounded-lg p-2 text-white/80 transition hover:bg-white/10 hover:text-white" aria-label="Close chat"><X className="h-5 w-5" /></button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 px-4 py-4" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className="max-w-[85%]">
                  <div
                    className={`whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      m.role === 'user'
                        ? 'rounded-br-md bg-brand-600 text-white'
                        : m.emergency
                          ? 'rounded-bl-md border border-rose-200 bg-rose-50 text-rose-900'
                          : m.error
                            ? 'rounded-bl-md border border-amber-200 bg-amber-50 text-amber-900'
                            : 'rounded-bl-md border border-slate-100 bg-white text-slate-700 shadow-sm'
                    }`}
                  >
                    {m.emergency && <span className="mb-1.5 flex items-center gap-1.5 font-semibold"><AlertTriangle className="h-4 w-4" />Possible emergency</span>}
                    {m.content}
                  </div>
                  {m.actions?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {m.actions.map((a) => (
                        <Link key={a.to} to={a.to} onClick={() => setOpen(false)} className="rounded-full border border-brand-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-50">{a.label}</Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {showChips && (
              <div className="flex flex-wrap gap-2 pt-1">
                {cfg.chips.map((c) => (
                  <button key={c} onClick={() => send(c)} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-left text-xs font-medium text-slate-600 transition hover:border-brand-300 hover:text-brand-700">{c}</button>
                ))}
              </div>
            )}

            {loading && (
              <div className="flex justify-start" aria-label="PawBot is typing">
                <div className="flex gap-1 rounded-2xl rounded-bl-md border border-slate-100 bg-white px-4 py-3 shadow-sm">
                  {[0, 1, 2].map((d) => <span key={d} className="pawbot-dot h-1.5 w-1.5 rounded-full bg-slate-400" style={{ animationDelay: `${d * 0.15}s` }} />)}
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="border-t border-slate-100 bg-white p-3">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={500}
                placeholder={cfg.placeholder}
                aria-label="Message PawBot"
                className="input flex-1"
              />
              <button type="submit" disabled={!input.trim() || loading} className="btn-primary h-[2.6rem] w-[2.6rem] !p-0" aria-label="Send message"><Send className="h-4 w-4" /></button>
            </div>
            <p className="mt-2 text-center text-[11px] leading-snug text-slate-400">General information only, not a diagnosis. In an emergency, contact your vet right away.</p>
          </form>
        </section>
      )}
    </>
  );
}
