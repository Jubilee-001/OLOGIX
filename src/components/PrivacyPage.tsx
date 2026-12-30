import React, { useEffect } from 'react';
import { ArrowRight } from './Icons';
import { COMPANY_CONTACT } from '../data/siteData';

interface PrivacyPageProps {
  onNavigateHome: (hash?: string) => void;
  onRequestAssessment: () => void;
}

export const PrivacyPage: React.FC<PrivacyPageProps> = ({
  onNavigateHome,
  onRequestAssessment,
}) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleHomeClick = (event: React.MouseEvent<HTMLAnchorElement>, hash = '#home') => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigateHome(hash);
  };

  return (
    <>
      <section className="bg-[var(--color-pale)] border-b border-[var(--color-line)]">
        <div className="mx-auto max-w-[1280px] px-5 md:px-6 lg:px-10 py-[56px] md:py-16 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-[13px] md:text-[14px] font-semibold tracking-[0.11em] text-[var(--color-blue)] uppercase">
              Privacy notice
            </p>
            <h1 className="mt-3 font-display text-[clamp(30px,3vw,44px)] font-bold leading-[1.13] tracking-[-0.02em] text-[var(--color-navy)]">
              How we handle your enquiry details.
            </h1>
            <p className="mt-4 text-[16px] md:text-[17px] leading-[1.65] tracking-[0.002em] text-[var(--color-body)]">
              Draft for client approval. Please review and confirm the wording below with your legal advisor before publishing.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[var(--color-white)] border-b border-[var(--color-line)]">
        <div className="mx-auto max-w-[1280px] px-5 md:px-6 lg:px-10 py-[56px] md:py-20 lg:py-24">
          <div className="max-w-[680px] space-y-10 text-[16px] md:text-[17px] leading-[1.7] text-[var(--color-body)]">
            <div className="rounded-[12px] border border-[var(--color-line)] bg-[var(--color-mist)] p-5">
              <p className="font-semibold text-[var(--color-navy)] text-[15px]">
                Draft notice for client review
              </p>
              <p className="mt-1.5 text-[15px] leading-[1.6] text-[var(--color-body)]">
                This short notice covers the assessment form on this website. Update the retention period, hosting details and data protection contact before final sign-off.
              </p>
            </div>

            <div>
              <h2 className="font-display text-[22px] font-bold leading-[1.25] text-[var(--color-navy)]">
                What we collect
              </h2>
              <p className="mt-3">
                When you use the assessment form, we collect the details you enter: your name, work email address, organization name, optional phone number, chosen service area, and project summary.
              </p>
            </div>

            <div>
              <h2 className="font-display text-[22px] font-bold leading-[1.25] text-[var(--color-navy)]">
                How we use it
              </h2>
              <p className="mt-3">
                Your enquiry is sent to {COMPANY_CONTACT.email} so our team can read your request, reply to your message and prepare an initial technology review. We do not sell your details or add you to marketing mailing lists without asking.
              </p>
            </div>

            <div>
              <h2 className="font-display text-[22px] font-bold leading-[1.25] text-[var(--color-navy)]">
                Spam protection and hosting
              </h2>
              <p className="mt-3">
                To block automated spam, our form checks for hidden bot fields and limits repeated requests from the same connection over a short period. Messages are delivered through our email service provider and handled solely to answer your enquiry.
              </p>
            </div>

            <div>
              <h2 className="font-display text-[22px] font-bold leading-[1.25] text-[var(--color-navy)]">
                How long we keep it
              </h2>
              <p className="mt-3">
                We keep enquiry records only as long as needed to respond to your request, manage any follow-up work, or meet legal and record-keeping duties. You can ask us to delete your enquiry at any time.
              </p>
            </div>

            <div>
              <h2 className="font-display text-[22px] font-bold leading-[1.25] text-[var(--color-navy)]">
                Your choices and contact details
              </h2>
              <p className="mt-3">
                To ask what information we hold about you, update a detail, or request deletion, email{' '}
                <a
                  href={`mailto:${COMPANY_CONTACT.email}`}
                  className="font-medium text-[var(--color-blue)] underline decoration-[var(--color-blue)]/60 underline-offset-4 hover:text-[var(--color-navy)]"
                >
                  {COMPANY_CONTACT.email}
                </a>{' '}
                or write to {COMPANY_CONTACT.legalName}, {COMPANY_CONTACT.addressLine1}, {COMPANY_CONTACT.addressLine2}.
              </p>
            </div>

            <div className="pt-6 border-t border-[var(--color-line)] flex flex-col sm:flex-row gap-4">
              <button
                type="button"
                onClick={onRequestAssessment}
                className="ologix-btn ologix-btn-primary w-full sm:w-auto"
              >
                <span>Get an assessment</span>
                <ArrowRight className="ologix-btn-arrow" aria-hidden="true" />
              </button>
              <a
                href="/#home"
                onClick={(e) => handleHomeClick(e, '#home')}
                className="ologix-btn ologix-btn-secondary w-full sm:w-auto"
              >
                <span>Back to home</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
