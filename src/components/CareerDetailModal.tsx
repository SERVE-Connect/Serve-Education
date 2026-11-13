import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Sparkles, BookOpen, GraduationCap, Award, Building2, 
  TrendingUp, ArrowRight, CheckCircle2, AlertTriangle, ExternalLink, Zap 
} from 'lucide-react';
import { getCareerDetails } from '../data/careerData';
import { CareerDetailInfo } from '../types';

interface CareerDetailModalProps {
  careerName: string | null;
  onClose: () => void;
  onSetCareerPath: (careerName: string) => void;
  currentProfileAspiration?: string;
}

export function CareerDetailModal({
  careerName,
  onClose,
  onSetCareerPath,
  currentProfileAspiration = ''
}: CareerDetailModalProps) {
  const [showSwitchConfirm, setShowSwitchConfirm] = useState(false);

  if (!careerName) return null;

  const career: CareerDetailInfo = getCareerDetails(careerName);

  // Check if user already has an active, different career aspiration
  const trimmedCurrent = currentProfileAspiration.trim();
  const hasExistingAspiration = trimmedCurrent.length > 0;
  const isDifferentAspiration = hasExistingAspiration && 
    !trimmedCurrent.toLowerCase().includes(career.name.toLowerCase()) &&
    !career.name.toLowerCase().includes(trimmedCurrent.toLowerCase());

  const handleSetPathClick = () => {
    if (isDifferentAspiration) {
      setShowSwitchConfirm(true);
    } else {
      onSetCareerPath(career.name);
      onClose();
    }
  };

  const handleConfirmSwitch = () => {
    setShowSwitchConfirm(false);
    onSetCareerPath(career.name);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 md:p-6 overflow-hidden">
      <motion.div 
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        className="bg-white dark:bg-slate-900 w-full max-w-4xl max-h-[92vh] rounded-3xl overflow-hidden flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 relative"
      >
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between bg-white dark:bg-slate-900 sticky top-0 z-20">
          <div className="space-y-1.5 pr-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {career.category}
              </span>
              {career.isFrontier && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-xs">
                  <Zap size={11} className="fill-white" />
                  Frontier Deep Tech
                </span>
              )}
              {career.salaryRange && (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  {career.salaryRange}
                </span>
              )}
            </div>

            <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {career.name}
            </h2>

            <p className="text-xs md:text-sm font-medium text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
              <GraduationCap size={16} />
              <span>Recommended Path: <strong>{career.recommendedStream}</strong></span>
            </p>
          </div>

          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors shrink-0"
            title="Close"
          >
            <X size={22} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 bg-slate-50/50 dark:bg-slate-950/30">
          {/* Overview Section */}
          <div className="bg-white dark:bg-slate-900 p-5 md:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2 flex items-center gap-2">
              <BookOpen size={16} className="text-indigo-600 dark:text-indigo-400" />
              Career Overview & Societal Impact
            </h3>
            <p className="text-sm md:text-base text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
              {career.overview}
            </p>
          </div>

          {/* Academic Stream & Entrance Exams */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Entrance Exams */}
            <div className="bg-white dark:bg-slate-900 p-5 md:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-2">
                <Award size={16} className="text-amber-500" />
                Required Entrance & Competitive Exams
              </h3>
              <div className="space-y-3 flex-1">
                {career.exams.map((exam, i) => (
                  <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">
                        {exam.name}
                      </span>
                      {exam.fullForm && (
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                          {exam.fullForm}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-normal">
                      {exam.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Institutions */}
            <div className="bg-white dark:bg-slate-900 p-5 md:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-2">
                <Building2 size={16} className="text-blue-500" />
                Top Institutions & Universities
              </h3>
              <div className="space-y-2.5 flex-1">
                {career.institutions.map((inst, i) => (
                  <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-sm text-slate-900 dark:text-white">
                        {inst.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {inst.location}
                      </div>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      inst.type === 'India' 
                        ? 'bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300 border border-orange-200 dark:border-orange-900' 
                        : 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-200 dark:border-blue-900'
                    }`}>
                      {inst.type || 'Premier'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Related Courses & Certifications */}
          <div className="bg-white dark:bg-slate-900 p-5 md:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-2">
              <BookOpen size={16} className="text-emerald-500" />
              Related Courses & Foundational Learning
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {career.courses.map((course, i) => (
                <div key={i} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
                  <div>
                    <div className="font-semibold text-sm text-slate-900 dark:text-white line-clamp-1">
                      {course.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {course.platform}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/60 text-[11px] text-slate-500">
                    {course.duration && <span>⏱️ {course.duration}</span>}
                    {course.level && <span className="font-medium text-indigo-600 dark:text-indigo-400">• {course.level}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Key Skills & Market Outlook */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 p-5 md:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-2">
                <Sparkles size={16} className="text-violet-500" />
                Key Skills to Develop
              </h3>
              <div className="flex flex-wrap gap-2">
                {career.skills.map((skill, i) => (
                  <span 
                    key={i} 
                    className="text-xs font-semibold px-3 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 md:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-2">
                <TrendingUp size={16} className="text-emerald-500" />
                Future Outlook & Industry Demand (2026-2035)
              </h3>
              <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                {career.marketOutlook}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 md:px-8 md:py-5 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 sticky bottom-0 z-20">
          <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
            Exploring details for {career.name}
          </p>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold transition-colors"
            >
              Close
            </button>
            <button
              onClick={handleSetPathClick}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-md shadow-indigo-200 dark:shadow-none transition-all"
            >
              <CheckCircle2 size={16} />
              <span>Set as My Career Path</span>
            </button>
          </div>
        </div>

        {/* Career Switch Confirmation Dialog (Overlay within modal) */}
        <AnimatePresence>
          {showSwitchConfirm && (
            <div className="absolute inset-0 bg-black/50 backdrop-blur-xs z-30 flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-center space-y-4"
              >
                <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
                  <AlertTriangle size={24} />
                </div>

                <div className="space-y-2">
                  <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                    Switch Your Target Career Path?
                  </h4>
                  <p className="text-xs md:text-sm text-slate-600 dark:text-slate-400">
                    Your current profile is focused on: <br />
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      "{currentProfileAspiration}"
                    </span>
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Would you like to switch your target career to <strong>{career.name}</strong>?
                  </p>
                  <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium pt-1">
                    You can generate your AI assessment roadmap anytime using <strong>"Start Your Journey"</strong> on the home page or <strong>"Start Guide"</strong> in your profile.
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={() => setShowSwitchConfirm(false)}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors"
                  >
                    Keep Current
                  </button>
                  <button
                    onClick={handleConfirmSwitch}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-sm"
                  >
                    Yes, Set Career Path
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
