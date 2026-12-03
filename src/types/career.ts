export type PathwayMode = 'traditional' | 'skill_first';

export type RoadmapPhaseId = 'phase1' | 'phase2' | 'phase3' | 'phase4';

export type MilestoneStatus = 'pending' | 'completed' | 'skipped';

export interface AptitudeAnswers {
  analyticalStyle: string;
  creativeInterest: string;
  workPreference: string;
  problemFocus: string;
}

export interface StudentProfile {
  name: string;
  avatarUrl?: string;
  currentClass: string;
  boardOrCity: string;
  interests: string[];
  confusionTopics: string[];
  aptitude: AptitudeAnswers;
}

export interface StreamRecommendation {
  id: string;
  streamName: string;
  shortCode: string;
  matchScore: number;
  whyItFits: string;
  traditionalDegrees: string[];
  emergingCareers: string[];
  coreSubjects: string[];
  isSelected: boolean;
}

export interface RoadmapMilestone {
  id: string;
  phase: RoadmapPhaseId;
  title: string;
  description: string;
  timeframe: string;
  outcome: string;
  pathway: PathwayMode | 'both';
  status: MilestoneStatus;
}

export interface ProjectStep {
  id: string;
  title: string;
  detail: string;
  completed: boolean;
}

export interface ProjectIdea {
  id: string;
  phase: RoadmapPhaseId;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Builder';
  tagline: string;
  whyThisFits: string;
  techStack: string[];
  estimatedTime: string;
  steps: ProjectStep[];
  readmeSections: {
    overview: string;
    features: string[];
    learningOutcomes: string[];
  };
}

export interface WeeklyTask {
  id: string;
  title: string;
  module: 'discovery' | 'roadmap' | 'projects';
  estimatedMinutes: number;
  completed: boolean;
  skipped: boolean;
}

export interface AgentNudge {
  id: string;
  title: string;
  message: string;
  actionType: 'switch_stream' | 'rebalance_roadmap' | 'update_weekly_plan';
  confirmLabel: string;
  payload?: unknown;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface PathFinderState {
  profile: StudentProfile;
  pathwayMode: PathwayMode;
  activePhase: RoadmapPhaseId;
  streams: StreamRecommendation[];
  targetCareer: string;
  milestones: RoadmapMilestone[];
  projects: ProjectIdea[];
  selectedProjectId: string | null;
  weeklyTasks: WeeklyTask[];
  agentMessages: AgentMessage[];
  pendingNudge: AgentNudge | null;
  aiModeStatus: {
    source: 'gemini' | 'fallback';
    notice?: string;
  };
}
