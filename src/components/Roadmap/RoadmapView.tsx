import React from 'react';
import {
  CheckCircle2,
  Circle,
  SkipForward,
  ArrowRight,
  GitBranch,
} from 'lucide-react';
import { PHASE_META } from '../../data/aaravDemo';
import type {
  PathFinderState,
  PathwayMode,
  RoadmapMilestone,
  RoadmapPhaseId,
} from '../../types/career';
import type { PathFinderMetrics } from '../../utils/readiness';

interface RoadmapViewProps {
  state: PathFinderState;
  metrics: PathFinderMetrics;
  onChangePathway: (mode: PathwayMode) => void;
  onSelectPhase: (phase: RoadmapPhaseId) => void;
  onToggleMilestone: (milestoneId: string) => void;
  onSkipMilestone: (milestone: RoadmapMilestone) => void;
  onGoToProjects: () => void;
}

const PHASES: RoadmapPhaseId[] = ['phase1', 'phase2', 'phase3', 'phase4'];

export const RoadmapView: React.FC<RoadmapViewProps> = ({
  state,
  metrics,
  onChangePathway,
  onSelectPhase,
  onToggleMilestone,
  onSkipMilestone,
  onGoToProjects,
}) => {
  const activePhaseMeta = PHASE_META[state.activePhase];
  const phaseMilestones = metrics.visibleMilestones.filter(
    (m) => m.phase === state.activePhase
  );

  return (
    <div className="space-y-8">
      {/* Header + Alternative Pathways Toggle */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <div className="text-xs font-medium text-blue-700">
              Block 2 · Build Your Career Roadmap
            </div>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 text-balance">
              From Class 10 to {state.targetCareer}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Active Stream: <span className="font-medium text-slate-900">{metrics.selectedStream}</span> ·{' '}
              <span className="font-mono tabular-nums">
                {metrics.milestonesCompleted}/{metrics.milestonesTotal} milestones completed
              </span>
            </p>
          </div>

          {/* Alternative Pathways Toggle */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <GitBranch className="h-3.5 w-3.5" />
              <span>Pathway Mode</span>
            </div>
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => onChangePathway('traditional')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  state.pathwayMode === 'traditional'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Traditional Degree Path
              </button>
              <button
                type="button"
                onClick={() => onChangePathway('skill_first')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  state.pathwayMode === 'skill_first'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Skill-First / Early Builder Path
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Phase Interactive Visual Timeline */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PHASES.map((phaseId, idx) => {
          const meta = PHASE_META[phaseId];
          const items = metrics.visibleMilestones.filter(
            (m) => m.phase === phaseId
          );
          const done = items.filter((m) => m.status === 'completed').length;
          const isActive = state.activePhase === phaseId;

          return (
            <button
              key={phaseId}
              type="button"
              onClick={() => onSelectPhase(phaseId)}
              className={`rounded-xl border p-5 text-left transition-colors ${
                isActive
                  ? 'border-blue-600 bg-white ring-1 ring-blue-600'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span
                  className={`font-mono font-semibold ${
                    isActive ? 'text-blue-700' : 'text-slate-500'
                  }`}
                >
                  0{idx + 1}. {meta.number}
                </span>
                <span className="font-mono text-slate-500 tabular-nums">
                  {done}/{items.length}
                </span>
              </div>
              <div className="mt-2 text-sm font-semibold text-slate-900">
                {meta.title}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {meta.subtitle}
              </p>
            </button>
          );
        })}
      </section>

      {/* Active Phase Milestones */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div>
            <div className="text-xs font-medium text-blue-700">
              {activePhaseMeta.number} ·{' '}
              {state.pathwayMode === 'traditional'
                ? 'Traditional Degree Track'
                : 'Skill-First / Early Builder Track'}
            </div>
            <h3 className="mt-0.5 text-lg font-semibold text-slate-900">
              {activePhaseMeta.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onGoToProjects}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
          >
            <span>See {activePhaseMeta.number} Projects</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {phaseMilestones.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-slate-500">
              No milestones in this phase for the current pathway.
            </div>
          ) : (
            phaseMilestones.map((ms) => {
              const isCompleted = ms.status === 'completed';
              const isSkipped = ms.status === 'skipped';

              return (
                <div
                  key={ms.id}
                  className="flex flex-col justify-between gap-4 px-6 py-5 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-start"
                >
                  <div className="flex items-start gap-3.5">
                    <button
                      type="button"
                      onClick={() => onToggleMilestone(ms.id)}
                      className="mt-0.5 shrink-0 text-slate-400 hover:text-blue-600"
                      aria-label={`Toggle milestone ${ms.title}`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </button>

                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono">{ms.timeframe}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {ms.pathway === 'both'
                            ? 'Core Step'
                            : ms.pathway === 'traditional'
                              ? 'Traditional Track'
                              : 'Skill-First Track'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            isCompleted
                              ? 'font-medium text-emerald-700'
                              : isSkipped
                                ? 'font-medium text-amber-700'
                                : 'text-slate-500'
                          }
                        >
                          {isCompleted
                            ? 'Completed'
                            : isSkipped
                              ? 'Skipped (Agent Notified)'
                              : 'Up Next'}
                        </span>
                      </div>

                      <h4
                        className={`mt-1 text-base font-medium ${
                          isCompleted
                            ? 'text-slate-400 line-through'
                            : 'text-slate-900'
                        }`}
                      >
                        {ms.title}
                      </h4>
                      <p className="mt-1 text-sm text-slate-600">
                        {ms.description}
                      </p>
                      <div className="mt-2 text-xs text-slate-500">
                        <span className="font-medium text-slate-700">
                          Outcome:
                        </span>{' '}
                        {ms.outcome}
                      </div>
                    </div>
                  </div>

                  {!isCompleted && !isSkipped && (
                    <button
                      type="button"
                      onClick={() => onSkipMilestone(ms)}
                      className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-amber-300 hover:text-amber-800 whitespace-nowrap shrink-0"
                    >
                      <SkipForward className="h-3.5 w-3.5" />
                      Skip / Defer
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
};
