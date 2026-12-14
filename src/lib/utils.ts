import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function calculateCompletion(profile: any): number {
  if (!profile) return 0;
  let score = 0;
  
  // Step 1: Basic Info (20%)
  const fullName = String(profile.fullName || '');
  const phone = String(profile.phone || '');
  const location = String(profile.location || '');
  const birthDate = String(profile.birthDate || '');
  const basicFields = [fullName, phone, location, birthDate];
  const filledBasic = basicFields.filter(f => f.trim() !== '').length;
  score += (filledBasic / 4) * 20;

  // Step 2: Education & Skills (20%)
  let eduScore = 0;
  if (profile.grade) eduScore += 1;
  if (profile.education && profile.education.length > 0) eduScore += 1;
  if (profile.skills && profile.skills.length > 0) eduScore += 1;
  score += (eduScore / 3) * 20;

  // Step 3: Experience & Projects (20%)
  let expProjScore = 0;
  if (profile.isFresher || (profile.experience && profile.experience.length > 0)) expProjScore += 1;
  if (profile.hasNoProjects || (profile.projects && profile.projects.length > 0)) expProjScore += 1;
  score += (expProjScore / 2) * 20;

  // Step 4: Interests & Strengths (20%)
  let intStrScore = 0;
  if (profile.interests && profile.interests.length >= 2) intStrScore += 1;
  else if (profile.interests && profile.interests.length === 1) intStrScore += 0.5;
  
  if (profile.strengths && profile.strengths.length >= 2) intStrScore += 1;
  else if (profile.strengths && profile.strengths.length === 1) intStrScore += 0.5;
  
  score += (intStrScore / 2) * 20;

  // Step 5: Preferences & Aspirations (20%)
  let prefAspScore = 0;
  const subjects = profile.preferredSubjects || profile.academicPreferences || [];
  const aspirations = String(profile.aspirations || profile.careerAspirations || '');
  
  if (subjects.length >= 2) prefAspScore += 1;
  else if (subjects.length === 1) prefAspScore += 0.5;
  
  if (aspirations.trim() !== '') prefAspScore += 1;
  
  score += (prefAspScore / 2) * 20;

  return Math.round(score);
}

export function getFirstIncompleteStep(profile: any): number | null {
  if (!profile) return 1;
  
  // Step 1: Basic Info
  const fullName = String(profile.fullName || '');
  const phone = String(profile.phone || '');
  const location = String(profile.location || '');
  const birthDate = String(profile.birthDate || '');
  if (!fullName.trim() || !phone.trim() || !location.trim() || !birthDate.trim()) return 1;
  
  // Step 2: Education & Skills
  if (!profile.grade || (profile.education?.length || 0) === 0 || (profile.skills?.length || 0) === 0) return 2;
  
  // Step 3: Experience & Projects
  if ((!profile.isFresher && (profile.experience?.length || 0) === 0) || (!profile.hasNoProjects && (profile.projects?.length || 0) === 0)) return 3;
  
  // Step 4: Interests & Strengths
  if ((profile.interests?.length || 0) < 2 || (profile.strengths?.length || 0) < 2) return 4;
  
  // Step 5: Preferences & Aspirations
  const aspirations = String(profile.aspirations || profile.careerAspirations || '');
  const subjects = profile.preferredSubjects || profile.academicPreferences;
  if ((subjects?.length || 0) < 2 || !aspirations.trim()) return 5;
  
  return null; // All complete
}

export function isProfileComplete(profile: any): boolean {
  return getFirstIncompleteStep(profile) === null;
}

export function cleanObject(obj: any) {
  const newObj = { ...obj };
  Object.keys(newObj).forEach(key => {
    if (newObj[key] === undefined) {
      delete newObj[key];
    }
  });
  return newObj;
}

export function computeProfileHash(profile: any): string {
  if (!profile) return '';
  const keyData = {
    grade: profile.grade || '',
    aspirations: (profile.aspirations || profile.careerAspirations || '').trim().toLowerCase(),
    interests: [...(profile.interests || [])].sort(),
    strengths: [...(profile.strengths || [])].sort(),
    preferredSubjects: [...(profile.preferredSubjects || profile.academicPreferences || [])].sort(),
    skills: [...(profile.skills || [])].sort(),
    reportCareers: [...(profile.reportCareers || [])].sort(),
    isFresher: !!profile.isFresher,
    hasNoProjects: !!profile.hasNoProjects,
    education: (profile.education || []).map((e: any) => `${e.school || ''}|${e.degree || ''}|${e.year || ''}`).sort(),
    experience: (profile.experience || []).map((e: any) => `${e.company || ''}|${e.role || ''}|${e.duration || ''}`).sort(),
    projects: (profile.projects || []).map((p: any) => `${p.name || ''}|${p.description || ''}`).sort()
  };
  return JSON.stringify(keyData);
}

export function getAssessmentCooldown(lastReportAt?: number): {
  canGenerate: boolean;
  hoursRemaining: number;
  minutesRemaining: number;
  formattedCooldown: string;
} {
  if (!lastReportAt) {
    return { canGenerate: true, hoursRemaining: 0, minutesRemaining: 0, formattedCooldown: '' };
  }
  const COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 hours
  const elapsed = Date.now() - lastReportAt;
  if (elapsed >= COOLDOWN_MS) {
    return { canGenerate: true, hoursRemaining: 0, minutesRemaining: 0, formattedCooldown: '' };
  }
  const remaining = COOLDOWN_MS - elapsed;
  const hours = Math.floor(remaining / (60 * 60 * 1000));
  const minutes = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000));
  const formatted = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  return {
    canGenerate: false,
    hoursRemaining: hours,
    minutesRemaining: minutes,
    formattedCooldown: formatted
  };
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
