import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FolderPlus, Upload, Folder, FileCode, CheckCircle, Award, Trophy, 
  BookOpen, Sparkles, Brain, Compass, Clock, ChevronRight, ChevronDown, 
  ExternalLink, Trash2, ShieldCheck, Flame, RefreshCw, BarChart2, CheckSquare, 
  Download, Play, ArrowRight, Lightbulb, Target, Layers, Plus, X, Search, Lock,
  LogIn, UserCheck, GraduationCap, ShieldAlert, Settings, Archive, Share2,
  Maximize2, Minimize2, Smartphone, FolderOpen
} from 'lucide-react';
import { Course, CourseFolder, UserLearningData, TestScore, Certificate, PrepItem } from '../types';
import { 
  getFolders, getCourses, saveFolder, saveCourse, deleteFolder, deleteCourse, 
  getUserLearningData, saveUserLearningData, ADMIN_EMAIL, isUserAdmin,
  isNewsFolder, isCourseExpired, uniqueCourseSlug, coursePath, courseRefFromPath, findCourseByRef,
  DATA_SCIENCE_PREFACE
} from '../services/courseService';
import { User, signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { CourseShareModal } from './CourseShareModal';
import { InstallAppModal } from './InstallAppModal';
import { CourseBookIndex } from './CourseBookIndex';
import { SeriesReportCard } from './SeriesReportCard';
import { usePwaInstall } from '../hooks/usePwaInstall';
import { useLanguage } from '../contexts/LanguageContext';
import { inviteLink, getJoinedCount } from '../services/referralService';

// In-memory cache for course HTML files loaded over network
const courseHtmlCache: Record<string, string> = {};

interface LearnProps {
  user: User | null;
  userProfileName?: string;
  profileComplete?: boolean;
  onNavigateToExplore?: () => void;
  onNavigateToResources?: () => void;
  onRequireAuth?: () => void;
  onPromptOnboarding?: () => void;
  initialCourseId?: string | null;
}

export function Learn({ 
  user, 
  userProfileName, 
  profileComplete = false,
  onNavigateToExplore, 
  onNavigateToResources, 
  onRequireAuth, 
  onPromptOnboarding,
  initialCourseId 
}: LearnProps) {
  const { language } = useLanguage();
  const [folders, setFolders] = useState<CourseFolder[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [learningData, setLearningData] = useState<UserLearningData | null>(null);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [activeTab, setActiveTab] = useState<'catalog' | 'scoreboard' | 'methodology'>('catalog');

  // If user logs out while on scoreboard tab, automatically redirect to catalog
  useEffect(() => {
    if (!user && activeTab === 'scoreboard') {
      setActiveTab('catalog');
    }
  }, [user, activeTab]);
  const [searchQuery, setSearchQuery] = useState('');
  const [courseRawHtml, setCourseRawHtml] = useState<string>('');
  const [loadingCourseHtml, setLoadingCourseHtml] = useState<boolean>(false);
  const [iframeHeight, setIframeHeight] = useState<number>(1400);
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);

  // Synchronously or asynchronously resolve course HTML content (from inline htmlContent or static filePath)
  useEffect(() => {
    let active = true;
    if (!activeCourse) {
      setCourseRawHtml('');
      setLoadingCourseHtml(false);
      return;
    }

    if (activeCourse.htmlContent) {
      setCourseRawHtml(activeCourse.htmlContent);
      setLoadingCourseHtml(false);
      return;
    }

    if (activeCourse.filePath) {
      if (courseHtmlCache[activeCourse.id]) {
        setCourseRawHtml(courseHtmlCache[activeCourse.id]);
        setLoadingCourseHtml(false);
        return;
      }

      setLoadingCourseHtml(true);
      setCourseRawHtml('');
      fetch(activeCourse.filePath, { cache: 'no-cache' })
        .then(res => {
          if (!res.ok) throw new Error(`HTTP error ${res.status}`);
          return res.text();
        })
        .then(html => {
          if (html.includes('<div id="root"></div>') && !html.includes('data-course-id=')) {
            throw new Error('Course file returned SPA fallback instead of course HTML');
          }
          if (active) {
            courseHtmlCache[activeCourse.id] = html;
            setCourseRawHtml(html);
            setLoadingCourseHtml(false);
          }
        })
        .catch(err => {
          console.error("Failed to load course HTML content:", err);
          if (active) {
            setCourseRawHtml('');
            setLoadingCourseHtml(false);
          }
        });

      return () => {
        active = false;
      };
    }

    setCourseRawHtml('');
    setLoadingCourseHtml(false);
  }, [activeCourse?.id, activeCourse?.filePath, activeCourse?.htmlContent]);

  // Authentication Gating for unregistered or logged-out users
  const [showAuthGateModal, setShowAuthGateModal] = useState(false);
  const [authGateTargetCourse, setAuthGateTargetCourse] = useState<Course | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  // Smooth scroll helper to align course player flush against sticky header
  // Retries because the header may not be rendered yet, and the page can still shift while content loads
  const scrollToPlayer = (instant = false) => {
    const scroll = () => {
      const el = document.getElementById('course-header');
      if (!el) return;
      const yOffset = -68; // 64px sticky navbar + 4px offset
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: Math.max(0, y), behavior: instant ? 'auto' : 'smooth' });
    };
    [0, 400, 1000].forEach(delay => setTimeout(scroll, delay));
  };

  // Sign In handler for Google Auth (Direct authentication for learners)
  const handleSignIn = async (targetCourse?: Course) => {
    try {
      setIsSigningIn(true);
      const res = await signInWithPopup(auth, googleProvider);
      if (res.user) {
        notify(`Welcome, ${res.user.displayName || 'Learner'}! Course access unlocked.`);
        setShowAuthGateModal(false);
        const courseToOpen = targetCourse || authGateTargetCourse;
        if (courseToOpen) {
          setActiveCourse(courseToOpen);
          setSelectedFolderId(courseToOpen.folderId);
          setTimeout(() => {
            scrollToPlayer();
          }, 150);
        }
        setTimeout(() => {
          sendLearnerHandshake(res.user);
        }, 200);
      }
    } catch (err: any) {
      if (err?.code !== 'auth/popup-closed-by-user' && err?.code !== 'auth/cancelled-popup-request') {
        console.error("Sign-in error:", err);
        notify("Sign-in was not completed. Please try again.");
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  // Share Modal state
  const [sharingCourse, setSharingCourse] = useState<Course | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);

  // Intermediate Part Completion Goodies / Retry Modal
  const [partCelebration, setPartCelebration] = useState<{
    isOpen: boolean;
    passed: boolean;
    course: Course;
    nextCourse?: Course;
    earnedXp: number;
    score: number;
    unlockedPartTitle?: string;
  } | null>(null);

  // Admin Course Settings Modal
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editFileName, setEditFileName] = useState('');
  const [editFolderId, setEditFolderId] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editDifficulty, setEditDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [editEstMinutes, setEditEstMinutes] = useState(30);
  const [editIsPremium, setEditIsPremium] = useState(false);
  const [editIsConcludingPart, setEditIsConcludingPart] = useState(false);
  const [editPartNumber, setEditPartNumber] = useState<number>(1);
  const [editTotalParts, setEditTotalParts] = useState<number>(1);
  const [editCourseSeriesId, setEditCourseSeriesId] = useState('');
  const [editIsArchived, setEditIsArchived] = useState(false);
  const [editEndDate, setEditEndDate] = useState('');

  // Admin modals
  const [showAddFolderModal, setShowAddFolderModal] = useState(false);
  const [showUploadCourseModal, setShowUploadCourseModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderDesc, setNewFolderDesc] = useState('');
  const [newFolderParentId, setNewFolderParentId] = useState<string>('');
  const [expandedFolderIds, setExpandedFolderIds] = useState<Record<string, boolean>>({});

  // PWA Install-to-Unlock soft prompt (mobile only for Part 2+, snoozed 7 days on Continue in browser)
  const pwa = usePwaInstall();
  const [pwaModalState, setPwaModalState] = useState<{ isOpen: boolean; pendingCourse?: Course }>({ isOpen: false });
  
  // Upload course form state
  const [uploadFolderId, setUploadFolderId] = useState('');
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadFileName, setUploadFileName] = useState('');
  const [uploadDesc, setUploadDesc] = useState('');
  const [uploadDifficulty, setUploadDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  const [uploadEstMinutes, setUploadEstMinutes] = useState(30);
  const [uploadTags, setUploadTags] = useState('');
  const [uploadHtmlContent, setUploadHtmlContent] = useState('');
  const [uploadEndDate, setUploadEndDate] = useState('');

  // Certificate Modal state
  const [viewingCertificate, setViewingCertificate] = useState<Certificate | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Strict Admin access check via isUserAdmin
  const isAdmin = Boolean(user && user.email && isUserAdmin(user));

  // Expired pages are hidden from visitors; admins still see them (marked) so they can edit or delete
  const listedCourses = isAdmin ? courses : courses.filter(c => !isCourseExpired(c));
  const isNewsCourse = (c: Course) => isNewsFolder(folders.find(f => f.id === c.folderId));

  useEffect(() => {
    if (activeCourse && !isAdmin && isCourseExpired(activeCourse)) {
      setActiveCourse(listedCourses[0] || null);
      notify('This page has expired and is no longer available.');
    }
  }, [activeCourse, isAdmin]);
  const currentUserId = user?.uid || 'guest-learner';
  const studentDisplayName = userProfileName || user?.displayName || 'Learner';
  const studentEmail = user?.email || 'student@margdarshak.org';

  // Learner e-book navigation state (admins keep the full folder hierarchy sidebar)
  const [learnerView, setLearnerView] = useState<'catalog' | 'index' | 'reader' | 'report'>(() => {
    try {
      const p = new URLSearchParams(window.location.search);
      if (p.get('series')) return 'index';
      if (courseRefFromPath(window.location.pathname)) return 'reader';
    } catch { /* ignore */ }
    return 'catalog';
  });
  const [lastReadCourseId, setLastReadCourseId] = useState<string | null>(() => {
    try { return localStorage.getItem('serve_ds_last_course'); } catch { return null; }
  });

  // Check if a course is locked for the current learner based on sequential prerequisites
  // Track/Level entry modules (Basic/P1, Intermediate/P14, Advanced/P25, Pro/P37, Expert/P44) are ALWAYS unlocked!
  const isCourseLocked = (course: Course): boolean => {
    if (isAdmin) return false;
    if (!course.partNumber || course.partNumber <= 1) return false;
    if (folders.some(f => f.entryCourseId === course.id)) return false;

    const prevPartNum = course.partNumber - 1;
    const prevCourse = courses.find(c => 
      (course.courseSeriesId ? c.courseSeriesId === course.courseSeriesId : c.folderId === course.folderId) &&
      c.partNumber === prevPartNum
    );

    if (!prevCourse) return false;

    // Check if the learner passed the previous part (score >= 50%)
    const prevScore = learningData?.testScores?.find(s => s.courseId === prevCourse.id);
    return !(prevScore && (prevScore.passed || prevScore.percentage >= 50));
  };

  // Expand a folder and all of its parent folders so deep-linked or selected courses stay visible
  const expandFolderAncestors = (folderId: string, folderList: CourseFolder[] = folders) => {
    const next: Record<string, boolean> = {};
    let curId: string | null | undefined = folderId;
    const seen = new Set<string>();
    while (curId && !seen.has(curId)) {
      seen.add(curId);
      next[curId] = true;
      const f = folderList.find(item => item.id === curId);
      curId = f?.parentId || null;
    }
    setExpandedFolderIds(prev => ({ ...prev, ...next }));
  };

  const openCourseNow = (course: Course) => {
    setActiveCourse(course);
    setSelectedFolderId(course.folderId);
    expandFolderAncestors(course.folderId);
    setLearnerView('reader');
    if (course.courseSeriesId === 'series-ds-roadmap-2026') {
      setLastReadCourseId(course.id);
      try { localStorage.setItem('serve_ds_last_course', course.id); } catch { /* ignore */ }
    }
    const path = coursePath(course, folders);
    if (window.location.pathname !== path) window.history.pushState(null, '', path);
    setTimeout(() => {
      scrollToPlayer();
      sendLearnerHandshake();
    }, 150);
  };

  // Course selector: handles sequential prerequisite checks, mobile PWA install nudge, and scroll
  const handleSelectCourse = (course: Course) => {
    if (isCourseLocked(course)) {
      notify(`🔒 Part ${course.partNumber} is locked! Complete and submit Part ${(course.partNumber || 2) - 1} first.`);
      return;
    }
    if (!isAdmin && (course.partNumber || 1) >= 2 && pwa.shouldSoftPromptOnMobile) {
      setPwaModalState({ isOpen: true, pendingCourse: course });
      return;
    }
    openCourseNow(course);
  };

  const handleOpenCourseSettings = (course: Course, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!isAdmin) return;
    setEditingCourse(course);
    setEditTitle(course.title);
    setEditFileName(course.fileName || '');
    setEditFolderId(course.folderId);
    setEditDesc(course.description || '');
    setEditDifficulty(course.difficulty || 'Beginner');
    setEditEstMinutes(course.estimatedMinutes || 30);
    setEditIsPremium(Boolean(course.isPremium));
    setEditIsConcludingPart(Boolean(course.isConcludingPart));
    setEditPartNumber(course.partNumber || 1);
    setEditTotalParts(course.totalParts || 1);
    setEditCourseSeriesId(course.courseSeriesId || '');
    setEditIsArchived(Boolean(course.isArchived));
    setEditEndDate(course.endDate || '');
  };

  const handleSaveCourseSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !editingCourse) return;

    const updated: Course = {
      ...editingCourse,
      title: editTitle.trim(),
      fileName: editFileName.trim(),
      folderId: editFolderId,
      description: editDesc.trim(),
      difficulty: editDifficulty,
      estimatedMinutes: editEstMinutes,
      isPremium: editIsPremium,
      isConcludingPart: editIsConcludingPart,
      partNumber: editPartNumber,
      totalParts: editTotalParts,
      courseSeriesId: editCourseSeriesId.trim() || undefined,
      isArchived: editIsArchived,
      endDate: isNewsFolder(folders.find(f => f.id === editFolderId)) ? editEndDate : ''
    };

    await saveCourse(updated);
    setCourses(prev => prev.map(c => c.id === updated.id ? updated : c));
    if (activeCourse?.id === updated.id) {
      setActiveCourse(updated);
    }
    setEditingCourse(null);
    notify(`Saved settings for "${updated.title}"`);
  };

  // Deep Link Autologin & Smooth Scroll Handler (?autologin=1&scroll=player)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const autologin = params.get('autologin') === '1';
    const scrollPlayer = params.get('scroll') === 'player';
    const submission = params.get('submission');

    if (autologin && !user) {
      handleSignIn();
    }

    if (scrollPlayer) {
      setTimeout(() => {
        scrollToPlayer();
      }, 350);
    }

    if (submission) {
      try {
        const decoded = JSON.parse(atob(decodeURIComponent(submission)));
        setTimeout(() => {
          window.postMessage({ type: 'serve-tutorial-result', payload: decoded }, '*');
        }, 500);
      } catch (err) {
        console.warn("Failed to parse submission parameter:", err);
      }
    }
  }, []);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const courseIframeRef = useRef<HTMLIFrameElement | null>(null);

  // Send student handshake to embedded tutorial iframe so it activates embedded mode & syncs auth state
  const sendLearnerHandshake = (overrideUser?: User | null) => {
    try {
      const targetUser = overrideUser !== undefined ? overrideUser : user;
      const targetAdmin = Boolean(targetUser && targetUser.email && isUserAdmin(targetUser));
      const targetName = targetUser ? (userProfileName || targetUser.displayName || 'Learner') : '';
      let prevId: string | null = null;
      let nextId: string | null = null;
      let nextUnlocked = false;
      if (activeCourse?.partNumber) {
        const seriesMatch = (c: Course) => activeCourse.courseSeriesId
          ? c.courseSeriesId === activeCourse.courseSeriesId
          : c.folderId === activeCourse.folderId;
        const prevC = listedCourses.find(c => seriesMatch(c) && c.partNumber === (activeCourse.partNumber || 0) - 1);
        const nextC = listedCourses.find(c => seriesMatch(c) && c.partNumber === (activeCourse.partNumber || 0) + 1);
        prevId = prevC?.id || null;
        nextId = nextC?.id || null;
        nextUnlocked = Boolean(nextC && (targetAdmin || !isCourseLocked(nextC)));
      }
      courseIframeRef.current?.contentWindow?.postMessage({
        type: 'serve-learner',
        authenticated: Boolean(targetUser),
        isAdmin: targetAdmin,
        name: targetName,
        email: targetUser?.email || '',
        language,
        profileComplete: targetAdmin || (Boolean(targetUser) && profileComplete),
        partNumber: activeCourse?.partNumber,
        totalParts: activeCourse?.totalParts,
        prevId,
        nextId,
        nextUnlocked,
        isConcluding: Boolean(activeCourse?.isConcludingPart),
        isInstalled: pwa.isInstalled
      }, '*');
    } catch (err) {
      console.warn("Handshake message error:", err);
    }
  };

  // Trigger handshake on active course or user auth change
  useEffect(() => {
    if (activeCourse) {
      const timer = setTimeout(() => sendLearnerHandshake(user), 350);
      return () => clearTimeout(timer);
    }
  }, [activeCourse, user, isAdmin, studentDisplayName, language, profileComplete, pwa.isInstalled, learningData?.testScores]);

  // Load folders & courses
  useEffect(() => {
    loadContent();
  }, []);

  // Back / Forward between course URLs
  useEffect(() => {
    const onPopState = () => {
      const ref = courseRefFromPath(window.location.pathname);
      const found = ref ? findCourseByRef(ref, listedCourses, folders) : undefined;
      if (found) {
        setActiveCourse(found);
        setSelectedFolderId(found.folderId);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [courses, folders, isAdmin]);

  // Honor shared ?track=<ds-track-id> and ?series= deep links once courses & folders load
  const trackHandledRef = useRef(false);
  useEffect(() => {
    if (trackHandledRef.current || !courses.length || !folders.length) return;
    try {
      const p = new URLSearchParams(window.location.search);
      const trackId = p.get('track');
      const seriesId = p.get('series');
      if (!trackId && !seriesId) return;
      trackHandledRef.current = true;
      if (trackId) {
        const track = folders.find(f => f.id === trackId);
        const entry = track?.entryCourseId ? listedCourses.find(c => c.id === track.entryCourseId) : undefined;
        if (entry) {
          openCourseNow(entry);
          return;
        }
      }
      if (seriesId === 'series-ds-roadmap-2026') {
        setLearnerView('index');
      }
    } catch { /* ignore */ }
  }, [courses, folders]);

  const copyShareUrl = (url: string, label: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => notify(`Copied ${label} link!`)).catch(() => notify(url));
    } else {
      notify(url);
    }
  };

  // Load user learning data
  useEffect(() => {
    loadUserProgress();
  }, [currentUserId]);

  // A shared link jumps straight to the header once the course has rendered, without the smooth scroll
  const scrollOnLoadRef = useRef(false);
  useEffect(() => {
    if (scrollOnLoadRef.current && activeCourse) {
      scrollOnLoadRef.current = false;
      scrollToPlayer(true);
    }
  }, [activeCourse]);

  const loadContent = async () => {
    const [f, c] = await Promise.all([getFolders(), getCourses()]);
    setFolders(f);
    setCourses(c);
    if (f.length > 0 && !selectedFolderId) {
      const rootFirst = f.find(item => !item.parentId) || f[0];
      setSelectedFolderId(rootFirst.id);
    }
    if (c.length > 0) {
      if (!activeCourse) {
        if (initialCourseId === 'series-ds-roadmap-2026') {
          const entryId = f.find(item => item.id === 'ds-track-1')?.entryCourseId;
          const target = (entryId && c.find(item => item.id === entryId)) || c[0];
          setActiveCourse(target);
          expandFolderAncestors(target.folderId, f);
          setSelectedFolderId(target.folderId);
          setLearnerView('index');
          return;
        }
        const trackFolder = initialCourseId ? f.find(item => item.id === initialCourseId && item.entryCourseId) : undefined;
        const found = trackFolder?.entryCourseId
          ? c.find(item => item.id === trackFolder.entryCourseId)
          : (initialCourseId ? findCourseByRef(initialCourseId, c, f) : null);
        const target = found || c[0];
        setActiveCourse(target);
        expandFolderAncestors(target.folderId, f);
        if (found) {
          setSelectedFolderId(found.folderId);
          setLearnerView('reader');
          scrollOnLoadRef.current = true;
        }
      }
    }
  };

  // Automatically unlock and activate course when user logs in
  useEffect(() => {
    if (user && courses.length > 0 && !activeCourse) {
      setActiveCourse(authGateTargetCourse || courses[0]);
    }
  }, [user, courses, authGateTargetCourse, activeCourse]);

  const loadUserProgress = async () => {
    const data = await getUserLearningData(currentUserId);
    setLearningData(data);
  };

  // Show temporary toast notification
  const notify = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Listen to postMessage from embedded interactive course iframe (supports both SERVE and Margdarshak events)
  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      if (!event.data || typeof event.data !== 'object') return;

      // 0. Handshake ping or Practice Auth request from embedded tutorial
      if (event.data.type === 'serve-tutorial-ready') {
        sendLearnerHandshake(user);
        return;
      }

      if (event.data.type === 'serve-tutorial-invite-request') {
        if (!user) return;
        const sid = activeCourse?.courseSeriesId || 'series-ds-roadmap-2026';
        let joined = 0;
        try { joined = await getJoinedCount(user.uid, sid); } catch (err) { console.warn('Invite count failed:', err); }
        (event.source as Window | null)?.postMessage({
          type: 'serve-invite-status',
          link: inviteLink(user.uid, sid),
          joined,
          need: { exp: 2 }
        }, '*');
        return;
      }

      if (event.data.type === 'serve-require-auth' || event.data.type === 'serve-tutorial-signin') {
        if (!user) {
          if (activeCourse) setAuthGateTargetCourse(activeCourse);
          setShowAuthGateModal(true);
        }
        return;
      }

      if (event.data.type === 'serve-install-request') {
        setPwaModalState({ isOpen: true, pendingCourse: undefined });
        return;
      }

      if (event.data.type === 'serve-nav-prev' || event.data.type === 'serve-nav-next') {
        const tid = event.data.targetId;
        const target = tid ? listedCourses.find(c => c.id === tid) : undefined;
        if (target) {
          handleSelectCourse(target);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      if (event.data.type === 'serve-nav-index') {
        if (!isAdmin && activeCourse?.courseSeriesId === 'series-ds-roadmap-2026') {
          setLearnerView('index');
        } else {
          const dash = document.getElementById('course-dashboard') || document.getElementById('course-player-view');
          if (dash) dash.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (event.data.type === 'serve-nav-report') {
        if (!isAdmin) setLearnerView('report');
        else setActiveTab('scoreboard');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // Handle dynamic auto-resize from course iframe to eliminate inner scrollbars
      if (event.data.type === 'serve-course-resize' && typeof event.data.height === 'number') {
        const h = Math.max(600, Math.ceil(event.data.height));
        setIframeHeight(prev => (Math.abs(prev - h) > 5 ? h : prev));
        return;
      }

      // 1. SERVE Tutorial postMessage event (from v3 interactive courses)
      if (event.data.type === 'serve-tutorial-result') {
        const payload = event.data.payload;
        if (!payload || !activeCourse || !learningData) return;

        const maxPoints = Number(payload.max) || 100;
        const scorePoints = Number(payload.score) || 0;
        const finishedItems = Number(payload.finished ?? 0);
        const totalItems = Number(payload.total ?? 0);
        const percentage = Math.min(100, Math.round((scorePoints / maxPoints) * 100));

        // Reject completely empty submissions (0 exercises attempted)
        if (totalItems > 0 && finishedItems <= 0) {
          courseIframeRef.current?.contentWindow?.postMessage({
            type: 'serve-tutorial-error',
            message: `Complete the Practice Zone exercises first (0 of ${totalItems} attempted). Score at least 50% to submit and unlock the next module.`
          }, '*');
          notify('⚠️ Attempt the Practice Zone exercises before submitting your score.');
          return;
        }

        const passed = percentage >= 50;
        const existingScore = learningData.testScores.find(s => s.courseId === activeCourse.id);
        const bestScorePoints = existingScore ? Math.max(existingScore.score, scorePoints) : scorePoints;
        const bestPct = existingScore ? Math.max(existingScore.percentage, percentage) : percentage;
        const bestPassed = passed || Boolean(existingScore?.passed);

        const newScore: TestScore = {
          testId: `test-${Date.now()}`,
          courseId: activeCourse.id,
          courseTitle: payload.tutorialTitle || activeCourse.title,
          quizTitle: `${payload.tutorialTitle || activeCourse.title} (Practice & Labs)`,
          score: bestScorePoints,
          maxScore: maxPoints,
          percentage: bestPct,
          date: Date.now(),
          passed: bestPassed
        };

        const updatedScores = [newScore, ...learningData.testScores.filter(s => s.courseId !== activeCourse.id)];

        // Fair XP: never award free XP for failing attempts (<50%), and only grant delta on improvements
        let earnedXp = 0;
        if (passed) {
          const fullXp = Math.max(60, Math.round(scorePoints * 2));
          if (!existingScore?.passed) {
            earnedXp = fullXp;
          } else if (scorePoints > existingScore.score) {
            earnedXp = Math.max(0, Math.round((scorePoints - existingScore.score) * 2));
          }
        }
        const updatedXp = (learningData.xp || 0) + earnedXp;

        const progressPct = totalItems > 0 
          ? Math.min(100, Math.round((finishedItems / totalItems) * 100)) 
          : (passed ? 100 : 0);

        const updatedProgress = {
          ...learningData.courseProgress,
          [activeCourse.id]: Math.max(learningData.courseProgress[activeCourse.id] || 0, progressPct)
        };

        // Convert tutorial items into student prep/checklist records
        let updatedPreps = [...(learningData.preps || [])];
        if (Array.isArray(payload.items)) {
          payload.items.forEach((item: any, idx: number) => {
            const prepId = `prep-${activeCourse.id}-${idx}`;
            const existingIdx = updatedPreps.findIndex(p => p.id === prepId || p.title === item.label);
            const st = String(item.status || '').toLowerCase();
            const isDone = st.includes('correct') || st.includes('done') || st === 'right';
            if (existingIdx >= 0) {
              updatedPreps[existingIdx] = {
                ...updatedPreps[existingIdx],
                completed: isDone || updatedPreps[existingIdx].completed,
                completedAt: isDone ? Date.now() : updatedPreps[existingIdx].completedAt
              };
            } else {
              updatedPreps.push({
                id: prepId,
                courseId: activeCourse.id,
                title: item.label,
                category: 'Lab Practice',
                completed: isDone,
                completedAt: isDone ? Date.now() : undefined
              });
            }
          });
        }

        // Check if this course is the concluding part of a series (or standalone course)
        const isConcluding = Boolean(
          activeCourse.isConcludingPart || 
          (!activeCourse.partNumber && !activeCourse.courseSeriesId) || 
          (activeCourse.partNumber && activeCourse.totalParts && activeCourse.partNumber >= activeCourse.totalParts)
        );

        let updatedCerts = [...learningData.certificates];

        if (isConcluding) {
          // Collate scores across all parts of this course series
          const seriesScores = updatedScores.filter(s => {
            const rel = courses.find(c => c.id === s.courseId);
            if (activeCourse.courseSeriesId && rel?.courseSeriesId) {
              return rel.courseSeriesId === activeCourse.courseSeriesId;
            }
            return s.courseId === activeCourse.id;
          });
          const totScore = seriesScores.reduce((acc, s) => acc + s.score, 0);
          const totMax = seriesScores.reduce((acc, s) => acc + s.maxScore, 0);
          const compositePct = totMax > 0 ? Math.round((totScore / totMax) * 100) : bestPct;

          if (passed && compositePct >= 50 && !updatedCerts.some(c => c.courseId === activeCourse.id)) {
            const newCert: Certificate = {
              id: `cert-${Date.now()}`,
              courseId: activeCourse.id,
              courseTitle: activeCourse.courseSeriesId ? `${activeCourse.title} (Series Graduation)` : activeCourse.title,
              recipientName: studentDisplayName,
              issueDate: Date.now(),
              score: compositePct,
              certificateNumber: `MRG-AI-${Math.random().toString(36).substring(2, 8).toUpperCase()}-${new Date().getFullYear()}`,
              seriesId: activeCourse.courseSeriesId,
              partScores: seriesScores
                .map((s, idx) => {
                  const rel = courses.find(c => c.id === s.courseId);
                  return {
                    partNumber: rel?.partNumber ?? (idx + 1),
                    score: s.score,
                    maxScore: s.maxScore,
                    quizTitle: s.quizTitle
                  };
                })
                .sort((a, b) => a.partNumber - b.partNumber)
            };
            updatedCerts.push(newCert);
            notify(`🎓 Course Completed! Collated Verified SERVE Certificate earned (+${earnedXp + 100} XP)`);
          } else if (passed) {
            notify(`🎉 Concluding Part Passed! Final composite score: ${compositePct}%${earnedXp ? ` (+${earnedXp} XP)` : ''}`);
          } else {
            notify(`⚠️ Attempt saved (${percentage}%). Score at least 50% to pass and earn your certificate.`);
          }
        } else {
          const nextPartNum = (activeCourse.partNumber || 1) + 1;
          const nextCourse = courses.find(c => 
            (activeCourse.courseSeriesId ? c.courseSeriesId === activeCourse.courseSeriesId : c.folderId === activeCourse.folderId) &&
            c.partNumber === nextPartNum
          );

          setPartCelebration({
            isOpen: true,
            passed,
            course: activeCourse,
            nextCourse,
            earnedXp,
            score: percentage,
            unlockedPartTitle: nextCourse ? nextCourse.title : `Part ${nextPartNum}`
          });
          if (passed) {
            notify(`🎉 Part ${activeCourse.partNumber || 1} Complete! Next part unlocked${earnedXp ? ` (+${earnedXp} XP)` : ''}`);
          } else {
            notify(`⚠️ Not passed yet (${percentage}%). Score at least 50% to unlock Part ${nextPartNum}.`);
          }
        }

        // If student profile details are incomplete/generic, prompt onboarding form on pass
        if (passed && (!userProfileName || userProfileName === 'Learner')) {
          setTimeout(() => {
            onPromptOnboarding?.();
          }, 1500);
        }

        const attemptCount = updatedScores.filter(s => s.courseId === activeCourse.id).length;

        // Acknowledge back to the embedded iframe with pass status
        courseIframeRef.current?.contentWindow?.postMessage({
          type: 'serve-tutorial-saved',
          attempt: attemptCount,
          passed,
          percentage
        }, '*');

        const newData: UserLearningData = {
          ...learningData,
          courseProgress: updatedProgress,
          testScores: updatedScores,
          certificates: updatedCerts,
          preps: updatedPreps,
          xp: updatedXp,
          lastActivityAt: Date.now()
        };

        setLearningData(newData);
        await saveUserLearningData(currentUserId, newData);
      }

      // 2. Standard Margdarshak interactive quiz event
      else if (event.data.type === 'MARGDARSHAK_QUIZ_COMPLETE') {
        const payload = event.data.payload;
        if (!payload || !activeCourse || !learningData) return;

        const maxScore = Number(payload.maxScore) || 1;
        const rawScore = Number(payload.score) || 0;
        const percentage = Math.min(100, Math.round(payload.percentage ?? ((rawScore / maxScore) * 100)));
        const passed = percentage >= 50 && payload.passed !== false;
        const existingScore = learningData.testScores.find(s => s.courseId === activeCourse.id);

        const newScore: TestScore = {
          testId: `test-${Date.now()}`,
          courseId: activeCourse.id,
          courseTitle: activeCourse.title,
          quizTitle: payload.quizTitle || activeCourse.title,
          score: existingScore ? Math.max(existingScore.score, rawScore) : rawScore,
          maxScore,
          percentage: existingScore ? Math.max(existingScore.percentage, percentage) : percentage,
          date: Date.now(),
          passed: passed || Boolean(existingScore?.passed)
        };

        const updatedScores = [newScore, ...learningData.testScores.filter(s => s.courseId !== activeCourse.id)];
        const earnedXp = passed && !existingScore?.passed ? (payload.xp || 80) : 0;
        const updatedXp = (learningData.xp || 0) + earnedXp;

        const updatedProgress = {
          ...learningData.courseProgress,
          [activeCourse.id]: passed ? 100 : Math.max(learningData.courseProgress[activeCourse.id] || 0, percentage)
        };

        // Check if this course is the concluding part
        const isConcluding = Boolean(
          activeCourse.isConcludingPart || 
          (!activeCourse.partNumber && !activeCourse.courseSeriesId) || 
          (activeCourse.partNumber && activeCourse.totalParts && activeCourse.partNumber >= activeCourse.totalParts)
        );

        let updatedCerts = [...learningData.certificates];

        if (isConcluding) {
          if (passed && newScore.percentage >= 50 && !updatedCerts.some(c => c.courseId === activeCourse.id)) {
            const newCert: Certificate = {
              id: `cert-${Date.now()}`,
              courseId: activeCourse.id,
              courseTitle: activeCourse.title,
              recipientName: studentDisplayName,
              issueDate: Date.now(),
              score: newScore.percentage,
              certificateNumber: `MRG-${Math.random().toString(36).substring(2, 8).toUpperCase()}-${new Date().getFullYear()}`,
              seriesId: activeCourse.courseSeriesId
            };
            updatedCerts.push(newCert);
            notify(`🎉 Score saved! Certificate earned for ${activeCourse.title} (+${earnedXp} XP)`);
          } else if (passed) {
            notify(`🎉 Scoreboard updated! ${newScore.percentage}% saved to your ID${earnedXp ? ` (+${earnedXp} XP)` : ''}`);
          } else {
            notify(`⚠️ Attempt saved (${percentage}%). Score at least 50% to pass.`);
          }
        } else {
          const nextPartNum = (activeCourse.partNumber || 1) + 1;
          const nextCourse = courses.find(c => 
            (activeCourse.courseSeriesId ? c.courseSeriesId === activeCourse.courseSeriesId : c.folderId === activeCourse.folderId) &&
            c.partNumber === nextPartNum
          );

          setPartCelebration({
            isOpen: true,
            passed,
            course: activeCourse,
            nextCourse,
            earnedXp,
            score: percentage,
            unlockedPartTitle: nextCourse ? nextCourse.title : `Part ${nextPartNum}`
          });
          if (passed) {
            notify(`🎉 Part ${activeCourse.partNumber || 1} Complete! Next part unlocked${earnedXp ? ` (+${earnedXp} XP)` : ''}`);
          } else {
            notify(`⚠️ Not passed yet (${percentage}%). Score at least 50% to unlock Part ${nextPartNum}.`);
          }
        }

        if (passed && (!userProfileName || userProfileName === 'Learner')) {
          setTimeout(() => {
            onPromptOnboarding?.();
          }, 1500);
        }

        const newData: UserLearningData = {
          ...learningData,
          courseProgress: updatedProgress,
          testScores: updatedScores,
          certificates: updatedCerts,
          xp: updatedXp,
          lastActivityAt: Date.now()
        };

        setLearningData(newData);
        await saveUserLearningData(currentUserId, newData);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [activeCourse, courses, learningData, currentUserId, studentDisplayName, userProfileName, onPromptOnboarding]);

  // Strip or hide user details form from HTML course before rendering in iframe
  const sanitizeCourseHtml = (rawHtml: string) => {
    if (!rawHtml) return '';

    let processed = rawHtml;

    // Guest Learner Mode card (warm yellow tint #fffdf0 with amber border)
    const guestCardHtml = `
      <div id="practice-auth-gate" class="guest-learner-card" style="position: sticky; top: 10px; z-index: 99; margin: 24px 0 16px; padding: 16px 20px; background: #fffdf0; border: 1.5px solid #f59e0b; border-radius: 16px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; box-shadow: 0 10px 25px -5px rgba(217, 119, 6, 0.18);">
        <div style="display: flex; align-items: center; gap: 8px; font-weight: 800; font-size: 15px; color: #92400e; margin-bottom: 6px;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          <span>Guest Learner Mode</span>
        </div>
        <p style="font-size: 13px; color: #b45309; line-height: 1.5; margin: 0 0 14px 0;">
          Tutorial concepts are open to explore. Sign in with Google to attempt practice exercises, save test scores to your personal student profile, and earn certificates.
        </p>
        <button id="gate-signin-btn" type="button" onclick="window.parent && window.parent.postMessage({type:'serve-require-auth',action:'practice'},'*')" style="background: linear-gradient(135deg, #d97706, #b45309); color: #ffffff; border: none; padding: 10px 20px; border-radius: 10px; font-weight: 700; font-size: 13.5px; cursor: pointer; box-shadow: 0 4px 12px rgba(180, 83, 9, 0.3); display: inline-flex; align-items: center; gap: 8px;">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
          Sign In with Google
        </button>
      </div>
      <script>
        (function() {
          var isAuthed = ${Boolean(user)};
          if (!isAuthed) {
            document.addEventListener('click', function(e) {
              if (e.target.closest('#gate-signin-btn') || e.target.closest('#practice-auth-gate')) return;
              var interactive = e.target.closest('button, input, select, textarea, .option, label:not(.help label), [data-quiz], [data-fill], [data-todo]');
              if (interactive) {
                e.preventDefault();
                e.stopPropagation();
                if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
                if (window.parent && window.parent.postMessage) {
                  window.parent.postMessage({ type: 'serve-require-auth', action: 'practice' }, '*');
                }
              }
            }, true);

            document.addEventListener('focusin', function(e) {
              if (e.target.closest('#gate-signin-btn') || e.target.closest('#practice-auth-gate')) return;
              var focusable = e.target.closest('input, select, textarea');
              if (focusable) {
                e.preventDefault();
                e.stopPropagation();
                focusable.blur();
                if (window.parent && window.parent.postMessage) {
                  window.parent.postMessage({ type: 'serve-require-auth', action: 'practice' }, '*');
                }
              }
            }, true);
          }
        })();
      </script>
    `;

    const verifiedStudentBar = `
      <div style="margin: 28px 0; padding: 14px 18px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
        <div style="display: flex; align-items: center; gap: 12px;">
          <div style="width: 32px; height: 32px; border-radius: 50%; background: #16a34a; color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 14px;">✓</div>
          <div>
            <div style="font-weight: 700; color: #166534; font-size: 13px;">Verified Margdarshak Student</div>
            <div style="font-size: 11px; color: #15803d;">${studentDisplayName} (${studentEmail})</div>
          </div>
        </div>
        <div style="font-size: 11px; background: #dcfce7; color: #15803d; padding: 4px 10px; border-radius: 20px; font-weight: 700; border: 1px solid #86efac;">
          ⚡ Auto-saving scores to your ID
        </div>
      </div>
    `;

    // Only inject guestCardHtml if the course does not already manage its own guest gate
    const hasExistingGate =
      processed.includes('id="practice-auth-gate"') ||
      processed.includes("id='practice-auth-gate'") ||
      /data-own-gate=["']1["']/i.test(processed);
    const authGateBlock = !user ? (hasExistingGate ? '' : guestCardHtml) : verifiedStudentBar;

    // Injected CSS to hide legacy user details form
    const customInjection = `
      <style>
        #user-details-form, .user-details-form, form[id*="user"], form[class*="user"], .student-info-form, #student-info, .registration-form {
          display: none !important;
        }
      </style>
      ${authGateBlock}
    `;

    // Helper: intelligently locate the Practice Zone section across varying formats and section numbers (e.g. s8, s10, s11)
    const injectAtPracticeZone = (html: string, injection: string) => {
      // 1. Explicit id="practice-zone" or id="practice"
      if (/(<[^>]*id=["'](?:practice-zone|practice)["'][^>]*>)/i.test(html)) {
        return html.replace(/(<[^>]*id=["'](?:practice-zone|practice)["'][^>]*>)/i, `$1${injection}`);
      }
      // 2. Section heading containing "Practice Zone" (e.g. <section id="s10"> ... <h2>Practice Zone</h2>)
      const secHeadingMatch = html.match(/(<section[^>]*>)([\s\S]{0,300}?<h[1-4][^>]*>(?:<span[^>]*>.*?<\/span>)?\s*(?:\d+[\s·.-]*)?Practice\s+Zone<\/h[1-4]>)/i);
      if (secHeadingMatch) {
        return html.replace(secHeadingMatch[0], `${secHeadingMatch[1]}${secHeadingMatch[2]}${injection}`);
      }
      // 3. Any section numbered s8 to s15
      if (/(<[^>]*id=["']s(?:8|9|10|11|12|13|14|15)["'][^>]*>)/i.test(html)) {
        return html.replace(/(<[^>]*id=["']s(?:8|9|10|11|12|13|14|15)["'][^>]*>)/i, `$1${injection}`);
      }
      // 4. Right before the first interactive quiz element
      if (/(<[^>]*data-quiz[^>]*>)/i.test(html)) {
        return html.replace(/(<[^>]*data-quiz[^>]*>)/i, `${injection}$1`);
      }
      if (html.includes('<div class="quiz-box"')) {
        return html.replace('<div class="quiz-box"', `${injection}<div class="quiz-box"`);
      }
      // 5. Fallback before </body>
      if (html.includes('</body>')) {
        return html.replace('</body>', `${injection}</body>`);
      }
      return html + injection;
    };

    // Detect Practice Zone section across formats and inject custom card/student bar cleanly
    if (!user && !hasExistingGate) {
      processed = injectAtPracticeZone(processed, customInjection);
    } else if (user) {
      processed = injectAtPracticeZone(processed, customInjection);
    } else {
      if (processed.includes('</body>')) {
        processed = processed.replace('</body>', `${customInjection}</body>`);
      } else {
        processed += customInjection;
      }
    }

    // Injected script to report course height dynamically to Margdarshak parent container
    const autoResizeScript = `
      <script>
        (function() {
          function postH() {
            try {
              var body = document.body;
              var html = document.documentElement;
              if (!body || !html) return;
              var h = Math.max(
                body.scrollHeight || 0,
                html.scrollHeight || 0,
                body.offsetHeight || 0,
                html.offsetHeight || 0,
                body.clientHeight || 0,
                html.clientHeight || 0
              );
              if (h > 100 && window.parent && window.parent.postMessage) {
                window.parent.postMessage({ type: 'serve-course-resize', height: h }, '*');
              }
            } catch(e) {}
          }
          if (document.readyState === 'complete' || document.readyState === 'interactive') {
            postH();
          }
          window.addEventListener('load', function() {
            postH();
            setTimeout(postH, 300);
            setTimeout(postH, 1000);
            setTimeout(postH, 2500);
          });
          window.addEventListener('resize', postH);
          if (typeof ResizeObserver !== 'undefined' && document.body) {
            try {
              var ro = new ResizeObserver(function() { postH(); });
              ro.observe(document.body);
            } catch(e) {}
          }
          var pollCount = 0;
          var pollTimer = setInterval(function() {
            postH();
            pollCount++;
            if (pollCount > 10) clearInterval(pollTimer);
          }, 800);
        })();
      </script>
    `;

    if (processed.includes('</body>')) {
      processed = processed.replace('</body>', `${autoResizeScript}</body>`);
    } else {
      processed += autoResizeScript;
    }

    return processed;
  };

  // Create Folder Handler
  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      notify("Unauthorized: Administrator permissions required.");
      setShowAddFolderModal(false);
      return;
    }
    if (!newFolderName.trim()) return;

    const folder: CourseFolder = {
      id: `folder-${Date.now()}`,
      name: newFolderName.trim(),
      description: newFolderDesc.trim(),
      icon: 'Folder',
      parentId: newFolderParentId || null,
      createdAt: Date.now(),
      createdBy: studentEmail
    };

    await saveFolder(folder);
    setFolders(prev => [folder, ...prev]);
    setSelectedFolderId(folder.id);
    if (folder.parentId) {
      expandFolderAncestors(folder.id, [folder, ...folders]);
    }
    setNewFolderName('');
    setNewFolderDesc('');
    setNewFolderParentId('');
    setShowAddFolderModal(false);
    notify(`Folder "${folder.name}" created successfully!`);
  };

  // File Upload Reader Handler
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadFileName(file.name);
    if (!uploadTitle) {
      // derive title from filename
      const titleCandidate = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');
      setUploadTitle(titleCandidate.charAt(0).toUpperCase() + titleCandidate.slice(1));
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setUploadHtmlContent(content || '');
    };
    reader.readAsText(file);
  };

  // Save Uploaded Course
  const handleUploadCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      notify("Unauthorized: Administrator permissions required.");
      setShowUploadCourseModal(false);
      return;
    }
    if (!uploadTitle.trim() || !uploadFileName.trim() || !uploadHtmlContent.trim()) {
      notify("Please provide course title, filename, and HTML content.");
      return;
    }

    const targetFolderId = uploadFolderId || selectedFolderId || folders[0]?.id || 'folder-default';
    const isNews = isNewsFolder(folders.find(f => f.id === targetFolderId));

    const newCourse: Course = {
      id: `course-${Date.now()}`,
      slug: uniqueCourseSlug(uploadTitle, targetFolderId, courses),
      folderId: targetFolderId,
      title: uploadTitle.trim(),
      fileName: uploadFileName.trim(),
      htmlContent: uploadHtmlContent,
      description: uploadDesc.trim() || `Comprehensive module on ${uploadTitle}`,
      // News and article pages have no difficulty or duration; these are placeholders and are never shown
      difficulty: isNews ? 'Beginner' : uploadDifficulty,
      estimatedMinutes: isNews ? 0 : Number(uploadEstMinutes) || 30,
      ...(isNews && uploadEndDate ? { endDate: uploadEndDate } : {}),
      tags: uploadTags.split(',').map(t => t.trim()).filter(Boolean),
      createdAt: Date.now(),
      createdBy: studentEmail
    };

    await saveCourse(newCourse);
    setCourses(prev => [newCourse, ...prev]);
    setActiveCourse(newCourse);
    setSelectedFolderId(targetFolderId);

    // Reset upload state
    setUploadTitle('');
    setUploadFileName('');
    setUploadDesc('');
    setUploadHtmlContent('');
    setUploadTags('');
    setUploadEndDate('');
    setUploadFolderId('');
    setShowUploadCourseModal(false);
    notify(`Course "${newCourse.title}" uploaded to directory!`);
    // Land on the new file's header once the modal has closed
    window.history.pushState(null, '', coursePath(newCourse, folders));
    setTimeout(scrollToPlayer, 300);
  };

  // Delete Course
  const handleDeleteCourse = async (courseId: string, title: string) => {
    if (!isAdmin) {
      notify("Unauthorized: Administrator permissions required.");
      return;
    }
    await deleteCourse(courseId);
    setCourses(prev => prev.filter(c => c.id !== courseId));
    if (activeCourse?.id === courseId) {
      const remaining = courses.filter(c => c.id !== courseId);
      setActiveCourse(remaining[0] || null);
    }
    notify(`Deleted course "${title}"`);
  };

  // Toggle Prep Item
  const handleTogglePrep = async (prepId: string) => {
    if (!learningData) return;
    const updatedPreps = learningData.preps.map(p => 
      p.id === prepId ? { ...p, completed: !p.completed, completedAt: !p.completed ? Date.now() : undefined } : p
    );
    const updatedData = { ...learningData, preps: updatedPreps, xp: (learningData.xp || 0) + 15 };
    setLearningData(updatedData);
    await saveUserLearningData(currentUserId, updatedData);
    notify(`Checklist updated! +15 XP`);
  };

  // Filtered courses for current folder or search
  const visibleCourses = listedCourses.filter(c => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return c.title.toLowerCase().includes(q) || c.fileName.toLowerCase().includes(q) || c.description.toLowerCase().includes(q);
    }
    return !selectedFolderId || c.folderId === selectedFolderId;
  });

  // Latest courses: 4 most recently added
  const latestCourses = [...listedCourses].sort((a, b) => b.createdAt - a.createdAt).slice(0, 4);

  // Nested folder tree helpers (supports folders inside folders: e.g. Track -> Phase -> Course)
  const sortedFolders = [...folders].sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.createdAt - b.createdAt);
  const folderIds = new Set(sortedFolders.map(f => f.id));
  const getChildFolders = (parentId: string | null) =>
    sortedFolders.filter(f => (parentId === null ? (!f.parentId || !folderIds.has(f.parentId)) : f.parentId === parentId));

  const countDescendantCourses = (folderId: string): number => {
    const direct = listedCourses.filter(c => c.folderId === folderId).length;
    const childSum = getChildFolders(folderId).reduce((sum, ch) => sum + countDescendantCourses(ch.id), 0);
    return direct + childSum;
  };

  const countDescendantCompleted = (folderId: string): number => {
    const direct = listedCourses.filter(c => c.folderId === folderId && learningData?.courseProgress[c.id] === 100).length;
    const childSum = getChildFolders(folderId).reduce((sum, ch) => sum + countDescendantCompleted(ch.id), 0);
    return direct + childSum;
  };

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const folderMatchesSearch = (folder: CourseFolder): boolean => {
    if (!normalizedSearch) return true;
    if (folder.name.toLowerCase().includes(normalizedSearch) || (folder.description || '').toLowerCase().includes(normalizedSearch)) return true;
    if (listedCourses.some(c => c.folderId === folder.id && (
      c.title.toLowerCase().includes(normalizedSearch) ||
      c.fileName.toLowerCase().includes(normalizedSearch) ||
      c.description.toLowerCase().includes(normalizedSearch) ||
      c.tags?.some(t => t.toLowerCase().includes(normalizedSearch))
    ))) return true;
    return getChildFolders(folder.id).some(ch => folderMatchesSearch(ch));
  };

  const flattenedFolderOptions: { folder: CourseFolder; depth: number }[] = [];
  const walkFolderOptions = (parentId: string | null, depth: number) => {
    getChildFolders(parentId).forEach(f => {
      flattenedFolderOptions.push({ folder: f, depth });
      walkFolderOptions(f.id, depth + 1);
    });
  };
  walkFolderOptions(null, 0);

  const toggleFolder = (folderId: string) => {
    setSelectedFolderId(folderId);
    setExpandedFolderIds(prev => ({ ...prev, [folderId]: !prev[folderId] }));
  };

  const renderFolderNode = (folder: CourseFolder, depth = 0): React.ReactNode => {
    if (!folderMatchesSearch(folder)) return null;
    const childFolders = getChildFolders(folder.id);
    const directCourses = listedCourses
      .filter(c => c.folderId === folder.id && (!normalizedSearch || (
        c.title.toLowerCase().includes(normalizedSearch) ||
        c.fileName.toLowerCase().includes(normalizedSearch) ||
        c.description.toLowerCase().includes(normalizedSearch) ||
        c.tags?.some(t => t.toLowerCase().includes(normalizedSearch))
      )))
      .sort((a, b) => (a.order ?? a.partNumber ?? 9999) - (b.order ?? b.partNumber ?? 9999));
    const isExpanded = Boolean(normalizedSearch || expandedFolderIds[folder.id]);
    const isFolderSelected = selectedFolderId === folder.id;
    const totalCount = countDescendantCourses(folder.id);
    const doneCount = countDescendantCompleted(folder.id);
    const isTrack = depth === 0 && childFolders.length > 0;

    return (
      <div
        key={folder.id}
        className={`${
          depth === 0
            ? 'border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden bg-slate-50/70 dark:bg-slate-900/70'
            : 'border-l-2 border-indigo-200/70 dark:border-indigo-900/70 ml-2.5 pl-2 mt-1.5'
        }`}
      >
        <div
          className={`flex items-center transition-colors ${
            isTrack
              ? 'bg-gradient-to-r from-indigo-50/90 to-slate-50 dark:from-indigo-950/50 dark:to-slate-900 text-indigo-950 dark:text-indigo-100'
              : isFolderSelected
                ? 'bg-indigo-50/80 dark:bg-indigo-950/40 font-bold text-indigo-900 dark:text-indigo-200 rounded-xl'
                : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl'
          }`}
        >
          <button
            type="button"
            onClick={() => toggleFolder(folder.id)}
            className="flex-1 min-w-0 text-left p-2.5 flex items-center justify-between gap-2"
            aria-expanded={isExpanded}
          >
            <div className="flex items-center gap-2 min-w-0">
              {isExpanded ? (
                <ChevronDown size={14} className="shrink-0 text-slate-400" />
              ) : (
                <ChevronRight size={14} className="shrink-0 text-slate-400" />
              )}
              {isExpanded ? (
                <FolderOpen size={15} className={`shrink-0 ${isTrack ? 'text-indigo-600 dark:text-indigo-400' : 'text-amber-500'}`} />
              ) : (
                <Folder size={15} className={`shrink-0 ${isTrack ? 'text-indigo-600 dark:text-indigo-400' : isFolderSelected ? 'text-indigo-600' : 'text-amber-500'}`} />
              )}
              <span className={`truncate ${isTrack ? 'text-xs font-black tracking-tight' : 'text-xs font-bold'}`}>
                {folder.name}
              </span>
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
              totalCount > 0 && doneCount === totalCount
                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}>
              {user && doneCount > 0 ? `${doneCount}/${totalCount}` : totalCount}
            </span>
          </button>
          {isAdmin && (
            <div className="flex items-center gap-1 mr-1.5 shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setNewFolderParentId(folder.id);
                  setShowAddFolderModal(true);
                }}
                className="p-1 rounded-md text-slate-500 hover:bg-indigo-100 hover:text-indigo-700 dark:hover:bg-slate-700 transition-colors"
                title={`Add sub-folder inside ${folder.name}`}
              >
                <FolderPlus size={13} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedFolderId(folder.id);
                  setUploadFolderId(folder.id);
                  setShowUploadCourseModal(true);
                }}
                className="p-1 rounded-md bg-indigo-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-200 dark:hover:bg-slate-700 transition-colors"
                title={`Add a file to ${folder.name}`}
              >
                <Plus size={13} />
              </button>
            </div>
          )}
        </div>

        {isExpanded && (
          <div className={`${depth === 0 ? 'p-2 border-t border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900' : 'pt-1'} space-y-1`}>
            {childFolders.map(ch => renderFolderNode(ch, depth + 1))}

            {directCourses.map(course => {
              const isActive = activeCourse?.id === course.id;
              const isCompleted = learningData?.courseProgress[course.id] === 100;
              const isLocked = isCourseLocked(course);
              return (
                <div
                  key={course.id}
                  onClick={() => handleSelectCourse(course)}
                  className={`p-2.5 rounded-xl cursor-pointer flex items-center justify-between text-xs transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                      : isLocked
                        ? 'bg-slate-50/60 dark:bg-slate-900/40 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 border border-dashed border-slate-200 dark:border-slate-800'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate pr-2">
                    {isLocked ? (
                      <Lock size={14} className={isActive ? 'text-white' : 'text-amber-500'} />
                    ) : (
                      <FileCode size={14} className={isActive ? 'text-white' : 'text-indigo-500'} />
                    )}
                    <div className="truncate">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="truncate">{course.title}</span>
                        {course.partNumber && (
                          <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-md ${
                            isActive
                              ? 'bg-indigo-700 text-white'
                              : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
                          }`}>
                            P{course.partNumber}
                          </span>
                        )}
                        {isCourseExpired(course) && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
                            Expired
                          </span>
                        )}
                        {course.isConcludingPart && (
                          <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-md ${
                            isActive
                              ? 'bg-amber-500 text-white'
                              : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                          }`}>
                            Graduation
                          </span>
                        )}
                      </div>
                      <div className={`text-[10px] font-mono truncate ${isActive ? 'text-indigo-100' : 'text-slate-400'}`}>
                        {course.fileName}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isCompleted ? (
                      <CheckCircle size={14} className={isActive ? 'text-white' : 'text-emerald-500'} />
                    ) : isLocked ? (
                      <span className="text-[10px] text-amber-500 font-bold">Locked</span>
                    ) : null}
                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => handleOpenCourseSettings(course, e)}
                          className="p-1 rounded-md opacity-70 hover:opacity-100 hover:text-indigo-400"
                          title="Course Settings"
                        >
                          <Settings size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteCourse(course.id, course.title);
                          }}
                          className="p-1 rounded-md opacity-70 hover:opacity-100 hover:text-rose-500"
                          title="Delete file"
                        >
                          <Trash2 size={12} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}

            {childFolders.length === 0 && directCourses.length === 0 && (
              <div className="p-2.5 text-center text-[11px] text-slate-400">
                Coming soon — no modules uploaded in this phase yet.
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setUploadFolderId(folder.id);
                      setShowUploadCourseModal(true);
                    }}
                    className="block mx-auto mt-1.5 text-indigo-600 text-[11px] font-bold hover:underline"
                  >
                    + Upload HTML File
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // Overall stats
  const completedCount = learningData ? Object.values(learningData.courseProgress).filter(p => p === 100).length : 0;
  const avgScore = learningData && learningData.testScores.length > 0 
    ? Math.round(learningData.testScores.reduce((acc, curr) => acc + curr.percentage, 0) / learningData.testScores.length) 
    : 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Toast alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-in slide-in-from-bottom duration-200">
          <Sparkles className="text-amber-400" size={18} />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Inspiring Header: Philosophy of Learning & Where to Focus */}
      <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-indigo-900 via-slate-900 to-indigo-950 text-white p-8 md:p-12 shadow-xl border border-indigo-800/40">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold uppercase tracking-wider mb-4">
            <Brain size={14} className="text-indigo-400" />
            Empowered Learning Space
          </div>

          <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-4 leading-tight">
            Master Any Frontier. <span className="text-transparent bg-clip-text bg-linear-to-r from-indigo-400 via-sky-300 to-emerald-400">Think From First Principles.</span>
          </h1>

          <p className="text-slate-300 text-base md:text-lg mb-8 leading-relaxed max-w-3xl">
            True excellence doesn't come from rote memorization. It is forged through active recall, continuous testing, hands-on experimentation, and understanding the core axioms of technology and nature.
          </p>

          {/* Quick Pillar Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 hover:border-indigo-400/50 transition-all">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center mb-3">
                <Lightbulb size={18} className="text-indigo-400" />
              </div>
              <h4 className="font-bold text-sm text-white mb-1">Feynman Technique</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Explain complex ideas in simple, everyday language without jargon until the core is crystalline.
              </p>
            </div>

            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 hover:border-emerald-400/50 transition-all">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center mb-3">
                <Target size={18} className="text-emerald-400" />
              </div>
              <h4 className="font-bold text-sm text-white mb-1">70-20-10 Focus Formula</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                70% hands-on problem solving, 20% guided preps & checklists, 10% competing on public leaderboards.
              </p>
            </div>

            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 hover:border-sky-400/50 transition-all">
              <div className="w-8 h-8 rounded-lg bg-sky-500/20 flex items-center justify-center mb-3">
                <Trophy size={18} className="text-sky-400" />
              </div>
              <h4 className="font-bold text-sm text-white mb-1">Live Scoreboard Tracking</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Every exercise and test score is verified and saved under your ID for credentials and certificates.
              </p>
            </div>
          </div>

          {/* Tab Navigation inside Learn */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
            <div className="flex items-center gap-2 bg-slate-950/60 p-1.5 rounded-2xl border border-white/10">
              <button 
                onClick={() => setActiveTab('catalog')} 
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'catalog' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
              >
                <BookOpen size={16} /> Course Catalog & Labs
              </button>
              {user && (
                <button 
                  onClick={() => setActiveTab('scoreboard')} 
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'scoreboard' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                >
                  <BarChart2 size={16} /> My Scoreboard & Records ({learningData?.testScores.length || 0})
                </button>
              )}
              <button 
                onClick={() => setActiveTab('methodology')} 
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'methodology' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
              >
                <Compass size={16} /> Where to Focus Guide
              </button>
            </div>

            {/* Admin Controls: Strictly limited to authorized administrators */}
            {isAdmin && (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[11px] font-bold">
                  <ShieldCheck size={13} /> Admin
                </span>
                <button
                  onClick={() => { setNewFolderParentId(''); setShowAddFolderModal(true); }}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-all border border-white/10"
                  title="Create a new course directory folder"
                >
                  <FolderPlus size={15} /> Add Directory
                </button>
                <button
                  onClick={() => { setUploadFolderId(''); setShowUploadCourseModal(true); }}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-emerald-900/40"
                  title="Upload custom HTML course file"
                >
                  <Upload size={15} /> Upload Course (.html)
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* TAB 1: CATALOG & LABS */}
      {activeTab === 'catalog' && (() => {
        const dsCourses = listedCourses.filter(c => c.courseSeriesId === 'series-ds-roadmap-2026');
        const standaloneCourses = listedCourses.filter(c => c.courseSeriesId !== 'series-ds-roadmap-2026');
        const dsPassed = dsCourses.filter(c => learningData?.testScores?.some(s => s.courseId === c.id && (s.passed || s.percentage >= 50))).length;
        const dsPct = dsCourses.length ? Math.round((dsPassed / dsCourses.length) * 100) : 0;
        const dsResume = (lastReadCourseId && dsCourses.find(c => c.id === lastReadCourseId))
          || dsCourses.find(c => !learningData?.testScores?.some(s => s.courseId === c.id && (s.passed || s.percentage >= 50)) && (isAdmin || !isCourseLocked(c)))
          || dsCourses[0];
        const shareSeries = () => copyShareUrl(`${window.location.origin}/c/series-ds-roadmap-2026`, 'Course');
        const shareTrack = (track: CourseFolder) => copyShareUrl(`${window.location.origin}/c/${encodeURIComponent(track.id)}`, `${track.level || 'Level'} Track`);

        if (!isAdmin && learnerView === 'index') {
          return (
            <CourseBookIndex
              seriesId="series-ds-roadmap-2026"
              seriesTitle="Complete Data Science Roadmap (2026)"
              preface={DATA_SCIENCE_PREFACE}
              folders={folders}
              courses={dsCourses}
              testScores={learningData?.testScores || []}
              isAdmin={isAdmin}
              isSignedIn={Boolean(user)}
              lastReadCourseId={lastReadCourseId}
              isCourseLocked={isCourseLocked}
              onOpenCourse={handleSelectCourse}
              onOpenReportCard={() => { setLearnerView('report'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              onBackToCatalog={() => setLearnerView('catalog')}
              onShareTrack={shareTrack}
              onShareSeries={shareSeries}
            />
          );
        }

        if (!isAdmin && learnerView === 'report') {
          return (
            <SeriesReportCard
              seriesTitle="Complete Data Science Roadmap (2026)"
              recipientName={studentDisplayName}
              folders={folders}
              courses={dsCourses}
              testScores={learningData?.testScores || []}
              isSignedIn={Boolean(user)}
              onBackToIndex={() => { setLearnerView('index'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              onOpenCourse={handleSelectCourse}
            />
          );
        }

        if (!isAdmin && learnerView === 'catalog') {
          return (
            <div className="space-y-8">
              {/* Flagship Single Course Card for Learners (no overwhelming 20-phase folder tree!) */}
              {dsCourses.length > 0 && (
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white p-6 md:p-8 border border-indigo-500/35 shadow-xl">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="space-y-3 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black uppercase tracking-wider">
                          Interactive E-Book · Flagship Track
                        </span>
                        <span className="px-3 py-1 rounded-full bg-white/10 text-sky-200 text-[11px] font-bold">
                          5 Levels (Basic → Expert) · 20 Phases · {dsCourses.length} Modules
                        </span>
                      </div>
                      <h3 className="text-2xl md:text-3xl font-black tracking-tight">
                        Complete Data Science Roadmap (2026)
                      </h3>
                      <p className="text-sm text-slate-200 leading-relaxed">
                        {DATA_SCIENCE_PREFACE?.summary || 'Interactive 26-week e-book covering Python, SQL, Math, ML, Deep Learning, GenAI/RAG, Deployment, MLOps, Cloud, Git, 10 capstones & interviews.'}
                      </p>
                      <div className="flex flex-wrap gap-2 text-[11px] font-bold text-slate-200 pt-1">
                        <span className="px-2.5 py-1 rounded-lg bg-white/10">~48 hrs self-paced</span>
                        <span className="px-2.5 py-1 rounded-lg bg-white/10">EN · HI · MR · UR</span>
                        <span className="px-2.5 py-1 rounded-lg bg-white/10">5 Level + Master Certificates</span>
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Module 1 Free Open Practice</span>
                      </div>
                    </div>

                    <div className="w-full lg:w-72 shrink-0 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5 space-y-3">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-slate-200">Overall Progress</span>
                        <span className="text-amber-300 font-black">{user ? `${dsPct}%` : 'Start Free'}</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-amber-400 to-sky-400 transition-all" style={{ width: `${user ? dsPct : 0}%` }} />
                      </div>
                      <div className="text-[11px] text-slate-300">
                        {user ? `${dsPassed} of ${dsCourses.length} modules passed` : 'Jump into any Level from the Course Index'}
                      </div>
                      <button
                        type="button"
                        onClick={() => { setLearnerView('index'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                        className="w-full py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm flex items-center justify-center gap-2 transition-colors"
                      >
                        <BookOpen size={16} /> Open Preface &amp; Index
                      </button>
                      {dsResume && (
                        <button
                          type="button"
                          onClick={() => handleSelectCourse(dsResume)}
                          className="w-full py-2 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center justify-center gap-1.5 border border-white/15 transition-colors"
                        >
                          <Play size={13} fill="currentColor" /> {dsPassed > 0 ? `Resume Part ${dsResume.partNumber}` : 'Start Part 1'}
                        </button>
                      )}
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => { setLearnerView('report'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                          className="flex-1 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[11px] font-bold text-slate-200 border border-white/10"
                        >
                          Report Card
                        </button>
                        <button
                          type="button"
                          onClick={shareSeries}
                          className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[11px] font-bold text-slate-200 border border-white/10 inline-flex items-center gap-1"
                        >
                          <Share2 size={12} /> Share
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Standalone Interactive Labs */}
              {standaloneCourses.length > 0 && (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white">Explore Standalone Interactive Labs</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Single-session visual labs you can jump into anytime.</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {standaloneCourses.map(course => (
                      <div
                        key={course.id}
                        onClick={() => handleSelectCourse(course)}
                        className="cursor-pointer rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2.5 hover:border-indigo-400 transition-all shadow-xs"
                      >
                        <div className="flex items-center justify-between text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                          <span>{course.difficulty}</span>
                          <span className="text-slate-400">{course.estimatedMinutes} mins</span>
                        </div>
                        <h4 className="font-black text-base text-slate-900 dark:text-white">{course.title}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{course.description}</p>
                        <div className="pt-1 text-xs font-extrabold text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1">
                          Launch Lab <ChevronRight size={14} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        }

        return (
        <div className="space-y-8">
          {/* Main 2-Column: Admins see Hierarchy Tree on Left; Learners read Full-Width e-Book! */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT COLUMN: Folders & Course Hierarchy (Admin Only) */}
            {isAdmin && (
            <div className={`${isFocusMode ? 'hidden' : 'lg:col-span-4'} lg:sticky lg:top-24 lg:self-start lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto bg-white dark:bg-slate-900 p-5 md:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-5`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layers className="text-indigo-600" size={18} />
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">Course Hierarchy</h3>
                </div>
                {isAdmin && (
                  <button
                    onClick={() => { setNewFolderParentId(''); setShowAddFolderModal(true); }}
                    className="p-1.5 rounded-lg bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 transition-colors"
                    title="Add New Folder (Admin Only)"
                  >
                    <Plus size={16} />
                  </button>
                )}
              </div>

              {/* Search bar */}
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search courses or files..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Folder list (recursive: supports Track -> Phase -> Course nesting) */}
              <div className="space-y-3">
                {getChildFolders(null).map(folder => renderFolderNode(folder, 0))}
              </div>

              {/* Student Sync Status */}
              {!user ? (
                <div className="p-4 rounded-2xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 text-xs">
                  <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-200 mb-1">
                    <Lock size={15} className="text-amber-600 dark:text-amber-400" />
                    Guest / Logged Out
                  </div>
                  <p className="text-amber-800/90 dark:text-amber-300/90 text-[11px] leading-relaxed mb-3">
                    Tutorial concepts are open to explore. Sign in with Google to attempt practice exercises, save test scores, and earn certificates.
                  </p>
                  <button
                    onClick={() => handleSignIn()}
                    disabled={isSigningIn}
                    className="w-full py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                  >
                    <LogIn size={13} /> Log In / Register Now
                  </button>
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-xs">
                  <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-white mb-1">
                    <ShieldCheck size={15} className="text-emerald-500" />
                    Authenticated Profile
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
                    Exercise scores, certifications, and test data are stored for <strong>{studentDisplayName}</strong> (Cloud Synced).
                  </p>
                </div>
              )}
            </div>
            )}

            {/* RIGHT COLUMN: Active Interactive Course Viewer & Scoreboard */}
            <div id="course-player-view" className={`${(!isAdmin || isFocusMode) ? 'lg:col-span-12' : 'lg:col-span-8'} space-y-6 transition-all duration-300`}>
              {!isAdmin && (
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <button
                    type="button"
                    onClick={() => {
                      setLearnerView(activeCourse?.courseSeriesId === 'series-ds-roadmap-2026' ? 'index' : 'catalog');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-indigo-400 transition-colors"
                  >
                    <BookOpen size={14} className="text-indigo-500" />
                    {activeCourse?.courseSeriesId === 'series-ds-roadmap-2026' ? '← Preface & Course Index' : '← All Courses'}
                  </button>
                  {activeCourse?.courseSeriesId === 'series-ds-roadmap-2026' && (
                    <button
                      type="button"
                      onClick={() => { setLearnerView('report'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 text-xs font-bold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 transition-colors"
                    >
                      <BarChart2 size={14} /> Report Card &amp; Certs
                    </button>
                  )}
                </div>
              )}
              {activeCourse ? (
                <div className="-mx-4 sm:mx-0 bg-white dark:bg-slate-900 sm:rounded-3xl border-y sm:border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
                  {/* Course series dashboard */}
                  {(() => {
                    if (isNewsCourse(activeCourse) || !activeCourse.partNumber) return null;
                    const parts = courses.filter(c => c.partNumber && (activeCourse.courseSeriesId
                      ? c.courseSeriesId === activeCourse.courseSeriesId
                      : c.folderId === activeCourse.folderId));
                    const total = Math.max(activeCourse.totalParts || 0, parts.length);
                    if (total < 2) return null;
                    const done = Math.min(total, parts.filter(c =>
                      learningData?.testScores?.some(s => s.courseId === c.id && (s.passed || s.percentage >= 50))).length);
                    const pct = Math.round((done / total) * 100);
                    return (
                      <div id="course-dashboard" className="px-5 md:px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-indigo-50 to-amber-50 dark:from-indigo-950/40 dark:to-amber-950/20">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <span className="text-xs font-black uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
                            Course progress · Part {activeCourse.partNumber} of {total}
                          </span>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                              {user ? `${done} of ${total} parts done · ${pct}% completed · ${100 - pct}% to go` : 'Sign in to track your progress'}
                            </span>
                            {!pwa.isInstalled && (
                              <button
                                type="button"
                                onClick={() => setPwaModalState({ isOpen: true, pendingCourse: undefined })}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold shadow-xs transition-colors"
                              >
                                <Smartphone size={12} /> Install App
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                          <div className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-amber-500 transition-all" style={{ width: `${user ? pct : 0}%` }} />
                        </div>
                        <p className="mt-2 text-[12px] text-slate-600 dark:text-slate-300">
                          {user && done >= total
                            ? '🎓 You completed every part. Your SERVE certificate is ready.'
                            : `Pass every part (50% or more) to earn your SERVE certificate. ${total - done} part${total - done === 1 ? '' : 's'} to go.`}
                        </p>
                      </div>
                    );
                  })()}
                  {/* Course Header Bar */}
                  <div id="course-header" className="p-5 md:p-6 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-800/40">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-semibold">
                          {activeCourse.fileName}
                        </span>
                        {!isNewsCourse(activeCourse) && (
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                            • {activeCourse.estimatedMinutes} mins • {activeCourse.difficulty}
                          </span>
                        )}
                      </div>
                      <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white">
                        {activeCourse.title}
                      </h2>
                    </div>

                    <div className="flex items-center gap-2">
                      {isAdmin && (
                      <button
                        onClick={() => setIsFocusMode(!isFocusMode)}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
                        title={isFocusMode ? "Exit Focus Mode (Show Sidebar)" : "Focus Mode (Expand Full Width)"}
                      >
                        {isFocusMode ? (
                          <>
                            <Minimize2 size={14} className="text-indigo-600 dark:text-indigo-400" />
                            <span className="hidden sm:inline">Normal View</span>
                          </>
                        ) : (
                          <>
                            <Maximize2 size={14} className="text-indigo-600 dark:text-indigo-400" />
                            <span className="hidden sm:inline">Focus Mode</span>
                          </>
                        )}
                      </button>
                      )}

                      <button
                        onClick={() => {
                          setSharingCourse(activeCourse);
                          setShowShareModal(true);
                        }}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
                        title="Share Course Link"
                      >
                        <Share2 size={14} className="text-indigo-600 dark:text-indigo-400" />
                        <span>Share</span>
                      </button>

                      {learningData?.courseProgress[activeCourse.id] === 100 ? (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                          <CheckCircle size={15} /> Completed
                        </div>
                      ) : isCourseLocked(activeCourse) ? (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-bold">
                          <Lock size={13} /> Locked
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
                          <Play size={13} fill="currentColor" /> In Progress
                        </div>
                      )}

                      {isAdmin && (
                        <>
                          <button
                            onClick={(e) => handleOpenCourseSettings(activeCourse, e)}
                            className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
                            title="Course Settings (Admin Only)"
                          >
                            <Settings size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteCourse(activeCourse.id, activeCourse.title)}
                            className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors"
                            title="Delete Course (Admin Only)"
                          >
                            <Trash2 size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Sanitized Sandbox Frame or Sequential Lock Prerequisite Screen */}
                  {isCourseLocked(activeCourse) ? (
                    <div className="w-full bg-amber-50/60 dark:bg-amber-950/20 p-8 md:p-14 text-center rounded-2xl border-t border-b border-amber-200 dark:border-amber-800/60 my-2">
                      <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-4 shadow-xs">
                        <Lock size={32} />
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                        Sequential Prerequisite Required
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 max-w-md mx-auto leading-relaxed">
                        This interactive lab is locked. You must complete and pass <b>Part {(activeCourse.partNumber || 2) - 1}</b> with a score of 50% or higher to unlock this next stage.
                      </p>
                      <button
                        onClick={() => {
                          const prevPartCourse = courses.find(c => 
                            (activeCourse.courseSeriesId ? c.courseSeriesId === activeCourse.courseSeriesId : c.folderId === activeCourse.folderId) &&
                            c.partNumber === (activeCourse.partNumber || 2) - 1
                          );
                          if (prevPartCourse) {
                            handleSelectCourse(prevPartCourse);
                          }
                        }}
                        className="px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm inline-flex items-center gap-2 shadow-md shadow-amber-600/20 transition-all"
                      >
                        <span>Go to Part {(activeCourse.partNumber || 2) - 1}</span>
                        <ArrowRight size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className="w-full bg-white dark:bg-slate-950 relative">
                      {loadingCourseHtml && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-100/80 dark:bg-slate-950/80 backdrop-blur-sm z-10 rounded-2xl min-h-[500px]">
                          <RefreshCw className="w-8 h-8 text-amber-500 animate-spin mb-3" />
                          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Loading interactive course...</p>
                        </div>
                      )}
                      <iframe
                        ref={courseIframeRef}
                        title={activeCourse.title}
                        srcDoc={courseRawHtml ? sanitizeCourseHtml(courseRawHtml) : ''}
                        onLoad={() => {
                          sendLearnerHandshake();
                          try {
                            const doc = courseIframeRef.current?.contentDocument;
                            if (doc) {
                              const h = Math.max(
                                doc.body?.scrollHeight || 0,
                                doc.documentElement?.scrollHeight || 0
                              );
                              if (h > 400) setIframeHeight(h);
                            }
                          } catch (e) {}
                        }}
                        style={{ height: `${iframeHeight}px` }}
                        scrolling="no"
                        className="block w-full border-0 bg-white transition-[height] duration-200 overflow-hidden"
                        sandbox="allow-scripts allow-forms allow-same-origin allow-modals allow-downloads"
                      />
                    </div>
                  )}

                  {/* Course Footer Info & Metadata (news and articles have no exercises or scores) */}
                  {!isNewsCourse(activeCourse) && (
                  <div className="p-5 md:p-6 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <Sparkles size={14} className="text-amber-500" />
                      <span>Completing exercises automatically updates your student record and unlocks rewards.</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {user && (
                        <button 
                          onClick={() => setActiveTab('scoreboard')}
                          className="px-4 py-2 bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 rounded-xl text-xs font-bold transition-colors"
                        >
                          View My Scores
                        </button>
                      )}
                    </div>
                  </div>
                  )}
                </div>
              ) : (
                <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
                  <FileCode size={40} className="mx-auto text-slate-400 mb-3" />
                  <h3 className="font-bold text-slate-900 dark:text-white text-lg">No Course Selected</h3>
                  <p className="text-slate-500 text-sm mt-1">Select a course module from the directory on the left.</p>
                </div>
              )}
            </div>
          </div>

          {/* Latest Courses Highlight Cards (Admin Only; learners use the e-Book Index) */}
          {isAdmin && (
          <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1">
                  <Flame size={14} /> Recently Added Courses
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white">Latest Interactive Modules</h3>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Click any card to start lab
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {latestCourses.map((c) => {
                const isSelected = activeCourse?.id === c.id;
                const isCompleted = learningData?.courseProgress[c.id] === 100;
                return (
                  <div 
                    key={c.id}
                    onClick={() => handleSelectCourse(c)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group ${
                      isSelected && user
                        ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 shadow-md ring-2 ring-indigo-500/20' 
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 hover:border-indigo-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium truncate max-w-[150px]">
                          {c.fileName}
                        </span>
                        {!isNewsCourse(c) && <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          c.difficulty === 'Beginner' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' :
                          c.difficulty === 'Intermediate' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300' :
                          'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                        }`}>
                          {c.difficulty}
                        </span>}
                      </div>

                      <h4 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1 mb-1">
                        {c.title}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed mb-3">
                        {c.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                        {!isNewsCourse(c) && <><Clock size={13} /><span>{c.estimatedMinutes} mins</span></>}
                      </div>
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle size={13} /> Finished
                        </span>
                      ) : !user ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform">
                          Preview <ChevronRight size={13} />
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform">
                          Start <ChevronRight size={13} />
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          )}
        </div>
      );})()}

      {/* TAB 2: MY SCOREBOARD & RECORDS */}
      {activeTab === 'scoreboard' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          {/* Overview Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-500 uppercase">Total XP Points</span>
                <Flame className="text-amber-500" size={20} />
              </div>
              <div className="text-3xl font-black text-slate-900 dark:text-white">
                {learningData?.xp || 0}
              </div>
              <p className="text-xs text-slate-500 mt-1">Earned via exercises & tests</p>
            </div>

            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-500 uppercase">Average Test Score</span>
                <Award className="text-indigo-500" size={20} />
              </div>
              <div className="text-3xl font-black text-indigo-600 dark:text-indigo-400">
                {avgScore}%
              </div>
              <p className="text-xs text-slate-500 mt-1">Across all completed quizzes</p>
            </div>

            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-500 uppercase">Completed Modules</span>
                <CheckCircle className="text-emerald-500" size={20} />
              </div>
              <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                {completedCount} / {courses.length}
              </div>
              <p className="text-xs text-slate-500 mt-1">Course progress tracking</p>
            </div>

            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-500 uppercase">Certificates Earned</span>
                <Trophy className="text-yellow-500" size={20} />
              </div>
              <div className="text-3xl font-black text-yellow-600 dark:text-yellow-400">
                {learningData?.certificates.length || 0}
              </div>
              <p className="text-xs text-slate-500 mt-1">Scores ≥ 70% verified</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Detailed Test Submissions */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white">Test Scores & Quiz Results</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Synchronized under User ID: {currentUserId}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 text-xs font-bold">
                    {learningData?.testScores.length || 0} Tests
                  </span>
                </div>

                {(!learningData || learningData.testScores.length === 0) ? (
                  <div className="p-8 text-center text-slate-400 text-sm">
                    No test submissions yet. Start an interactive course and take the knowledge check!
                  </div>
                ) : (
                  <div className="space-y-3">
                    {learningData.testScores.map(t => (
                      <div 
                        key={t.testId} 
                        className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-4"
                      >
                        <div>
                          <div className="font-bold text-sm text-slate-900 dark:text-white">{t.quizTitle}</div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {t.courseTitle} • {new Date(t.date).toLocaleDateString()}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className={`text-base font-black ${t.percentage >= 70 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                            {t.percentage}%
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${t.passed ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-rose-100 text-rose-800'}`}>
                            {t.passed ? 'Passed' : 'Needs Review'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Verified Certificates */}
              <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white">Earned Certificates</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Official Margdarshak competency credentials</p>
                  </div>
                  <Award className="text-amber-500" size={20} />
                </div>

                {(!learningData || learningData.certificates.length === 0) ? (
                  <div className="p-8 text-center text-slate-400 text-sm">
                    Score 70% or higher in course quizzes to unlock verified certificates.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {learningData.certificates.map(cert => (
                      <div 
                        key={cert.id}
                        className="p-5 rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-linear-to-br from-amber-50/60 to-yellow-50/20 dark:from-amber-950/20 dark:to-yellow-950/10 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-mono text-amber-700 dark:text-amber-400 font-bold">
                              {cert.certificateNumber}
                            </span>
                            <Trophy size={16} className="text-amber-500" />
                          </div>
                          <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-1">
                            {cert.courseTitle}
                          </h4>
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            Issued to <strong>{cert.recipientName}</strong> with {cert.score}% score.
                          </p>
                        </div>

                        <button
                          onClick={() => setViewingCertificate(cert)}
                          className="mt-4 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                        >
                          <Award size={14} /> View Certificate
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right: Prep Checklist & Competition Leaderboards */}
            <div className="lg:col-span-5 space-y-6">
              {/* Prep & Readiness Checklist */}
              <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <CheckSquare size={18} className="text-indigo-600" />
                    Essential Preps & Checklists
                  </h3>
                  <span className="text-xs font-bold text-indigo-600">+15 XP each</span>
                </div>

                <div className="space-y-3">
                  {learningData?.preps.map(p => (
                    <div 
                      key={p.id}
                      onClick={() => handleTogglePrep(p.id)}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                        p.completed 
                          ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50' 
                          : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/80 hover:border-indigo-300'
                      }`}
                    >
                      <input 
                        type="checkbox" 
                        checked={p.completed} 
                        onChange={() => {}}
                        className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500" 
                      />
                      <div className="text-xs">
                        <div className={`font-semibold ${p.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-800 dark:text-slate-200'}`}>
                          {p.title}
                        </div>
                        <span className="inline-block mt-1 text-[10px] uppercase font-bold text-slate-400">
                          {p.category}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Competition Entries */}
              <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Trophy size={18} className="text-amber-500" />
                    Hackathons & Competitions
                  </h3>
                </div>

                <div className="space-y-3">
                  {learningData?.competitions.map(comp => (
                    <div 
                      key={comp.id}
                      className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{comp.title}</div>
                        <div className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">{comp.courseTitle}</div>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                          {comp.badge}
                        </span>
                        <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mt-1">
                          Score: {comp.score}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: WHERE TO FOCUS GUIDE */}
      {activeTab === 'methodology' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 p-8 md:p-12 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mb-4">
              Where to Focus by Academic Stage
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm md:text-base leading-relaxed mb-8 max-w-3xl">
              Success in higher education, entrance exams, and frontier careers follows a deliberate sequence. Here is how high-performing students organize their cognitive energy.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Stage 1: Grades 8 to 10 */}
              <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Phase 1: Foundation
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1 mb-3">
                    Classes 8th to 10th
                  </h3>
                  <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                    <li className="flex items-start gap-2">
                      <span className="text-indigo-600 font-bold">•</span>
                      <span><strong>Mathematical Intuition:</strong> Master geometry, algebraic proofs, and rate of change.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-indigo-600 font-bold">•</span>
                      <span><strong>Scientific Method:</strong> Conduct kitchen experiments and question cause-and-effect.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-indigo-600 font-bold">•</span>
                      <span><strong>Coding Fundamentals:</strong> Write simple Python scripts or scratch games to learn algorithmic logic.</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  Focus: Curiosity & Rigorous Basics
                </div>
              </div>

              {/* Stage 2: Grades 11 to 12 */}
              <div className="p-6 rounded-3xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Phase 2: Depth & Rigor
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1 mb-3">
                    Classes 11th & 12th (Entrance Focus)
                  </h3>
                  <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                    <li className="flex items-start gap-2">
                      <span className="text-indigo-600 font-bold">•</span>
                      <span><strong>High-Stakes Problem Solving:</strong> Timed practice with JEE Advanced, NEET, or CLAT standard questions.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-indigo-600 font-bold">•</span>
                      <span><strong>Deep Work Blocks:</strong> 3-hour uninterrupted focus cycles to simulate actual exam pressure.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-indigo-600 font-bold">•</span>
                      <span><strong>Error Logging:</strong> Keep an "Error Notebook" and review every wrong answer weekly.</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-indigo-200 dark:border-indigo-800 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  Focus: Speed, Precision & Conceptual Depth
                </div>
              </div>

              {/* Stage 3: College & Frontier */}
              <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Phase 3: Frontier Mastery
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1 mb-3">
                    Undergraduate & Research
                  </h3>
                  <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-600 font-bold">•</span>
                      <span><strong>Open-Source Contributions:</strong> Publish GitHub repos, papers, or technical blog breakdowns.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-600 font-bold">•</span>
                      <span><strong>Competitions & Hackathons:</strong> Test your skills against global talent on Kaggle or developer jams.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-600 font-bold">•</span>
                      <span><strong>Mentorship & Industry Networks:</strong> Reach out directly to researchers and lab leads.</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  Focus: High-Impact Projects & Public Proof of Work
                </div>
              </div>
            </div>

            <div className="mt-12 p-6 rounded-2xl bg-indigo-600 text-white flex flex-wrap items-center justify-between gap-4">
              <div>
                <h4 className="font-bold text-base">Ready to align your learning with high-growth careers?</h4>
                <p className="text-xs text-indigo-100 mt-1">Explore career paths and official exam portals mapped to your academic preferences.</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={onNavigateToExplore}
                  className="px-4 py-2 bg-white text-indigo-600 hover:bg-indigo-50 rounded-xl text-xs font-bold transition-colors"
                >
                  Explore Careers
                </button>
                <button
                  onClick={onNavigateToResources}
                  className="px-4 py-2 bg-indigo-700 text-white hover:bg-indigo-800 rounded-xl text-xs font-bold transition-colors"
                >
                  View Resources
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: ADD DIRECTORY / FOLDER */}
      <AnimatePresence>
        {showAddFolderModal && isAdmin && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <FolderPlus className="text-indigo-600" size={20} />
                  <h3 className="font-bold text-slate-900 dark:text-white text-lg">Create Course Directory</h3>
                </div>
                <button onClick={() => setShowAddFolderModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleCreateFolder} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Parent Folder (Optional)
                  </label>
                  <select
                    value={newFolderParentId}
                    onChange={(e) => setNewFolderParentId(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Top level (no parent folder)</option>
                    {flattenedFolderOptions.map(({ folder, depth }) => (
                      <option key={folder.id} value={folder.id}>
                        {'— '.repeat(depth)}{folder.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Directory Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Neuromorphic Computing & AI Chips"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Brief description of the course files contained in this folder..."
                    value={newFolderDesc}
                    onChange={(e) => setNewFolderDesc(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowAddFolderModal(false)}
                    className="px-4 py-2 text-slate-600 dark:text-slate-400 text-xs font-bold hover:bg-slate-100 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/30"
                  >
                    Create Directory
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: UPLOAD COURSE FILE (.html) */}
      <AnimatePresence>
        {showUploadCourseModal && isAdmin && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 max-w-xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl my-8"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Upload className="text-emerald-600" size={20} />
                  <h3 className="font-bold text-slate-900 dark:text-white text-lg">Upload Custom HTML Course</h3>
                </div>
                <button onClick={() => setShowUploadCourseModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleUploadCourse} className="space-y-4">
                {/* Target Folder */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Select Target Directory *
                  </label>
                  <select
                    value={uploadFolderId || selectedFolderId || (folders[0]?.id || '')}
                    onChange={(e) => setUploadFolderId(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                  >
                    {flattenedFolderOptions.map(({ folder: f, depth }) => (
                      <option key={f.id} value={f.id}>{'— '.repeat(depth)}{f.name}</option>
                    ))}
                  </select>
                </div>

                {/* File picker */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Select .HTML File from your computer
                  </label>
                  <input
                    type="file"
                    accept=".html,.htm"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    className="block w-full text-xs text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 dark:file:bg-slate-800 dark:file:text-indigo-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                      Course Title *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Spiking Neural Networks Lab"
                      value={uploadTitle}
                      onChange={(e) => setUploadTitle(e.target.value)}
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                      Filename (.html) *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. spiking_neural_net.html"
                      value={uploadFileName}
                      onChange={(e) => setUploadFileName(e.target.value)}
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white font-mono"
                    />
                  </div>
                </div>

                {isNewsFolder(folders.find(f => f.id === (uploadFolderId || selectedFolderId || folders[0]?.id))) ? (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                      End Date (page is hidden after this day)
                    </label>
                    <input
                      type="date"
                      value={uploadEndDate}
                      onChange={(e) => setUploadEndDate(e.target.value)}
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                      Difficulty Level
                    </label>
                    <select
                      value={uploadDifficulty}
                      onChange={(e) => setUploadDifficulty(e.target.value as any)}
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                      Estimated Minutes
                    </label>
                    <input
                      type="number"
                      value={uploadEstMinutes}
                      onChange={(e) => setUploadEstMinutes(Number(e.target.value))}
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Course Description
                  </label>
                  <input
                    type="text"
                    placeholder="Short description for preview cards..."
                    value={uploadDesc}
                    onChange={(e) => setUploadDesc(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    HTML Course Content (or paste code) *
                  </label>
                  <textarea
                    rows={6}
                    required
                    placeholder="<!DOCTYPE html><html>...paste HTML course code here...</html>"
                    value={uploadHtmlContent}
                    onChange={(e) => setUploadHtmlContent(e.target.value)}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-900 dark:text-white"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Note: Any user details form in the HTML will be stripped automatically, as student details are pre-authenticated.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowUploadCourseModal(false)}
                    className="px-4 py-2 text-slate-600 dark:text-slate-400 text-xs font-bold hover:bg-slate-100 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/30"
                  >
                    Upload & Publish Course
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 3: CERTIFICATE PREVIEW MODAL */}
      <AnimatePresence>
        {viewingCertificate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-slate-900 rounded-3xl p-8 max-w-2xl w-full border-4 border-amber-400 shadow-2xl relative text-center"
            >
              <button 
                onClick={() => setViewingCertificate(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
              >
                <X size={24} />
              </button>

              <div className="w-16 h-16 mx-auto rounded-full bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center text-amber-600 mb-4 border border-amber-300">
                <Award size={32} />
              </div>

              <div className="text-xs uppercase tracking-widest font-black text-amber-600 mb-1">
                Certificate of Academic Achievement
              </div>
              <h2 className="text-2xl font-serif font-black text-slate-900 dark:text-white mb-4">
                Margdarshak Center for Frontier Learning
              </h2>

              <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">This is proudly presented to</p>
              <div className="text-3xl font-bold text-indigo-900 dark:text-indigo-300 font-serif mb-4 underline decoration-amber-400">
                {viewingCertificate.recipientName}
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto mb-6 leading-relaxed">
                For successfully mastering and demonstrating proficiency in the frontier course module:
                <br />
                <strong className="text-slate-900 dark:text-white text-base">{viewingCertificate.courseTitle}</strong>
                <br />
                with a verified score of <strong>{viewingCertificate.score}%</strong>.
              </p>

              <div className="flex items-center justify-between pt-6 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                <div className="text-left font-mono">
                  Certificate ID: <strong className="text-slate-700 dark:text-slate-300">{viewingCertificate.certificateNumber}</strong>
                  <br />
                  Issued Date: {new Date(viewingCertificate.issueDate).toLocaleDateString()}
                </div>
                <div className="text-right">
                  <div className="font-serif font-bold text-slate-900 dark:text-white text-sm">Margdarshak Academic Board</div>
                  <div className="text-[10px] text-slate-400">SERVE Educational Initiatives</div>
                </div>
              </div>

              <div className="mt-8 flex justify-center gap-4">
                <button
                  onClick={() => window.print()}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-xs flex items-center gap-2 hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-600/30"
                >
                  <Download size={14} /> Print / Save PDF
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AUTH GATE MODAL: Prompt logged out or unregistered users */}
      <AnimatePresence>
        {showAuthGateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-7 relative overflow-hidden"
            >
              <button
                onClick={() => setShowAuthGateModal(false)}
                className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X size={18} />
              </button>

              <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-4">
                <Lock size={24} />
              </div>

              <h3 className="text-xl font-black text-slate-900 dark:text-white mb-1.5">
                🔒 Sign In Required to Practice &amp; Earn Certificates
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                Sign in with Google to attempt practice exercises, save test scores to your personal student profile, and earn a verified SERVE certificate.
              </p>

              {authGateTargetCourse && (
                <div className="mb-5 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
                  <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 font-semibold block mb-0.5">
                    Course Module:
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white block text-sm">
                    {authGateTargetCourse.title}
                  </span>
                  <span className="text-slate-500 text-[11px]">
                    {authGateTargetCourse.fileName} • {authGateTargetCourse.estimatedMinutes} mins • {authGateTargetCourse.difficulty}
                  </span>
                </div>
              )}

              <div className="space-y-2.5">
                <button
                  onClick={() => handleSignIn()}
                  disabled={isSigningIn}
                  className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-indigo-600/30 transition-all disabled:opacity-70"
                >
                  {isSigningIn ? (
                    <>
                      <RefreshCw size={15} className="animate-spin" />
                      Connecting to Sign-In...
                    </>
                  ) : (
                    <>
                      <LogIn size={15} />
                      Sign In / Register with Google
                    </>
                  )}
                </button>

                <button
                  onClick={() => setShowAuthGateModal(false)}
                  className="w-full py-2.5 px-4 rounded-xl text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-medium text-xs transition-colors"
                >
                  Cancel & Browse Preview
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 4: SHARE INTERACTIVE COURSE */}
      <CourseShareModal 
        course={sharingCourse}
        folders={folders}
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        onNotify={notify}
      />

      {/* PWA INSTALL-TO-UNLOCK SOFT PROMPT (Mobile Part 2+ & dashboard button) */}
      <InstallAppModal
        isOpen={pwaModalState.isOpen}
        canNativeInstall={pwa.canNativeInstall}
        isIosSafari={pwa.isIosSafari}
        isInAppBrowser={pwa.isInAppBrowser}
        targetCourseTitle={pwaModalState.pendingCourse?.title}
        onInstall={async () => {
          const outcome = await pwa.promptInstall();
          const pending = pwaModalState.pendingCourse;
          setPwaModalState({ isOpen: false });
          if (outcome === 'accepted') {
            notify('Margdarshak app installed! Enjoy full-screen learning.');
          }
          if (pending) openCourseNow(pending);
        }}
        onContinueInBrowser={() => {
          pwa.dismissFor7Days();
          const pending = pwaModalState.pendingCourse;
          setPwaModalState({ isOpen: false });
          if (pending) openCourseNow(pending);
        }}
        onClose={() => setPwaModalState({ isOpen: false })}
      />

      {/* MODAL 5: INTERMEDIATE PART COMPLETION GOODIES / RETRY MODAL */}
      <AnimatePresence>
        {partCelebration && partCelebration.isOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl p-6 md:p-8 text-center shadow-2xl border border-slate-200 dark:border-slate-800 relative overflow-hidden"
            >
              <div className={`absolute -top-12 -right-12 w-36 h-36 ${partCelebration.passed ? 'bg-amber-400/20' : 'bg-rose-400/15'} rounded-full blur-2xl pointer-events-none`} />
              <div className={`absolute -bottom-12 -left-12 w-36 h-36 ${partCelebration.passed ? 'bg-indigo-500/20' : 'bg-amber-500/15'} rounded-full blur-2xl pointer-events-none`} />

              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-tr ${partCelebration.passed ? 'from-amber-400 to-amber-600 shadow-amber-500/30' : 'from-rose-500 to-amber-500 shadow-rose-500/25'} text-white flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                {partCelebration.passed ? <Sparkles size={32} /> : <ShieldAlert size={32} />}
              </div>

              {partCelebration.passed ? (
                <>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-bold mb-3">
                    <CheckCircle size={13} /> Passed ({partCelebration.score}%)
                  </div>

                  <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">
                    🎉 Part {partCelebration.course.partNumber || 1} Complete!
                  </h3>

                  <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 dark:from-amber-950/40 dark:via-orange-950/30 dark:to-amber-950/40 border border-amber-200 dark:border-amber-800/80 mb-6 text-left">
                    <div className="text-xs font-bold text-amber-900 dark:text-amber-200 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <Trophy size={14} className="text-amber-600" />
                      <span>Reward Goodies Unlocked</span>
                    </div>
                    {partCelebration.earnedXp > 0 && (
                      <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                        ⚡ <b>+{partCelebration.earnedXp} XP</b> added to your student profile!
                      </p>
                    )}
                    <p className="text-xs text-amber-800 dark:text-amber-300 mt-1 leading-relaxed">
                      🚀 You can now access <b>{partCelebration.unlockedPartTitle || 'the next advanced hands-on lab'}</b>!
                    </p>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    {partCelebration.nextCourse ? (
                      <button
                        onClick={() => {
                          const next = partCelebration.nextCourse;
                          setPartCelebration(null);
                          if (next) {
                            handleSelectCourse(next);
                            setTimeout(() => scrollToPlayer(), 200);
                          }
                        }}
                        className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-indigo-500/25 transition-all"
                      >
                        <span>Continue to Next Part</span>
                        <ArrowRight size={16} />
                      </button>
                    ) : (
                      <button
                        onClick={() => setPartCelebration(null)}
                        className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm"
                      >
                        Continue
                      </button>
                    )}
                    <button
                      onClick={() => setPartCelebration(null)}
                      className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 py-1 font-semibold"
                    >
                      Stay on current course
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-xs font-bold mb-3">
                    <Lock size={13} /> Not Passed Yet ({partCelebration.score}%)
                  </div>

                  <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">
                    Keep Practicing — Part {partCelebration.course.partNumber || 1}
                  </h3>

                  <div className="p-4 rounded-2xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 mb-6 text-left">
                    <p className="text-xs text-rose-900 dark:text-rose-200 leading-relaxed">
                      You scored <b>{partCelebration.score}%</b>, but at least <b>50%</b> is required to unlock <b>{partCelebration.unlockedPartTitle || 'the next part'}</b>.
                    </p>
                    <p className="text-xs text-rose-800 dark:text-rose-300 mt-1.5 leading-relaxed">
                      No XP was awarded for this attempt. Revisit your weak spots in the Practice Zone, use <b>Reset &amp; Retry</b>, and submit again once you pass!
                    </p>
                  </div>

                  <button
                    onClick={() => setPartCelebration(null)}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-700 hover:to-amber-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-rose-500/20 transition-all"
                  >
                    <RefreshCw size={15} />
                    <span>Review &amp; Retry Practice</span>
                  </button>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 6: ADMIN COURSE SETTINGS MODAL */}
      <AnimatePresence>
        {editingCourse && isAdmin && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-3xl p-6 md:p-8 shadow-2xl border border-slate-200 dark:border-slate-800 my-auto max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-6">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                    <Settings size={18} />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white">Course Settings</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Configure progression, series, and certificate parameters</p>
                  </div>
                </div>
                <button onClick={() => setEditingCourse(null)} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSaveCourseSettings} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Course Title
                  </label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                      File Name
                    </label>
                    <input
                      type="text"
                      value={editFileName}
                      onChange={(e) => setEditFileName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                      Folder Directory
                    </label>
                    <select
                      value={editFolderId}
                      onChange={(e) => setEditFolderId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                    >
                      {folders.map(f => (
                        <option key={f.id} value={f.id}>{f.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Multi-part Series Settings */}
                <div className="p-4 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 space-y-3">
                  <div className="text-xs font-bold text-indigo-900 dark:text-indigo-200 uppercase tracking-wider flex items-center gap-1.5">
                    <Layers size={14} className="text-indigo-600" />
                    <span>Multi-Part Series & Progression</span>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Course Series ID (Groups parts into sequential syllabus)
                    </label>
                    <input
                      type="text"
                      value={editCourseSeriesId}
                      onChange={(e) => setEditCourseSeriesId(e.target.value)}
                      placeholder="e.g. series-ai-ml-intro"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Part Number
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={editPartNumber}
                        onChange={(e) => setEditPartNumber(Number(e.target.value) || 1)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Total Parts in Series
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={editTotalParts}
                        onChange={(e) => setEditTotalParts(Number(e.target.value) || 1)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="edit-concluding-part"
                      checked={editIsConcludingPart}
                      onChange={(e) => setEditIsConcludingPart(e.target.checked)}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <label htmlFor="edit-concluding-part" className="text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer">
                      Mark as Concluding Part of this Course (Issues Collated Certificate)
                    </label>
                  </div>
                </div>

                {isNewsFolder(folders.find(f => f.id === editFolderId)) && (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                      End Date (page is hidden after this day)
                    </label>
                    <input
                      type="date"
                      value={editEndDate}
                      onChange={(e) => setEditEndDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
                    />
                  </div>
                )}

                {/* Premium & Archive Flags */}
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <input
                      type="checkbox"
                      checked={editIsPremium}
                      onChange={(e) => setEditIsPremium(e.target.checked)}
                      className="w-4 h-4 rounded text-amber-600"
                    />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Premium Course</span>
                  </label>

                  <label className="flex items-center gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <input
                      type="checkbox"
                      checked={editIsArchived}
                      onChange={(e) => setEditIsArchived(e.target.checked)}
                      className="w-4 h-4 rounded text-slate-600"
                    />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Archive File</span>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Description
                  </label>
                  <textarea
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    rows={3}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs leading-relaxed"
                  />
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Are you sure you want to delete course "${editingCourse.title}"?`)) {
                        handleDeleteCourse(editingCourse.id, editingCourse.title);
                        setEditingCourse(null);
                      }
                    }}
                    className="px-3.5 py-2 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-bold transition-colors"
                  >
                    Delete Course
                  </button>
                  
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingCourse(null)}
                      className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-500/20"
                    >
                      Save Settings
                    </button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
