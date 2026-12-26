import type {
  ApplicationStage,
  DocumentStatus,
  OutreachStatus,
  UniversityStatus,
} from '@/lib/types';

export function getUniversityStatusClass(status: UniversityStatus): string {
  switch (status) {
    case 'Applied':
    case 'Interview':
      return 'text-light-success dark:text-dark-success';
    case 'Contacted':
      return 'text-light-info dark:text-dark-info';
    case 'Preparing':
      return 'text-light-warning dark:text-dark-warning';
    case 'Shortlisted':
      return 'text-light-secondary dark:text-dark-secondary';
    default:
      return 'text-light-on-surface-variant dark:text-dark-on-surface-variant';
  }
}

export function getOutreachStatusClass(status: OutreachStatus): string {
  switch (status) {
    case 'Positive Reply':
      return 'text-light-success dark:text-dark-success';
    case 'Sent · Awaiting':
      return 'text-light-info dark:text-dark-info';
    case 'Follow-up Needed':
      return 'text-light-warning dark:text-dark-warning';
    default:
      return 'text-light-on-surface-variant dark:text-dark-on-surface-variant';
  }
}

export function getStageSelectClass(stage: ApplicationStage): string {
  switch (stage) {
    case 'Submitted':
    case 'Interview':
      return 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container';
    case 'Ready':
    case 'Prof. Contacted':
      return 'bg-light-info-container dark:bg-dark-info-container text-light-on-info-container dark:text-dark-on-info-container';
    case 'Preparing':
      return 'bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container';
    case 'Shortlisted':
      return 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container';
    default:
      return 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface';
  }
}

export function getDocumentStatusClass(status: DocumentStatus): string {
  switch (status) {
    case 'Final':
    case 'Verified':
      return 'text-light-success dark:text-dark-success';
    case 'Reviewing':
      return 'text-light-warning dark:text-dark-warning';
    default:
      return 'text-light-on-surface-variant dark:text-dark-on-surface-variant';
  }
}
