import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAssessmentMailto,
  computeTimelineProgress,
  generateInquiryRef,
  getInsightById,
  getServiceById,
  getServiceLabel,
  isFormValid,
  isLikelySpam,
  resolveActiveNavSection,
  resolveActiveNavSectionAtPosition,
  resolveAppRoute,
  shouldResetToHomeOnLoad,
  submitAssessmentInquiry,
  validateAssessmentForm,
  type AssessmentFormInput,
} from './siteLogic';

const validPayload: AssessmentFormInput = {
  fullName: 'Adeyemi Balogun',
  workEmail: 'a.balogun@enterprise.com',
  organization: 'Meridian Holdings',
  phone: '+234 803 555 0194',
  serviceInterest: 'network-infrastructure',
  projectSummary: 'We need a campus network audit and redundant fiber backbone upgrade.',
};

test('validateAssessmentForm accepts a complete valid submission', () => {
  const errors = validateAssessmentForm(validPayload);
  assert.equal(isFormValid(errors), true);
  assert.deepEqual(errors, {});
});

test('validateAssessmentForm accepts optional empty phone number', () => {
  const errors = validateAssessmentForm({ ...validPayload, phone: '   ' });
  assert.equal(isFormValid(errors), true);
});

test('validateAssessmentForm catches empty required fields and invalid formats', () => {
  const errors = validateAssessmentForm({
    fullName: '',
    workEmail: 'not-an-email',
    organization: 'A',
    phone: 'abc',
    serviceInterest: 'general-assessment',
    projectSummary: 'Too short',
  });
  assert.equal(isFormValid(errors), false);
  assert.ok(errors.fullName);
  assert.ok(errors.workEmail);
  assert.ok(errors.organization);
  assert.ok(errors.phone);
  assert.ok(errors.projectSummary);
});

test('getServiceById and getServiceLabel resolve exact pillars', () => {
  const svc = getServiceById('application-development');
  assert.equal(svc.index, '03');
  assert.equal(getServiceLabel('network-infrastructure'), 'Networks');
  assert.equal(getServiceLabel('hardware-software'), 'Hardware and software');
  assert.equal(getServiceLabel('application-development'), 'Web and applications');
  assert.equal(getServiceLabel('managed-technology'), 'Managed IT');
  assert.equal(getServiceLabel('general-assessment'), 'Full assessment');
});

test('getInsightById returns matching insight or undefined', () => {
  assert.ok(getInsightById('resilient-network-segmentation'));
  assert.equal(getInsightById('nonexistent-id'), undefined);
});

test('generateInquiryRef produces deterministic OLX reference format', () => {
  const ref = generateInquiryRef(new Date('2026-12-27T10:00:00Z'), 42);
  assert.equal(ref, 'OLX-20261227-1042');
});

test('resolveAppRoute resolves home, insights, privacy, and 404 routes cleanly', () => {
  assert.equal(resolveAppRoute('/'), 'home');
  assert.equal(resolveAppRoute('/index.html'), 'home');
  assert.equal(resolveAppRoute('/insights'), 'insights');
  assert.equal(resolveAppRoute('/insights/'), 'insights');
  assert.equal(resolveAppRoute('/insights.html'), 'insights');
  assert.equal(resolveAppRoute('/privacy'), 'privacy');
  assert.equal(resolveAppRoute('/privacy/'), 'privacy');
  assert.equal(resolveAppRoute('/privacy.html'), 'privacy');
  assert.equal(resolveAppRoute('/unknown'), 'not-found');
  assert.equal(resolveAppRoute('/services/missing'), 'not-found');
});

test('shouldResetToHomeOnLoad resets fresh home navigation and preserves valid deep links, privacy, and 404', () => {
  assert.equal(shouldResetToHomeOnLoad('/', ''), true);
  assert.equal(shouldResetToHomeOnLoad('/', '#services'), true);
  assert.equal(shouldResetToHomeOnLoad('/', '#contact'), true);
  assert.equal(shouldResetToHomeOnLoad('/insights', ''), true);
  assert.equal(shouldResetToHomeOnLoad('/insights', '#network-segmentation'), false);
  assert.equal(shouldResetToHomeOnLoad('/insights', '#prototype-to-production'), false);
  assert.equal(shouldResetToHomeOnLoad('/privacy', ''), false);
  assert.equal(shouldResetToHomeOnLoad('/missing', ''), false);
});

test('isLikelySpam flags populated honeypot and fast bot submits only', () => {
  assert.equal(isLikelySpam({ honeypot: 'http://spam.example', elapsedMs: 8000 }), true);
  assert.equal(isLikelySpam({ honeypot: '', elapsedMs: 900 }), true);
  assert.equal(isLikelySpam({ honeypot: '   ', elapsedMs: 4000 }), false);
  assert.equal(isLikelySpam({ honeypot: '', elapsedMs: 2500 }), false);
});

test('buildAssessmentMailto creates prefilled mailto URI targeting enquiries inbox', () => {
  const href = buildAssessmentMailto('enquiries@ologixtechnologies.com', validPayload);
  assert.ok(href.startsWith('mailto:enquiries@ologixtechnologies.com?subject='));
  assert.ok(href.includes(encodeURIComponent('Networks')));
  assert.ok(href.includes(encodeURIComponent(validPayload.organization)));
});

test('submitAssessmentInquiry reports recoverable failure when offline or persistence fails and succeeds on retry', () => {
  const offlineResult = submitAssessmentInquiry(validPayload, {
    isOffline: true,
    now: new Date('2026-12-27T10:00:00Z'),
  });
  assert.equal(offlineResult.ok, false);
  assert.ok(offlineResult.failureMessage);

  const storageFailureResult = submitAssessmentInquiry(validPayload, {
    isOffline: false,
    persist: () => {
      throw new Error('QuotaExceededError');
    },
  });
  assert.equal(storageFailureResult.ok, false);
  assert.ok(storageFailureResult.failureMessage);

  const persisted: string[] = [];
  const retryResult = submitAssessmentInquiry(validPayload, {
    isOffline: false,
    now: new Date('2026-12-27T10:00:00Z'),
    savedCount: 1,
    persist: (record) => {
      persisted.push(record.referenceId);
    },
  });
  assert.equal(retryResult.ok, true);
  assert.equal(retryResult.record?.data.fullName, validPayload.fullName);
  assert.equal(persisted.length, 1);
});

test('computeTimelineProgress clamps cleanly between 0 and 1', () => {
  assert.equal(computeTimelineProgress(900, 400, 700, 0.7), 0);
  const mid = computeTimelineProgress(290, 400, 700, 0.7);
  assert.ok(Math.abs(mid - 0.5) < 1e-9, `expected ~0.5, got ${mid}`);
  assert.equal(computeTimelineProgress(-100, 400, 700, 0.7), 1);
  assert.equal(computeTimelineProgress(0, 0, 700, 0.7), 1);
});

test('resolveActiveNavSection keeps previous nav item active for sections without a menu item', () => {
  assert.equal(resolveActiveNavSection('home'), 'home');
  assert.equal(resolveActiveNavSection('problems'), 'home');
  assert.equal(resolveActiveNavSection('services'), 'services');
  assert.equal(resolveActiveNavSection('industries'), 'industries');
  assert.equal(resolveActiveNavSection('methodology'), 'industries');
  assert.equal(resolveActiveNavSection('why-ologs'), 'why-ologs');
  assert.equal(resolveActiveNavSection('leadership'), 'why-ologs');
  assert.equal(resolveActiveNavSection('insights'), 'insights');
  assert.equal(resolveActiveNavSection('contact'), 'contact');
  assert.equal(resolveActiveNavSection('unknown-id'), 'home');
});

test('active nav follows the last section top past the sticky header', () => {
  const positions = [
    { id: 'contact', top: 1800 },
    { id: 'why-ologs', top: 1100 },
    { id: 'home', top: -80 },
    { id: 'services', top: 400 },
    { id: 'insights', top: 1500 },
    { id: 'industries', top: 800 },
  ] as const;

  assert.equal(resolveActiveNavSectionAtPosition(positions, 900), 'industries');
  assert.equal(resolveActiveNavSectionAtPosition(positions, 1200), 'why-ologs');
  assert.equal(resolveActiveNavSectionAtPosition([{ id: 'why-ologs', top: 60.5 }], 61), 'why-ologs');
  assert.equal(resolveActiveNavSectionAtPosition(positions, 400), 'services');
  assert.equal(resolveActiveNavSectionAtPosition(positions, 900, true), 'contact');
  assert.equal(resolveActiveNavSectionAtPosition([], 80), 'home');
});
