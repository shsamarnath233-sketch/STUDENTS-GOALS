import React, { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  Map,
  FolderGit2,
  Bot,
  RotateCcw,
  X,
} from 'lucide-react';
import { INITIAL_AARAV_STATE, PHASE_META } from './data/aaravDemo';
import type {
  PathFinderState,
  PathwayMode,
  RoadmapMilestone,
  RoadmapPhaseId,
  StudentProfile,
  WeeklyTask,
} from './types/career';
import { computePathFinderMetrics } from './utils/readiness';
import {
  askCareerAgent,
  discoverStreamsAndRoadmap,
  generatePhaseProjects,
  generateWeeklyActionPlan,
} from './services/aiClient';
import { DiscoveryView } from './components/Discovery/DiscoveryView';
import { RoadmapView } from './components/Roadmap/RoadmapView';
import { ProjectBuilderView } from './components/ProjectBuilder/ProjectBuilderView';
import { CareerAgentSidebar } from './components/CareerAgent/CareerAgentSidebar';
import { AskAgentDrawer } from './components/CareerAgent/AskAgentDrawer';

type ActiveModule = 'discovery' | 'roadmap' | 'projects';

const STORAGE_KEY = 'pathfinder_os_aarav_v1';

function loadInitialState(): PathFinderState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PathFinderState;
      if (parsed && parsed.profile && Array.isArray(parsed.streams)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to pre-configured Aarav demo journey
  }
  return INITIAL_AARAV_STATE;
}

export default function App() {
  const [state, setState] = useState<PathFinderState>(loadInitialState);
  const [activeModule, setActiveModule] = useState<ActiveModule>('discovery');
  const [askDrawerOpen, setAskDrawerOpen] = useState(false);
  const [prefillQuestion, setPrefillQuestion] = useState<string | null>(null);
  const [mobileAgentOpen, setMobileAgentOpen] = useState(false);

  const [isDiscovering, setIsDiscovering] = useState(false);
  const [isGeneratingProjects, setIsGeneratingProjects] = useState(false);
  const [isRefreshingPlan, setIsRefreshingPlan] = useState(false);
  const [isChatSending, setIsChatSending] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  const metrics = useMemo(() => computePathFinderMetrics(state), [state]);

  const handleResetDemo = () => {
    setState(INITIAL_AARAV_STATE);
    setActiveModule('discovery');
  };

  // Block 1: Run AI Aptitude Profiler & Stream Mapper
  const handleUpdateProfileAndDiscover = async (
    updatedProfile: StudentProfile
  ) => {
    setIsDiscovering(true);
    try {
      const res = await discoverStreamsAndRoadmap(updatedProfile);
      const topStream = res.streams.find((s) => s.isSelected) ?? res.streams[0];
      const nextCareer = topStream?.emergingCareers[0] ?? state.targetCareer;

      setState((prev) => ({
        ...prev,
        profile: updatedProfile,
        streams: res.streams,
        milestones: res.milestones,
        targetCareer: nextCareer,
        pendingNudge: null,
        aiModeStatus: { source: res.source, notice: res.notice },
        agentMessages: [
          ...prev.agentMessages,
          {
            id: `msg-disc-${Date.now()}`,
            role: 'assistant',
            content: `Updated your profile! Recommended stream: **${topStream?.shortCode}** leading toward **${nextCareer}**. Your 4-phase roadmap has been refreshed with ${res.milestones.length} steps.`,
            timestamp: 'Just now',
          },
        ],
      }));
      setActiveModule('roadmap');
    } finally {
      setIsDiscovering(false);
    }
  };

  // Proactive Agent Nudge when interests change in Discovery
  const handleInterestChanged = (updatedProfile: StudentProfile) => {
    setState((prev) => ({
      ...prev,
      profile: updatedProfile,
      pendingNudge: {
        id: `nudge-int-${Date.now()}`,
        title: 'Interests updated — refresh stream & roadmap?',
        message: `You updated your interests (${updatedProfile.interests.join(', ')}). Should I re-evaluate your stream fit and adjust your roadmap?`,
        actionType: 'rebalance_roadmap',
        confirmLabel: 'Recalibrate Roadmap',
        payload: { profile: updatedProfile },
      },
    }));
  };

  // Proactive Agent Nudge before switching active Stream / Target Career
  const handleSelectStream = (streamId: string, careerTitle?: string) => {
    const chosen = state.streams.find((s) => s.id === streamId);
    if (!chosen) return;
    const nextCareer = careerTitle || chosen.emergingCareers[0] || state.targetCareer;

    setState((prev) => ({
      ...prev,
      pendingNudge: {
        id: `nudge-stream-${Date.now()}`,
        title: `Switch target stream to ${chosen.shortCode}?`,
        message: `Switching from ${metrics.selectedStream} to ${chosen.shortCode} (${nextCareer}) will update your active target and refresh your weekly tasks. Confirm before overwriting?`,
        actionType: 'switch_stream',
        confirmLabel: `Confirm ${chosen.shortCode}`,
        payload: { streamId, career: nextCareer },
      },
    }));
  };

  const handleSelectTargetCareer = (career: string) => {
    setState((prev) => ({
      ...prev,
      targetCareer: career,
      agentMessages: [
        ...prev.agentMessages,
        {
          id: `msg-career-${Date.now()}`,
          role: 'assistant',
          content: `Target career updated to **${career}** under ${metrics.selectedStream}. Your project ideas and weekly guidance will now emphasize this path.`,
          timestamp: 'Just now',
        },
      ],
    }));
  };

  // Block 2: Pathway Toggle & Milestone Actions
  const handleChangePathway = (mode: PathwayMode) => {
    setState((prev) => ({
      ...prev,
      pathwayMode: mode,
    }));
  };

  const handleSelectPhase = (phase: RoadmapPhaseId) => {
    setState((prev) => ({
      ...prev,
      activePhase: phase,
    }));
  };

  const handleToggleMilestone = (milestoneId: string) => {
    setState((prev) => ({
      ...prev,
      milestones: prev.milestones.map((m) =>
        m.id === milestoneId
          ? { ...m, status: m.status === 'completed' ? 'pending' : 'completed' }
          : m
      ),
    }));
  };

  const handleSkipMilestone = (milestone: RoadmapMilestone) => {
    setState((prev) => ({
      ...prev,
      milestones: prev.milestones.map((m) =>
        m.id === milestone.id ? { ...m, status: 'skipped' } : m
      ),
      pendingNudge: {
        id: `nudge-skip-ms-${Date.now()}`,
        title: 'Milestone skipped — adjust weekly plan?',
        message: `You skipped "${milestone.title}". Would you like me to regenerate a lighter weekly plan for ${PHASE_META[state.activePhase].number}?`,
        actionType: 'update_weekly_plan',
        confirmLabel: 'Refresh Weekly Plan',
      },
    }));
  };

  // Block 4: Generate 3 Projects for Active Phase & Check Steps
  const handleGenerateProjects = async (phase: RoadmapPhaseId) => {
    setIsGeneratingProjects(true);
    try {
      const res = await generatePhaseProjects({
        profile: state.profile,
        selectedStream: metrics.selectedStream,
        targetCareer: state.targetCareer,
        activePhase: phase,
      });
      setState((prev) => {
        const otherPhaseProjects = prev.projects.filter(
          (p) => p.phase !== phase
        );
        return {
          ...prev,
          projects: [...res.projects, ...otherPhaseProjects],
          selectedProjectId: res.projects[0]?.id ?? prev.selectedProjectId,
          aiModeStatus: { source: res.source, notice: res.notice },
        };
      });
    } finally {
      setIsGeneratingProjects(false);
    }
  };

  const handleSelectProject = (projectId: string) => {
    setState((prev) => ({
      ...prev,
      selectedProjectId: projectId,
    }));
  };

  const handleToggleProjectStep = (projectId: string, stepId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              steps: p.steps.map((s) =>
                s.id === stepId ? { ...s, completed: !s.completed } : s
              ),
            }
          : p
      ),
    }));
  };

  // Block 8: Weekly Tasks, Proactive Nudges & Ask My Agent
  const handleToggleWeeklyTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      weeklyTasks: prev.weeklyTasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed, skipped: false } : t
      ),
    }));
  };

  const handleSkipWeeklyTask = (task: WeeklyTask) => {
    setState((prev) => ({
      ...prev,
      weeklyTasks: prev.weeklyTasks.map((t) =>
        t.id === task.id ? { ...t, skipped: true, completed: false } : t
      ),
      pendingNudge: {
        id: `nudge-wt-${Date.now()}`,
        title: 'Task skipped — swap for an easier step?',
        message: `You skipped "${task.title}". Want me to replace it with a smaller 20-minute task aligned to ${state.targetCareer}?`,
        actionType: 'update_weekly_plan',
        confirmLabel: 'Swap Weekly Tasks',
      },
    }));
  };

  const handleRefreshWeeklyPlan = async () => {
    setIsRefreshingPlan(true);
    try {
      const res = await generateWeeklyActionPlan({
        profile: state.profile,
        selectedStream: metrics.selectedStream,
        targetCareer: state.targetCareer,
        pathwayMode: state.pathwayMode,
        activePhase: state.activePhase,
        readinessScore: metrics.readinessScore,
        milestones: state.milestones,
        weeklyTasks: state.weeklyTasks,
      });
      setState((prev) => ({
        ...prev,
        weeklyTasks: res.weeklyTasks,
        pendingNudge: null,
        aiModeStatus: { source: res.source, notice: res.notice },
      }));
    } finally {
      setIsRefreshingPlan(false);
    }
  };

  const handleConfirmNudge = async () => {
    const nudge = state.pendingNudge;
    if (!nudge) return;

    if (nudge.actionType === 'switch_stream') {
      const payload = nudge.payload as { streamId: string; career: string };
      setState((prev) => ({
        ...prev,
        streams: prev.streams.map((s) => ({
          ...s,
          isSelected: s.id === payload.streamId,
        })),
        targetCareer: payload.career,
        pendingNudge: null,
        agentMessages: [
          ...prev.agentMessages,
          {
            id: `msg-sw-${Date.now()}`,
            role: 'assistant',
            content: `Confirmed switch to **${payload.career}**. Your roadmap and weekly priorities remain intact and are now oriented toward this track.`,
            timestamp: 'Just now',
          },
        ],
      }));
      return;
    }

    if (nudge.actionType === 'rebalance_roadmap') {
      await handleUpdateProfileAndDiscover(state.profile);
      return;
    }

    if (nudge.actionType === 'update_weekly_plan') {
      await handleRefreshWeeklyPlan();
    }
  };

  const handleDismissNudge = () => {
    setState((prev) => ({
      ...prev,
      pendingNudge: null,
    }));
  };

  const handleOpenAskAgent = (prefill?: string) => {
    if (prefill) {
      setPrefillQuestion(prefill);
    }
    setAskDrawerOpen(true);
    setMobileAgentOpen(false);
  };

  const handleSendAgentMessage = async (question: string) => {
    const userMsg = {
      id: `msg-u-${Date.now()}`,
      role: 'user' as const,
      content: question,
      timestamp: 'Just now',
    };
    const nextHistory = [...state.agentMessages, userMsg];
    setState((prev) => ({
      ...prev,
      agentMessages: nextHistory,
    }));
    setIsChatSending(true);
    try {
      const res = await askCareerAgent({
        profile: state.profile,
        selectedStream: metrics.selectedStream,
        targetCareer: state.targetCareer,
        pathwayMode: state.pathwayMode,
        activePhase: state.activePhase,
        readinessScore: metrics.readinessScore,
        milestones: state.milestones,
        weeklyTasks: state.weeklyTasks,
        question,
        history: nextHistory,
      });
      setState((prev) => ({
        ...prev,
        aiModeStatus: { source: res.source, notice: res.notice },
        agentMessages: [
          ...prev.agentMessages,
          {
            id: `msg-a-${Date.now()}`,
            role: 'assistant',
            content: res.reply,
            timestamp: 'Just now',
          },
        ],
      }));
    } finally {
      setIsChatSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 clean zones (Brand wordmark | 3 single-line nav links | 1 primary CTA) */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-8 border-b border-slate-200 bg-white px-4 sm:px-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveModule('discovery');
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          PathFinder OS
        </a>

        <nav
          className="flex items-center gap-4 sm:gap-7"
          aria-label="Primary Career OS navigation"
        >
          <button
            type="button"
            onClick={() => setActiveModule('discovery')}
            className={`inline-flex items-center gap-1.5 border-b-2 py-5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeModule === 'discovery'
                ? 'border-blue-600 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            <span>1. Discover</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModule('roadmap')}
            className={`inline-flex items-center gap-1.5 border-b-2 py-5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeModule === 'roadmap'
                ? 'border-blue-600 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Map className="h-3.5 w-3.5" />
            <span>2. Roadmap</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModule('projects')}
            className={`inline-flex items-center gap-1.5 border-b-2 py-5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeModule === 'projects'
                ? 'border-blue-600 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <FolderGit2 className="h-3.5 w-3.5" />
            <span>3. Build & Showcase</span>
          </button>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileAgentOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 lg:hidden whitespace-nowrap shrink-0"
          >
            <Bot className="h-3.5 w-3.5 text-blue-600" />
            <span className="font-mono tabular-nums">{metrics.readinessScore}%</span>
          </button>

          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset Aarav Demo</span>
            <span className="sm:hidden">Reset</span>
          </button>
        </div>
      </header>

      {/* Main Split Workspace: Core Modules (left) + Persistent AI Career Agent Sidebar (right) */}
      <div className="mx-auto flex max-w-[1440px]">
        <main className="min-w-0 flex-1 px-4 py-8 sm:px-8">
          {state.aiModeStatus.notice && (
            <div className="mb-6 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600">
              {state.aiModeStatus.notice}
            </div>
          )}

          {activeModule === 'discovery' && (
            <DiscoveryView
              state={state}
              onUpdateProfileAndDiscover={handleUpdateProfileAndDiscover}
              onSelectStream={handleSelectStream}
              onSelectTargetCareer={handleSelectTargetCareer}
              onInterestChanged={handleInterestChanged}
              onGoToRoadmap={() => setActiveModule('roadmap')}
              isDiscovering={isDiscovering}
            />
          )}

          {activeModule === 'roadmap' && (
            <RoadmapView
              state={state}
              metrics={metrics}
              onChangePathway={handleChangePathway}
              onSelectPhase={handleSelectPhase}
              onToggleMilestone={handleToggleMilestone}
              onSkipMilestone={handleSkipMilestone}
              onGoToProjects={() => setActiveModule('projects')}
            />
          )}

          {activeModule === 'projects' && (
            <ProjectBuilderView
              state={state}
              onSelectPhase={handleSelectPhase}
              onGenerateProjects={handleGenerateProjects}
              onSelectProject={handleSelectProject}
              onToggleProjectStep={handleToggleProjectStep}
              isGeneratingProjects={isGeneratingProjects}
            />
          )}
        </main>

        {/* Desktop Persistent Block 8 AI Career Agent Sidebar */}
        <div className="hidden w-80 shrink-0 border-l border-slate-200 lg:block xl:w-96">
          <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
            <CareerAgentSidebar
              state={state}
              metrics={metrics}
              onToggleWeeklyTask={handleToggleWeeklyTask}
              onSkipWeeklyTask={handleSkipWeeklyTask}
              onRefreshWeeklyPlan={handleRefreshWeeklyPlan}
              onConfirmNudge={handleConfirmNudge}
              onDismissNudge={handleDismissNudge}
              onOpenAskAgent={handleOpenAskAgent}
              onNavigateModule={setActiveModule}
              isRefreshingPlan={isRefreshingPlan}
            />
          </div>
        </div>
      </div>

      {/* Mobile Career Agent Drawer */}
      {mobileAgentOpen && (
        <div className="fixed inset-0 z-40 flex justify-end lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileAgentOpen(false)}
          />
          <div className="relative z-50 h-full w-80 max-w-[90vw] overflow-y-auto border-l border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <span className="text-sm font-semibold text-slate-900">
                Career Agent
              </span>
              <button
                type="button"
                onClick={() => setMobileAgentOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <CareerAgentSidebar
              state={state}
              metrics={metrics}
              onToggleWeeklyTask={handleToggleWeeklyTask}
              onSkipWeeklyTask={handleSkipWeeklyTask}
              onRefreshWeeklyPlan={handleRefreshWeeklyPlan}
              onConfirmNudge={handleConfirmNudge}
              onDismissNudge={handleDismissNudge}
              onOpenAskAgent={handleOpenAskAgent}
              onNavigateModule={(mod) => {
                setActiveModule(mod);
                setMobileAgentOpen(false);
              }}
              isRefreshingPlan={isRefreshingPlan}
            />
          </div>
        </div>
      )}

      {/* Ask My Agent Grounded Q&A Drawer */}
      <AskAgentDrawer
        isOpen={askDrawerOpen}
        onClose={() => setAskDrawerOpen(false)}
        state={state}
        metrics={metrics}
        onSendMessage={handleSendAgentMessage}
        isSending={isChatSending}
        prefillQuestion={prefillQuestion}
        onClearPrefill={() => setPrefillQuestion(null)}
      />
    </div>
  );
}
