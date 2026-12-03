import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import type {
  AgentMessage,
  PathwayMode,
  ProjectIdea,
  RoadmapMilestone,
  RoadmapPhaseId,
  StreamRecommendation,
  StudentProfile,
  WeeklyTask,
} from './src/types/career.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildStudentContext(payload: {
  profile: StudentProfile;
  selectedStream?: string;
  targetCareer?: string;
  pathwayMode?: PathwayMode;
  activePhase?: RoadmapPhaseId;
  readinessScore?: number;
  milestones?: RoadmapMilestone[];
  weeklyTasks?: WeeklyTask[];
}): string {
  const {
    profile,
    selectedStream,
    targetCareer,
    pathwayMode,
    activePhase,
    readinessScore,
    milestones,
    weeklyTasks,
  } = payload;

  const doneMilestones =
    milestones?.filter((m) => m.status === 'completed').length ?? 0;
  const totalMilestones = milestones?.length ?? 0;
  const skippedMilestones =
    milestones
      ?.filter((m) => m.status === 'skipped')
      .map((m) => m.title)
      .join(', ') || 'None';
  const openTasks =
    weeklyTasks
      ?.filter((t) => !t.completed && !t.skipped)
      .map((t) => t.title)
      .join('; ') || 'None';

  return [
    `Student Name: ${profile.name}`,
    `Stage: ${profile.currentClass} (${profile.boardOrCity})`,
    `Interests: ${profile.interests.join(', ')}`,
    `Current Confusions: ${profile.confusionTopics.join(', ')}`,
    `Aptitude Profile: Analytical=${profile.aptitude.analyticalStyle}; Creativity=${profile.aptitude.creativeInterest}; WorkStyle=${profile.aptitude.workPreference}; Focus=${profile.aptitude.problemFocus}`,
    `Selected Stream: ${selectedStream || 'Undecided'}`,
    `Target Emerging Career: ${targetCareer || 'Exploring'}`,
    `Chosen Pathway: ${pathwayMode === 'skill_first' ? 'Skill-First / Early Builder Path' : 'Traditional Degree Path'}`,
    `Active Roadmap Phase: ${activePhase || 'phase1'}`,
    `Career Readiness Score: ${readinessScore ?? 0}%`,
    `Milestones Completed: ${doneMilestones}/${totalMilestones}`,
    `Skipped Milestones: ${skippedMilestones}`,
    `Open Weekly Tasks: ${openTasks}`,
  ].join('\n');
}

// Graceful local fallback generators when GEMINI_API_KEY is missing or rate-limited
function fallbackDiscovery(profile: StudentProfile): {
  streams: StreamRecommendation[];
  milestones: RoadmapMilestone[];
} {
  const wantsDesign =
    profile.interests.some((i) =>
      /sketch|design|art|ui|visual|draw/i.test(i)
    ) || /visual|design|sketch/i.test(profile.aptitude.creativeInterest);
  const wantsBio = profile.interests.some((i) =>
    /bio|med|health|doctor/i.test(i)
  );
  const wantsBusiness = profile.interests.some((i) =>
    /business|finance|econ|commerce|startup/i.test(i)
  );

  const streams: StreamRecommendation[] = [
    {
      id: `stream-mpc-cs-${Date.now()}`,
      streamName: wantsDesign
        ? 'MPC (Math, Physics, Chemistry) + Computer Science / Design'
        : 'MPC (Math, Physics, Chemistry) + Computer Science',
      shortCode: 'MPC + CS',
      matchScore: wantsBio ? 78 : 94,
      whyItFits:
        'Keeps engineering, computer science, AND design-tech degrees open after Class 12 while building strong logical problem-solving.',
      traditionalDegrees: ['B.Tech Computer Science', 'B.Des (UCEED / NID)', 'B.Sc Data Science'],
      emergingCareers: [
        'AI Product Engineer',
        'UI/UX Systems Architect',
        'Interactive Simulation Developer',
      ],
      coreSubjects: ['Mathematics', 'Physics', 'Chemistry', 'Computer Science / Python'],
      isSelected: !wantsBio && !wantsBusiness,
    },
    {
      id: `stream-mec-${Date.now()}`,
      streamName: 'MEC (Mathematics, Economics, Commerce) + Informatics',
      shortCode: 'MEC',
      matchScore: wantsBusiness ? 92 : 81,
      whyItFits:
        'Blends quantitative math with economics and product strategy without heavy Chemistry labs—great if you enjoy business logic and digital products.',
      traditionalDegrees: ['B.Tech / B.Sc FinTech', 'BBA Product & Analytics', 'B.A. Economics (Hons)'],
      emergingCareers: ['Product Manager (Tech)', 'Data & Growth Analyst', 'FinTech UX Strategist'],
      coreSubjects: ['Mathematics', 'Economics', 'Accountancy / Business', 'Data Literacy'],
      isSelected: wantsBusiness && !wantsBio,
    },
    {
      id: `stream-bipc-${Date.now()}`,
      streamName: wantsBio
        ? 'BiPC (Biology, Physics, Chemistry) + Applied Biotech'
        : 'Polytechnic Diploma / Design-Tech Hybrid Track',
      shortCode: wantsBio ? 'BiPC' : 'Design-Tech',
      matchScore: wantsBio ? 93 : 79,
      whyItFits: wantsBio
        ? 'Direct route into medicine, biotechnology, and computational health sciences.'
        : 'Hands-on building track combining visual sketching, front-end prototyping, and early product shipping.',
      traditionalDegrees: wantsBio
        ? ['MBBS / BDS', 'B.Tech Biotechnology', 'B.Sc Bioinformatics']
        : ['Diploma in CS / Design', 'B.Des Digital Product', 'BCA'],
      emergingCareers: wantsBio
        ? ['Bioinformatics Specialist', 'Health-Tech AI Researcher']
        : ['Design Technologist', 'Creative Front-End Engineer'],
      coreSubjects: wantsBio
        ? ['Biology', 'Physics', 'Chemistry', 'Biotech Fundamentals']
        : ['Visual Prototyping', 'JavaScript & Web', 'Applied Math', 'Hardware Basics'],
      isSelected: wantsBio,
    },
  ];

  const milestones: RoadmapMilestone[] = [
    {
      id: `ms-fb-1-${Date.now()}`,
      phase: 'phase1',
      title: 'Lock Class 11 Stream & Subject Electives',
      description:
        'Compare MPC + CS vs Design-Tech syllabi and confirm Computer Science or Fine Arts elective with your school.',
      timeframe: 'Weeks 1–2',
      outcome: 'Confirmed Class 11–12 subject combination',
      pathway: 'both',
      status: 'completed',
    },
    {
      id: `ms-fb-2-${Date.now()}`,
      phase: 'phase1',
      title: 'Build Daily Logic & Sketching Habit',
      description:
        'Solve 3 algorithmic puzzles a week and sketch 1 app screen wireframe in a notebook to connect math with visual design.',
      timeframe: 'Months 1–4',
      outcome: '20 logic solutions + 12 UI wireframe sketches',
      pathway: 'both',
      status: 'pending',
    },
    {
      id: `ms-fb-3-${Date.now()}`,
      phase: 'phase1',
      title: 'Balance Board Prep with Entrance Awareness (JEE / UCEED)',
      description:
        'Understand UCEED (IIT Design) and JEE Mains patterns without burning out in Class 11.',
      timeframe: 'Class 11–12',
      outcome: 'Balanced weekly study timetable',
      pathway: 'traditional',
      status: 'pending',
    },
    {
      id: `ms-fb-4-${Date.now()}`,
      phase: 'phase1',
      title: 'Ship First Micro Web App Before Class 12',
      description:
        'Skip heavy coaching overload and publish 2 small interactive web tools online.',
      timeframe: 'Class 11–12',
      outcome: '2 live GitHub Pages demos',
      pathway: 'skill_first',
      status: 'pending',
    },
    {
      id: `ms-fb-5-${Date.now()}`,
      phase: 'phase2',
      title: 'Master Core Python, TypeScript & UI Systems',
      description:
        'Learn data structures, APIs, and component design systems in early undergrad.',
      timeframe: 'Year 1–2',
      outcome: 'Verified foundational code portfolio',
      pathway: 'both',
      status: 'pending',
    },
    {
      id: `ms-fb-6-${Date.now()}`,
      phase: 'phase3',
      title: 'Win or Finalize at 2 National Hackathons',
      description:
        'Team up with peers to build and demo real AI-powered tools at SIH or college hackathons.',
      timeframe: 'Year 2–3',
      outcome: 'Public hackathon demo + GitHub showcase',
      pathway: 'both',
      status: 'pending',
    },
    {
      id: `ms-fb-7-${Date.now()}`,
      phase: 'phase4',
      title: 'Complete Paid Product Engineering Internship',
      description:
        'Apply with your proof-of-work portfolio to convert an internship into your first full-time offer.',
      timeframe: 'Year 3–4',
      outcome: 'Internship completion & full-time role',
      pathway: 'both',
      status: 'pending',
    },
  ];

  return { streams, milestones };
}

function fallbackProjects(phase: RoadmapPhaseId, targetCareer: string): ProjectIdea[] {
  const isEarly = phase === 'phase1';
  const isMid = phase === 'phase2';

  if (isEarly) {
    return [
      {
        id: `proj-fb-1-${Date.now()}`,
        phase,
        title: 'Sketch-to-Logic Maze Solver',
        difficulty: 'Beginner',
        tagline: 'Turn hand-drawn grid mazes into interactive step-by-step pathfinding animations.',
        whyThisFits: `Connects Class 10 sketching with logical problem-solving for ${targetCareer}.`,
        techStack: ['HTML5 Canvas', 'JavaScript', 'CSS'],
        estimatedTime: '6 hours',
        steps: [
          {
            id: `ps-1-${Date.now()}`,
            title: 'Sketch 3 Maze Grids on Paper',
            detail: 'Draw start, goal, and wall blocks on a 10x10 square grid.',
            completed: false,
          },
          {
            id: `ps-2-${Date.now()}`,
            title: 'Build Clickable Grid Canvas',
            detail: 'Render a clean 10x10 grid where clicks toggle walls.',
            completed: false,
          },
          {
            id: `ps-3-${Date.now()}`,
            title: 'Animate Breadth-First Path Search',
            detail: 'Highlight visited cells step-by-step until the shortest path lights up.',
            completed: false,
          },
        ],
        readmeSections: {
          overview: 'Interactive beginner puzzle visualizer bridging sketching and graph search logic.',
          features: ['Custom wall drawing', 'Step-by-step shortest path animation', 'Reset & preset mazes'],
          learningOutcomes: ['2D arrays', 'BFS queue logic', 'Canvas rendering'],
        },
      },
      {
        id: `proj-fb-2-${Date.now()}`,
        phase,
        title: 'Class 11 Study & Subject Balance Planner',
        difficulty: 'Beginner',
        tagline: 'Clean visual weekly planner balancing MPC study blocks with creative hobbies.',
        whyThisFits: 'Solves your own post-Class 10 scheduling challenge while teaching state management.',
        techStack: ['React', 'Tailwind CSS', 'LocalStorage'],
        estimatedTime: '8 hours',
        steps: [
          {
            id: `ps-4-${Date.now()}`,
            title: 'Wireframe Weekly Grid Layout',
            detail: 'Sketch desktop & phone views for Math, Physics, and Sketching blocks.',
            completed: false,
          },
          {
            id: `ps-5-${Date.now()}`,
            title: 'Implement Task Checkoff & Persistence',
            detail: 'Save completed blocks in browser LocalStorage.',
            completed: false,
          },
        ],
        readmeSections: {
          overview: 'Personal Class 11 weekly planner designed to prevent coaching burnout.',
          features: ['Subject balance tracker', 'Persistent local storage', 'Daily focus summary'],
          learningOutcomes: ['Component state', 'UI layout design', 'Browser storage'],
        },
      },
      {
        id: `proj-fb-3-${Date.now()}`,
        phase,
        title: 'Interactive Geometry & Optics Sandbox',
        difficulty: 'Intermediate',
        tagline: 'Visual simulator showing light reflection angles as you drag mirrors.',
        whyThisFits: 'Makes Class 11 Physics intuition visual and memorable.',
        techStack: ['SVG', 'TypeScript', 'Math Vectors'],
        estimatedTime: '10 hours',
        steps: [
          {
            id: `ps-6-${Date.now()}`,
            title: 'Draw Ray & Mirror SVG Stage',
            detail: 'Render an incident light beam and draggable mirror line.',
            completed: false,
          },
          {
            id: `ps-7-${Date.now()}`,
            title: 'Compute Reflection Angle Live',
            detail: 'Calculate reflected ray coordinates using angle-of-incidence math.',
            completed: false,
          },
        ],
        readmeSections: {
          overview: 'Browser-based physics sandbox for visualizing reflection laws.',
          features: ['Draggable mirror angle', 'Live angle readout', 'Multiple light rays'],
          learningOutcomes: ['Trigonometry in code', 'SVG coordinate math', 'Interactive controls'],
        },
      },
    ];
  }

  return [
    {
      id: `proj-fb-mid-1-${Date.now()}`,
      phase,
      title: isMid ? 'Wireframe-to-React UI Kit' : 'AI Career Note Synthesizer',
      difficulty: isMid ? 'Intermediate' : 'Builder',
      tagline: isMid
        ? 'Convert your hand-drawn component sketches into a reusable accessible React design system.'
        : 'Full-stack AI tool that turns lecture notes and sketches into structured study flashcards.',
      whyThisFits: `Directly showcases visual + engineering depth expected for ${targetCareer}.`,
      techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Gemini API'],
      estimatedTime: '16 hours',
      steps: [
        {
          id: `ps-m1-${Date.now()}`,
          title: 'Design Core Component Tokens & Wireframes',
          detail: 'Define typography scale, spacing rules, and core interactive states.',
          completed: false,
        },
        {
          id: `ps-m2-${Date.now()}`,
          title: 'Implement Typed Backend / State Engine',
          detail: 'Create clean API or state handler with validation and error boundaries.',
          completed: false,
        },
        {
          id: `ps-m3-${Date.now()}`,
          title: 'Write Documentation & Deploy Live Demo',
          detail: 'Publish on GitHub with screenshots, architecture diagram, and live URL.',
          completed: false,
        },
      ],
      readmeSections: {
        overview: `Portfolio-grade build tailored to ${targetCareer}.`,
        features: ['Accessible UI components', 'Clean TypeScript architecture', 'Live interactive preview'],
        learningOutcomes: ['System design', 'Full-stack TypeScript', 'Product polish'],
      },
    },
    {
      id: `proj-fb-mid-2-${Date.now()}`,
      phase,
      title: 'Indian College & Stream Explorer CLI/Web',
      difficulty: 'Intermediate',
      tagline: 'Searchable open-source dataset comparing B.Tech, B.Des, and cutoffs cleanly.',
      whyThisFits: 'High community value for Indian students; great open-source showcase.',
      techStack: ['TypeScript', 'Vite', 'JSON Dataset'],
      estimatedTime: '12 hours',
      steps: [
        {
          id: `ps-m4-${Date.now()}`,
          title: 'Curate Structured JSON Dataset',
          detail: 'Compile accurate entrance exam & degree metadata for 25 institutions.',
          completed: false,
        },
        {
          id: `ps-m5-${Date.now()}`,
          title: 'Build Instant Filter & Compare View',
          detail: 'Add side-by-side degree comparison.',
          completed: false,
        },
      ],
      readmeSections: {
        overview: 'Open-data directory helping Class 12 students compare degree tracks.',
        features: ['Instant search', 'Side-by-side comparison', 'Verified exam timelines'],
        learningOutcomes: ['Data modeling', 'Search UX', 'Open-source maintenance'],
      },
    },
    {
      id: `proj-fb-mid-3-${Date.now()}`,
      phase,
      title: 'Hackathon Pitch & Diagram Companion',
      difficulty: 'Builder',
      tagline: 'Collaborative canvas for student hackathon teams to sketch architecture and export specs.',
      whyThisFits: 'Ideal hackathon starter that proves product thinking + coding speed.',
      techStack: ['React', 'Canvas / SVG', 'Express'],
      estimatedTime: '18 hours',
      steps: [
        {
          id: `ps-m6-${Date.now()}`,
          title: 'Create Node & Connector Canvas',
          detail: 'Allow dragging architecture blocks and connecting arrows.',
          completed: false,
        },
        {
          id: `ps-m7-${Date.now()}`,
          title: 'Add Markdown Spec Exporter',
          detail: 'Generate structured project pitch text from the diagram.',
          completed: false,
        },
      ],
      readmeSections: {
        overview: 'Visual architecture whiteboard built for student hackathon teams.',
        features: ['Drag-and-drop system blocks', 'Instant Markdown export', 'Clean responsive layout'],
        learningOutcomes: ['Canvas interaction', 'State serialization', 'Team workflow UX'],
      },
    },
  ];
}

function fallbackWeeklyTasks(activePhase: RoadmapPhaseId, targetCareer: string): WeeklyTask[] {
  if (activePhase === 'phase1') {
    return [
      {
        id: `wt-fb-1-${Date.now()}`,
        title: 'Complete 1 Python variables & loops module (45 min)',
        module: 'roadmap',
        estimatedMinutes: 45,
        completed: false,
        skipped: false,
      },
      {
        id: `wt-fb-2-${Date.now()}`,
        title: 'Sketch 3 paper wireframes for Sketch-to-Logic Maze Solver',
        module: 'projects',
        estimatedMinutes: 40,
        completed: false,
        skipped: false,
      },
      {
        id: `wt-fb-3-${Date.now()}`,
        title: `Compare JEE vs UCEED sample questions for ${targetCareer}`,
        module: 'discovery',
        estimatedMinutes: 30,
        completed: false,
        skipped: false,
      },
    ];
  }
  return [
    {
      id: `wt-fb-4-${Date.now()}`,
      title: `Finish next active milestone in ${activePhase.toUpperCase()}`,
      module: 'roadmap',
      estimatedMinutes: 60,
      completed: false,
      skipped: false,
    },
    {
      id: `wt-fb-5-${Date.now()}`,
      title: 'Check off 1 build step in your active portfolio project',
      module: 'projects',
      estimatedMinutes: 50,
      completed: false,
      skipped: false,
    },
    {
      id: `wt-fb-6-${Date.now()}`,
      title: 'Shortlist 1 beginner-friendly hackathon or design challenge',
      module: 'discovery',
      estimatedMinutes: 30,
      completed: false,
      skipped: false,
    },
  ];
}

function fallbackChatReply(
  question: string,
  profile: StudentProfile,
  selectedStream: string,
  targetCareer: string,
  readinessScore: number
): string {
  const q = question.toLowerCase();
  if (q.includes('jee') || q.includes('coaching') || q.includes('coding')) {
    return [
      `Right now as a ${profile.currentClass} student aiming for ${targetCareer} via ${selectedStream}, you do NOT need to choose blindly between extreme JEE coaching and coding:`,
      `1. Treat Class 11–12 Math & Physics as your foundation (needed for both B.Tech and Design-Tech like UCEED).`,
      `2. Keep coding & sketching to 3–4 focused hours on weekends—enough to build 2 small proof-of-work projects without hurting board prep.`,
      `Your current Career Readiness Score is ${readinessScore}%. Checking off your next Phase 1 milestone will keep both options open.`,
    ].join('\n\n');
  }
  return [
    `Based on your profile (${profile.currentClass}, interests in ${profile.interests.join(', ')}, active stream ${selectedStream}, and ${readinessScore}% readiness):`,
    `Focus on taking one small visible step this week toward ${targetCareer} rather than trying to plan all 4 years at once. Start with the top open task in your Weekly Action Plan and build Step 1 of your Phase 1 project.`,
  ].join('\n\n');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'pathfinder-os' });
  });

  // Block 1 + Block 2: Aptitude Assessment -> Stream Mapper & 4-Phase Roadmap
  app.post('/api/pathfinder/discover', async (req: Request, res: Response) => {
    const { profile } = req.body as { profile: StudentProfile };
    if (!profile) {
      res.status(400).json({ error: 'Student profile is required.' });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      const fb = fallbackDiscovery(profile);
      res.json({
        ...fb,
        source: 'fallback',
        notice: 'Running in Demo Fallback mode (configure GEMINI_API_KEY for live Gemini generation).',
      });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: [
          'You are guiding an Indian student who just completed Class 10 and is confused about post-10th streams (MPC, BiPC, MEC, HEC, Diploma) and future careers.',
          'Generate:',
          '1) 3 recommended post-Class 10 Indian streams/tracks with matchScore (0-100), simple jargon-free whyItFits explanation, 2-3 traditional Indian degrees (e.g. B.Tech, B.Des, BBA), 2-3 emerging future careers (e.g. AI Product Engineer, UI/UX Systems Architect), and 4 core subjects.',
          '2) 8 roadmap milestones distributed across 4 phases (phase1: Intermediate Classes 11-12, phase2: Early Undergrad / Skill Building, phase3: Proof of Work, phase4: Launch). Tag each milestone pathway as "traditional", "skill_first", or "both".',
          '',
          buildStudentContext({ profile }),
        ].join('\n'),
        config: {
          systemInstruction:
            'You are PathFinder OS Career Architect for Indian Class 10 students. Explain clearly in plain, encouraging English.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              streams: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    streamName: { type: Type.STRING },
                    shortCode: { type: Type.STRING },
                    matchScore: { type: Type.INTEGER },
                    whyItFits: { type: Type.STRING },
                    traditionalDegrees: { type: Type.ARRAY, items: { type: Type.STRING } },
                    emergingCareers: { type: Type.ARRAY, items: { type: Type.STRING } },
                    coreSubjects: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: [
                    'streamName',
                    'shortCode',
                    'matchScore',
                    'whyItFits',
                    'traditionalDegrees',
                    'emergingCareers',
                    'coreSubjects',
                  ],
                },
              },
              milestones: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    phase: { type: Type.STRING, description: 'phase1 | phase2 | phase3 | phase4' },
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    timeframe: { type: Type.STRING },
                    outcome: { type: Type.STRING },
                    pathway: { type: Type.STRING, description: 'traditional | skill_first | both' },
                  },
                  required: ['phase', 'title', 'description', 'timeframe', 'outcome', 'pathway'],
                },
              },
            },
            required: ['streams', 'milestones'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        streams: Array<Omit<StreamRecommendation, 'id' | 'isSelected'>>;
        milestones: Array<Omit<RoadmapMilestone, 'id' | 'status'>>;
      };

      const validPhases = new Set(['phase1', 'phase2', 'phase3', 'phase4']);
      const validPathways = new Set(['traditional', 'skill_first', 'both']);

      const streams: StreamRecommendation[] = (parsed.streams || []).slice(0, 3).map((s, idx) => ({
        id: `stream-${Date.now()}-${idx}`,
        streamName: s.streamName,
        shortCode: s.shortCode,
        matchScore: Math.max(50, Math.min(99, Math.round(s.matchScore || 85))),
        whyItFits: s.whyItFits,
        traditionalDegrees: s.traditionalDegrees || [],
        emergingCareers: s.emergingCareers || [],
        coreSubjects: s.coreSubjects || [],
        isSelected: idx === 0,
      }));

      const milestones: RoadmapMilestone[] = (parsed.milestones || []).map((m, idx) => ({
        id: `ms-${Date.now()}-${idx}`,
        phase: (validPhases.has(m.phase) ? m.phase : 'phase1') as RoadmapPhaseId,
        title: m.title,
        description: m.description,
        timeframe: m.timeframe,
        outcome: m.outcome,
        pathway: (validPathways.has(m.pathway) ? m.pathway : 'both') as PathwayMode | 'both',
        status: idx === 0 ? 'completed' : 'pending',
      }));

      res.json({ streams, milestones, source: 'gemini' });
    } catch (err) {
      const fb = fallbackDiscovery(profile);
      const msg = err instanceof Error ? err.message : 'Gemini request failed';
      res.json({
        ...fb,
        source: 'fallback',
        notice: `Switched to Demo Fallback (${msg}).`,
      });
    }
  });

  // Block 4: Skill-Matched Project Generator (3 tailored project blueprints for active phase)
  app.post('/api/pathfinder/projects', async (req: Request, res: Response) => {
    const { profile, selectedStream, targetCareer, activePhase } = req.body as {
      profile: StudentProfile;
      selectedStream: string;
      targetCareer: string;
      activePhase: RoadmapPhaseId;
    };

    const ai = getAiClient();
    if (!ai) {
      res.json({
        projects: fallbackProjects(activePhase, targetCareer),
        source: 'fallback',
        notice: 'Running in Demo Fallback mode (configure GEMINI_API_KEY for live Gemini generation).',
      });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: [
          `Generate 3 tailored portfolio project ideas specifically calibrated to ${activePhase} of the student's roadmap.`,
          'phase1 = Beginner Class 10/11 level (fun, visual, small scope); phase2 = Early Undergrad; phase3 = Hackathon/AI app; phase4 = Production portfolio build.',
          'Each project needs techStack, 3-4 step build checklist, and README overview/features/outcomes.',
          '',
          buildStudentContext({ profile, selectedStream, targetCareer, activePhase }),
        ].join('\n'),
        config: {
          systemInstruction:
            'You are PathFinder OS Project Architect. Design tangible, exciting projects tailored to Indian students progressing from Class 10 to industry.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              projects: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    difficulty: { type: Type.STRING, description: 'Beginner | Intermediate | Builder' },
                    tagline: { type: Type.STRING },
                    whyThisFits: { type: Type.STRING },
                    techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
                    estimatedTime: { type: Type.STRING },
                    steps: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          title: { type: Type.STRING },
                          detail: { type: Type.STRING },
                        },
                        required: ['title', 'detail'],
                      },
                    },
                    readmeOverview: { type: Type.STRING },
                    readmeFeatures: { type: Type.ARRAY, items: { type: Type.STRING } },
                    readmeOutcomes: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: [
                    'title',
                    'difficulty',
                    'tagline',
                    'whyThisFits',
                    'techStack',
                    'estimatedTime',
                    'steps',
                    'readmeOverview',
                    'readmeFeatures',
                    'readmeOutcomes',
                  ],
                },
              },
            },
            required: ['projects'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        projects: Array<{
          title: string;
          difficulty: string;
          tagline: string;
          whyThisFits: string;
          techStack: string[];
          estimatedTime: string;
          steps: Array<{ title: string; detail: string }>;
          readmeOverview: string;
          readmeFeatures: string[];
          readmeOutcomes: string[];
        }>;
      };

      const validDiff = new Set(['Beginner', 'Intermediate', 'Builder']);
      const projects: ProjectIdea[] = (parsed.projects || []).slice(0, 3).map((p, idx) => ({
        id: `proj-${Date.now()}-${idx}`,
        phase: activePhase,
        title: p.title,
        difficulty: (validDiff.has(p.difficulty) ? p.difficulty : 'Beginner') as ProjectIdea['difficulty'],
        tagline: p.tagline,
        whyThisFits: p.whyThisFits,
        techStack: p.techStack || [],
        estimatedTime: p.estimatedTime || '8 hours',
        steps: (p.steps || []).map((st, sIdx) => ({
          id: `ps-${Date.now()}-${idx}-${sIdx}`,
          title: st.title,
          detail: st.detail,
          completed: false,
        })),
        readmeSections: {
          overview: p.readmeOverview,
          features: p.readmeFeatures || [],
          learningOutcomes: p.readmeOutcomes || [],
        },
      }));

      res.json({ projects, source: 'gemini' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini request failed';
      res.json({
        projects: fallbackProjects(activePhase, targetCareer),
        source: 'fallback',
        notice: `Switched to Demo Fallback (${msg}).`,
      });
    }
  });

  // Block 8: Career Agent (Weekly Plan & Context-Aware Ask My Agent)
  app.post('/api/pathfinder/agent', async (req: Request, res: Response) => {
    const {
      mode,
      profile,
      selectedStream,
      targetCareer,
      pathwayMode,
      activePhase,
      readinessScore,
      milestones,
      weeklyTasks,
      question,
      history,
    } = req.body as {
      mode: 'weekly_plan' | 'chat';
      profile: StudentProfile;
      selectedStream: string;
      targetCareer: string;
      pathwayMode: PathwayMode;
      activePhase: RoadmapPhaseId;
      readinessScore: number;
      milestones: RoadmapMilestone[];
      weeklyTasks: WeeklyTask[];
      question?: string;
      history?: AgentMessage[];
    };

    const ai = getAiClient();

    if (mode === 'weekly_plan') {
      if (!ai) {
        res.json({
          weeklyTasks: fallbackWeeklyTasks(activePhase, targetCareer),
          source: 'fallback',
          notice: 'Running in Demo Fallback mode (configure GEMINI_API_KEY for live Gemini generation).',
        });
        return;
      }

      try {
        const response = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: [
            'Generate exactly 3 concrete, bite-sized Career Action Plan tasks for THIS WEEK grounded in the student context.',
            'Keep each task realistic for a Class 10/11 student (30-60 mins) and map module to one of: discovery, roadmap, projects.',
            '',
            buildStudentContext({
              profile,
              selectedStream,
              targetCareer,
              pathwayMode,
              activePhase,
              readinessScore,
              milestones,
              weeklyTasks,
            }),
          ].join('\n'),
          config: {
            systemInstruction:
              'You are PathFinder OS Career Agent. Produce encouraging, concrete weekly micro-tasks.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                tasks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      module: { type: Type.STRING, description: 'discovery | roadmap | projects' },
                      estimatedMinutes: { type: Type.INTEGER },
                    },
                    required: ['title', 'module', 'estimatedMinutes'],
                  },
                },
              },
              required: ['tasks'],
            },
          },
        });

        const parsed = JSON.parse((response.text ?? '{}').trim()) as {
          tasks: Array<{ title: string; module: string; estimatedMinutes: number }>;
        };
        const validModules = new Set(['discovery', 'roadmap', 'projects']);
        const nextTasks: WeeklyTask[] = (parsed.tasks || []).slice(0, 3).map((t, idx) => ({
          id: `wt-${Date.now()}-${idx}`,
          title: t.title,
          module: (validModules.has(t.module) ? t.module : 'roadmap') as WeeklyTask['module'],
          estimatedMinutes: Math.max(15, Math.round(t.estimatedMinutes || 35)),
          completed: false,
          skipped: false,
        }));

        res.json({ weeklyTasks: nextTasks, source: 'gemini' });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Gemini request failed';
        res.json({
          weeklyTasks: fallbackWeeklyTasks(activePhase, targetCareer),
          source: 'fallback',
          notice: `Switched to Demo Fallback (${msg}).`,
        });
      }
      return;
    }

    // Chat mode ("Ask My Agent")
    const studentQuestion = question?.trim() || 'What should I focus on next?';
    if (!ai) {
      res.json({
        reply: fallbackChatReply(
          studentQuestion,
          profile,
          selectedStream,
          targetCareer,
          readinessScore
        ),
        source: 'fallback',
        notice: 'Running in Demo Fallback mode (configure GEMINI_API_KEY for live Gemini mentoring).',
      });
      return;
    }

    try {
      const recentChat = (history || [])
        .slice(-6)
        .map((m) => `${m.role === 'user' ? profile.name : 'PathFinder Agent'}: ${m.content}`)
        .join('\n');

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: [
          'Student Context:',
          buildStudentContext({
            profile,
            selectedStream,
            targetCareer,
            pathwayMode,
            activePhase,
            readinessScore,
            milestones,
            weeklyTasks,
          }),
          '',
          recentChat ? `Conversation so far:\n${recentChat}\n` : '',
          `Student Question: ${studentQuestion}`,
        ].join('\n'),
        config: {
          systemInstruction:
            'You are PathFinder OS Personal AI Career Agent for Indian students transitioning from Class 10 onward. Give direct, reassuring, practical advice grounded strictly in their stream, target career, and readiness score. Never give vague generic boilerplate.',
        },
      });

      res.json({
        reply:
          response.text ||
          fallbackChatReply(
            studentQuestion,
            profile,
            selectedStream,
            targetCareer,
            readinessScore
          ),
        source: 'gemini',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini request failed';
      res.json({
        reply: fallbackChatReply(
          studentQuestion,
          profile,
          selectedStream,
          targetCareer,
          readinessScore
        ),
        source: 'fallback',
        notice: `Switched to Demo Fallback (${msg}).`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PathFinder OS server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start PathFinder OS server:', err);
  process.exit(1);
});
