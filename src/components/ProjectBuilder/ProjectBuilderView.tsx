import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  Circle,
  FileCode2,
  Copy,
  Download,
  Check,
  X,
  Clock,
} from 'lucide-react';
import { PHASE_META } from '../../data/aaravDemo';
import type {
  PathFinderState,
  ProjectIdea,
  RoadmapPhaseId,
} from '../../types/career';

interface ProjectBuilderViewProps {
  state: PathFinderState;
  onSelectPhase: (phase: RoadmapPhaseId) => void;
  onGenerateProjects: (phase: RoadmapPhaseId) => Promise<void>;
  onSelectProject: (projectId: string) => void;
  onToggleProjectStep: (projectId: string, stepId: string) => void;
  isGeneratingProjects: boolean;
}

const PHASES: RoadmapPhaseId[] = ['phase1', 'phase2', 'phase3', 'phase4'];

function formatGithubReadme(project: ProjectIdea, studentName: string): string {
  return [
    `# ${project.title}`,
    '',
    `> ${project.tagline}`,
    '',
    `Built by **${studentName}** (${project.difficulty} · ${project.estimatedTime})`,
    '',
    '## Overview',
    project.readmeSections.overview,
    '',
    '## Tech Stack',
    ...project.techStack.map((t) => `- ${t}`),
    '',
    '## Key Features',
    ...project.readmeSections.features.map((f) => `- ${f}`),
    '',
    '## Build Checklist',
    ...project.steps.map(
      (s) => `- [${s.completed ? 'x' : ' '}] **${s.title}** — ${s.detail}`
    ),
    '',
    '## What I Learned',
    ...project.readmeSections.learningOutcomes.map((l) => `- ${l}`),
    '',
  ].join('\n');
}

export const ProjectBuilderView: React.FC<ProjectBuilderViewProps> = ({
  state,
  onSelectPhase,
  onGenerateProjects,
  onSelectProject,
  onToggleProjectStep,
  isGeneratingProjects,
}) => {
  const [readmeModalProject, setReadmeModalProject] =
    useState<ProjectIdea | null>(null);
  const [copied, setCopied] = useState(false);

  const phaseProjects = state.projects.filter(
    (p) => p.phase === state.activePhase
  );
  const displayProjects =
    phaseProjects.length > 0 ? phaseProjects : state.projects;

  const selectedProject =
    displayProjects.find((p) => p.id === state.selectedProjectId) ??
    displayProjects[0] ??
    null;

  const handleCopyReadme = async (markdown: string) => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure in restricted iframes
    }
  };

  const handleDownloadReadme = (project: ProjectIdea, markdown: string) => {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-README.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Header & Phase Calibration */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="text-xs font-medium text-blue-700">
              Block 4 · Build & Showcase
            </div>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 text-balance">
              What can I create in {PHASE_META[state.activePhase].number}?
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Projects are calibrated to {PHASE_META[state.activePhase].title} and your goal of becoming a{' '}
              <span className="font-medium text-slate-900">{state.targetCareer}</span>.
            </p>
          </div>

          <button
            type="button"
            disabled={isGeneratingProjects}
            onClick={() => onGenerateProjects(state.activePhase)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-4 w-4" />
            {isGeneratingProjects
              ? 'Generating 3 Projects...'
              : `Generate 3 ${PHASE_META[state.activePhase].number} Projects`}
          </button>
        </div>

        {/* Phase Switcher */}
        <div className="mt-5 flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          {PHASES.map((pId) => (
            <button
              key={pId}
              type="button"
              onClick={() => onSelectPhase(pId)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                state.activePhase === pId
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {PHASE_META[pId].number}: {PHASE_META[pId].title}
            </button>
          ))}
        </div>
      </section>

      {/* 3 Skill-Matched Project Cards */}
      {phaseProjects.length === 0 ? (
        <section className="rounded-xl border border-slate-200 bg-white px-6 py-10 text-center">
          <p className="text-sm text-slate-600">
            No projects generated specifically for {PHASE_META[state.activePhase].number} yet.
          </p>
          <button
            type="button"
            disabled={isGeneratingProjects}
            onClick={() => onGenerateProjects(state.activePhase)}
            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {isGeneratingProjects
              ? 'Generating...'
              : `Generate 3 ${PHASE_META[state.activePhase].number} Ideas`}
          </button>
        </section>
      ) : (
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {phaseProjects.map((proj) => {
            const done = proj.steps.filter((s) => s.completed).length;
            const total = proj.steps.length;
            const active = selectedProject?.id === proj.id;

            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => onSelectProject(proj.id)}
                className={`flex flex-col justify-between rounded-xl border bg-white p-5 text-left transition-colors ${
                  active
                    ? 'border-blue-600 ring-1 ring-blue-600'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-medium text-slate-700">
                      {proj.difficulty}
                    </span>
                    <span className="font-mono tabular-nums">
                      {done}/{total} steps
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-slate-900">
                    {proj.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {proj.tagline}
                  </p>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3 font-mono text-[11px] text-slate-500">
                  {proj.techStack.join(' · ')}
                </div>
              </button>
            );
          })}
        </section>
      )}

      {/* AI Project Planner Mini-Blueprint */}
      {selectedProject && (
        <section className="rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-start">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-medium text-blue-700">
                  Project Blueprint
                </span>
                <span aria-hidden="true">·</span>
                <span>{selectedProject.difficulty}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-mono">
                  <Clock className="h-3 w-3" />
                  {selectedProject.estimatedTime}
                </span>
              </div>
              <h3 className="text-xl font-semibold text-slate-900">
                {selectedProject.title}
              </h3>
              <p className="max-w-3xl text-sm text-slate-600">
                {selectedProject.whyThisFits}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setReadmeModalProject(selectedProject)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-800 transition-colors hover:border-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
            >
              <FileCode2 className="h-4 w-4" />
              Export to GitHub README
            </button>
          </div>

          <div className="border-b border-slate-200 bg-slate-50/70 px-6 py-3.5 text-xs">
            <span className="font-medium text-slate-700">Tech Stack:</span>{' '}
            <span className="font-mono text-slate-800">
              {selectedProject.techStack.join(' · ')}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {selectedProject.steps.map((step, idx) => (
              <div
                key={step.id}
                className="flex items-start gap-3.5 px-6 py-4 transition-colors hover:bg-slate-50/70"
              >
                <button
                  type="button"
                  onClick={() =>
                    onToggleProjectStep(selectedProject.id, step.id)
                  }
                  className="mt-0.5 shrink-0 text-slate-400 hover:text-blue-600"
                  aria-label={`Toggle ${step.title}`}
                >
                  {step.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <Circle className="h-5 w-5" />
                  )}
                </button>
                <div>
                  <div
                    className={`text-sm font-medium ${
                      step.completed
                        ? 'text-slate-400 line-through'
                        : 'text-slate-900'
                    }`}
                  >
                    0{idx + 1}. {step.title}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600">{step.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Simulated Export to GitHub README Modal */}
      {readmeModalProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h4 className="text-base font-semibold text-slate-900">
                  GitHub README.md Export
                </h4>
                <p className="text-xs text-slate-500">
                  Ready to paste into your public repository for {readmeModalProject.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReadmeModalProject(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <pre className="max-h-[55vh] overflow-y-auto bg-slate-950 p-5 font-mono text-xs leading-relaxed text-slate-100">
              {formatGithubReadme(readmeModalProject, state.profile.name)}
            </pre>

            <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
              <button
                type="button"
                onClick={() =>
                  handleCopyReadme(
                    formatGithubReadme(readmeModalProject, state.profile.name)
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copied ? 'Copied Markdown' : 'Copy Markdown'}
              </button>
              <button
                type="button"
                onClick={() =>
                  handleDownloadReadme(
                    readmeModalProject,
                    formatGithubReadme(readmeModalProject, state.profile.name)
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
              >
                <Download className="h-3.5 w-3.5" />
                Download README.md
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
