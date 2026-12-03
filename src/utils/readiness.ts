import type { PathFinderState, RoadmapMilestone } from '../types/career';

export interface PathFinderMetrics {
  readinessScore: number;
  selectedStream: string;
  milestonesCompleted: number;
  milestonesTotal: number;
  weeklyCompleted: number;
  weeklyTotal: number;
  projectStepsDone: number;
  projectStepsTotal: number;
  visibleMilestones: RoadmapMilestone[];
}

export function computePathFinderMetrics(
  state: PathFinderState
): PathFinderMetrics {
  const selectedStreamObj =
    state.streams.find((s) => s.isSelected) ?? state.streams[0];
  const selectedStream = selectedStreamObj?.shortCode ?? 'MPC + CS';

  const visibleMilestones = state.milestones.filter(
    (m) => m.pathway === 'both' || m.pathway === state.pathwayMode
  );

  const milestonesTotal = visibleMilestones.length;
  const milestonesCompleted = visibleMilestones.filter(
    (m) => m.status === 'completed'
  ).length;
  const milestoneRatio =
    milestonesTotal > 0 ? milestonesCompleted / milestonesTotal : 0;

  const weeklyTotal = state.weeklyTasks.length;
  const weeklyCompleted = state.weeklyTasks.filter((t) => t.completed).length;
  const weeklyRatio = weeklyTotal > 0 ? weeklyCompleted / weeklyTotal : 0;

  const projectStepsTotal = state.projects.reduce(
    (sum, p) => sum + p.steps.length,
    0
  );
  const projectStepsDone = state.projects.reduce(
    (sum, p) => sum + p.steps.filter((s) => s.completed).length,
    0
  );
  const projectRatio =
    projectStepsTotal > 0 ? projectStepsDone / projectStepsTotal : 0;

  const streamClarityBonus = selectedStreamObj ? 18 : 0;

  const readinessScore = Math.min(
    100,
    Math.round(
      streamClarityBonus +
        milestoneRatio * 42 +
        weeklyRatio * 25 +
        projectRatio * 15
    )
  );

  return {
    readinessScore,
    selectedStream,
    milestonesCompleted,
    milestonesTotal,
    weeklyCompleted,
    weeklyTotal,
    projectStepsDone,
    projectStepsTotal,
    visibleMilestones,
  };
}
