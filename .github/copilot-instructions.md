# Project Context: PathForge AI (Career OS)
PathForge AI is a personal AI Career Operating System designed to guide students from Class 10 to their first job by connecting career discovery, roadmaps, skill building, projects, and job applications into one continuous workflow.

## Core Design & Architecture Principles
- **Persona-Aware Guidance:** All AI prompts and recommendations must adapt to the user's `education_level` (`class10`, `intermediate`, `undergrad`, `final_year`, `graduate`).
- **Action-Oriented UX:** Prioritize "Next Best Action" recommendations over passive lists. Every module should connect back to the student's active roadmap and readiness score.
- **No-Login Demo Access:** Ensure the deployed app opens directly into an interactive experience or one-click student demo mode in an incognito browser without requiring authentication first.
- **Security:** Never hardcode API keys. Always use environment variables (`process.env` or `import.meta.env`).
