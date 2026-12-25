import { AGENT_TOOLS } from './schema';
import { runLocalAgent } from './localAgent';
import { executeAgentTool, ToolExecutionResult } from './tools';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AgentReply {
  text: string;
  results: ToolExecutionResult[];
  mode: 'gemini' | 'local';
}

interface ServerChatResponse {
  mode?: 'gemini' | 'unavailable';
  text?: string;
  toolCalls?: Array<{ id?: string; name: string; args?: Record<string, unknown> }>;
  history?: unknown[];
  error?: string;
}

async function postChat(body: unknown): Promise<ServerChatResponse> {
  const response = await fetch('/api/agent/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error('No se pudo contactar al asistente');
  }
  return response.json();
}

export async function getAgentStatus(): Promise<{ gemini: boolean }> {
  try {
    const response = await fetch('/api/agent/status');
    if (!response.ok) return { gemini: false };
    return response.json();
  } catch {
    return { gemini: false };
  }
}

export async function sendAgentMessage(
  history: ChatMessage[],
  message: string
): Promise<AgentReply> {
  const results: ToolExecutionResult[] = [];

  try {
    let payload: Record<string, unknown> = {
      messages: [...history, { role: 'user', content: message }],
      tools: AGENT_TOOLS,
    };

    for (let step = 0; step < 6; step += 1) {
      const data = await postChat(payload);
      if (data.mode === 'unavailable') {
        const local = await runLocalAgent(message);
        return { ...local, mode: 'local' };
      }

      if (data.toolCalls?.length) {
        const toolResults = [];
        for (const call of data.toolCalls) {
          const executed = await executeAgentTool(call.name, call.args || {});
          results.push(executed);
          toolResults.push({
            id: call.id,
            name: call.name,
            result: executed,
          });
        }
        payload = {
          history: data.history,
          toolResults,
          tools: AGENT_TOOLS,
        };
        continue;
      }

      return {
        text: data.text || 'Listo.',
        results,
        mode: 'gemini',
      };
    }

    return {
      text: 'Completé varias acciones. Revisa el inventario o el cronograma para confirmar.',
      results,
      mode: 'gemini',
    };
  } catch {
    const local = await runLocalAgent(message);
    return { ...local, mode: 'local' };
  }
}
