import React from 'react';
import {
  Bot,
  CheckSquare,
  Square,
  RefreshCw,
  MessageSquare,
  SkipForward,
  AlertCircle,
} from 'lucide-react';
import { PHASE_META } from '../../data/aaravDemo';
import type { PathFinderState, WeeklyTask } from '../../types/career';
import type { PathFinderMetrics } from '../../utils/readiness';

interface CareerAgentSidebarProps {
  state: PathFinderState;
  metrics: PathFinderMetrics;
  onToggleWeeklyTask: (taskId: string) => void;
  onSkipWeeklyTask: (task: WeeklyTask) => void;
  onRefreshWeeklyPlan: () => Promise<void>;
  onConfirmNudge: () => void;
  onDismissNudge: () => void;
  onOpenAskAgent: (prefillQuestion?: string) => void;
  onNavigateModule: (module: 'discovery' | 'roadmap' | 'projects') => void;
  isRefreshingPlan: boolean;
}

export const CareerAgentSidebar: React.FC<CareerAgentSidebarProps> = ({
  state,
  metrics,
  onToggleWeeklyTask,
  onSkipWeeklyTask,
  onRefreshWeeklyPlan,
  onConfirmNudge,
  onDismissNudge,
  onOpenAskAgent,
  onNavigateModule,
  isRefreshingPlan,
}) => {
  return (
    <aside className="flex h-full flex-col justify-between bg-white">
      <div className="space-y-5 p-5">
        {/* Agent Identity & Persistent Memory */}
        <div className="border-b border-slate-200 pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Bot className="h-4 w-4 text-blue-600" />
              <span>AI Career Agent</span>
            </div>
            <span className="font-mono text-[11px] text-slate-500">
              {state.aiModeStatus.source === 'gemini'
                ? 'Live Gemini'
                : 'Demo Fallback'}
            </span>
          </div>

          <div className="mt-3 space-y-1 text-xs text-slate-600">
            <div>
              <span className="text-slate-400">Student:</span>{' '}
              <span className="font-medium text-slate-900">
                {state.profile.name}
              </span>{' '}
              · {state.profile.currentClass}
            </div>
            <div>
              <span className="text-slate-400">Stream:</span>{' '}
              <span className="font-medium text-slate-900">
                {metrics.selectedStream}
              </span>
            </div>
            <div>
              <span className="text-slate-400">Target:</span>{' '}
              <span className="font-medium text-slate-900">
                {state.targetCareer}
              </span>
            </div>
            <div>
              <span className="text-slate-400">Active Stage:</span>{' '}
              <span className="font-medium text-slate-900">
                {PHASE_META[state.activePhase].number}
              </span>
            </div>
          </div>
        </div>

        {/* Live Career Readiness Score */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium text-slate-600">
              Career Readiness Score
            </span>
            <span className="font-mono text-2xl font-semibold text-blue-700 tabular-nums">
              {metrics.readinessScore}%
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full bg-blue-600 transition-all duration-300"
              style={{ width: `${metrics.readinessScore}%` }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between font-mono text-[11px] text-slate-500 tabular-nums">
            <span>
              Milestones {metrics.milestonesCompleted}/{metrics.milestonesTotal}
            </span>
            <span>
              Steps {metrics.projectStepsDone}/{metrics.projectStepsTotal}
            </span>
          </div>
        </div>

        {/* Proactive Nudge & Decision Control */}
        {state.pendingNudge && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-amber-900">
                  {state.pendingNudge.title}
                </div>
                <p className="text-xs leading-relaxed text-amber-800">
                  {state.pendingNudge.message}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onConfirmNudge}
                    className="rounded-md bg-amber-800 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-amber-900"
                  >
                    {state.pendingNudge.confirmLabel}
                  </button>
                  <button
                    type="button"
                    onClick={onDismissNudge}
                    className="rounded-md border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-medium text-amber-900 hover:bg-amber-100"
                  >
                    Keep Current Plan
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Weekly Career Action Plan */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-900">
              This Week’s Action Plan ({metrics.weeklyCompleted}/
              {metrics.weeklyTotal})
            </h3>
            <button
              type="button"
              disabled={isRefreshingPlan}
              onClick={onRefreshWeeklyPlan}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:underline disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3 w-3 ${isRefreshingPlan ? 'animate-spin' : ''}`}
              />
              Refresh
            </button>
          </div>

          <div className="space-y-2.5">
            {state.weeklyTasks.map((task) => (
              <div
                key={task.id}
                className="rounded-lg border border-slate-200 bg-white p-3"
              >
                <div className="flex items-start gap-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleWeeklyTask(task.id)}
                    className="mt-0.5 shrink-0 text-slate-400 hover:text-blue-600"
                    aria-label={`Toggle task ${task.title}`}
                  >
                    {task.completed ? (
                      <CheckSquare className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <Square className="h-4 w-4" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-xs leading-snug ${
                        task.completed
                          ? 'text-slate-400 line-through'
                          : task.skipped
                            ? 'text-amber-700'
                            : 'font-medium text-slate-800'
                      }`}
                    >
                      {task.title}
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                      <button
                        type="button"
                        onClick={() => onNavigateModule(task.module)}
                        className="capitalize text-blue-700 hover:underline"
                      >
                        Go to {task.module}
                      </button>
                      <div className="flex items-center gap-2">
                        <span className="font-mono tabular-nums">
                          {task.estimatedMinutes}m
                        </span>
                        {!task.completed && !task.skipped && (
                          <button
                            type="button"
                            onClick={() => onSkipWeeklyTask(task)}
                            className="inline-flex items-center gap-0.5 text-slate-400 hover:text-amber-700"
                            title="Skip task"
                          >
                            <SkipForward className="h-3 w-3" />
                            Skip
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Ask My Agent Drawer Trigger */}
      <div className="border-t border-slate-200 bg-slate-50 p-4">
        <div className="text-[11px] font-medium text-slate-500">
          Quick Grounded Questions
        </div>
        <div className="mt-2 space-y-1.5">
          {[
            'Should I take JEE coaching or focus on coding right now?',
            'How do I combine sketching with MPC?',
          ].map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => onOpenAskAgent(q)}
              className="block w-full truncate rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-left text-[11px] text-slate-700 hover:border-blue-300 hover:text-blue-700"
            >
              {q}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onOpenAskAgent()}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-slate-800"
        >
          <MessageSquare className="h-3.5 w-3.5" />
          Open Ask My Agent Drawer
        </button>
      </div>
    </aside>
  );
};
