import type { EnquiryInput } from '@synergyx/shared';

// Web3Forms access keys are public by design; they only allow sending to the inbox set in Web3Forms.
const ACCESS_KEY = (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '').trim();
const WEB3FORMS_URL = 'https://api.web3forms.com/submit';

type EmailedEnquiry = Pick<
  EnquiryInput,
  | 'fullName'
  | 'email'
  | 'service'
  | 'budgetBand'
  | 'timeline'
  | 'projectDescription'
  | 'preferredContact'
  | 'source'
> & { phone?: string; company?: string };

const SOURCE_LABELS: Record<EnquiryInput['source'], string> = {
  contact_form: 'Contact form',
  estimator: 'Estimator',
  ai_consultant: 'AI Consultant brief',
};

/**
 * Emails the team a copy of an enquiry the backend has already saved.
 * The visitor's confirmation never waits on this, and a failure here loses nothing.
 */
export function emailEnquiryCopy(enquiry: EmailedEnquiry, referenceId: string): void {
  if (!ACCESS_KEY) return;

  const body = {
    access_key: ACCESS_KEY,
    subject: `New enquiry ${referenceId}: ${enquiry.service}`,
    from_name: 'INSYRAA website',
    // Web3Forms uses these as the sender, so replying goes straight to the visitor.
    name: enquiry.fullName,
    email: enquiry.email,
    Reference: referenceId,
    Source: SOURCE_LABELS[enquiry.source],
    Service: enquiry.service,
    Budget: enquiry.budgetBand,
    Timeline: enquiry.timeline,
    'Preferred contact': enquiry.preferredContact,
    Phone: enquiry.phone || '-',
    Company: enquiry.company || '-',
    'Project description': enquiry.projectDescription,
  };

  fetch(WEB3FORMS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
    // Lets the request finish even if the visitor leaves the page straight away.
    keepalive: true,
  }).catch(() => {
    // The enquiry is already saved; the team still sees it in the admin dashboard.
  });
}
