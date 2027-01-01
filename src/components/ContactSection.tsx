import React, { useEffect, useRef, useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  RotateCcw,
} from './Icons';
import {
  COMPANY_CONTACT,
  SERVICE_PILLARS,
  type ServiceId,
} from '../data/siteData';
import {
  buildAssessmentMailto,
  getServiceLabel,
  isFormValid,
  validateAssessmentForm,
  type AssessmentFormErrors,
  type AssessmentFormInput,
  type SubmittedInquiry,
} from '../utils/siteLogic';
import { Reveal } from './Reveal';
import { LiquidGlass } from './ui/liquid-glass';

interface ContactSectionProps {
  preferredService: ServiceId | 'general-assessment';
  focusSignal: number;
  onOpenPrivacy?: () => void;
}

interface ApiAssessmentResponse {
  ok?: boolean;
  code?: string;
  message?: string;
  referenceId?: string;
  submittedAt?: string;
  recipient?: string;
  errors?: AssessmentFormErrors;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  preferredService,
  focusSignal,
  onOpenPrivacy,
}) => {
  const nameInputRef = useRef<HTMLInputElement>(null);
  const loadedAtRef = useRef<number>(Date.now());
  const [form, setForm] = useState<AssessmentFormInput>({
    fullName: '',
    workEmail: '',
    organization: '',
    phone: '',
    serviceInterest: preferredService,
    projectSummary: '',
  });
  const [honeypot, setHoneypot] = useState<string>('');
  const [errors, setErrors] = useState<AssessmentFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showMailtoFallback, setShowMailtoFallback] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<SubmittedInquiry | null>(null);

  useEffect(() => {
    loadedAtRef.current = Date.now();
  }, []);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      serviceInterest: preferredService,
    }));
  }, [preferredService]);

  useEffect(() => {
    if (focusSignal > 0 && nameInputRef.current) {
      setSubmitted(null);
      window.setTimeout(() => {
        nameInputRef.current?.focus({ preventScroll: true });
      }, 320);
    }
  }, [focusSignal]);

  const handleChange = (
    field: keyof AssessmentFormInput,
    value: string
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (submitError) {
      setSubmitError(null);
      setShowMailtoFallback(false);
    }
    if (errors[field as keyof AssessmentFormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const attemptSubmit = async () => {
    if (isSubmitting) return;
    setSubmitError(null);
    setShowMailtoFallback(false);

    const validationErrors = validateAssessmentForm(form);
    if (!isFormValid(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setShowMailtoFallback(true);
      setSubmitError(
        'Your connection appears to be offline. Everything you typed is still here. Please retry when you are back online.'
      );
      return;
    }

    setIsSubmitting(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch('/api/assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          website: honeypot,
          elapsedMs: Date.now() - loadedAtRef.current,
        }),
        signal: controller.signal,
      });

      const payload = (await response.json().catch(() => ({}))) as ApiAssessmentResponse;

      if (response.ok && payload.ok && payload.referenceId) {
        setSubmitted({
          referenceId: payload.referenceId,
          submittedAt:
            payload.submittedAt ??
            new Date().toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            }),
          data: {
            fullName: form.fullName.trim(),
            workEmail: form.workEmail.trim(),
            organization: form.organization.trim(),
            phone: form.phone.trim(),
            serviceInterest: form.serviceInterest,
            projectSummary: form.projectSummary.trim(),
          },
        });
        return;
      }

      if (response.status === 400 && payload.errors) {
        setErrors(payload.errors);
        return;
      }

      if (payload.code === 'EMAIL_NOT_CONFIGURED' || response.status >= 500) {
        setShowMailtoFallback(true);
      }

      setSubmitError(
        payload.message ??
          'We could not send your request right now. Your details are still here. Please try again or email us directly.'
      );
    } catch {
      setShowMailtoFallback(true);
      setSubmitError(
        'We could not reach the server to send your request. Your details are still here. Please retry or email us directly.'
      );
    } finally {
      window.clearTimeout(timeoutId);
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void attemptSubmit();
  };

  const handleReset = () => {
    setSubmitted(null);
    setSubmitError(null);
    setShowMailtoFallback(false);
    setHoneypot('');
    loadedAtRef.current = Date.now();
    setForm({
      fullName: '',
      workEmail: '',
      organization: '',
      phone: '',
      serviceInterest: 'general-assessment',
      projectSummary: '',
    });
    setErrors({});
  };

  const handlePrivacyClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    if (onOpenPrivacy) {
      event.preventDefault();
      onOpenPrivacy();
    }
  };

  const errorCount = Object.values(errors).filter(Boolean).length;
  const mailtoFallbackHref = buildAssessmentMailto(COMPANY_CONTACT.email, form);

  return (
    <section id="contact" className="relative overflow-hidden bg-[var(--color-white)]">
      <div className="mx-auto max-w-[1280px] px-5 md:px-6 lg:px-10 py-[56px] md:py-24 lg:py-[112px]">
        <Reveal sequence className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-14 items-start">
          {/* Left column: Final CTA invitation & direct contact details */}
          <div className="lg:col-span-5 min-w-0">
            <p data-reveal-step="label" className="text-[13px] md:text-[14px] font-semibold tracking-[0.11em] text-[var(--color-blue)] uppercase">
              Final Step
            </p>
            <h2 data-reveal-step="heading" className="mt-3 font-display text-[28px] md:text-[clamp(30px,3vw,44px)] font-bold leading-[1.14] tracking-[-0.02em] text-[var(--color-navy)]">
              Ready for technology you can rely on?
            </h2>
            <p data-reveal-step="text" className="mt-4 sm:mt-6 text-[16px] md:text-[17px] leading-[1.65] tracking-[0.002em] text-[var(--color-body)] max-w-[60ch]">
              Ask for a technical review with Ologs Technologies Limited. Our team will look at your current setup, spot the biggest issues and outline practical next steps, with no obligation.
            </p>

            {/* Direct contact list separated by hairlines */}
            <dl className="mt-8 sm:mt-10 border-t border-[var(--color-line)] divide-y divide-[var(--color-line)]">
              <div className="py-4 flex items-start gap-4">
                <Mail className="h-4 w-4 text-[var(--color-blue)] mt-1.5 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <dt className="text-[14px] font-medium text-[var(--color-body)]">Email</dt>
                  <dd className="text-[16px] font-medium text-[var(--color-navy)]">
                    <a
                      href={`mailto:${COMPANY_CONTACT.email}`}
                      className="inline-flex min-h-[44px] max-w-full items-center hover:text-[var(--color-blue)] transition-colors [overflow-wrap:anywhere] rounded-[8px]"
                    >
                      {COMPANY_CONTACT.email}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="py-4 flex items-start gap-4">
                <Phone className="h-4 w-4 text-[var(--color-blue)] mt-1.5 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <dt className="text-[14px] font-medium text-[var(--color-body)]">Telephone</dt>
                  <dd className="text-[16px] font-medium text-[var(--color-navy)] tabular mt-1">
                    {COMPANY_CONTACT.phone}
                  </dd>
                </div>
              </div>

              <div className="py-4 flex items-start gap-4">
                <MapPin className="h-4 w-4 text-[var(--color-blue)] mt-1.5 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <dt className="text-[14px] font-medium text-[var(--color-body)]">Head Office</dt>
                  <dd className="text-[16px] font-medium text-[var(--color-navy)] leading-snug mt-1">
                    <span className="block">{COMPANY_CONTACT.addressLine1},</span>
                    <span className="block font-normal text-[var(--color-body)]">
                      {COMPANY_CONTACT.addressLine2}
                    </span>
                  </dd>
                </div>
              </div>

              <div className="py-4 flex items-start gap-4">
                <Clock className="h-4 w-4 text-[var(--color-blue)] mt-1.5 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <dt className="text-[14px] font-medium text-[var(--color-body)]">Office Hours</dt>
                  <dd className="text-[16px] text-[var(--color-body)] mt-1">{COMPANY_CONTACT.hours}</dd>
                </div>
              </div>
            </dl>
          </div>

          {/* Right column: Clean assessment form card */}
          <div data-reveal-step="text" className="lg:col-span-7 relative min-w-0" data-contact-card>
            <LiquidGlass
              radius={12}
              bevelDepth={12}
              scale={20}
              aberration={0}
              frost={0.3}
              tint={0.86}
              className="p-5 md:p-8"
            >
              {submitted ? (
                <div className="py-2" role="status" aria-live="polite">
                  <div className="flex items-start gap-3 rounded-[8px] border border-[#ABEFC6] bg-[#ECFDF3] px-4 py-3.5 text-[#067647]">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                    <div className="text-[14px] leading-[1.5]">
                      <p className="font-semibold text-[#067647] text-[15px]">
                        Message sent to {COMPANY_CONTACT.email}
                      </p>
                      <p className="mt-0.5 text-[#067647] text-[14px]">
                        Reference <span className="font-semibold tabular">{submitted.referenceId}</span> has been delivered.
                      </p>
                    </div>
                  </div>

                  <h3 className="mt-6 font-display text-[20px] sm:text-[22px] font-bold tracking-[-0.015em] leading-[1.22] text-[var(--color-navy)]">
                    Assessment request received
                  </h3>
                  <p className="mt-3 text-[16px] leading-[1.65] tracking-[0.002em] text-[var(--color-body)]">
                    Thank you, <strong className="text-[var(--color-navy)] font-semibold">{submitted.data.fullName}</strong>. Your message has been sent to{' '}
                    <strong className="text-[var(--color-navy)] font-medium break-words">{COMPANY_CONTACT.email}</strong>. Our team will reply within one business day at{' '}
                    <strong className="text-[var(--color-navy)] font-medium break-words">{submitted.data.workEmail}</strong>.
                  </p>

                  <dl className="mt-6 border-t border-b border-[var(--color-line)] py-4 space-y-2.5 text-[14px]">
                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-[var(--color-body)]">Reference number</dt>
                      <dd className="font-semibold text-[var(--color-navy)] tabular">
                        {submitted.referenceId}
                      </dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-[var(--color-body)]">Organization</dt>
                      <dd className="font-medium text-[var(--color-navy)]">{submitted.data.organization}</dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-[var(--color-body)]">Service area</dt>
                      <dd className="font-medium text-[var(--color-navy)]">
                        {getServiceLabel(submitted.data.serviceInterest)}
                      </dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-[var(--color-body)]">Submitted</dt>
                      <dd className="text-[var(--color-body)]">{submitted.submittedAt}</dd>
                    </div>
                  </dl>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-6 ologs-btn ologs-btn-secondary w-full sm:w-auto"
                  >
                    <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Send another request</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <div className="mb-5">
                    <h3 className="font-display text-[20px] sm:text-[22px] font-bold tracking-[-0.015em] leading-[1.22] text-[var(--color-navy)]">
                      Get an assessment
                    </h3>
                    <p className="mt-2 text-[16px] leading-[1.6] tracking-[0.002em] text-[var(--color-body)]">
                      Tell us about your current setup and priorities. Fields marked * are required.
                    </p>
                  </div>

                  {/* Hidden honeypot field to trap automated spam bots */}
                  <div
                    aria-hidden="true"
                    className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden"
                  >
                    <label htmlFor="assessment-website">Leave this field empty</label>
                    <input
                      id="assessment-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="mb-5 flex flex-col gap-3 rounded-[8px] border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3.5 text-[14px] leading-[1.5] text-[#B42318]"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{submitError}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 pl-6">
                        <button
                          type="button"
                          onClick={() => void attemptSubmit()}
                          disabled={isSubmitting}
                          className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-[8px] border border-[#FECDCA] bg-white px-3.5 text-[13px] font-semibold text-[#B42318] hover:bg-[#FEF3F2] transition-colors cursor-pointer disabled:opacity-60"
                        >
                          <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Retry</span>
                        </button>
                        {showMailtoFallback && (
                          <a
                            href={mailtoFallbackHref}
                            className="inline-flex min-h-[40px] items-center text-[13px] font-semibold text-[#B42318] underline underline-offset-4 hover:text-[#7A271A]"
                          >
                            Email {COMPANY_CONTACT.email} instead
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  {errorCount > 0 && (
                    <div
                      role="alert"
                      className="mb-5 flex items-start gap-2.5 rounded-[8px] border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3 text-[14px] leading-[1.5] text-[#B42318]"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        Please review {errorCount === 1 ? 'the highlighted field' : `the ${errorCount} highlighted fields`} below before submitting.
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="assessment-full-name"
                        className="block text-[14px] font-medium text-[var(--color-navy)] mb-2"
                      >
                        Full Name *
                      </label>
                      <input
                        ref={nameInputRef}
                        id="assessment-full-name"
                        type="text"
                        autoComplete="name"
                        value={form.fullName}
                        onChange={(e) => handleChange('fullName', e.target.value)}
                        aria-invalid={Boolean(errors.fullName)}
                        aria-describedby={errors.fullName ? 'err-full-name' : undefined}
                        placeholder="e.g. Chinedu Okafor"
                        className={`w-full h-12 rounded-[8px] border px-3.5 text-[16px] text-[var(--color-navy)] placeholder:text-[var(--color-body)]/65 bg-white/95 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1F66B5]/30 ${
                          errors.fullName ? 'border-[#B42318] focus:border-[#B42318]' : 'border-[var(--color-line)] focus:border-[var(--color-blue)]'
                        }`}
                      />
                      {errors.fullName && (
                        <p id="err-full-name" role="alert" className="mt-1.5 flex items-center gap-1.5 text-[14px] font-medium text-[#B42318]">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.fullName}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="assessment-work-email"
                        className="block text-[14px] font-medium text-[var(--color-navy)] mb-2"
                      >
                        Work Email *
                      </label>
                      <input
                        id="assessment-work-email"
                        type="email"
                        autoComplete="email"
                        value={form.workEmail}
                        onChange={(e) => handleChange('workEmail', e.target.value)}
                        aria-invalid={Boolean(errors.workEmail)}
                        aria-describedby={errors.workEmail ? 'err-work-email' : undefined}
                        placeholder="name@company.com"
                        className={`w-full h-12 rounded-[8px] border px-3.5 text-[16px] text-[var(--color-navy)] placeholder:text-[var(--color-body)]/65 bg-white/95 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1F66B5]/30 ${
                          errors.workEmail ? 'border-[#B42318] focus:border-[#B42318]' : 'border-[var(--color-line)] focus:border-[var(--color-blue)]'
                        }`}
                      />
                      {errors.workEmail && (
                        <p id="err-work-email" role="alert" className="mt-1.5 flex items-center gap-1.5 text-[14px] font-medium text-[#B42318]">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.workEmail}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="assessment-organization"
                        className="block text-[14px] font-medium text-[var(--color-navy)] mb-2"
                      >
                        Organization *
                      </label>
                      <input
                        id="assessment-organization"
                        type="text"
                        autoComplete="organization"
                        value={form.organization}
                        onChange={(e) => handleChange('organization', e.target.value)}
                        aria-invalid={Boolean(errors.organization)}
                        aria-describedby={errors.organization ? 'err-organization' : undefined}
                        placeholder="Company or institution name"
                        className={`w-full h-12 rounded-[8px] border px-3.5 text-[16px] text-[var(--color-navy)] placeholder:text-[var(--color-body)]/65 bg-white/95 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1F66B5]/30 ${
                          errors.organization ? 'border-[#B42318] focus:border-[#B42318]' : 'border-[var(--color-line)] focus:border-[var(--color-blue)]'
                        }`}
                      />
                      {errors.organization && (
                        <p id="err-organization" role="alert" className="mt-1.5 flex items-center gap-1.5 text-[14px] font-medium text-[#B42318]">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.organization}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="assessment-phone"
                        className="block text-[14px] font-medium text-[var(--color-navy)] mb-2"
                      >
                        Telephone (optional)
                      </label>
                      <input
                        id="assessment-phone"
                        type="tel"
                        autoComplete="tel"
                        value={form.phone}
                        onChange={(e) => handleChange('phone', e.target.value)}
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'err-phone' : undefined}
                        placeholder="+234 ..."
                        className={`w-full h-12 rounded-[8px] border px-3.5 text-[16px] text-[var(--color-navy)] placeholder:text-[var(--color-body)]/65 bg-white/95 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1F66B5]/30 ${
                          errors.phone ? 'border-[#B42318] focus:border-[#B42318]' : 'border-[var(--color-line)] focus:border-[var(--color-blue)]'
                        }`}
                      />
                      {errors.phone && (
                        <p id="err-phone" role="alert" className="mt-1.5 flex items-center gap-1.5 text-[14px] font-medium text-[#B42318]">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.phone}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-5">
                    <label
                      htmlFor="assessment-service"
                      className="block text-[14px] font-medium text-[var(--color-navy)] mb-2"
                    >
                      Primary Area of Interest
                    </label>
                    <select
                      id="assessment-service"
                      value={form.serviceInterest}
                      onChange={(e) =>
                        handleChange(
                          'serviceInterest',
                          e.target.value as ServiceId | 'general-assessment'
                        )
                      }
                      className="w-full h-12 rounded-[8px] border border-[var(--color-line)] bg-white/95 px-3.5 text-[16px] text-[var(--color-navy)] transition-colors focus:bg-white focus:border-[var(--color-blue)] focus:outline-none focus:ring-2 focus:ring-[#1F66B5]/30"
                    >
                      <option value="general-assessment">Full assessment</option>
                      {SERVICE_PILLARS.map((svc) => (
                        <option key={svc.id} value={svc.id}>
                          {svc.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mt-5">
                    <label
                      htmlFor="assessment-summary"
                      className="block text-[14px] font-medium text-[var(--color-navy)] mb-2"
                    >
                      Project Summary or Current Challenge *
                    </label>
                    <textarea
                      id="assessment-summary"
                      rows={4}
                      value={form.projectSummary}
                      onChange={(e) => handleChange('projectSummary', e.target.value)}
                      aria-invalid={Boolean(errors.projectSummary)}
                      aria-describedby={errors.projectSummary ? 'err-summary' : undefined}
                      placeholder="Briefly describe your sites, network or equipment needs, software goals, or timeline..."
                      className={`w-full rounded-[8px] border px-3.5 py-3 text-[16px] text-[var(--color-navy)] placeholder:text-[var(--color-body)]/65 bg-white/95 transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1F66B5]/30 resize-y ${
                        errors.projectSummary ? 'border-[#B42318] focus:border-[#B42318]' : 'border-[var(--color-line)] focus:border-[var(--color-blue)]'
                      }`}
                    />
                    {errors.projectSummary && (
                      <p id="err-summary" role="alert" className="mt-1.5 flex items-center gap-1.5 text-[14px] font-medium text-[#B42318]">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.projectSummary}</span>
                      </p>
                    )}
                  </div>

                  <p className="mt-4 text-[13.5px] leading-[1.55] text-[var(--color-body)]">
                    By sending this form, you agree that we may use your details to reply to your enquiry as described in our{' '}
                    <a
                      href="/privacy"
                      onClick={handlePrivacyClick}
                      className="font-medium text-[var(--color-blue)] underline decoration-[var(--color-blue)]/60 underline-offset-2 hover:text-[var(--color-navy)]"
                    >
                      Privacy notice
                    </a>{' '}
                    (draft for client approval).
                  </p>

                  <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="ologs-btn ologs-btn-primary w-full sm:w-auto disabled:opacity-70"
                    >
                      <span>{isSubmitting ? 'Sending...' : 'Get an assessment'}</span>
                      <ArrowRight className="ologs-btn-arrow" aria-hidden="true" />
                    </button>
                    <p className="text-[14px] text-[var(--color-body)] text-center sm:text-left">
                      Replies sent within one business day.
                    </p>
                  </div>
                </form>
              )}
            </LiquidGlass>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
