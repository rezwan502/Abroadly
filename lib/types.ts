export type UniversityStatus =
  | 'Interested'
  | 'Shortlisted'
  | 'Preparing'
  | 'Contacted'
  | 'Applied'
  | 'Interview';

export type OutreachStatus =
  | 'Positive Reply'
  | 'Sent · Awaiting'
  | 'Follow-up Needed'
  | 'Not Contacted';

export type ApplicationStage =
  | 'Interested'
  | 'Shortlisted'
  | 'Preparing'
  | 'Prof. Contacted'
  | 'Ready'
  | 'Submitted'
  | 'Interview';

export type DocumentStatus = 'Final' | 'Reviewing' | 'Draft' | 'Verified';

export interface University {
  id: string;
  code: string;
  name: string;
  city: string;
  country: string;
  qsRank?: string;
  status: UniversityStatus;
  programs: string[];
  department: string;
  professorName: string;
  professorLab: string;
  professorEmail: string;
  recruiting: boolean;
  deadline: string; // YYYY-MM-DD
  website?: string;
}

export interface OutreachLogEntry {
  id: string;
  date: string; // ISO date
  subject: string;
  body: string;
  attachments: string[];
  kind: 'sent' | 'reply' | 'note';
}

export interface Professor {
  id: string;
  initials: string;
  name: string;
  title: string;
  university: string;
  department: string;
  lab: string;
  email: string;
  tags: string[];
  scholarUrl?: string;
  profileUrl?: string;
  status: OutreachStatus;
  recruiting: boolean;
  deadline: string; // YYYY-MM-DD
  attachedFile: string;
  sentSummary: string;
  feedback: string;
  lastUpdated: string; // YYYY-MM-DD
  outreachHistory: OutreachLogEntry[];
}

export interface ApplicationRecord {
  id: string;
  university: string;
  program: string;
  department: string;
  degreeType: 'PhD' | 'DPhil' | 'MSc';
  professorName: string;
  professorLab: string;
  professorEmail: string;
  professorId?: string;
  stage: ApplicationStage;
  deadline: string; // YYYY-MM-DD
  nextStep: string;
  milestone: string;
  portalUrl?: string;
}

export type DocumentCategory =
  | 'CV / Resume'
  | 'Statement of Purpose'
  | 'Research Proposal'
  | 'Transcript'
  | 'Writing Sample'
  | 'Test Score'
  | 'Other';

export interface DocumentItem {
  id: string;
  title: string;
  filename: string;
  category?: DocumentCategory;
  description?: string;
  version: string;
  targetScope: string;
  sizeLabel: string;
  status: DocumentStatus;
  updatedAt: string; // YYYY-MM-DD
  mimeType?: string;
  hasUploadedFile?: boolean;
}

export interface RecommenderItem {
  id: string;
  name: string;
  role: string;
  email: string;
  sentCount: number;
  totalCount: number;
  note: string;
}

export interface CustomDeadline {
  id: string;
  title: string;
  subtitle: string;
  date: string; // YYYY-MM-DD
  completed: boolean;
  category: 'Milestone' | 'Follow-up' | 'Test Score' | 'Fellowship';
}

export interface MailDraft {
  professorId: string;
  template: 'cold' | 'followup' | 'reply';
  subject: string;
  body: string;
  attachments: { name: string; size: string }[];
  setReminder: boolean;
  savedAt: string;
}

export interface ScholarDataState {
  universities: University[];
  professors: Professor[];
  applications: ApplicationRecord[];
  documents: DocumentItem[];
  recommenders: RecommenderItem[];
  customDeadlines: CustomDeadline[];
  drafts: Record<string, MailDraft>;
  profileName: string;
  profileInitials: string;
  profileEmail: string;
  cycleLabel: string;
}
