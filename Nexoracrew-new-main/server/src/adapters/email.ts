import { Resend } from 'resend';
import { env } from '../config/env.js';

export interface EnquiryEmailPayload {
  referenceId: string;
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  service: string;
  budgetBand: string;
  timeline: string;
  projectDescription: string;
  preferredContact: string;
  estimateSummary?: string;
}

export interface CareerEmailPayload {
  referenceId: string;
  fullName: string;
  email: string;
  roleTitle: string;
}

export interface EmailAdapter {
  sendEnquiryNotifications(payload: EnquiryEmailPayload): Promise<{ delivered: boolean }>;
  sendCareerAcknowledgement(payload: CareerEmailPayload): Promise<{ delivered: boolean }>;
}

class ResendEmailAdapter implements EmailAdapter {
  private readonly resend: Resend;

  constructor(apiKey: string) {
    this.resend = new Resend(apiKey);
  }

  async sendEnquiryNotifications(payload: EnquiryEmailPayload): Promise<{ delivered: boolean }> {
    try {
      await this.resend.emails.send({
        from: env.EMAIL_FROM,
        to: [env.TEAM_NOTIFICATION_EMAIL],
        subject: `[NexoraCrew Enquiry ${payload.referenceId}] ${payload.service} — ${payload.fullName}`,
        text: [
          `Reference: ${payload.referenceId}`,
          `Name: ${payload.fullName}`,
          `Email: ${payload.email}`,
          `Phone: ${payload.phone || 'Not provided'}`,
          `Company: ${payload.company || 'Not provided'}`,
          `Service: ${payload.service}`,
          `Budget Band: ${payload.budgetBand}`,
          `Timeline: ${payload.timeline}`,
          `Preferred Contact: ${payload.preferredContact}`,
          payload.estimateSummary ? `Indicative Estimate: ${payload.estimateSummary}` : '',
          '',
          'Description:',
          payload.projectDescription,
        ]
          .filter(Boolean)
          .join('\n'),
      });

      await this.resend.emails.send({
        from: env.EMAIL_FROM,
        to: [payload.email],
        subject: `NexoraCrew received your enquiry (${payload.referenceId})`,
        text: [
          `Hi ${payload.fullName},`,
          '',
          `Thank you for contacting NexoraCrew regarding ${payload.service}.`,
          `Your enquiry has been logged under reference ID ${payload.referenceId}.`,
          'Our crew will review your brief and follow up via your preferred contact channel.',
          '',
          '— NexoraCrew Studio',
        ].join('\n'),
      });

      return { delivered: true };
    } catch (err) {
      console.error('Resend email delivery failed (enquiry remained saved):', err);
      return { delivered: false };
    }
  }

  async sendCareerAcknowledgement(payload: CareerEmailPayload): Promise<{ delivered: boolean }> {
    try {
      await this.resend.emails.send({
        from: env.EMAIL_FROM,
        to: [env.TEAM_NOTIFICATION_EMAIL],
        subject: `[NexoraCrew Application ${payload.referenceId}] ${payload.roleTitle} — ${payload.fullName}`,
        text: `Applicant: ${payload.fullName} (${payload.email})\nRole: ${payload.roleTitle}\nReference: ${payload.referenceId}`,
      });

      await this.resend.emails.send({
        from: env.EMAIL_FROM,
        to: [payload.email],
        subject: `Application received: ${payload.roleTitle} (${payload.referenceId})`,
        text: `Hi ${payload.fullName},\n\nWe have recorded your application for ${payload.roleTitle} under reference ${payload.referenceId}.\n\n— NexoraCrew Studio`,
      });

      return { delivered: true };
    } catch (err) {
      console.error('Resend career notification failed:', err);
      return { delivered: false };
    }
  }
}

class ConsoleLogEmailAdapter implements EmailAdapter {
  async sendEnquiryNotifications(payload: EnquiryEmailPayload): Promise<{ delivered: boolean }> {
    if (!env.isTest) {
      console.info(
        `[EmailFallback] Enquiry ${payload.referenceId} saved (${payload.service} from ${payload.email}). Configure RESEND_API_KEY & EMAIL_FROM for live email.`
      );
    }
    return { delivered: false };
  }

  async sendCareerAcknowledgement(payload: CareerEmailPayload): Promise<{ delivered: boolean }> {
    if (!env.isTest) {
      console.info(
        `[EmailFallback] Application ${payload.referenceId} saved (${payload.roleTitle} from ${payload.email}).`
      );
    }
    return { delivered: false };
  }
}

export function createEmailAdapter(): EmailAdapter {
  if (env.RESEND_API_KEY && env.EMAIL_FROM) {
    return new ResendEmailAdapter(env.RESEND_API_KEY);
  }
  return new ConsoleLogEmailAdapter();
}
