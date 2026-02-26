
export type AuthMode = 'landing' | 'login' | 'signup' | 'forgot-password' | 'reset-password' | 'verify-email' | 'verify-mobile' | 'success' | 'onboarding' | 'cinematic-splash' | 'dashboard';

export interface UserFormData {
  fullName?: string;
  email: string;
  mobileNumber?: string;
  password?: string;
}

export type ProfessionalStatus = 'None' | 'Hiring' | 'Open to work' | 'Providing service';

export interface CustomSectionEntry {
  sectionTitle: string;
  items: string[];
}

export interface UserProfile {
  id: number;
  fullName: string;
  email: string;
  mobileNumber: string | null;
  twoFactorEnabled: boolean;
  profilePic: string | null;
  title: string;
  bio: string;
  currentOrg: string;
  city: string;
  country: string;
  languages: string[];
  status: ProfessionalStatus;
  education: EducationEntry[];
  experience: ExperienceEntry[];
  certifications: CertificationEntry[];
  customSections?: CustomSectionEntry[];
  onboardingDone: boolean;
  preferredJobTitles: string;
  preferredLocations: string;
  dob?: string;
  age?: number;
  interestedDomain?: string;
  interestedCompanies?: string;
  bannerUrl: string | null;
  role?: 'USER' | 'ADMIN' | 'RECRUITER';
}

export interface Company {
  id: number;
  name: string;
  industry: string;
  location: string;
  description: string;
  website: string;
  logoUrl: string | null;
  bannerUrl: string | null;
  employeeCount: string;
  foundedYear: string;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  description: string;
  logo?: string;
  postedAt?: string;
  companyId?: number;
  companyLogo?: string;
}

export interface SynergyMatch {
  finalScore: number;
  confidence: string;
  explanation: {
    skillOverlap: number;
    experienceMatch: number;
    contextScore: number;
  };
  job: Job;
  companyLogo?: string;
}

export interface EducationEntry {
  id: string;
  institution: string;
  degree?: string;
  fieldOfStudy?: string;
  startMonth?: string;
  startYear?: string;
  endMonth?: string;
  endYear?: string;
  grade?: string;
  activities?: string;
  description?: string;
  skills?: string[];
  logo?: string | null;
}

export interface ExperienceEntry {
  id: string;
  title: string;
  employmentType?: string;
  company: string;
  isCurrentlyWorking?: boolean;
  startMonth?: string;
  startYear?: string;
  endMonth?: string;
  endYear?: string;
  location?: string;
  locationType?: string;
  description?: string;
  profileHeadline?: string;
  foundSource?: string;
  skills?: string[];
  logo?: string | null;
}

export interface CertificationEntry {
  id: string;
  name: string;
  issuingOrg: string;
  issueMonth?: string;
  issueYear?: string;
  expiryMonth?: string;
  expiryYear?: string;
  credentialId?: string;
  credentialUrl?: string;
  skills?: string[];
}

export interface OnboardingState {
  fullName: string;
  title: string;
  bio: string;
  dob: string;
  age: string;
  profilePic: string | null;
  currentOrg: string;
  city: string;
  country: string;
  languages: string;
  preferredJobTitles: string;
  preferredLocations: string;
  interestedDomain: string;
  interestedCompanies: string;
  skills: string[];
}
