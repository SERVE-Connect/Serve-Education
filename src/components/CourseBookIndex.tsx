import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Lock,
  Play,
  Award,
  Search,
  Share2,
  BarChart3,
  Globe,
  Sparkles,
  ArrowLeft,
  Target,
  Check
} from 'lucide-react';
import { Course, CourseFolder, CourseLevel, TestScore } from '../types';

export interface SeriesPreface {
  subtitle: string;
  summary: string;
  durationLabel: string;
  totalPhases: number;
  languages: string[];
  prerequisites: string;
  techStack: string[];
  outcomes: string[];
}

interface CourseBookIndexProps {
  seriesId: string;
  seriesTitle: string;
  preface?: SeriesPreface;
  folders: CourseFolder[];
  courses: Course[];
  testScores: TestScore[];
  isAdmin: boolean;
  isSignedIn: boolean;
  lastReadCourseId?: string | null;
  isCourseLocked: (course: Course) => boolean;
  onOpenCourse: (course: Course) => void;
  onOpenReportCard: () => void;
  onBackToCatalog: () => void;
  onShareTrack: (track: CourseFolder) => void;
  onShareSeries: () => void;
}

const LEVEL_STYLES: Record<CourseLevel, { badge: string; ring: string }> = {
  Basic:        { badge: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30', ring: 'from-sky-500 to-cyan-400' },
  Intermediate: { badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30', ring: 'from-amber-500 to-orange-400' },
  Advanced:     { badge: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30', ring: 'from-purple-500 to-fuchsia-400' },
  Pro:          { badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30', ring: 'from-emerald-500 to-teal-400' },
  Expert:       { badge: 'bg-yellow-500/15 text-yellow-800 dark:text-yellow-300 border-yellow-500/40', ring: 'from-yellow-500 to-amber-400' },
};

export const CourseBookIndex: React.FC<CourseBookIndexProps> = ({
  seriesTitle,
  preface,
  folders,
  courses,
  testScores,
  isAdmin,
  isSignedIn,
  lastReadCourseId,
  isCourseLocked,
  onOpenCourse,
  onOpenReportCard,
  onBackToCatalog,
  onShareTrack,
  onShareSeries
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'completed' | 'weak'>('all');

  const scoreByCourse = useMemo(() => {
    const map = new Map<string, TestScore>();
    testScores.forEach(s => {
      const prev = map.get(s.courseId);
      if (!prev || s.percentage > prev.percentage) map.set(s.courseId, s);
    });
    return map;
  }, [testScores]);

  const seriesCourses = useMemo(
    () => [...courses].sort((a, b) => (a.partNumber || 999) - (b.partNumber || 999)),
    [courses]
  );

  const rootFolder = folders.find(f => f.parentId === null && folders.some(ch => ch.parentId === f.id && ch.level));
  const tracks = useMemo(
    () => folders
      .filter(f => (rootFolder ? f.parentId === rootFolder.id : Boolean(f.level)))
      .sort((a, b) => (a.order || 0) - (b.order || 0)),
    [folders, rootFolder]
  );

  const phasesByTrack = useMemo(() => {
    const map = new Map<string, CourseFolder[]>();
    tracks.forEach(t => {
      map.set(
        t.id,
        folders
          .filter(f => f.parentId === t.id)
          .sort((a, b) => (a.order || 0) - (b.order || 0))
      );
    });
    return map;
  }, [folders, tracks]);

  const totalHours = useMemo(
    () => Math.round(seriesCourses.reduce((acc, c) => acc + (c.estimatedMinutes || 45), 0) / 60),
    [seriesCourses]
  );

  const passedCount = useMemo(
    () => seriesCourses.filter(c => {
      const sc = scoreByCourse.get(c.id);
      return Boolean(sc && (sc.passed || sc.percentage >= 50));
    }).length,
    [seriesCourses, scoreByCourse]
  );

  const overallPct = seriesCourses.length ? Math.round((passedCount / seriesCourses.length) * 100) : 0;

  const resumeCourse = useMemo(() => {
    if (lastReadCourseId) {
      const saved = seriesCourses.find(c => c.id === lastReadCourseId);
      if (saved && (isAdmin || !isCourseLocked(saved))) return saved;
    }
    const nextUnfinished = seriesCourses.find(c => {
      const sc = scoreByCourse.get(c.id);
      return (!sc || sc.percentage < 50) && (isAdmin || !isCourseLocked(c));
    });
    return nextUnfinished || seriesCourses[0];
  }, [lastReadCourseId, seriesCourses, scoreByCourse, isAdmin, isCourseLocked]);

  const matchesFilter = (c: Course): boolean => {
    const q = query.trim().toLowerCase();
    if (q && !(`${c.title} ${c.description} ${c.tags.join(' ')} p${c.partNumber}`.toLowerCase().includes(q))) {
      return false;
    }
    const sc = scoreByCourse.get(c.id);
    const passed = Boolean(sc && (sc.passed || sc.percentage >= 50));
    const locked = !isAdmin && isCourseLocked(c);
    if (filter === 'unlocked') return !locked;
    if (filter === 'completed') return passed;
    if (filter === 'weak') return Boolean(sc && sc.percentage < 70);
    return true;
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToCatalog}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition-colors"
        >
          <ArrowLeft size={14} /> All Courses
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onShareSeries}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition-colors"
          >
            <Share2 size={14} className="text-indigo-500" /> Share Course
          </button>
          <button
            type="button"
            onClick={onOpenReportCard}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors"
          >
            <BarChart3 size={14} /> {overallPct === 100 ? 'Certificate & Report Card' : 'Report Card (In Progress)'}
          </button>
        </div>
      </div>

      {/* E-Book Cover & Preface */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white p-6 md:p-8 border border-indigo-500/30 shadow-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-black text-[11px] uppercase tracking-wider">
                <BookOpen size={13} /> Interactive E-Book · Preface
              </span>
              <span className="px-3 py-1 rounded-full bg-white/10 text-sky-200 font-bold text-[11px]">
                5 Levels · {tracks.length} Tracks · {preface?.totalPhases || 20} Phases · {seriesCourses.length} Modules
              </span>
            </div>

            <div>
              <h2 className="text-2xl md:text-4xl font-black tracking-tight leading-tight">{seriesTitle}</h2>
              {preface?.subtitle && (
                <p className="text-sky-200/90 font-semibold text-sm md:text-base mt-1">{preface.subtitle}</p>
              )}
            </div>

            {preface?.summary && (
              <p className="text-slate-200 text-sm leading-relaxed max-w-3xl">{preface.summary}</p>
            )}

            {/* Key Specs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-3">
                <Clock size={15} className="text-amber-300 mb-1" />
                <div className="text-[11px] text-slate-400 font-semibold">Duration</div>
                <div className="text-xs font-extrabold">{preface?.durationLabel || `~${totalHours} hrs`}</div>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-3">
                <Target size={15} className="text-emerald-300 mb-1" />
                <div className="text-[11px] text-slate-400 font-semibold">Skill Arc</div>
                <div className="text-xs font-extrabold">Basic → Expert</div>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-3">
                <Globe size={15} className="text-sky-300 mb-1" />
                <div className="text-[11px] text-slate-400 font-semibold">Languages</div>
                <div className="text-xs font-extrabold">{(preface?.languages || ['EN', 'HI', 'MR', 'UR']).join(' · ')}</div>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-3">
                <Award size={15} className="text-purple-300 mb-1" />
                <div className="text-[11px] text-slate-400 font-semibold">Certificates</div>
                <div className="text-xs font-extrabold">5 Level + Master</div>
              </div>
            </div>

            {preface?.prerequisites && (
              <p className="text-xs text-slate-300 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5">
                <strong className="text-amber-300">Prerequisites:</strong> {preface.prerequisites}
              </p>
            )}
          </div>

          {/* Reading Progress Sidebar Box */}
          <div className="lg:col-span-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-200">Your Progress</span>
              <span className="text-lg font-black text-amber-300">{isSignedIn ? `${overallPct}%` : 'Start Free'}</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-amber-400 to-sky-400 transition-all" style={{ width: `${isSignedIn ? overallPct : 0}%` }} />
            </div>
            <p className="text-xs text-slate-200">
              {isSignedIn
                ? `${passedCount} of ${seriesCourses.length} modules passed (≥50%). Module 1 practice is open free!`
                : 'Guests can complete Module 1 core practice free. Jump straight into any Level below!'}
            </p>
            {resumeCourse && (
              <button
                type="button"
                onClick={() => onOpenCourse(resumeCourse)}
                className="w-full py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm flex items-center justify-center gap-2 transition-colors shadow-md"
              >
                <Play size={16} fill="currentColor" />
                {passedCount > 0 ? `Resume Part ${resumeCourse.partNumber}` : 'Start Reading · Part 1'}
              </button>
            )}
            <button
              type="button"
              onClick={onOpenReportCard}
              className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center gap-2 border border-white/15 transition-colors"
            >
              <BarChart3 size={14} /> View Report Card &amp; Certificates
            </button>
          </div>
        </div>

        {/* Learning Outcomes & Tech Stack */}
        {preface && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-6 pt-6 border-t border-white/10">
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-sky-300 mb-2.5 flex items-center gap-1.5">
                <Sparkles size={13} /> What You Will Master
              </h3>
              <ul className="space-y-1.5">
                {preface.outcomes.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-200">
                    <Check size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-amber-300 mb-2.5">Tech Stack Covered</h3>
              <div className="flex flex-wrap gap-1.5">
                {preface.techStack.map((tech, idx) => (
                  <span key={idx} className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-slate-100">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 5 Shareable Skill Level Entry Cards */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white">Choose Your Starting Level</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Start directly at any Level below — progression unlocks sequentially inside each Track, and every completed Level earns its own Certificate!</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {tracks.map(track => {
            const lvl = (track.level || 'Basic') as CourseLevel;
            const style = LEVEL_STYLES[lvl] || LEVEL_STYLES.Basic;
            const phases = phasesByTrack.get(track.id) || [];
            const phaseIds = new Set(phases.map(p => p.id));
            const tCourses = seriesCourses.filter(c => phaseIds.has(c.folderId));
            const tDone = tCourses.filter(c => {
              const sc = scoreByCourse.get(c.id);
              return Boolean(sc && (sc.passed || sc.percentage >= 50));
            }).length;
            const tPct = tCourses.length ? Math.round((tDone / tCourses.length) * 100) : 0;
            const entry = tCourses.find(c => c.id === track.entryCourseId) || tCourses[0];
            return (
              <div key={track.id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3 shadow-xs hover:border-indigo-400/70 transition-all">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-1">
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${style.badge}`}>
                      {lvl}
                    </span>
                    <button
                      type="button"
                      onClick={() => onShareTrack(track)}
                      title={`Share ${lvl} Level`}
                      className="p-1 rounded-lg text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Share2 size={13} />
                    </button>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">
                    {track.name.replace(/^Track \d+:\s*/, '')}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{phases.length} phases · {tCourses.length} modules</p>
                </div>
                <div className="space-y-2">
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className={`h-full bg-gradient-to-r ${style.ring} transition-all`} style={{ width: `${tPct}%` }} />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    <span>{tDone}/{tCourses.length} done</span>
                    <span>{tPct === 100 ? '🏆 Certified' : `${tPct}%`}</span>
                  </div>
                  {entry && (
                    <button
                      type="button"
                      onClick={() => onOpenCourse(entry)}
                      className="w-full py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-extrabold hover:opacity-90 transition-opacity"
                    >
                      {tDone > 0 && tDone < tCourses.length ? 'Continue' : `Open ${lvl}`}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Master Categorized Table of Contents */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 md:p-6 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-black text-slate-900 dark:text-white">Table of Contents ({seriesCourses.length} Modules)</h3>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search chapter or skill..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            {(['all', 'unlocked', 'completed', 'weak'] as const).map(f => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold capitalize border transition-colors ${filter === f ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'}`}
              >
                {f === 'weak' ? 'Weak <70%' : f}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          {tracks.map(track => {
            const lvl = (track.level || 'Basic') as CourseLevel;
            const style = LEVEL_STYLES[lvl] || LEVEL_STYLES.Basic;
            const phases = phasesByTrack.get(track.id) || [];
            const hasAnyMatch = phases.some(ph => seriesCourses.some(c => c.folderId === ph.id && matchesFilter(c)));
            if (!hasAnyMatch) return null;
            return (
              <div key={track.id} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${style.badge}`}>{lvl}</span>
                    <h4 className="font-black text-base text-slate-900 dark:text-white">{track.name}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => onShareTrack(track)}
                    className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    <Share2 size={12} /> Share {lvl} Link
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {phases.map(ph => {
                    const pCourses = seriesCourses.filter(c => c.folderId === ph.id && matchesFilter(c));
                    if (!pCourses.length) return null;
                    return (
                      <div key={ph.id} className="rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 p-3.5 space-y-2">
                        <div>
                          <div className="text-xs font-black text-slate-900 dark:text-white">{ph.name}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">{ph.description}</div>
                        </div>
                        <div className="space-y-1.5">
                          {pCourses.map(c => {
                            const sc = scoreByCourse.get(c.id);
                            const passed = Boolean(sc && (sc.passed || sc.percentage >= 50));
                            const locked = !isAdmin && isCourseLocked(c);
                            return (
                              <button
                                key={c.id}
                                type="button"
                                onClick={() => onOpenCourse(c)}
                                className={`w-full text-left px-3 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 transition-all ${
                                  locked
                                    ? 'bg-white/60 dark:bg-slate-900/50 border-slate-200/70 dark:border-slate-800 text-slate-400 cursor-pointer hover:border-amber-400'
                                    : passed
                                    ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-slate-900 dark:text-white hover:border-emerald-400'
                                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white hover:border-indigo-400'
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  {passed ? (
                                    <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
                                  ) : locked ? (
                                    <Lock size={13} className="text-slate-400 shrink-0" />
                                  ) : (
                                    <Play size={12} className="text-indigo-500 shrink-0" fill="currentColor" />
                                  )}
                                  <span className="font-mono text-[10px] font-bold text-slate-400 shrink-0">P{c.partNumber}</span>
                                  <span className="font-bold truncate">{c.title}</span>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  {sc ? (
                                    <span className={`font-mono text-[10px] font-black px-1.5 py-0.5 rounded-md ${sc.percentage >= 70 ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300' : 'bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300'}`}>
                                      {sc.percentage}%
                                    </span>
                                  ) : (
                                    <span className="text-[10px] text-slate-400">{c.estimatedMinutes}m</span>
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
