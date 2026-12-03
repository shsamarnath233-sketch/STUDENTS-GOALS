import type {
  AgentMessage,
  PathwayMode,
  ProjectIdea,
  RoadmapMilestone,
  RoadmapPhaseId,
  StreamRecommendation,
  StudentProfile,
  WeeklyTask,
} from '../types/career';

interface ApiMeta {
  source: 'gemini' | 'fallback';
  notice?: string;
}

async function postJson<T>(url: string, body: unknown): Promise<T & ApiMeta> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = (await res.json()) as T & ApiMeta & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function discoverStreamsAndRoadmap(profile: StudentProfile) {
  return postJson<{
    streams: StreamRecommendation[];
    milestones: RoadmapMilestone[];
  }>('/api/pathfinder/discover', { profile });
}

export function generatePhaseProjects(payload: {
  profile: StudentProfile;
  selectedStream: string;
  targetCareer: string;
  activePhase: RoadmapPhaseId;
}) {
  return postJson<{ projects: ProjectIdea[] }>(
    '/api/pathfinder/projects',
    payload
  );
}

export function generateWeeklyActionPlan(payload: {
  profile: StudentProfile;
  selectedStream: string;
  targetCareer: string;
  pathwayMode: PathwayMode;
  activePhase: RoadmapPhaseId;
  readinessScore: number;
  milestones: RoadmapMilestone[];
  weeklyTasks: WeeklyTask[];
}) {
  return postJson<{ weeklyTasks: WeeklyTask[] }>('/api/pathfinder/agent', {
    mode: 'weekly_plan',
    ...payload,
  });
}

export function askCareerAgent(payload: {
  profile: StudentProfile;
  selectedStream: string;
  targetCareer: string;
  pathwayMode: PathwayMode;
  activePhase: RoadmapPhaseId;
  readinessScore: number;
  milestones: RoadmapMilestone[];
  weeklyTasks: WeeklyTask[];
  question: string;
  history: AgentMessage[];
}) {
  return postJson<{ reply: string }>('/api/pathfinder/agent', {
    mode: 'chat',
    ...payload,
  });
}
