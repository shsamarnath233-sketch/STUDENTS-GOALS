import type { PathFinderState, RoadmapPhaseId } from '../types/career';

export const PHASE_META: Record<
  RoadmapPhaseId,
  {
    number: string;
    title: string;
    subtitle: string;
  }
> = {
  phase1: {
    number: 'Phase 1',
    title: 'Intermediate (Classes 11–12)',
    subtitle: 'Foundational subjects, stream clarity & beginner building habits',
  },
  phase2: {
    number: 'Phase 2',
    title: 'Early Undergrad / Skill Building',
    subtitle: 'Core tech, design systems, domain depth & certifications',
  },
  phase3: {
    number: 'Phase 3',
    title: 'Proof of Work',
    subtitle: 'Hackathons, open-source contributions & flagship portfolio builds',
  },
  phase4: {
    number: 'Phase 4',
    title: 'Launch',
    subtitle: 'Internships, interview readiness & first full-time role',
  },
};

export const APTITUDE_QUESTIONS = [
  {
    id: 'analyticalStyle',
    question: '1. When given a tricky puzzle or brainteaser, how do you naturally solve it?',
    options: [
      'Break it into smaller logical rules step by step',
      'Draw a rough sketch or diagram to see the pattern',
      'Test a quick idea by trial and error until it clicks',
      'Discuss and brainstorm approaches with friends',
    ],
  },
  {
    id: 'creativeInterest',
    question: '2. Which weekend activity makes you lose track of time?',
    options: [
      'Sketching interfaces, characters, or product concepts',
      'Solving math/logic riddles or writing small scripts',
      'Taking gadgets apart or building physical models',
      'Organizing events, debating ideas, or tracking trends',
    ],
  },
  {
    id: 'workPreference',
    question: '3. What kind of future work environment sounds energizing?',
    options: [
      'Building interactive software products with designers and engineers',
      'Researching science, medicine, or deep lab breakthroughs',
      'Leading business strategy, finance, or startup growth',
      'Independent studio craft, storytelling, or visual architecture',
    ],
  },
  {
    id: 'problemFocus',
    question: '4. What confuses you most right after Class 10?',
    options: [
      'Picking between MPC, BiPC, MEC, HEC, or Diploma without regret',
      'Whether to join intense coaching (JEE/NEET) or build practical skills',
      'Knowing which emerging AI/tech careers will actually exist in 5 years',
      'How to start real projects when I only know school basics',
    ],
  },
] as const;

export const INITIAL_AARAV_STATE: PathFinderState = {
  profile: {
    name: 'Aarav',
    avatarUrl: '/src/assets/images/avatar_demo_student_1796313188437.jpg',
    currentClass: 'Class 10 Completed',
    boardOrCity: 'CBSE · Bengaluru',
    interests: ['Logic Puzzles', 'Sketching', 'Digital Products'],
    confusionTopics: ['MPC vs BiPC vs MEC vs HEC vs Diploma', 'JEE vs Coding'],
    aptitude: {
      analyticalStyle: 'Break it into smaller logical rules step by step',
      creativeInterest: 'Sketching interfaces, characters, or product concepts',
      workPreference:
        'Building interactive software products with designers and engineers',
      problemFocus:
        'Picking between MPC, BiPC, MEC, HEC, or Diploma without regret',
    },
  },
  pathwayMode: 'traditional',
  activePhase: 'phase1',
  targetCareer: 'AI Product Engineer',
  streams: [
    {
      id: 'stream-mpc-cs',
      streamName: 'MPC + Computer Science (Math, Physics, Chemistry)',
      shortCode: 'MPC + CS',
      matchScore: 95,
      whyItFits:
        'Your love for logic puzzles matches Mathematics & Computer Science, while sketching connects directly to IIT UCEED (B.Des) and interactive UI engineering. MPC keeps both B.Tech and B.Des doors wide open.',
      traditionalDegrees: ['B.Tech Computer Science', 'B.Des (IIT UCEED / NID)', 'B.S. Data Science'],
      emergingCareers: ['AI Product Engineer', 'UI/UX Systems Architect', 'Interactive Graphics Engineer'],
      coreSubjects: ['Mathematics', 'Physics', 'Chemistry', 'Computer Science (Python)'],
      isSelected: true,
    },
    {
      id: 'stream-mec',
      streamName: 'MEC + Informatics (Math, Economics, Commerce)',
      shortCode: 'MEC',
      matchScore: 78,
      whyItFits:
        'Great if you want to skip Chemistry and focus on product analytics, economics, and business logic—though it closes standard B.Tech engineering admissions in India.',
      traditionalDegrees: ['BBA Product Analytics', 'B.A. Economics (Hons)', 'BCA'],
      emergingCareers: ['Product Manager', 'Growth & Decision Analyst', 'FinTech Strategist'],
      coreSubjects: ['Mathematics', 'Economics', 'Accountancy', 'Informatics'],
      isSelected: false,
    },
    {
      id: 'stream-diploma',
      streamName: 'Polytechnic Diploma / Design-Tech Vocational Track',
      shortCode: 'Diploma / Design',
      matchScore: 74,
      whyItFits:
        'Lets you start hands-on coding or visual design right after Class 10 without Class 11–12 board exams, though fewer top universities accept it directly compared to MPC.',
      traditionalDegrees: ['Diploma in CS / Design', 'Lateral Entry B.Tech', 'B.Voc Digital Design'],
      emergingCareers: ['Design Technologist', 'Front-End Prototype Developer'],
      coreSubjects: ['Applied Math', 'Web Prototyping', 'Visual Communication', 'C / Python'],
      isSelected: false,
    },
  ],
  milestones: [
    {
      id: 'ms-p1-1',
      phase: 'phase1',
      title: 'Choose MPC + Computer Science for Class 11',
      description:
        'Lock Mathematics, Physics, Chemistry, and Python CS as your Class 11 combination instead of guessing blindly among BiPC/MEC/HEC.',
      timeframe: 'Month 1',
      outcome: 'Confirmed Class 11 subject registration',
      pathway: 'both',
      status: 'completed',
    },
    {
      id: 'ms-p1-2',
      phase: 'phase1',
      title: 'Set Up Weekend Logic + Sketching Notebook',
      description:
        'Combine your two strengths: solve 3 Python/logic puzzles and sketch 1 app screen wireframe every weekend.',
      timeframe: 'Months 2–6',
      outcome: '15 Python scripts + 10 paper UI wireframes',
      pathway: 'both',
      status: 'pending',
    },
    {
      id: 'ms-p1-3',
      phase: 'phase1',
      title: 'Prepare Smartly for JEE Mains & UCEED (No Burnout)',
      description:
        'Focus on NCERT Math & Physics concepts for JEE while practicing visual spatial puzzles for IIT B.Des (UCEED).',
      timeframe: 'Classes 11–12',
      outcome: 'Entrance readiness for both B.Tech and B.Des',
      pathway: 'traditional',
      status: 'pending',
    },
    {
      id: 'ms-p1-4',
      phase: 'phase1',
      title: 'Ship 2 Tiny Interactive Web Tools Before Class 12 Boards',
      description:
        'Skip 10-hour coaching marathons and launch 2 real browser projects using HTML, JavaScript, and Canvas.',
      timeframe: 'Classes 11–12',
      outcome: '2 live URLs on GitHub Pages',
      pathway: 'skill_first',
      status: 'pending',
    },
    {
      id: 'ms-p2-1',
      phase: 'phase2',
      title: 'Master TypeScript, React & Data Structures',
      description:
        'Connect visual UI intuition with clean component architecture, APIs, and core algorithmic problem solving.',
      timeframe: 'Year 1–2',
      outcome: 'Verified GitHub component library + DSA foundation',
      pathway: 'both',
      status: 'pending',
    },
    {
      id: 'ms-p2-2',
      phase: 'phase2',
      title: 'Learn Applied AI & Structured LLM Integration',
      description:
        'Build server-backed AI features using structured JSON schemas and clean user workflows.',
      timeframe: 'Year 2',
      outcome: 'First full-stack AI web app deployed',
      pathway: 'skill_first',
      status: 'pending',
    },
    {
      id: 'ms-p3-1',
      phase: 'phase3',
      title: 'Participate in Smart India Hackathon (SIH) & Design Jams',
      description:
        'Lead UI sketching + front-end/AI prototyping in a 4-person college team to ship under 36-hour deadlines.',
      timeframe: 'Year 2–3',
      outcome: 'Hackathon finalist project + team demo video',
      pathway: 'both',
      status: 'pending',
    },
    {
      id: 'ms-p3-2',
      phase: 'phase3',
      title: 'Publish 2 Flagship Proof-of-Work Case Studies',
      description:
        'Document architecture diagrams, sketches-to-code evolution, and user testing metrics on GitHub.',
      timeframe: 'Year 3',
      outcome: 'Recruiter-ready portfolio website',
      pathway: 'both',
      status: 'pending',
    },
    {
      id: 'ms-p4-1',
      phase: 'phase4',
      title: 'Complete Summer Product Engineering Internship',
      description:
        'Apply to product startups and tech teams using your live proof-of-work projects and earn a pre-placement offer.',
      timeframe: 'Year 3–4',
      outcome: 'Paid internship & first full-time AI Product Engineer offer',
      pathway: 'both',
      status: 'pending',
    },
  ],
  projects: [
    {
      id: 'proj-p1-maze',
      phase: 'phase1',
      title: 'Sketch-to-Logic Maze Solver',
      difficulty: 'Beginner',
      tagline:
        'Draw maze walls on a clean grid and watch a step-by-step pathfinder solve your puzzle.',
      whyThisFits:
        'Turns Aarav’s sketching and logic-puzzle interests into a first visual programming project right after Class 10.',
      techStack: ['HTML5 Canvas', 'JavaScript', 'CSS'],
      estimatedTime: '6 hours',
      steps: [
        {
          id: 'step-m-1',
          title: 'Sketch 3 Grid Mazes on Paper',
          detail: 'Draw 10x10 square grids with a start cell, goal cell, and blocked walls.',
          completed: true,
        },
        {
          id: 'step-m-2',
          title: 'Build Interactive Grid Canvas',
          detail: 'Render a clickable 10x10 grid in HTML/JS where clicking toggles wall blocks.',
          completed: false,
        },
        {
          id: 'step-m-3',
          title: 'Animate Shortest-Path Search',
          detail: 'Use a simple queue (BFS) to color explored squares and highlight the winning path.',
          completed: false,
        },
      ],
      readmeSections: {
        overview:
          'A beginner-friendly visual pathfinding playground built right after Class 10 to connect grid sketching with graph logic.',
        features: [
          'Click-to-draw custom maze walls',
          'Step-by-step shortest path animation',
          'Instant reset and preset puzzle layouts',
        ],
        learningOutcomes: [
          '2D coordinate grids in JavaScript',
          'Breadth-First Search queue fundamentals',
          'Translating paper sketches into interactive UI',
        ],
      },
    },
    {
      id: 'proj-p1-planner',
      phase: 'phase1',
      title: 'MPC + Sketching Balance Tracker',
      difficulty: 'Beginner',
      tagline:
        'A distraction-free study schedule built to balance Class 11 Math/Physics with creative sketching.',
      whyThisFits:
        'Directly solves Class 11 time-management anxiety while teaching React state fundamentals.',
      techStack: ['React', 'Tailwind CSS', 'LocalStorage'],
      estimatedTime: '8 hours',
      steps: [
        {
          id: 'step-pl-1',
          title: 'Sketch Desktop & Mobile Wireframes',
          detail: 'Draw 3 clean cards for Math, Physics, and Weekend Sketching blocks.',
          completed: false,
        },
        {
          id: 'step-pl-2',
          title: 'Build Checkoff & Streak Counter',
          detail: 'Track weekly study hours and persist state in browser LocalStorage.',
          completed: false,
        },
      ],
      readmeSections: {
        overview:
          'Personal weekly study balancer tailored for Indian Class 11 students.',
        features: [
          'Subject time allocation bars',
          'Persistent checkoff state',
          'Burnout prevention break reminder',
        ],
        learningOutcomes: [
          'React state hooks',
          'Clean dashboard typography',
          'Client-side persistence',
        ],
      },
    },
    {
      id: 'proj-p1-optics',
      phase: 'phase1',
      title: 'Interactive Ray & Mirror Sketchpad',
      difficulty: 'Intermediate',
      tagline:
        'Drag mirrors on an SVG canvas and watch Class 10/11 light reflection angles update live.',
      whyThisFits:
        'Connects Class 10 Optics & Geometry directly with interactive visual simulation.',
      techStack: ['SVG', 'TypeScript', 'Trigonometry'],
      estimatedTime: '10 hours',
      steps: [
        {
          id: 'step-op-1',
          title: 'Render Incident Light Ray in SVG',
          detail: 'Plot a clean laser source and flat mirror line on a coordinate grid.',
          completed: false,
        },
        {
          id: 'step-op-2',
          title: 'Compute Reflected Angle Live',
          detail: 'Apply angle-of-incidence = angle-of-reflection math as the user drags the slider.',
          completed: false,
        },
      ],
      readmeSections: {
        overview:
          'Visual physics sandbox turning textbook optics diagrams into live browser math.',
        features: [
          'Interactive mirror rotation slider',
          'Live angle readout in degrees',
          'Clean SVG ray diagram',
        ],
        learningOutcomes: [
          'Trigonometry in code',
          'SVG vector coordinates',
          'Interactive educational UI',
        ],
      },
    },
  ],
  selectedProjectId: 'proj-p1-maze',
  weeklyTasks: [
    {
      id: 'wt-1',
      title: 'Complete 1 Python basics module (variables & loops)',
      module: 'roadmap',
      estimatedMinutes: 45,
      completed: true,
      skipped: false,
    },
    {
      id: 'wt-2',
      title: 'Sketch 3 wireframes for Sketch-to-Logic Maze Solver',
      module: 'projects',
      estimatedMinutes: 35,
      completed: false,
      skipped: false,
    },
    {
      id: 'wt-3',
      title: 'Register for a beginner Class 10–12 online ideathon',
      module: 'discovery',
      estimatedMinutes: 25,
      completed: false,
      skipped: false,
    },
  ],
  agentMessages: [
    {
      id: 'msg-init-1',
      role: 'assistant',
      content:
        'Hi Aarav! Finishing Class 10 with interests in logic puzzles and sketching is actually a huge advantage. Based on your profile, **MPC + Computer Science** keeps both **B.Tech** and **IIT B.Des (UCEED)** open—leading toward careers like **AI Product Engineer**. Check off your weekly tasks or explore Phase 1 below!',
      timestamp: 'Just now',
    },
  ],
  pendingNudge: null,
  aiModeStatus: {
    source: 'gemini',
  },
};
