import React, { useState } from 'react';
import {
  Sparkles,
  Check,
  Plus,
  X,
  ArrowRight,
  Compass,
} from 'lucide-react';
import { APTITUDE_QUESTIONS } from '../../data/aaravDemo';
import type {
  AptitudeAnswers,
  PathFinderState,
  StudentProfile,
} from '../../types/career';

interface DiscoveryViewProps {
  state: PathFinderState;
  onUpdateProfileAndDiscover: (profile: StudentProfile) => Promise<void>;
  onSelectStream: (streamId: string, careerTitle?: string) => void;
  onSelectTargetCareer: (career: string) => void;
  onInterestChanged: (updatedProfile: StudentProfile) => void;
  onGoToRoadmap: () => void;
  isDiscovering: boolean;
}

const INDIAN_STREAM_CHEATSHEET = [
  {
    code: 'MPC',
    full: 'Math · Physics · Chemistry',
    unlocks: 'B.Tech, B.Des (UCEED), Architecture, Data Science, AI Engineering',
  },
  {
    code: 'BiPC',
    full: 'Biology · Physics · Chemistry',
    unlocks: 'MBBS, Biotechnology, Bioinformatics, Genetics, Health-Tech',
  },
  {
    code: 'MEC',
    full: 'Math · Economics · Commerce',
    unlocks: 'FinTech, Quantitative Economics, Product Analytics, BBA',
  },
  {
    code: 'HEC',
    full: 'History · Economics · Civics',
    unlocks: 'Law (CLAT), Public Policy, Behavioral UX Research, Journalism',
  },
  {
    code: 'Diploma',
    full: 'Polytechnic / Vocational',
    unlocks: 'Early Applied Engineering, Lateral B.Tech, Studio Design Prototyping',
  },
];

export const DiscoveryView: React.FC<DiscoveryViewProps> = ({
  state,
  onUpdateProfileAndDiscover,
  onSelectStream,
  onSelectTargetCareer,
  onInterestChanged,
  onGoToRoadmap,
  isDiscovering,
}) => {
  const [name, setName] = useState(state.profile.name);
  const [boardOrCity, setBoardOrCity] = useState(state.profile.boardOrCity);
  const [interests, setInterests] = useState<string[]>(state.profile.interests);
  const [newInterest, setNewInterest] = useState('');
  const [aptitude, setAptitude] = useState<AptitudeAnswers>(
    state.profile.aptitude
  );

  const buildProfile = (nextInterests = interests): StudentProfile => ({
    ...state.profile,
    name: name.trim() || 'Aarav',
    boardOrCity: boardOrCity.trim() || 'CBSE · India',
    interests: nextInterests,
    aptitude,
  });

  const handleAddInterest = () => {
    const val = newInterest.trim();
    if (!val || interests.includes(val)) return;
    const next = [...interests, val];
    setInterests(next);
    setNewInterest('');
    onInterestChanged(buildProfile(next));
  };

  const handleRemoveInterest = (item: string) => {
    const next = interests.filter((i) => i !== item);
    setInterests(next);
    onInterestChanged(buildProfile(next));
  };

  const handleRunAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateProfileAndDiscover(buildProfile());
  };

  return (
    <div className="space-y-8">
      {/* Header Summary */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="text-xs font-medium text-blue-700">
              Block 1 · Discover Your Career
            </div>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 text-balance">
              Where should I start after Class 10?
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              Answer 4 quick questions about how you think and what you enjoy. PathFinder OS maps your strengths to the right post-10th stream, Indian degrees, and emerging careers.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToRoadmap}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <span>Open 4-Phase Roadmap</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* Interactive 4-Question AI Aptitude & Interest Profiler */}
      <form
        onSubmit={handleRunAssessment}
        className="rounded-xl border border-slate-200 bg-white"
      >
        <div className="border-b border-slate-200 px-6 py-4">
          <h3 className="text-base font-semibold text-slate-900">
            AI Aptitude & Interest Profiler
          </h3>
          <p className="text-xs text-slate-500">
            Pre-loaded with {state.profile.name}’s Class 10 demo answers — tweak anything below to see the AI adapt live.
          </p>
        </div>

        <div className="space-y-6 p-6">
          {/* Quick Profile Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pf-name"
                className="block text-xs font-medium text-slate-700"
              >
                Student Name
              </label>
              <input
                id="pf-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="pf-board"
                className="block text-xs font-medium text-slate-700"
              >
                Board & City
              </label>
              <input
                id="pf-board"
                type="text"
                value={boardOrCity}
                onChange={(e) => setBoardOrCity(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Interests Editor */}
          <div>
            <label
              htmlFor="pf-interest"
              className="block text-xs font-medium text-slate-700"
            >
              Hobbies & Interests (changing these alerts your Career Agent)
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="pf-interest"
                type="text"
                value={newInterest}
                onChange={(e) => setNewInterest(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddInterest();
                  }
                }}
                placeholder="e.g. Biology, Finance, Game Art, Robotics"
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddInterest}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {interests.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleRemoveInterest(item)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                >
                  <span>{item}</span>
                  <X className="h-3 w-3" />
                </button>
              ))}
            </div>
          </div>

          {/* 4 Card-Based Aptitude Questions */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {APTITUDE_QUESTIONS.map((q) => {
              const currentVal = aptitude[q.id];
              return (
                <div
                  key={q.id}
                  className="rounded-lg border border-slate-200 bg-slate-50/50 p-4"
                >
                  <div className="text-sm font-medium text-slate-900">
                    {q.question}
                  </div>
                  <div className="mt-3 space-y-2">
                    {q.options.map((opt) => {
                      const active = currentVal === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setAptitude((prev) => ({ ...prev, [q.id]: opt }))
                          }
                          className={`flex w-full items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                            active
                              ? 'border-blue-600 bg-blue-50 text-blue-800 font-medium'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                              active
                                ? 'border-blue-600 bg-blue-600 text-white'
                                : 'border-slate-300 bg-white'
                            }`}
                          >
                            {active && <Check className="h-3 w-3" />}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <span className="text-xs text-slate-500">
            Re-generates stream fit scores and your 4-phase milestone roadmap.
          </span>
          <button
            type="submit"
            disabled={isDiscovering}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-4 w-4" />
            {isDiscovering
              ? 'Mapping Streams & Careers...'
              : 'Analyze & Map My Career'}
          </button>
        </div>
      </form>

      {/* Stream & Emerging Career Mapper */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Stream & Emerging Career Mapper
            </h3>
            <p className="text-xs text-slate-500">
              Compare recommended streams, traditional Indian degrees, and high-growth future careers.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Compass className="h-3.5 w-3.5" />
            Click any career to set it as your target
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {state.streams.map((stream) => (
            <div
              key={stream.id}
              className={`flex flex-col justify-between rounded-xl border bg-white p-6 transition-colors ${
                stream.isSelected
                  ? 'border-blue-600 ring-1 ring-blue-600'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-500">
                    {stream.shortCode}
                  </span>
                  <span className="font-mono text-sm font-semibold text-blue-700 tabular-nums">
                    {stream.matchScore}% fit
                  </span>
                </div>

                <div>
                  <h4 className="text-base font-semibold text-slate-900">
                    {stream.streamName}
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {stream.whyItFits}
                  </p>
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <div className="text-xs font-medium text-slate-500">
                    Traditional Degrees
                  </div>
                  <div className="mt-1 text-xs text-slate-800">
                    {stream.traditionalDegrees.join(' · ')}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <div className="text-xs font-medium text-slate-500">
                    Emerging Future Careers
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {stream.emergingCareers.map((career) => {
                      const activeCareer = state.targetCareer === career;
                      return (
                        <button
                          key={career}
                          type="button"
                          onClick={() => {
                            if (!stream.isSelected) {
                              onSelectStream(stream.id, career);
                            } else {
                              onSelectTargetCareer(career);
                            }
                          }}
                          className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                            activeCareer
                              ? 'border-blue-600 bg-blue-50 text-blue-700'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          {activeCareer ? '✓ ' : ''}
                          {career}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <div className="text-xs font-medium text-slate-500">
                    Class 11–12 Subjects
                  </div>
                  <div className="mt-1 font-mono text-xs text-slate-600">
                    {stream.coreSubjects.join(', ')}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onSelectStream(stream.id, stream.emergingCareers[0])
                }
                className={`mt-5 w-full rounded-lg px-4 py-2 text-xs font-medium transition-colors ${
                  stream.isSelected
                    ? 'bg-blue-50 text-blue-700'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {stream.isSelected
                  ? 'Active Stream Selected'
                  : `Switch to ${stream.shortCode}`}
              </button>
            </div>
          ))}
        </div>

        {/* Post-10th Indian Stream Reference Table */}
        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-6 py-3.5">
            <h4 className="text-sm font-semibold text-slate-900">
              Quick Decoded Guide: Post-Class 10 Indian Streams
            </h4>
          </div>
          <div className="divide-y divide-slate-100">
            {INDIAN_STREAM_CHEATSHEET.map((row) => (
              <div
                key={row.code}
                className="grid grid-cols-1 gap-2 px-6 py-3 text-xs sm:grid-cols-12 sm:items-center"
              >
                <span className="font-mono font-semibold text-slate-900 sm:col-span-2">
                  {row.code}
                </span>
                <span className="text-slate-600 sm:col-span-4">{row.full}</span>
                <span className="text-slate-700 sm:col-span-6">
                  Unlocks: {row.unlocks}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
