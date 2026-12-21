interface ReportTrayProps {
  careers: string[];
  status: string | null;
  hasReport: boolean;
  needsSignIn: boolean;
  onRemove: (career: string) => void;
  onGenerate: () => void;
  onView: () => void;
  onSignIn: () => void;
}

export function ReportTray({ careers, status, hasReport, needsSignIn, onRemove, onGenerate, onView, onSignIn }: ReportTrayProps) {
  const waiting = status === 'pending' || status === 'processing';
  const button = 'px-4 py-2.5 rounded-xl text-sm font-bold';
  return (
    <div className="max-w-4xl mx-auto mb-6 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left">
      <p className="font-bold text-slate-900 dark:text-white">Your assessment report ({careers.length}/3 careers)</p>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
        {waiting ? 'Your report is being prepared. This can take 10-20 minutes. Keep exploring; it will appear here when ready.'
          : status === 'failed' ? 'We could not prepare your report. Please try again.'
          : status === 'limited' ? 'You can generate one report a day. Please try again tomorrow.'
          : status === 'done' ? 'Your latest report is ready.'
          : 'Open any career and add it here, then generate your report.'}
      </p>
      {careers.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {careers.map(c => (
            <button key={c} onClick={() => onRemove(c)} aria-label={`Remove ${c}`} className="px-3 py-2 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
              {c} ✕
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-2 mt-3">
        {needsSignIn ? (
          <button onClick={onSignIn} className={`${button} bg-indigo-600 text-white`}>Sign in to view your report</button>
        ) : (
          <button onClick={onGenerate} disabled={waiting} className={`${button} bg-indigo-600 text-white disabled:opacity-50`}>Generate report</button>
        )}
        {hasReport && !needsSignIn && (
          <button onClick={onView} className={`${button} border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300`}>View latest report</button>
        )}
      </div>
    </div>
  );
}
