import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send, Sparkles, X } from 'lucide-react';
import { useAgent } from '../../context/AgentContext';

const SUGGESTIONS = [
  '¿Cómo está el servicio hoy?',
  '¿Qué mantenimientos están vencidos?',
  'Muéstrame los equipos de UCI',
  'Arma un informe de gestión',
];

export default function AgentPanel() {
  const { open, setOpen, messages, sending, send, geminiReady } = useAgent();
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open, sending]);

  const submit = async (event?: React.FormEvent) => {
    event?.preventDefault();
    const text = draft;
    setDraft('');
    await send(text);
  };

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-20 md:bottom-6 right-4 z-40 flex items-center gap-2 rounded-full bg-blue-600 px-4 py-3 text-sm font-bold text-white shadow-[0_0_24px_rgba(37,99,235,0.45)] hover:bg-blue-500"
      >
        <Sparkles size={18} />
        Asistente
      </button>

      {open && (
        <div className="fixed inset-x-3 bottom-40 md:inset-auto md:bottom-24 md:right-6 z-50 flex h-[70vh] md:h-[640px] w-auto md:w-[420px] flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0f172a]/95 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-blue-600 p-2 text-white">
                <Bot size={18} />
              </div>
              <div>
                <p className="text-sm font-bold text-white">Asistente SIGEB</p>
                <p className="text-[11px] text-slate-400">
                  {geminiReady ? 'Puede consultar y actuar sobre el sistema' : 'Modo local activo'}
                </p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="rounded-xl p-2 text-slate-400 hover:bg-white/5 hover:text-white">
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  message.role === 'user'
                    ? 'ml-auto bg-blue-600 text-white'
                    : 'bg-white/5 text-slate-100'
                }`}
              >
                {message.content}
              </div>
            ))}
            {sending && (
              <div className="w-fit rounded-2xl bg-white/5 px-4 py-3 text-sm text-slate-400">
                Estoy revisando el sistema...
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="border-t border-white/10 px-4 py-3">
            <div className="mb-3 flex flex-wrap gap-2">
              {SUGGESTIONS.map((item) => (
                <button
                  key={item}
                  onClick={() => send(item)}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-slate-300 hover:bg-white/10"
                >
                  {item}
                </button>
              ))}
            </div>
            <form onSubmit={submit} className="flex gap-2">
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Ej. Programa el preventivo del desfibrilador"
                className="flex-1 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
              />
              <button
                type="submit"
                disabled={sending || !draft.trim()}
                className="rounded-2xl bg-blue-600 px-4 text-white disabled:opacity-40"
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
