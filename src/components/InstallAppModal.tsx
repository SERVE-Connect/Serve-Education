import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Smartphone, X, Download, WifiOff, Zap, ShieldCheck, Share, PlusSquare, Sparkles } from 'lucide-react';

interface InstallAppModalProps {
  isOpen: boolean;
  canNativeInstall: boolean;
  isIosSafari: boolean;
  isInAppBrowser: boolean;
  targetCourseTitle?: string;
  onInstall: () => Promise<void>;
  onContinueInBrowser: () => void;
  onClose: () => void;
}

export function InstallAppModal({
  isOpen,
  canNativeInstall,
  isIosSafari,
  isInAppBrowser,
  targetCourseTitle,
  onInstall,
  onContinueInBrowser,
  onClose
}: InstallAppModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-indigo-200/80 dark:border-indigo-800/60 shadow-2xl overflow-hidden my-auto relative"
          >
            {/* Header Banner */}
            <div className="relative bg-gradient-to-br from-indigo-700 via-indigo-900 to-slate-950 text-white p-6 pb-5">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close install dialog"
                className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white/90 transition-colors"
              >
                <X size={18} />
              </button>

              <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center mb-4 shadow-lg shadow-amber-500/30">
                <Smartphone size={24} />
              </div>

              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[11px] font-bold uppercase tracking-wider mb-2">
                <Sparkles size={12} className="text-amber-300" />
                <span>Recommended for Mobile</span>
              </div>

              <h3 id="install-modal-title" className="text-xl font-black leading-tight">
                Install Margdarshak to Unlock Full-Screen Learning
              </h3>
              {targetCourseTitle && (
                <p className="text-xs text-indigo-100/90 mt-1.5 line-clamp-2">
                  Up next: <b>{targetCourseTitle}</b>
                </p>
              )}
            </div>

            {/* Body */}
            <div className="p-6 space-y-5">
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Install the free <b>Margdarshak</b> app directly to your home screen (~2 MB, no Play Store needed) for the smoothest Data Science lab experience.
              </p>

              <div className="grid grid-cols-1 gap-2.5">
                <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70">
                  <Zap size={17} className="text-amber-500 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <div className="font-bold text-slate-900 dark:text-white">Full-Screen 3D & Code Labs</div>
                    <div className="text-slate-500 dark:text-slate-400">No browser address bar stealing space while sliding graphs or typing Python/SQL.</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70">
                  <WifiOff size={17} className="text-indigo-500 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <div className="font-bold text-slate-900 dark:text-white">Offline Lesson Access</div>
                    <div className="text-slate-500 dark:text-slate-400">Lessons you open stay cached so you can revise on commutes or weak data.</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70">
                  <ShieldCheck size={17} className="text-emerald-500 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <div className="font-bold text-slate-900 dark:text-white">Always Official & Verified</div>
                    <div className="text-slate-500 dark:text-slate-400">Updates automatically from margdarshak.web.app — safe, ad-free, and tamper-proof.</div>
                  </div>
                </div>
              </div>

              {/* Platform-specific install steps */}
              {isIosSafari ? (
                <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/70 space-y-2.5">
                  <div className="text-xs font-black uppercase tracking-wider text-indigo-800 dark:text-indigo-300">
                    Install on iPhone / iPad (10 seconds)
                  </div>
                  <ol className="text-xs text-slate-700 dark:text-slate-200 space-y-2 pl-1">
                    <li className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">1</span>
                      <span>Tap the <Share size={13} className="inline mx-0.5 text-indigo-600 dark:text-indigo-400" /> <b>Share</b> button in Safari's toolbar.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">2</span>
                      <span>Scroll down and tap <PlusSquare size={13} className="inline mx-0.5 text-indigo-600 dark:text-indigo-400" /> <b>Add to Home Screen</b>.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">3</span>
                      <span>Tap <b>Add</b>, then launch <b>Margdarshak</b> from your home screen.</span>
                    </li>
                  </ol>
                </div>
              ) : isInAppBrowser ? (
                <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200">
                  You're inside an in-app browser. Tap the <b>⋮ menu → Open in Chrome / Safari</b> to install Margdarshak on your home screen.
                </div>
              ) : null}

              {/* Actions */}
              <div className="space-y-2.5 pt-1">
                {canNativeInstall && (
                  <button
                    type="button"
                    onClick={onInstall}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/30 transition-all"
                  >
                    <Download size={16} />
                    <span>Install App Now (Free)</span>
                  </button>
                )}

                {!canNativeInstall && !isIosSafari && !isInAppBrowser && (
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-center">
                    Open your browser menu (<b>⋮</b>) and choose <b>Install app</b> or <b>Add to Home screen</b>.
                  </div>
                )}

                <button
                  type="button"
                  onClick={onContinueInBrowser}
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-bold text-xs transition-colors"
                >
                  Continue in browser
                </button>
                <p className="text-[10px] text-center text-slate-400">
                  We won't ask again for 7 days if you choose to continue in browser.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
