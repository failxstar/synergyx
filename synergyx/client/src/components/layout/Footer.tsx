import React from 'react';
import { Link } from 'react-router';
import { Mail, MessageCircle, Phone } from 'lucide-react';
import { getWhatsappHref, SITE_CONFIG } from '@/config/site';
import { BrandMark } from './Navbar';
import { InstagramIcon } from '@/components/system/InstagramIcon';

export const Footer: React.FC = () => {
  const { socials, whatsappNumber, instagram } = SITE_CONFIG.contact;
  const socialEntries = [
    { label: 'GitHub', href: socials.github },
    { label: 'LinkedIn', href: socials.linkedin },
    { label: 'Instagram', href: socials.instagram },
    { label: 'X', href: socials.x },
  ].filter((item) => item.href.trim().length > 0);

  const whatsappHref = getWhatsappHref(whatsappNumber);

  return (
    <footer className="sx-footer sx-ink pt-20 pb-10 max-lg:pb-[calc(var(--sx-mobile-nav-h,4.5rem)+1.5rem)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 pb-12 border-b border-[var(--color-divider)]">
          <div className="lg:col-span-4 space-y-4 min-w-0">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <BrandMark />
              <span className="font-display text-lg font-bold tracking-tight text-[var(--color-fg)]">
                {SITE_CONFIG.brand.displayName}
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-[var(--color-fg-muted)]">
              {SITE_CONFIG.brand.positioning}
            </p>
            {socialEntries.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-2">
                {socialEntries.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1.5 text-xs text-[var(--color-fg-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-fg)] transition-colors"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-2 min-w-0">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-fg)] mb-4">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm text-[var(--color-fg-muted)]">
              <li>
                <Link to="/" className="hover:text-[var(--color-fg)] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[var(--color-fg)] transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/work" className="hover:text-[var(--color-fg)] transition-colors">
                  Work &amp; Case Studies
                </Link>
              </li>
              <li>
                <Link to="/process" className="hover:text-[var(--color-fg)] transition-colors">
                  Process
                </Link>
              </li>
              <li>
                <Link to="/about#team" className="hover:text-[var(--color-fg)] transition-colors">
                  Team
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[var(--color-fg)] transition-colors">
                  About
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 min-w-0">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-fg)] mb-4">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm text-[var(--color-fg-muted)]">
              <li>
                <Link to="/tools" className="hover:text-[var(--color-fg)] transition-colors">
                  QR, Image &amp; Document Tools
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-[var(--color-fg)] transition-colors">
                  FAQ &amp; Answers
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[var(--color-fg)] transition-colors">
                  Contact &amp; Enquiry
                </Link>
              </li>
              <li>
                <Link to="/portal/login" className="hover:text-[var(--color-fg)] transition-colors">
                  Client Portal
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 min-w-0">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-fg)] mb-4">
              Connect
            </h3>
            <ul className="space-y-3 text-sm text-[var(--color-fg-muted)]">
              <li>
                <a
                  href={`mailto:${SITE_CONFIG.contact.email}`}
                  className="inline-flex items-start gap-2 hover:text-[var(--color-fg)] transition-colors break-all"
                >
                  <Mail className="h-4 w-4 shrink-0 mt-0.5 text-[var(--color-accent-text)]" />
                  <span>{SITE_CONFIG.contact.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={SITE_CONFIG.contact.phoneHref}
                  className="inline-flex items-center gap-2 hover:text-[var(--color-fg)] transition-colors"
                >
                  <Phone className="h-4 w-4 text-[var(--color-accent-text)]" />
                  {SITE_CONFIG.contact.phone}
                </a>
              </li>
              <li>
                <a
                  href={instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Follow us on Instagram, ${instagram.handle} (opens in a new tab)`}
                  className="inline-flex items-center gap-2 hover:text-[var(--color-fg)] transition-colors"
                >
                  <InstagramIcon className="h-4 w-4 text-[var(--color-accent-text)]" />
                  {instagram.handle}
                </a>
              </li>
              {whatsappHref && (
                <li>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 hover:text-[var(--color-fg)] transition-colors"
                  >
                    <MessageCircle className="h-4 w-4 text-[var(--color-status-live)]" />
                    WhatsApp INSYRAA
                  </a>
                </li>
              )}
              <li>
                <Link
                  to="/contact"
                  className="text-[var(--color-accent-text)] hover:underline font-medium"
                >
                  Start an Enquiry
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--color-fg-subtle)] sm:max-lg:pr-20">
          <p suppressHydrationWarning>
            © {new Date().getFullYear()} {SITE_CONFIG.brand.bodyName}. Founded{' '}
            {SITE_CONFIG.origin.founded}.
          </p>
          <div className="sx-footer-legal flex flex-wrap items-center gap-5">
            <Link to="/privacy" className="hover:text-[var(--color-fg)] transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[var(--color-fg)] transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
