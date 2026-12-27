import React, { useMemo } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Download,
  Lock,
  Target,
  TrendingUp,
  Briefcase,
  AlertTriangle,
  Sparkles,
  BookOpen
} from 'lucide-react';
import { Course, CourseFolder, CourseLevel, TestScore } from '../types';

interface SeriesReportCardProps {
  seriesTitle: string;
  recipientName: string;
  folders: CourseFolder[];
  courses: Course[];
  testScores: TestScore[];
  isSignedIn: boolean;
  onBackToIndex: () => void;
  onOpenCourse: (course: Course) => void;
}

const CAREER_MAP: Record<CourseLevel, { roles: string[]; skills: string[] }> = {
  Basic:        { roles: ['Junior Data Analyst', 'BI Reporting Analyst'], skills: ['dbt & Data Modeling', 'Looker Studio / Power BI', 'Advanced SQL Optimization'] },
  Intermediate: { roles: ['Applied ML Analyst', 'Risk & Pricing Analyst'], skills: ['Causal Inference', 'A/B Experimentation Platforms', 'Feature Stores (Feast)'] },
  Advanced:     { roles: ['Data Scientist', 'NLP / GenAI & LLM Engineer'], skills: ['Fine-Tuning (LoRA/QLoRA)', 'LLM Evals & Guardrails', 'Multimodal Agents'] },
  Pro:          { roles: ['ML Engineer', 'MLOps / AI Platform Engineer'], skills: ['Kubernetes & Helm', 'Ray / Distributed Training', 'Terraform IaC'] },
  Expert:       { roles: ['Full-Stack Senior Data Scientist', 'Lead AI Solutions Architect'], skills: ['System Design & Leadership', 'End-to-End Product ROI', 'Open-Source Portfolio'] }
};

function downloadCertificatePng(title: string, subtitle: string, recipient: string, pct: number, certCode: string, scopeLabel: string) {
  const c = document.createElement('canvas');
  c.width = 1400;
  c.height = 960;
  const ctx = c.getContext('2d');
  if (!ctx) return;
  const honors = pct >= 90 ? 'WITH DISTINCTION' : pct >= 75 ? 'WITH MERIT' : 'SUCCESSFULLY COMPLETED';

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 1400, 960);
  grad.addColorStop(0, '#07142e');
  grad.addColorStop(0.55, '#0f2554');
  grad.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1400, 960);

  // Double gold/cyan border
  ctx.strokeStyle = '#ff9933';
  ctx.lineWidth = 10;
  ctx.strokeRect(36, 36, 1328, 888);
  ctx.strokeStyle = 'rgba(103,232,249,0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(58, 58, 1284, 844);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffcf7a';
  ctx.font = 'bold 28px Arial';
  ctx.fillText('SERVE EDUCATION & COUNSELLING · MARGDARSHAK', 700, 148);

  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 22px Arial';
  ctx.fillText(scopeLabel.toUpperCase(), 700, 206);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 64px Georgia';
  ctx.fillText('Certificate of Completion', 700, 300);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '26px Arial';
  ctx.fillText('This proudly certifies that', 700, 378);

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 62px Georgia';
  ctx.fillText(recipient.slice(0, 38) || 'Margdarshak Learner', 700, 466);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '26px Arial';
  ctx.fillText('has completed ' + honors, 700, 536);

  ctx.fillStyle = '#67e8f9';
  ctx.font = 'bold 36px Arial';
  ctx.fillText(title.slice(0, 58), 700, 604);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '24px Arial';
  ctx.fillText(subtitle, 700, 654);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px Arial';
  ctx.fillText(`Composite Score: ${pct}%`, 700, 720);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '20px Arial';
  const dateStr = new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  ctx.fillText(`Issued on ${dateStr}  ·  Credential ID: ${certCode}`, 700, 822);
  ctx.font = 'italic 18px Arial';
  ctx.fillText('Official Margdarshak verified learning record · margdarshak.web.app', 700, 864);

  c.toBlob(blob => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Margdarshak-${certCode}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

export const SeriesReportCard: React.FC<SeriesReportCardProps> = ({
  seriesTitle,
  recipientName,
  folders,
  courses,
  testScores,
  isSignedIn,
  onBackToIndex,
  onOpenCourse
}) => {
  const scoreByCourse = useMemo(() => {
    const map = new Map<string, TestScore>();
    testScores.forEach(s => {
      const prev = map.get(s.courseId);
      if (!prev || s.percentage > prev.percentage) map.set(s.courseId, s);
    });
    return map;
  }, [testScores]);

  const sortedCourses = useMemo(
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

  const trackStats = useMemo(() => tracks.map(t => {
    const phases = folders.filter(f => f.parentId === t.id).sort((a, b) => (a.order || 0) - (b.order || 0));
    const phaseIds = new Set(phases.map(p => p.id));
    const tCourses = sortedCourses.filter(c => phaseIds.has(c.folderId));
    const scores = tCourses.map(c => scoreByCourse.get(c.id)).filter(Boolean) as TestScore[];
    const passed = scores.filter(s => s.passed || s.percentage >= 50).length;
    const avg = scores.length ? Math.round(scores.reduce((a, s) => a + s.percentage, 0) / scores.length) : 0;
    return {
      track: t,
      level: (t.level || 'Basic') as CourseLevel,
      phases,
      total: tCourses.length,
      attempted: scores.length,
      passed,
      avg,
      certified: tCourses.length > 0 && passed === tCourses.length
    };
  }), [tracks, folders, sortedCourses, scoreByCourse]);

  const phaseStats = useMemo(() => {
    const out: { phase: CourseFolder; level: CourseLevel; total: number; passed: number; avg: number; weakest?: Course }[] = [];
    trackStats.forEach(ts => {
      ts.phases.forEach(ph => {
        const pCourses = sortedCourses.filter(c => c.folderId === ph.id);
        const scores = pCourses.map(c => ({ c, s: scoreByCourse.get(c.id) }));
        const attempted = scores.filter(x => x.s);
        const passed = attempted.filter(x => x.s && (x.s.passed || x.s.percentage >= 50)).length;
        const avg = attempted.length ? Math.round(attempted.reduce((a, x) => a + (x.s?.percentage || 0), 0) / attempted.length) : 0;
        const weakest = [...attempted].sort((a, b) => (a.s?.percentage || 0) - (b.s?.percentage || 0))[0]?.c || pCourses[0];
        out.push({ phase: ph, level: ts.level, total: pCourses.length, passed, avg, weakest });
      });
    });
    return out;
  }, [trackStats, sortedCourses, scoreByCourse]);

  const passedTotal = sortedCourses.filter(c => {
    const sc = scoreByCourse.get(c.id);
    return Boolean(sc && (sc.passed || sc.percentage >= 50));
  }).length;
  const attemptedScores = sortedCourses.map(c => scoreByCourse.get(c.id)).filter(Boolean) as TestScore[];
  const overallAvg = attemptedScores.length
    ? Math.round(attemptedScores.reduce((a, s) => a + s.percentage, 0) / attemptedScores.length)
    : 0;
  const masterCertified = sortedCourses.length > 0 && passedTotal === sortedCourses.length;
  const honors = overallAvg >= 90 ? 'Distinction' : overallAvg >= 75 ? 'Merit' : overallAvg >= 50 ? 'Pass' : 'In Progress';

  const weakPhases = [...phaseStats]
    .filter(p => p.avg > 0 && p.avg < 75)
    .sort((a, b) => a.avg - b.avg)
    .slice(0, 3);
  const nearPass = sortedCourses.filter(c => {
    const s = scoreByCourse.get(c.id);
    return s && s.percentage >= 50 && s.percentage < 65;
  });
  const bestTrack = [...trackStats].sort((a, b) => b.avg - a.avg || b.passed - a.passed)[0];
  const careerRec = CAREER_MAP[bestTrack?.level || 'Basic'];
  const certNum = `MD-DS26-${String(passedTotal).padStart(2, '0')}-${String(overallAvg).padStart(2, '0')}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToIndex}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-indigo-400"
        >
          <ArrowLeft size={14} /> Back to Course Index
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700"
        >
          Print Report Card
        </button>
      </div>

      {/* Master Certificate Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white p-6 md:p-8 border border-amber-400/40 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-black text-[11px] uppercase tracking-wider">
              <Award size={13} /> {masterCertified ? 'Official Master Certificate Unlocked!' : 'Report Card · In Progress'}
            </span>
            <h2 className="text-2xl md:text-3xl font-black">{seriesTitle}</h2>
            <p className="text-sm text-slate-200">
              Learner: <strong>{isSignedIn ? recipientName : 'Guest (Sign in to lock your official certificate)'}</strong> ·
              Completed: <strong>{passedTotal} / {sortedCourses.length}</strong> modules ·
              Average Score: <strong>{overallAvg}%</strong> · Standing: <strong className="text-amber-300">{honors}</strong>
            </p>
          </div>
          <div className="flex flex-col items-stretch sm:items-end gap-2">
            {masterCertified && isSignedIn ? (
              <button
                type="button"
                onClick={() => downloadCertificatePng(
                  seriesTitle,
                  `All 5 Levels · 20 Phases · ${sortedCourses.length} Interactive Modules`,
                  recipientName,
                  overallAvg,
                  certNum,
                  'Master Series Graduation Certificate'
                )}
                className="px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm inline-flex items-center justify-center gap-2 shadow-md"
              >
                <Download size={16} /> Download Master Certificate PNG
              </button>
            ) : (
              <div className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-xs text-slate-200 inline-flex items-center gap-2">
                <Lock size={14} className="text-amber-300" />
                Pass all {sortedCourses.length} modules (≥50%) to unlock Master Certificate
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5 Level / Track Cards with Individual Level Certificates */}
      <section className="space-y-3">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles size={18} className="text-amber-500" /> Score by Level / Track &amp; Level Certificates
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {trackStats.map(ts => (
            <div key={ts.track.id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black uppercase tracking-wide text-indigo-600 dark:text-indigo-400">{ts.level}</span>
                <span className="text-sm font-black text-slate-900 dark:text-white">{ts.avg}%</span>
              </div>
              <div className="text-xs font-bold text-slate-700 dark:text-slate-200 leading-snug">
                {ts.track.name.replace(/^Track \d+:\s*/, '')}
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400" style={{ width: `${ts.total ? Math.round((ts.passed / ts.total) * 100) : 0}%` }} />
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{ts.passed}/{ts.total} modules passed</div>
              {ts.certified && isSignedIn ? (
                <button
                  type="button"
                  onClick={() => downloadCertificatePng(
                    `${ts.level} Level — ${ts.track.name.replace(/^Track \d+:\s*/, '')}`,
                    `${seriesTitle} · ${ts.total} Modules Completed`,
                    recipientName,
                    ts.avg,
                    `MD-${ts.level.toUpperCase()}-${ts.avg}`,
                    `${ts.level} Level Certificate`
                  )}
                  className="w-full py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold inline-flex items-center justify-center gap-1"
                >
                  <Download size={12} /> {ts.level} Cert
                </button>
              ) : (
                <div className="text-[10px] font-semibold text-slate-400 flex items-center gap-1">
                  <Lock size={11} /> Finish {ts.total - ts.passed} more for {ts.level} Cert
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Personalized Diagnostics: Focus, Improve & Career Paths */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/50 p-5 space-y-2.5">
          <h4 className="font-black text-sm text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
            <AlertTriangle size={15} /> Where to Focus Next
          </h4>
          {weakPhases.length ? weakPhases.map(wp => (
            <div key={wp.phase.id} className="flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-700 dark:text-slate-200 truncate">{wp.phase.name}</span>
              <div className="flex items-center gap-2 shrink-0">
                <b className="text-rose-600 dark:text-rose-400">{wp.avg}%</b>
                {wp.weakest && (
                  <button type="button" onClick={() => onOpenCourse(wp.weakest!)} className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 underline">
                    Review
                  </button>
                )}
              </div>
            </div>
          )) : (
            <p className="text-xs text-slate-600 dark:text-slate-300">No weak phases flagged yet! Complete more modules to unlock targeted coaching.</p>
          )}
        </div>

        <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/50 p-5 space-y-2.5">
          <h4 className="font-black text-sm text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
            <TrendingUp size={15} /> What Could Be Improved
          </h4>
          <ul className="text-xs text-slate-700 dark:text-slate-200 space-y-1.5 list-disc pl-4">
            {nearPass.length > 0 && (
              <li>Retake {nearPass.length} near-pass module(s) (50–64%) to push toward Merit (75%+).</li>
            )}
            {passedTotal < sortedCourses.length && (
              <li>Finish the remaining {sortedCourses.length - passedTotal} module(s) to earn every Level Certificate.</li>
            )}
            <li>Use the <b>Try-It-Yourself</b> boxes &amp; <b>Second Look</b> weak-spot drills before retaking quizzes.</li>
          </ul>
        </div>

        <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/50 p-5 space-y-2.5">
          <h4 className="font-black text-sm text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
            <Briefcase size={15} /> Suggested Careers &amp; Next Skills
          </h4>
          <p className="text-[11px] text-slate-600 dark:text-slate-300">
            Based on your strongest level (<b>{bestTrack?.level || 'Basic'}</b>):
          </p>
          <div className="flex flex-wrap gap-1.5">
            {careerRec.roles.map(r => (
              <span key={r} className="px-2 py-0.5 rounded-full bg-emerald-600/15 text-emerald-800 dark:text-emerald-300 text-[11px] font-bold">{r}</span>
            ))}
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-300 pt-1">
            <b>Recommended Next Skills:</b> {careerRec.skills.join(' · ')}
          </div>
        </div>
      </div>

      {/* 20-Phase Breakdown */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 md:p-6 space-y-4 shadow-xs">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Target size={18} className="text-indigo-500" /> Phase-by-Phase Breakdown (20 Phases)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {phaseStats.map(ps => (
            <div key={ps.phase.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-900 dark:text-white truncate">{ps.phase.name}</span>
                <span className="font-mono font-bold text-slate-600 dark:text-slate-300 shrink-0">{ps.passed}/{ps.total} · {ps.avg}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full transition-all ${ps.avg >= 75 ? 'bg-emerald-500' : ps.avg >= 50 ? 'bg-amber-400' : 'bg-rose-400'}`}
                  style={{ width: `${ps.total ? Math.round((ps.passed / ps.total) * 100) : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Complete 57-Module Table */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 md:p-6 space-y-3 shadow-xs">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <BookOpen size={18} className="text-indigo-500" /> Complete Module Transcript ({sortedCourses.length} Modules)
        </h3>
        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-2xl">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <th className="p-2.5 font-bold">Part</th>
                <th className="p-2.5 font-bold">Module</th>
                <th className="p-2.5 font-bold">Status</th>
                <th className="p-2.5 font-bold text-right">Score</th>
                <th className="p-2.5 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {sortedCourses.map(c => {
                const sc = scoreByCourse.get(c.id);
                const passed = Boolean(sc && (sc.passed || sc.percentage >= 50));
                return (
                  <tr key={c.id} className="border-t border-slate-100 dark:border-slate-800">
                    <td className="p-2.5 font-mono text-slate-400">P{c.partNumber}</td>
                    <td className="p-2.5 font-semibold text-slate-900 dark:text-white">{c.title}</td>
                    <td className="p-2.5">
                      {passed ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold"><CheckCircle2 size={13} /> Passed</span>
                      ) : sc ? (
                        <span className="text-amber-600 dark:text-amber-400 font-bold">Needs ≥50%</span>
                      ) : (
                        <span className="text-slate-400">Not attempted</span>
                      )}
                    </td>
                    <td className="p-2.5 text-right font-mono font-bold text-slate-700 dark:text-slate-200">
                      {sc ? `${sc.percentage}%` : '—'}
                    </td>
                    <td className="p-2.5 text-right">
                      <button type="button" onClick={() => onOpenCourse(c)} className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">
                        {passed ? 'Revisit' : 'Open'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
