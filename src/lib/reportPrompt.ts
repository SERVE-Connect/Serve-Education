import type { StudentProfile } from '../types';

export function buildReportPrompt(profile: StudentProfile, trends: string): string {
  const prompt = `
    As an expert educational and career counselor in India, provide comprehensive guidance for a student with the following profile:
    - Grade: ${profile.grade}
    - Interests: ${profile.interests?.join(", ") || 'Not provided'}
    - Strengths: ${profile.strengths?.join(", ") || 'Not provided'}
    - Career Aspirations: ${profile.aspirations || 'Not provided'}
    - Preferred Subjects: ${profile.preferredSubjects?.join(", ") || 'Not provided'}
    - Education: ${profile.education?.map(e => `${e.degree} (${e.year})`).join(' | ') || 'Not provided'}
    - Skills: ${profile.skills?.join(", ") || 'Not provided'}
    - Projects: ${profile.projects?.map(p => `${p.name}: ${p.description}`).join(' | ') || 'Not provided'}
    - Experience: ${profile.isFresher ? 'Fresher (No formal experience)' : profile.experience?.map(e => `${e.role} (${e.duration}): ${e.description}`).join(' | ')}

    Based on this, suggest the most suitable career path and educational stream (e.g., Science (PCM - Physics, Chemistry, Math & CS), Science (PCMB - Bio-Engineering & Biophysics), Science (PCB - Biomedical Sciences), Interdisciplinary Cognitive Sciences & AI, Commerce, Humanities, or Vocational).
    
    CRITICAL: The slide titles in your response MUST be EXACTLY as follows (copy these verbatim):
    1. "Eligibility Analysis"
    2. "Skill Gap & Courses"
    3. "Scholarships & Sponsorships"
    4. "Internship Opportunities"
    5. "Educational Roadmap"
    6. "Current Scenario in India"
    7. "Future Outlook (2030+)"
    8. "Key Skills to Develop"
    Do NOT rename, rephrase, or reorder these titles.

    Format the response as a JSON object with the following structure:
    {
      "recommendedCareer": "string",
      "recommendedStream": "string",
      "relatedCareers": ["string", "string", "string"],
      "eligibilityScore": 85, // A score out of 100
      "eligibilityCriteria": [
        { "label": "Academic Fit", "score": 90, "feedback": "Your preferred subjects align perfectly." },
        { "label": "Skill Alignment", "score": 80, "feedback": "Your strengths in analytical thinking are key." },
        { "label": "Interest Match", "score": 85, "feedback": "High passion for technology noted." }
      ],
      "improvementAreas": [
        { "skill": "Public Speaking", "description": "Need to improve confidence in groups.", "impact": "Essential for leadership roles." }
      ],
      "suggestedCourses": [
        { "title": "Advanced Python for Data Science", "platform": "Coursera", "link": "https://coursera.org", "duration": "4 weeks" },
        { "title": "Critical Thinking & Logic", "platform": "Udemy", "link": "https://udemy.com", "duration": "10 hours" }
      ],
      "scholarships": [
        { "name": "string", "provider": "string", "amount": "string", "eligibility": "string", "link": "official https link" }
      ],
      "sponsorships": [
        { "name": "Google Generation Scholarship", "company": "Google", "description": "For women in computer science.", "link": "https://buildyourfuture.withgoogle.com/scholarships/generation-google-scholarship-apac" }
      ],
      "internships": [
        { "title": "Software Engineering Intern", "company": "Microsoft India", "duration": "2 months", "type": "Hybrid", "stipend": "₹50,000 pm", "link": "https://careers.microsoft.com" }
      ],
      "slides": [
        {
          "title": "Eligibility Analysis",
          "content": "A detailed breakdown of why the student is eligible for this career based on their profile. Use markdown.",
          "type": "skills" 
        },
        {
          "title": "Skill Gap & Courses",
          "content": "Identify specific areas where the student can improve to be more successful in this career. Suggest courses to bridge these gaps. Use markdown.",
          "type": "skills"
        },
        {
          "title": "Scholarships & Sponsorships",
          "content": "List specific scholarships and corporate sponsorships available for this career path in India. Use markdown.",
          "type": "skills"
        },
        {
          "title": "Internship Opportunities",
          "content": "List specific internship opportunities for students in this field, including both technical and non-technical roles. Use markdown.",
          "type": "market"
        },
        {
          "title": "Educational Roadmap",
          "content": "Step-by-step path from ${profile.grade} to the career goal (exams like JEE, NEET, CLAT, etc. if applicable).",
          "type": "roadmap"
        },
        {
          "title": "Current Scenario in India",
          "content": "Market demand, top institutions in India, average starting salaries, and current industry landscape.",
          "type": "market",
          "data": [ {"name": "Entry Level", "value": 400000}, {"name": "Mid Level", "value": 1200000}, {"name": "Senior Level", "value": 2500000} ]
        },
        {
          "title": "Future Outlook (2030+)",
          "content": "How AI and technology will change this field, future demand assumptions, and global trends.",
          "type": "future"
        },
        {
          "title": "Key Skills to Develop",
          "content": "Technical and soft skills the student should start working on now.",
          "type": "skills"
        }
      ]
    }

    Careers the student added to this report (cover each of them): ${profile.reportCareers?.join(", ") || 'None'}

    Dated, sourced trend notes. Prefer these over your own memory and mention their date:
    ${trends || 'None available. Say that trends may be out of date.'}

    Do not invent scholarships, internships or links. If unsure, say so or leave the list empty.
  `;

  return prompt;
}
