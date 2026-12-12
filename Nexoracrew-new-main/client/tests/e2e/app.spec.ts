import { expect, test } from '@playwright/test';

test.describe('SynergyX 2.0 E2E suite', () => {
  test('Navigates public routes cleanly with zero console errors and zero horizontal overflow', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message);
    });

    const routes = [
      '/',
      '/services',
      '/services/web-mobile-development',
      '/work',
      '/work/jj-canteen-portal',
      '/process',
      '/about',
      '/team',
      '/community',
      '/careers',
      '/tools',
      '/estimator',
      '/faq',
      '/contact',
      '/privacy',
      '/terms',
    ];

    for (const route of routes) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(route);
      await expect(page.locator('main')).toBeVisible();
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(hasOverflow, `Overflow on ${route} at 1440px`).toBe(false);
    }

    // Responsive check across required breakpoints on Home
    for (const width of [375, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(overflow, `Horizontal scroll at ${width}px`).toBe(false);
    }

    expect(consoleErrors).toEqual([]);
  });

  test('Contact form validates inline errors, handles failure, and succeeds cleanly', async ({
    page,
  }) => {
    await page.goto('/contact');

    // Empty submit triggers inline validation and focuses first invalid field
    await page.getByRole('button', { name: /Submit Project Enquiry/i }).click();
    await expect(page.getByText('Full name must be at least 2 characters')).toBeVisible();

    // Fill valid fields
    await page.getByLabel(/Full Name/i).fill('Ananya Dev');
    await page.getByLabel(/Email Address/i).fill('ananya@example.com');
    await page.getByLabel(/^Service/i).selectOption('Web & Mobile Development');
    await page.getByLabel(/Indicative Budget Band/i).selectOption('₹25,000 – ₹75,000 / $300–$900');
    await page.getByLabel(/Target Timeline/i).selectOption('1 – 2 months');
    await page
      .getByLabel(/Project Description/i)
      .fill('Building a student portal with automated scheduling and reporting.');

    // Simulate API failure first
    await page.route('**/api/enquiries', (route) =>
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Simulated server outage' }),
      })
    );
    await page.getByRole('button', { name: /Submit Project Enquiry/i }).click();
    await expect(page.getByText('Simulated server outage')).toBeVisible();

    // Remove mock and allow real server persistence
    await page.unroute('**/api/enquiries');
    await page.getByRole('button', { name: /Submit Project Enquiry/i }).click();
    await expect(page.getByText('Enquiry Received')).toBeVisible();
    await expect(page.getByText(/SYN-\d{8}-[A-F0-9]{6}/)).toBeVisible();
  });

  test('AI Consultant happy path with mocked API saves confirmed project brief', async ({ page }) => {
    await page.route('**/api/ai/chat', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          mode: 'gemini',
          reply: 'Here is your structured project brief. Confirm below to save it.',
          brief: {
            name: 'Vikram Rao',
            email: 'vikram@example.com',
            businessType: 'EdTech Startup',
            goal: 'Build an interactive quiz and mentorship dashboard.',
            recommendedService: 'Web & Mobile Development',
            budgetBand: '₹75,000 – ₹2,00,000 / $900–$2,400',
            timeline: '1 – 2 months',
            summary: 'Full-stack React and MongoDB mentorship platform.',
          },
        }),
      })
    );

    await page.goto('/');
    await page.getByRole('button', { name: /Open SynergyX AI Consultant/i }).click();
    await page.getByLabel(/Message SynergyX AI Consultant/i).fill('Help me scope an EdTech MVP');
    await page.getByRole('button', { name: /Send message/i }).click();

    await expect(page.getByText('Project Brief Ready for Review')).toBeVisible();
    await page.getByRole('button', { name: /Confirm & Save as Enquiry/i }).click();
    await expect(page.getByText(/Saved as enquiry SYN-\d{8}-[A-F0-9]{6}/)).toBeVisible();
  });

  test('Estimator computes range and attaches estimate to formal quotation enquiry', async ({
    page,
  }) => {
    await page.goto('/estimator');
    await expect(page.getByText('Indicative estimate, not a binding quotation.')).toBeVisible();
    await page.getByLabel('Authentication & Roles').check();
    await page.getByRole('button', { name: /Request Formal Quotation/i }).click();

    await expect(page).toHaveURL(/\/contact/);
    await expect(page.getByText('ATTACHED ESTIMATE')).toBeVisible();
  });

  test('Developer tools execute client-side checks cleanly', async ({ page }) => {
    await page.goto('/tools');
    await expect(page.getByAltText('Generated QR code preview')).toBeVisible();

    await page.getByRole('tab', { name: /Password Checker/i }).click();
    await page.getByLabel(/Test Password/i).fill('Syn3rgyX#2026!!');
    await expect(page.getByText('Very Strong')).toBeVisible();

    await page.getByRole('tab', { name: /JSON Formatter/i }).click();
    await page.getByLabel('RAW INPUT').fill('{"bad": }');
    await expect(page.getByText('Invalid JSON')).toBeVisible();

    await page.getByRole('tab', { name: /SEO HTML Audit/i }).click();
    await expect(page.getByText('On-Page HTML Score')).toBeVisible();
  });

  test('Admin login and enquiry status management flow', async ({ page }) => {
    // Submit an enquiry first so list is guaranteed non-empty
    const apiBase = process.env.E2E_API_URL || 'http://127.0.0.1:4299';
    await page.request.post(`${apiBase}/api/enquiries`, {
      data: {
        fullName: 'Rohan Mehta',
        email: 'rohan@example.com',
        service: 'AI Automation & Assistants',
        budgetBand: '₹25,000 – ₹75,000 / $300–$900',
        timeline: '1 – 2 months',
        projectDescription: 'Need an automated customer support workflow with Gemini.',
        preferredContact: 'Email',
      },
    });

    await page.goto('/admin/login');
    await page.getByLabel(/Admin Email/i).fill('admin@synergyx.test');
    await page.getByLabel(/Password/i).fill('SynergyXTestPass!2026');
    await page.getByRole('button', { name: /Sign In/i }).click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByText('Admin Dashboard')).toBeVisible();

    await page.getByRole('button', { name: /Rohan Mehta/i }).first().click();
    await page.getByLabel('Status', { exact: true }).selectOption('quoted');
    await expect(page.getByLabel('Status', { exact: true })).toHaveValue('quoted');
    await expect(page.locator('span', { hasText: /^quoted$/i }).first()).toBeVisible();
    await page.getByRole('button', { name: /Dismiss details drawer/i }).click();
    await page.getByLabel(/Search enquiries/i).fill('Rohan');
    await expect(page.getByText(/Rohan Mehta/).first()).toBeVisible();
  });

  test('Command palette, FAQ filter, and Guided Scope Wizard work end-to-end', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    // Command palette navigation
    await page.getByRole('button', { name: /Open quick navigation command palette/i }).click();
    await page.getByLabel(/Search quick navigation commands/i).fill('Frequently Asked Questions');
    await page.getByRole('button', { name: /Frequently Asked Questions/i }).click();
    await expect(page).toHaveURL(/\/faq$/);
    await expect(page.getByText(/Questions we hear before every build/i)).toBeVisible();

    // Guided 4-Step Scope Wizard
    await page.goto('/contact?mode=wizard');
    await page.getByRole('button', { name: /Web & Mobile Development/i }).click();
    await page.getByRole('button', { name: /Continue/i }).click();

    await page.getByRole('button', { name: /Web Application/i }).click();
    await page.getByRole('button', { name: /Basic login only/i }).click();
    await page.getByRole('button', { name: /Partially ready/i }).click();
    await page.getByRole('button', { name: /Continue/i }).click();

    await page.getByRole('button', { name: /₹25,000 – ₹75,000/i }).click();
    await page.getByRole('button', { name: /1 – 2 months/i }).click();
    await page.getByRole('button', { name: /Continue/i }).click();

    await page.getByLabel(/Full Name/i).fill('Karthik R');
    await page.getByLabel(/Email Address/i).fill('karthik@example.com');
    await page.getByRole('button', { name: /Submit Guided Brief/i }).click();

    await expect(page.getByText('Enquiry Received')).toBeVisible();
    await expect(page.getByText(/SYN-\d{8}-[A-F0-9]{6}/)).toBeVisible();
  });

  test('Dual-theme toggle switches between Light Editorial and Engineered Dark, persists on reload, and preserves a11y structure', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    // Light Editorial default
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('.skip-link')).toHaveAttribute('href', '#main-content');

    // Toggle to Engineered Dark
    await page.getByRole('button', { name: /Switch to engineered dark theme/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    const darkBg = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--color-bg').trim()
    );
    expect(darkBg.toLowerCase()).toBe('#0a0e17');

    // Reload and verify persistence without CSP or runtime errors
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    // Check dark mode routes have zero horizontal overflow
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(overflow, `Dark mode horizontal overflow at ${width}px`).toBe(false);
    }

    // Switch back to Light Editorial cleanly
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.getByRole('button', { name: /Switch to light editorial theme/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    expect(errors).toEqual([]);
  });
});
