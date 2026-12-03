import React, { useEffect, useState } from 'react';
import { X, Send, Bot } from 'lucide-react';
import { PHASE_META } from '../../data/aaravDemo';
import type { PathFinderState } from '../../types/career';
import type { PathFinderMetrics } from '../../utils/readiness';

interface AskAgentDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  state: PathFinderState;
  metrics: PathFinderMetrics;
  onSendMessage: (question: string) => Promise<void>;
  isSending: boolean;
  prefillQuestion: string | null;
  onClearPrefill: () => void;
}

const STARTER_PROMPTS = [
  'Should I take JEE coaching or focus on coding right now?',
  'Can I prepare for both B.Tech and IIT UCEED (B.Des) in Class 11?',
  'What is my single best step this weekend?',
];

export const AskAgentDrawer: React.FC<AskAgentDrawerProps> = ({
  isOpen,
  onClose,
  state,
  metrics,
  onSendMessage,
  isSending,
  prefillQuestion,
  onClearPrefill,
}) => {
  const [input, setInput] = useState('');

  useEffect(() => {
    if (isOpen && prefillQuestion) {
      setInput(prefillQuestion);
      onClearPrefill();
    }
  }, [isOpen, prefillQuestion, onClearPrefill]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q || isSending) return;
    setInput('');
    await onSendMessage(q);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ask-agent-title"
    >
      <div className="flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-blue-600" />
              <h3
                id="ask-agent-title"
                className="text-base font-semibold text-slate-900"
              >
                Ask My Agent
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Grounded in {state.profile.name}’s {state.profile.currentClass} profile ·{' '}
              {metrics.selectedStream} · {state.targetCareer} ·{' '}
              <span className="font-mono tabular-nums">
                {metrics.readinessScore}% readiness
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Close Ask My Agent drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Context Banner */}
        <div className="border-b border-slate-200 bg-slate-50 px-6 py-2.5 text-xs text-slate-600">
          Active Context: {PHASE_META[state.activePhase].number} ·{' '}
          {state.pathwayMode === 'traditional'
            ? 'Traditional Degree Path'
            : 'Skill-First Builder Path'}
          {state.aiModeStatus.notice && (
            <div className="mt-1 text-[11px] text-amber-700">
              {state.aiModeStatus.notice}
            </div>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          {state.agentMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-800'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.content}</div>
                <div
                  className={`mt-1.5 text-[11px] ${
                    msg.role === 'user' ? 'text-blue-100' : 'text-slate-400'
                  }`}
                >
                  {msg.role === 'user' ? state.profile.name : 'PathFinder Agent'} ·{' '}
                  {msg.timestamp}
                </div>
              </div>
            </div>
          ))}
          {isSending && (
            <div className="text-xs text-slate-500">
              Thinking with your Class 10 → {state.targetCareer} context...
            </div>
          )}
        </div>

        {/* Starter Prompts */}
        <div className="border-t border-slate-200 bg-slate-50 px-6 py-3">
          <div className="flex flex-wrap gap-1.5">
            {STARTER_PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                disabled={isSending}
                onClick={() => onSendMessage(p)}
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-left text-[11px] text-slate-700 hover:border-blue-300 hover:text-blue-700 disabled:opacity-50"
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Input */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-slate-200 p-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about streams, coaching, projects, or Class 11 balance..."
            className="flex-1 rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={isSending || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Send className="h-4 w-4" />
            Ask
          </button>
        </form>
      </div>
    </div>
  );
};
