import {
  INSIGHTS,
  SERVICE_PILLARS,
  type InsightItem,
  type ServiceId,
  type ServicePillar,
} from '../data/siteData';

export interface AssessmentFormInput {
  fullName: string;
  workEmail: string;
  organization: string;
  phone: string;
  serviceInterest: ServiceId | 'general-assessment';
  projectSummary: string;
}

export interface AssessmentFormErrors {
  fullName?: string;
  workEmail?: string;
  organization?: string;
  phone?: string;
  projectSummary?: string;
}

export interface SubmittedInquiry {
  referenceId: string;
  submittedAt: string;
  data: AssessmentFormInput;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^[+\d()\-\s]{7,24}$/;

export function validateAssessmentForm(input: AssessmentFormInput): AssessmentFormErrors {
  const errors: AssessmentFormErrors = {};

  const fullName = input.fullName.trim();
  if (fullName.length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  const email = input.workEmail.trim();
  if (!email) {
    errors.workEmail = 'Please enter a work email address.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.workEmail = 'Please enter a valid email address.';
  }

  const organization = input.organization.trim();
  if (organization.length < 2) {
    errors.organization = 'Please enter your company or organization name.';
  }

  const phone = input.phone.trim();
  if (phone && !PHONE_PATTERN.test(phone)) {
    errors.phone = 'Please enter a valid phone number.';
  }

  const summary = input.projectSummary.trim();
  if (summary.length < 15) {
    errors.projectSummary =
      'Please share a brief summary of your requirements (at least 15 characters).';
  }

  return errors;
}

export function isFormValid(errors: AssessmentFormErrors): boolean {
  return Object.keys(errors).length === 0;
}

export function getServiceById(id: ServiceId): ServicePillar {
  return SERVICE_PILLARS.find((service) => service.id === id) ?? SERVICE_PILLARS[0];
}

export function getInsightById(id: string): InsightItem | undefined {
  return INSIGHTS.find((item) => item.id === id);
}

export function generateInquiryRef(date = new Date(), seed = 0): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const suffix = String((Math.abs(seed) % 9000) + 1000);
  return `OLX-${year}${month}${day}-${suffix}`;
}

export type AppRoute = 'home' | 'insights' | 'privacy' | 'not-found';

export function resolveAppRoute(pathname: string): AppRoute {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/' || normalized === '/index.html') {
    return 'home';
  }
  if (normalized === '/insights' || normalized === '/insights.html') {
    return 'insights';
  }
  if (normalized === '/privacy' || normalized === '/privacy.html') {
    return 'privacy';
  }
  return 'not-found';
}

export function shouldResetToHomeOnLoad(pathname: string, hash: string): boolean {
  const route = resolveAppRoute(pathname);
  if (route === 'privacy' || route === 'not-found') {
    return false;
  }
  if (route !== 'insights') {
    return true;
  }
  const slug = hash.replace(/^#/, '');
  return !INSIGHTS.some((item) => item.slug === slug);
}

export interface SubmissionResult {
  ok: boolean;
  record?: SubmittedInquiry;
  errors?: AssessmentFormErrors;
  failureMessage?: string;
}

export interface SubmitInquiryOptions {
  now?: Date;
  savedCount?: number;
  isOffline?: boolean;
  persist?: (record: SubmittedInquiry) => void;
}

export function submitAssessmentInquiry(
  input: AssessmentFormInput,
  options: SubmitInquiryOptions = {}
): SubmissionResult {
  const errors = validateAssessmentForm(input);
  if (!isFormValid(errors)) {
    return { ok: false, errors };
  }

  if (options.isOffline) {
    return {
      ok: false,
      failureMessage:
        'Your connection appears to be offline. Your details have been preserved. Please retry when connected.',
    };
  }

  const now = options.now ?? new Date();
  const savedCount = options.savedCount ?? 0;

  const record: SubmittedInquiry = {
    referenceId: generateInquiryRef(now, now.getTime() + savedCount),
    submittedAt: now.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
    data: {
      fullName: input.fullName.trim(),
      workEmail: input.workEmail.trim(),
      organization: input.organization.trim(),
      phone: input.phone.trim(),
      serviceInterest: input.serviceInterest,
      projectSummary: input.projectSummary.trim(),
    },
  };

  try {
    options.persist?.(record);
    return { ok: true, record };
  } catch {
    return {
      ok: false,
      failureMessage:
        'We could not complete your submission right now. Your details have been kept intact so you can retry.',
    };
  }
}

export function getServiceLabel(interest: ServiceId | 'general-assessment'): string {
  if (interest === 'general-assessment') {
    return 'Full assessment';
  }
  const found = SERVICE_PILLARS.find((s) => s.id === interest);
  return found ? found.title : 'Full assessment';
}

export interface SpamCheckInput {
  honeypot?: string;
  elapsedMs?: number;
  minFillMs?: number;
}

/**
 * Flags likely automated submissions via a hidden honeypot field or impossibly fast submit time.
 */
export function isLikelySpam({ honeypot = '', elapsedMs = 0, minFillMs = 2500 }: SpamCheckInput): boolean {
  if (honeypot.trim().length > 0) {
    return true;
  }
  if (Number.isFinite(elapsedMs) && elapsedMs >= 0 && elapsedMs < minFillMs) {
    return true;
  }
  return false;
}

export function buildAssessmentMailto(recipientEmail: string, input: AssessmentFormInput): string {
  const serviceLabel = getServiceLabel(input.serviceInterest);
  const subject = `Assessment request: ${serviceLabel} (${input.organization.trim() || 'New enquiry'})`;
  const lines = [
    `Name: ${input.fullName.trim()}`,
    `Work email: ${input.workEmail.trim()}`,
    `Organization: ${input.organization.trim()}`,
    input.phone.trim() ? `Telephone: ${input.phone.trim()}` : '',
    `Area of interest: ${serviceLabel}`,
    '',
    'Project summary:',
    input.projectSummary.trim(),
  ].filter((line, idx, arr) => line !== '' || arr[idx - 1] !== '');

  return `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
}

/**
 * Compute clamped 0..1 progress for a vertical timeline line relative to scroll position.
 */
export function computeTimelineProgress(
  trackTop: number,
  trackHeight: number,
  viewportHeight: number,
  anchorRatio = 0.7
): number {
  if (trackHeight <= 0) return 1;
  const anchorY = viewportHeight * anchorRatio;
  const raw = (anchorY - trackTop) / trackHeight;
  return Math.min(1, Math.max(0, raw));
}

export type NavSectionId =
  | 'home'
  | 'services'
  | 'industries'
  | 'why-ologs'
  | 'insights'
  | 'contact';

export const NAV_SECTION_ORDER: readonly NavSectionId[] = [
  'home',
  'services',
  'industries',
  'why-ologs',
  'insights',
  'contact',
];

export interface ActiveNavSectionPosition {
  id: NavSectionId;
  top: number;
}

export const PAGE_SECTION_TO_NAV: Record<string, NavSectionId> = {
  home: 'home',
  problems: 'home',
  services: 'services',
  industries: 'industries',
  methodology: 'industries',
  'why-ologs': 'why-ologs',
  leadership: 'why-ologs',
  insights: 'insights',
  contact: 'contact',
};

export function resolveActiveNavSectionAtPosition(
  positions: readonly ActiveNavSectionPosition[],
  stickyHeaderBottom: number,
  atPageBottom = false
): NavSectionId {
  if (atPageBottom) return 'contact';

  let activeSection: NavSectionId = 'home';
  for (const { id, top } of [...positions].sort((a, b) => a.top - b.top)) {
    if (top > stickyHeaderBottom) break;
    activeSection = id;
  }
  return activeSection;
}

/**
 * Maps any page section ID to its matching navigation item.
 * Sections without their own menu item keep the previous menu item active.
 */
export function resolveActiveNavSection(sectionId: string): NavSectionId {
  return PAGE_SECTION_TO_NAV[sectionId] ?? 'home';
}
