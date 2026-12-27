export interface StudentProfile {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  birthDate: string;
  summary: string;
  grade: string;
  interests: string[];
  strengths: string[];
  aspirations: string;
  preferredSubjects: string[];
  isFresher: boolean;
  hasNoProjects: boolean;
  experience: { company: string; role: string; duration: string; description: string }[];
  education: { school: string; degree: string; year: string }[];
  skills: string[];
  projects: { name: string; description: string; link: string }[];
  academicPreferences?: string[]; // For backward compatibility if needed
  careerAspirations?: string; // For backward compatibility if needed
  lastGuidanceResult?: GuidanceResult;
  updatedAt?: number;
  lastReportAt?: number;
  lastReportProfileHash?: string;
  reportCareers?: string[];
}

export interface CareerCourse {
  title: string;
  platform: string;
  duration?: string;
  level?: string;
  link?: string;
}

export interface CareerExam {
  name: string;
  fullForm?: string;
  description: string;
}

export interface CareerInstitution {
  name: string;
  location: string;
  type?: 'India' | 'Global';
}

export interface CareerDetailInfo {
  id: string;
  name: string;
  category: string;
  isFrontier?: boolean;
  recommendedStream: string;
  overview: string;
  courses: CareerCourse[];
  exams: CareerExam[];
  institutions: CareerInstitution[];
  skills: string[];
  marketOutlook: string;
  salaryRange?: string;
}

export interface CareerSlide {
  title: string;
  content: string;
  type: 'overview' | 'roadmap' | 'market' | 'future' | 'skills';
  data?: any; // For charts
}

export interface GuidanceResult {
  recommendedCareer: string;
  recommendedStream: string;
  slides: CareerSlide[];
  relatedCareers: string[];
  eligibilityScore: number;
  eligibilityCriteria: {
    label: string;
    score: number;
    feedback: string;
  }[];
  improvementAreas: {
    skill: string;
    description: string;
    impact: string;
  }[];
  suggestedCourses: {
    title: string;
    platform: 'Coursera' | 'Udemy' | 'LinkedIn Learning' | 'Google' | 'edX';
    link: string;
    duration: string;
  }[];
  scholarships: {
    name: string;
    provider: string;
    amount: string;
    eligibility: string;
    link: string;
  }[];
  sponsorships: {
    name: string;
    company: string;
    description: string;
    link: string;
  }[];
  internships: {
    title: string;
    company: string;
    duration: string;
    type: 'Remote' | 'On-site' | 'Hybrid';
    stipend: string;
    link: string;
  }[];
}

export type CourseLevel = 'Basic' | 'Intermediate' | 'Advanced' | 'Pro' | 'Expert';

export interface CourseFolder {
  id: string;
  name: string;
  description: string;
  icon?: string;
  createdAt: number;
  createdBy?: string;
  isArchived?: boolean;
  /** Optional parent folder id to nest phase folders inside track/category folders */
  parentId?: string | null;
  /** Optional explicit sort order inside its parent folder (or root) */
  order?: number;
  /** Optional canonical skill level for track folders (Basic..Expert) */
  level?: CourseLevel;
  /** Optional accent RGB for Track OG cards */
  ogAccent?: [number, number, number];
  /** Optional entry course ID when sharing a Track/Level directly */
  entryCourseId?: string;
}

export interface Course {
  id: string;
  folderId: string;
  title: string;
  fileName: string;
  htmlContent: string;
  filePath?: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedMinutes: number;
  tags: string[];
  createdAt: number;
  createdBy?: string;
  isPremium?: boolean;
  isConcludingPart?: boolean;
  partNumber?: number;
  totalParts?: number;
  courseSeriesId?: string;
  isArchived?: boolean;
  /** URL slug derived from the title, unique within the folder */
  slug?: string;
  /** Last day (YYYY-MM-DD) the page is shown to visitors; used by news and article folders */
  endDate?: string;
  /** Optional explicit display order within its folder */
  order?: number;
}

export interface TestScore {
  testId: string;
  courseId: string;
  courseTitle: string;
  quizTitle: string;
  score: number;
  maxScore: number;
  percentage: number;
  date: number;
  passed: boolean;
}

export interface PrepItem {
  id: string;
  courseId: string;
  title: string;
  category: string;
  completed: boolean;
  completedAt?: number;
}

export interface CompetitionEntry {
  id: string;
  title: string;
  courseTitle: string;
  rank?: number;
  score: number;
  date: number;
  badge: string;
}

export interface Certificate {
  id: string;
  courseId: string;
  courseTitle: string;
  recipientName: string;
  issueDate: number;
  score: number;
  certificateNumber: string;
  seriesId?: string;
  level?: CourseLevel;
  scope?: 'module' | 'track' | 'series';
  partScores?: { partNumber: number; score: number; maxScore: number; quizTitle: string }[];
}

export interface UserLearningData {
  userId: string;
  courseProgress: Record<string, number>; // courseId -> percentage (0 - 100)
  testScores: TestScore[];
  preps: PrepItem[];
  competitions: CompetitionEntry[];
  certificates: Certificate[];
  xp: number;
  badges: string[];
  lastActivityAt: number;
}
