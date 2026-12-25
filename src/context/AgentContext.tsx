import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChatMessage, getAgentStatus, sendAgentMessage } from '../lib/agent/client';

interface AgentContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  messages: ChatMessage[];
  sending: boolean;
  geminiReady: boolean;
  dataVersion: number;
  send: (text: string) => Promise<void>;
  bumpData: () => void;
}

const AgentContext = createContext<AgentContextValue | null>(null);

const WELCOME: ChatMessage = {
  role: 'assistant',
  content:
    'Hola, soy SIGEB. Puedo revisar el inventario, programar mantenimientos, registrar equipos y armarte un reporte. ¿Qué necesitas hacer?',
};

export function AgentProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [sending, setSending] = useState(false);
  const [geminiReady, setGeminiReady] = useState(false);
  const [dataVersion, setDataVersion] = useState(0);

  React.useEffect(() => {
    getAgentStatus().then((status) => setGeminiReady(status.gemini));
  }, []);

  const bumpData = useCallback(() => {
    setDataVersion((value) => value + 1);
  }, []);

  const send = useCallback(
    async (text: string) => {
      const content = text.trim();
      if (!content || sending) return;
      setOpen(true);
      setSending(true);
      setMessages((current) => [...current, { role: 'user', content }]);
      try {
        const reply = await sendAgentMessage(messages, content);
        if (reply.results.some((item) => item.mutated)) {
          bumpData();
        }
        const destination = [...reply.results].reverse().find((item) => item.navigateTo)?.navigateTo;
        if (destination) navigate(destination);
        setMessages((current) => [...current, { role: 'assistant', content: reply.text }]);
        setGeminiReady(reply.mode === 'gemini' || geminiReady);
      } catch {
        setMessages((current) => [
          ...current,
          {
            role: 'assistant',
            content: 'Tuve un problema al procesar eso. Inténtalo de nuevo con una instrucción más concreta.',
          },
        ]);
      } finally {
        setSending(false);
      }
    },
    [bumpData, geminiReady, messages, navigate, sending]
  );

  const value = useMemo(
    () => ({
      open,
      setOpen,
      messages,
      sending,
      geminiReady,
      dataVersion,
      send,
      bumpData,
    }),
    [open, messages, sending, geminiReady, dataVersion, send, bumpData]
  );

  return <AgentContext.Provider value={value}>{children}</AgentContext.Provider>;
}

export function useAgent() {
  const context = useContext(AgentContext);
  if (!context) {
    throw new Error('useAgent debe usarse dentro de AgentProvider');
  }
  return context;
}
