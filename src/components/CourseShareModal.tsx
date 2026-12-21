import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Copy, Check, Share2, Globe, Clock, 
  ExternalLink, Sparkles, MessageCircle, Send, 
  Linkedin, Twitter, Facebook, Instagram, Download, FileCode
} from 'lucide-react';
import { Course, CourseFolder } from '../types';
import { coursePath, isNewsFolder } from '../services/courseService';

interface CourseShareModalProps {
  course: Course | null;
  folders: CourseFolder[];
  isOpen: boolean;
  onClose: () => void;
  onNotify?: (message: string) => void;
}

export function CourseShareModal({ course, folders, isOpen, onClose, onNotify }: CourseShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);

  if (!isOpen || !course) return null;

  // Build the permanent shareable direct link
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://margdarshak.web.app';
  const shareUrl = `${origin}${coursePath(course, folders)}`;

  // Rich description text for social sharing
  const shortDesc = course.description.length > 180 
    ? `${course.description.slice(0, 180)}...` 
    : course.description;

  // News and article pages have no duration or level
  const isNews = isNewsFolder(folders.find(f => f.id === course.folderId));
  const socialCaption = `📚 *${course.title}*\n${shortDesc}\n\n${isNews ? '' : `⏱️ Duration: ${course.estimatedMinutes} mins | 🎯 Level: ${course.difficulty}\n\n`}👉 Learn free with hands-on practice on Margdarshak:\n${shareUrl}`;

  // Copy Link to clipboard
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      onNotify?.('Direct course link copied to clipboard!');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
      onNotify?.('Link copied!');
    }
  };

  // Copy full formatted caption (for Instagram Stories / Bio / Threads)
  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(socialCaption);
      setCopiedCaption(true);
      onNotify?.('Caption & link copied! Ready to paste into Instagram, Threads, or Status.');
      setTimeout(() => setCopiedCaption(false), 2500);
    } catch {
      onNotify?.('Caption copied!');
    }
  };

  // Share or Download raw HTML course file for standalone circulation
  const handleDownloadHtmlFile = async () => {
    try {
      let content = course.htmlContent;
      if (!content && course.filePath) {
        const fetchUrl = `${course.filePath}${course.filePath.includes('?') ? '&' : '?'}v=${Date.now()}`;
        const res = await fetch(fetchUrl, { cache: 'no-store' });
        content = await res.text();
      }
      if (!content) {
        onNotify?.('Course file content is loading, please try again.');
        return;
      }

      const fileName = course.fileName?.endsWith('.html') ? course.fileName : `${course.id || 'course'}.html`;
      const blob = new Blob([content], { type: 'text/html;charset=utf-8' });

      // If navigator supports file sharing (mobile devices, Android/iOS sharing to WhatsApp/Drive)
      const file = new File([blob], fileName, { type: 'text/html' });
      if (typeof navigator !== 'undefined' && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: course.title,
            text: `Interactive Course: ${course.title}`,
          });
          onNotify?.('File shared successfully!');
          return;
        } catch (e: any) {
          if (e.name !== 'AbortError') {
            console.warn('File share failed, falling back to download:', e);
          } else {
            return;
          }
        }
      }

      // Browser download fallback
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      onNotify?.(`Downloaded ${fileName}! You can now share or open it in any browser.`);
    } catch (err) {
      console.error('Failed to download/share file:', err);
      onNotify?.('Failed to prepare course file for download.');
    }
  };

  // Social share triggers
  const handleShare = (platform: 'whatsapp' | 'telegram' | 'linkedin' | 'twitter' | 'facebook' | 'threads' | 'native') => {
    switch (platform) {
      case 'whatsapp': {
        const text = encodeURIComponent(`📚 *${course.title}*\n${shortDesc}\n\n${isNews ? '' : `⏱️ ${course.estimatedMinutes} mins | ${course.difficulty} Level\n`}👉 Start learning now:\n${shareUrl}`);
        window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank', 'noopener,noreferrer');
        break;
      }
      case 'telegram': {
        const text = encodeURIComponent(`📚 ${course.title}\n${shortDesc}\n\nStart learning on Margdarshak:`);
        window.open(`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${text}`, '_blank', 'noopener,noreferrer');
        break;
      }
      case 'linkedin': {
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`, '_blank', 'noopener,noreferrer');
        break;
      }
      case 'twitter': {
        const tweetText = encodeURIComponent(`Master "${course.title}" on Margdarshak! 🚀\n\n${shortDesc.slice(0, 120)}...\n\n#Learning #TechEducation #Margdarshak`);
        window.open(`https://twitter.com/intent/tweet?text=${tweetText}&url=${encodeURIComponent(shareUrl)}`, '_blank', 'noopener,noreferrer');
        break;
      }
      case 'facebook': {
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank', 'noopener,noreferrer');
        break;
      }
      case 'threads': {
        const threadsText = encodeURIComponent(`📚 ${course.title} - ${shortDesc}\n\nStart now on Margdarshak:\n${shareUrl}`);
        window.open(`https://threads.net/intent/post?text=${threadsText}`, '_blank', 'noopener,noreferrer');
        break;
      }
      case 'native': {
        if (navigator.share) {
          navigator.share({
            title: course.title,
            text: `${course.title} - ${shortDesc}`,
            url: shareUrl,
          }).catch(() => {});
        } else {
          handleCopyLink();
        }
        break;
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 my-auto"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-indigo-50/60 via-purple-50/30 to-transparent dark:from-indigo-950/40 dark:via-purple-950/20 dark:to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
              <Share2 size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">
                Share Interactive Course
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Direct link with social card preview & description
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Card Preview Box: Simulates how it looks when shared */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
              <Sparkles size={13} className="text-indigo-500" />
              <span>Social Card Preview</span>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-slate-50 dark:bg-slate-950/60 shadow-xs">
              {/* Banner Image Preview - uses actual generated OG Card */}
              <div className="relative w-full aspect-[1200/630] overflow-hidden bg-slate-900">
                <img 
                  src={`/og-cards/${course.id}.jpg`} 
                  alt={course.title} 
                  onError={(e) => {
                    // Fallback to og-preview.jpg if specific course card is not found
                    (e.target as HTMLImageElement).src = '/og-preview.jpg';
                  }}
                  className="w-full h-full object-cover" 
                />
              </div>

              {/* Text Snippet Preview */}
              <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
                <div className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-1 mb-1">
                  {course.title} - Margdarshak Interactive Lab
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {course.description}
                </p>
                <div className="flex items-center gap-1.5 mt-2.5 text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
                  <Globe size={12} />
                  <span>{shareUrl.replace(/^https?:\/\//, '')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Direct Copy Link Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Direct Course Link
            </label>
            <div className="flex items-center gap-2 p-1.5 pl-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-xs text-slate-700 dark:text-slate-300 font-mono truncate flex-1 select-all">
                {shareUrl}
              </span>
              <button
                onClick={handleCopyLink}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 ${
                  copied 
                    ? 'bg-emerald-600 text-white shadow-xs' 
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs shadow-indigo-200 dark:shadow-none'
                }`}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'Copied!' : 'Copy Link'}</span>
              </button>
            </div>
          </div>

          {/* Share as Standalone File (.html) */}
          <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                <FileCode size={18} />
              </div>
              <div>
                <h5 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>Share as Standalone File</span>
                  <span className="text-[10px] bg-amber-200/80 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 px-1.5 py-0.5 rounded-md font-semibold">.html</span>
                </h5>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  Circulate raw HTML file directly. Learners can open offline in browser and connect back to submit scores.
                </p>
              </div>
            </div>
            <button
              onClick={handleDownloadHtmlFile}
              className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shrink-0 flex items-center justify-center gap-1.5 shadow-xs shadow-amber-600/20"
            >
              <Download size={14} />
              <span>Share / Download File</span>
            </button>
          </div>

          {/* One-Click Social Share Buttons */}
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              Share Directly to Social Platforms
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {/* WhatsApp */}
              <button
                onClick={() => handleShare('whatsapp')}
                className="flex items-center gap-2.5 p-3 rounded-2xl border border-emerald-200/80 dark:border-emerald-800/40 bg-emerald-50/60 dark:bg-emerald-950/30 hover:bg-emerald-100/80 dark:hover:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 transition-all text-xs font-bold group"
              >
                <div className="w-8 h-8 rounded-xl bg-[#25D366] text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                  <MessageCircle size={16} fill="currentColor" />
                </div>
                <span>WhatsApp</span>
              </button>

              {/* Telegram */}
              <button
                onClick={() => handleShare('telegram')}
                className="flex items-center gap-2.5 p-3 rounded-2xl border border-sky-200/80 dark:border-sky-800/40 bg-sky-50/60 dark:bg-sky-950/30 hover:bg-sky-100/80 dark:hover:bg-sky-950/60 text-sky-800 dark:text-sky-200 transition-all text-xs font-bold group"
              >
                <div className="w-8 h-8 rounded-xl bg-[#0088cc] text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                  <Send size={15} fill="currentColor" />
                </div>
                <span>Telegram</span>
              </button>

              {/* LinkedIn */}
              <button
                onClick={() => handleShare('linkedin')}
                className="flex items-center gap-2.5 p-3 rounded-2xl border border-blue-200/80 dark:border-blue-800/40 bg-blue-50/60 dark:bg-blue-950/30 hover:bg-blue-100/80 dark:hover:bg-blue-950/60 text-blue-800 dark:text-blue-200 transition-all text-xs font-bold group"
              >
                <div className="w-8 h-8 rounded-xl bg-[#0077B5] text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                  <Linkedin size={15} fill="currentColor" />
                </div>
                <span>LinkedIn</span>
              </button>

              {/* Twitter / X */}
              <button
                onClick={() => handleShare('twitter')}
                className="flex items-center gap-2.5 p-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-100/70 dark:bg-slate-800/50 hover:bg-slate-200/80 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 transition-all text-xs font-bold group"
              >
                <div className="w-8 h-8 rounded-xl bg-black dark:bg-white text-white dark:text-black flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                  <Twitter size={15} fill="currentColor" />
                </div>
                <span>Twitter / X</span>
              </button>

              {/* Facebook */}
              <button
                onClick={() => handleShare('facebook')}
                className="flex items-center gap-2.5 p-3 rounded-2xl border border-indigo-200/80 dark:border-indigo-800/40 bg-indigo-50/60 dark:bg-indigo-950/30 hover:bg-indigo-100/80 dark:hover:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200 transition-all text-xs font-bold group"
              >
                <div className="w-8 h-8 rounded-xl bg-[#1877F2] text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                  <Facebook size={15} fill="currentColor" />
                </div>
                <span>Facebook</span>
              </button>

              {/* Threads */}
              <button
                onClick={() => handleShare('threads')}
                className="flex items-center gap-2.5 p-3 rounded-2xl border border-purple-200/80 dark:border-purple-800/40 bg-purple-50/60 dark:bg-purple-950/30 hover:bg-purple-100/80 dark:hover:bg-purple-950/60 text-purple-800 dark:text-purple-200 transition-all text-xs font-bold group"
              >
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-700 via-pink-600 to-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                  <span className="font-black text-xs">@</span>
                </div>
                <span>Threads</span>
              </button>
            </div>
          </div>

          {/* Instagram / Custom Story Copy Option */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-transparent border border-pink-200/70 dark:border-pink-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Instagram size={17} />
              </div>
              <div>
                <h5 className="text-xs font-bold text-slate-900 dark:text-white">
                  Instagram & Mobile Apps
                </h5>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Copy formatted post caption + link to paste into Instagram Bio, DM, or Story
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyCaption}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all shrink-0 flex items-center gap-1.5"
              >
                {copiedCaption ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                <span>{copiedCaption ? 'Copied!' : 'Copy Caption'}</span>
              </button>

              {typeof navigator !== 'undefined' && 'share' in navigator && (
                <button
                  onClick={() => handleShare('native')}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 shadow-xs"
                >
                  <Share2 size={13} />
                  <span>Device Share</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 px-6 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-[11px] text-slate-400">
          <span>Sign-in requirement remains protected for learners</span>
          <button
            onClick={onClose}
            className="font-bold text-slate-600 dark:text-slate-300 hover:underline"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
}
