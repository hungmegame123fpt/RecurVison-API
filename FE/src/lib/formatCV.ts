export type EducationEntry = {
  degree: string;
  institution: string;
  start_year: number | null;
  end_year: number | null;
  description: string;
};

export type ExperienceEntry = {
  title: string;
  company: string;
  start_date?: string;
  end_date?: string;
  description?: string;
};

export type ProjectsEntry = {
  title: string;
  techStacks: {
    id: string;
    techName: string;
  }[];
  description: string;
};

export type SkillsEntry = {
  skillName: string;
};

export type CertificationsEntry = {
  name: string;
  issuer: string;
  time_perriod: string;
  description: string;
};

type JDAlignmentData = {
  cvUrl: string;
  name: string;
  email: string;
  phone: string;
  summary: string;
  education: EducationEntry[];
  experience: ExperienceEntry[];
  skills: SkillsEntry[];
  projects: ProjectsEntry[];
  certifications: CertificationsEntry[];
  jdAlignment: string;
};

type JDAlignmentParsed = {
  matches: string[];
  missingElements: string[];
  suggestions: string[];
  overallScore: number | null;
};

type FormattedCV = {
  cvUrl: string;
  fullName: string;
  email: string;
  phone: string;
  summary: string;
  education: EducationEntry[];
  experience: ExperienceEntry[];
  skills: SkillsEntry[];
  projects: ProjectsEntry[];
  certifications: CertificationsEntry[];
  alignmentScore: number;
  jdAlignment: JDAlignmentParsed;
};

export function parseJDAlignment(alignment: string): JDAlignmentParsed {
  const result: JDAlignmentParsed = {
    matches: [],
    missingElements: [],
    suggestions: [],
    overallScore: null,
  };

  // 1. Key Matches
  const matchesSection = alignment.match(
    /1\.\s*\*?\*?Key Matches\*?\*?:\s*\n([\s\S]*?)\n\s*2\./i
  );
  if (matchesSection) {
    result.matches = matchesSection[1]
      .split("\n")
      .map((line) => line.replace(/^\s*[\-\*]+\s*/, "").trim())
      .filter(Boolean);
  }

  // 2. Missing Elements
  const missingSection = alignment.match(
    /2\.\s*\*?\*?Missing Elements\*?\*?:\s*\n([\s\S]*?)\n\s*3\./i
  );
  if (missingSection) {
    result.missingElements = missingSection[1]
      .split("\n")
      .map((line) => line.replace(/^\s*[\-\*]+\s*/, "").trim())
      .filter(Boolean);
  }

  const scoreMatch = alignment.match(
    /3\.\s*\*?\*?Overall Match Score\*?\*?:\s*(\d{1,3})\s*\/\s*100/i
  );
  if (scoreMatch) {
    result.overallScore = parseInt(scoreMatch[1], 10);
  }

  // 4. Suggestions for Improvement
  const suggestionsSection = alignment.match(
    /4\.\s*\*?\*?Suggestions for Improvement\*?\*?:\s*\n([\s\S]*)/i
  );
  if (suggestionsSection) {
    result.suggestions = suggestionsSection[1]
      .split("\n")
      .map((line) => line.replace(/^\s*[\-\*]+\s*/, "").trim())
      .filter((line) => !!line && !line.startsWith("```"));
  }

  return result;
}

/** Converts raw CV analysis result to formatted output */
export function formatCVData(raw: JDAlignmentData): FormattedCV {
  const {
    name,
    email,
    phone,
    summary,
    education,
    experience,
    skills,
    projects,
    certifications,
    jdAlignment,
    cvUrl,
  } = raw;

  const parsedAlignment = parseJDAlignment(jdAlignment);

  const educationFormatted: EducationEntry[] = Array.isArray(education)
    ? education.map((edu) => ({
        degree: edu.degree,
        institution: edu.institution,
        start_year: edu.start_year ?? null,
        end_year: edu.end_year ?? null,
        description: edu.description,
      }))
    : [];

  const experienceFormatted: ExperienceEntry[] = Array.isArray(experience)
    ? experience.map((exp) => ({
        title: exp.title,
        company: exp.company,
        start_date: exp.start_date,
        end_date: exp.end_date,
        description: exp.description,
      }))
    : [];

  const projectsFormatted: ProjectsEntry[] = Array.isArray(projects)
    ? projects.map((proj) => ({
        title: proj.title,
        techStacks: proj.techStacks,
        description: proj.description,
      }))
    : [];
  const certificationsFormatted: CertificationsEntry[] = Array.isArray(
    certifications
  )
    ? certifications.map((cert) => ({
        name: cert.name,
        issuer: cert.issuer,
        time_perriod: cert.time_perriod,
        description: cert.description,
      }))
    : [];

  const skillsFormatted: SkillsEntry[] = Array.isArray(skills)
    ? skills.map((skill) => ({
        skillName: skill.skillName,
      }))
    : [];

  return {
    cvUrl: cvUrl,
    fullName: name,
    email: email,
    phone: phone,
    summary: summary,
    education: educationFormatted,
    experience: experienceFormatted,
    skills: skillsFormatted,
    projects: projectsFormatted,
    certifications: certificationsFormatted,
    alignmentScore: parsedAlignment.overallScore ?? 0,
    jdAlignment: parsedAlignment,
  };
}
