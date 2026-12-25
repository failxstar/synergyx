import { expect, test } from '@playwright/test';

test.describe('INSYRAA E2E Regression Suite', () => {
  test('Public routes navigate cleanly with zero console errors, zero horizontal overflow, single H1, and no JJCET/retired copy', async ({
    page,
  }) => {
    // This test visits every sitemap URL and reloads the homepage at five widths.
    test.slow();
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message);
    });

    const sitemap = await (await page.request.get('/sitemap.xml')).text();
    const publicRoutes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]));
    expect(new Set(publicRoutes.map((url) => url.pathname)).size).toBe(30);
    expect([...new Set(publicRoutes.map((url) => url.origin))]).toEqual(['https://insyraa.com']);

    await page.setViewportSize({ width: 1440, height: 900 });
    for (const url of publicRoutes) {
      const route = url.pathname;
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
      const initial = await response!.text();
      expect(initial).toContain('<h1');
      expect(initial).toContain(`rel="canonical" href="${url.href}"`);
      await expect(page.locator('[data-prerender]'), route).toHaveCount(0, { timeout: 10000 });
      await expect(page.locator('head title')).toHaveCount(1);
      await expect(page.locator('head meta[name="description"]')).toHaveCount(1);
      await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute('href', url.href);
      await expect(page.locator('head meta[property="og:url"]')).toHaveAttribute(
        'content',
        url.href
      );
      await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
      await expect(page.locator('main')).toBeVisible();
      await expect(page.locator('h1')).toHaveCount(1);

      const text = await page.locator('body').innerText();
      expect(text, `Found JJCET reference on ${route}`).not.toMatch(/jjcet|jj college/i);

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(hasOverflow, `Overflow on ${route} at 1440px`).toBe(false);
    }

    // Verify retired routes safely fall back to NotFound without dead or crashing screens
    for (const retiredRoute of [
      '/estimator',
      '/team',
      '/careers',
      '/careers/developer-intern',
      '/community',
      '/expertise',
    ]) {
      const response = await page.request.get(retiredRoute, { headers: { Accept: 'text/html' } });
      expect(response.status()).toBe(404);
      const html = await response.text();
      expect(html).toContain('This page does not exist.');
      expect(html).toContain('noindex');
    }

    // Responsive check across all required breakpoints on Home
    for (const width of [375, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(overflow, `Horizontal scroll at ${width}px`).toBe(false);
    }

    // Verify retired links do not exist in Navbar or Footer
    await expect(page.locator('header a[href="/estimator"]')).toHaveCount(0);
    await expect(page.locator('header a[href="/team"]')).toHaveCount(0);
    await expect(page.locator('header a[href="/careers"]')).toHaveCount(0);
    await expect(page.locator('header a[href="/community"]')).toHaveCount(0);
    await expect(page.locator('header a[href="/expertise"]')).toHaveCount(0);
    await expect(page.locator('footer a[href="/estimator"]')).toHaveCount(0);
    await expect(page.locator('footer a[href="/expertise"]')).toHaveCount(0);

    expect(consoleErrors).toEqual([]);
  });

  test('Homepage links are visible and FAQ answers match structured data without JavaScript', async ({
    browser,
    baseURL,
  }) => {
    const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
    try {
      await page.goto('/');
      await expect(page.locator('main #services a[href^="/services/"]:visible')).toHaveCount(8);
      await expect(page.locator('main #work a[href^="/work/"] h3:visible')).toHaveCount(9);
      await expect(page.locator('main #answers a[href="/faq"]')).toBeVisible();

      await page.goto('/faq');
      const schema = JSON.parse(
        (await page.locator('script[type="application/ld+json"]').textContent())!
      );
      const questions = schema['@graph'].find(
        (node: Record<string, unknown>) => node['@type'] === 'FAQPage'
      ).mainEntity;
      const answers = page.locator('[id^="faq-panel-"]:visible');
      await expect(answers).toHaveCount(questions.length);
      for (const [index, question] of questions.entries()) {
        await expect(answers.nth(index)).toHaveText(question.acceptedAnswer.text);
      }
    } finally {
      await page.close();
    }
  });

  test('Regional service pages link to supporting examples and back without JavaScript', async ({
    browser,
    baseURL,
  }) => {
    const page = await browser.newPage({
      baseURL,
      javaScriptEnabled: false,
      viewport: { width: 375, height: 812 },
    });
    try {
      await page.goto('/services');
      const services = await page
        .locator('main a[href^="/services/"]')
        .evaluateAll((links) => links.map((link) => link.getAttribute('href')!));
      expect(new Set(services).size).toBe(8);
      const studies = new Set<string>();
      for (const path of services) {
        await page.goto(path);
        const main = page.locator('main');
        await expect(main).toContainText('Tamil Nadu');
        const schema = JSON.parse(
          (await page.locator('script[type="application/ld+json"]').textContent())!
        );
        const service = schema['@graph'].find(
          (node: Record<string, unknown>) => node['@type'] === 'Service'
        );
        expect(service.areaServed).toMatchObject({
          name: 'Tamil Nadu',
          containedInPlace: { name: 'India' },
        });
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          375
        );
        const example = main.getByTestId('service-example').and(page.locator('[href^="/work/"]'));
        if (!(await example.count())) continue;
        await expect(example).toBeVisible();
        studies.add((await example.getAttribute('href'))!);
        await example.click();
        await expect(page.locator(`main a[href="${path}"]`)).toBeVisible();
      }
      expect(studies.size).toBe(3);
    } finally {
      await page.close();
    }
  });

  test('Search handles formats, phrases, synonyms and typos with keyboard navigation', async ({
    page,
  }) => {
    await page.goto('/about');
    await page.waitForFunction(() => !document.querySelector('[data-prerender]'));
    await page.keyboard.press('Control+KeyK');
    const input = page.getByLabel(/Search quick navigation commands/i);
    await expect(input).toBeFocused();
    await input.press('Shift+Tab');
    await expect(page.getByRole('dialog').getByRole('button').last()).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(input).toBeFocused();
    for (const [q, expected] of [
      ['INSYRAA', 'INSYRAA Home'],
      ['contact', 'Contact INSYRAA'],
      ['How can I secure a web API?', 'Security Engineering'],
      ['ＪＰＧ → ＰＮＧ', 'Image Compressor'],
      ['convert JPG to WebP', 'Image Compressor'],
      ['pdf to text', 'Document Converter'],
      ['make QR', 'QR Code Generator'],
      ['build business software', 'Web & Mobile Development'],
      ['create startup MVP', 'Web & Mobile Development'],
      ['secure api', 'Security Engineering'],
      ['website performance', 'SEO & Digital Growth'],
      ['image compresosr', 'Image Compressor'],
      ['artificial intelligence chatbot', 'AI Automation'],
      ['custom software development company in Tamilnadu', 'Web & Mobile Development'],
      ['AI chatbot Coimbatore', 'AI Automation'],
      ['தமிழ்நாடு மென்பொருள்', 'Web & Mobile Development'],
      ['செயற்கை நுண்ணறிவு தானியக்கம்', 'AI Automation'],
      ['technical SEO in Tamil Nadu', 'SEO & Digital Growth'],
      ['PNG to WEBP', 'Image Compressor'],
    ]) {
      await input.fill(q);
      await expect(
        page
          .getByRole('dialog')
          .locator('button')
          .filter({ has: page.locator('p') })
          .first(),
        q
      ).toContainText(expected);
    }
    await input.press('Enter');
    await expect(page).toHaveURL(/\/tools#image-converter$/);
    await expect(page.locator('#image-converter')).toBeInViewport();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/tools$/);
    await expect(page.locator('head title')).toHaveCount(1);
  });

  test('Mobile quick navigation is visible on phones and hidden on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');

    const desktopInterface = page.locator('[data-interface="desktop"]');
    const mobileInterface = page.locator('[data-interface="mobile"]');
    await expect(desktopInterface).toBeHidden();
    await expect(mobileInterface).toBeVisible();

    const mobileNavigation = page.getByRole('navigation', { name: 'Mobile quick navigation' });
    await expect(mobileNavigation).toBeVisible();
    await expect(mobileNavigation.getByRole('link', { name: 'Home' })).toBeVisible();
    await expect(mobileNavigation.getByRole('link', { name: 'Services' })).toBeVisible();
    await expect(mobileNavigation.getByRole('link', { name: 'Work' })).toBeVisible();
    await expect(mobileNavigation.getByRole('link', { name: 'Tools' })).toBeVisible();
    await expect(mobileNavigation.getByRole('link', { name: 'About' })).toHaveCount(0);
    await expect(mobileNavigation.getByRole('link', { name: 'Process' })).toHaveCount(0);
    await expect(mobileNavigation.getByRole('link', { name: 'Contact' })).toBeVisible();
    await mobileNavigation.getByRole('link', { name: 'Tools' }).click();
    await expect(page).toHaveURL(/\/tools$/);
    await expect(page.getByRole('heading', { name: /INSYRAA Browser Tools/i })).toBeVisible();

    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(desktopInterface).toBeVisible();
    await expect(mobileInterface).toBeHidden();
    await expect(mobileNavigation).toBeHidden();
  });

  test('Homepage content reveals use a subtle blur transition', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    await page.locator('#services').scrollIntoViewIfNeeded();

    const reveal = page.locator('.sx-reveal-motion').first();
    await expect(reveal).toBeVisible();
    const transitionProperty = await reveal.evaluate(
      (element) => getComputedStyle(element).transitionProperty
    );
    expect(transitionProperty).toContain('filter');
  });

  test('Project stages gain depth on hover', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/work');

    const stage = page.locator('.sx-stage').first();
    await expect(stage).toBeVisible();
    await stage.hover();

    const screen = stage.locator('.sx-stage-screen');
    await expect
      .poll(() => screen.evaluate((element) => getComputedStyle(element).transform))
      .not.toBe('none');
    expect(await screen.evaluate((element) => getComputedStyle(element).boxShadow)).not.toBe(
      'none'
    );
  });

  test('Primary CTAs use a restrained accent glow and disable it for reduced motion', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    const glowCtas = page.locator('a.sx-accent-glow');
    await expect(glowCtas).toHaveCount(2);

    const normalMotion = await glowCtas.first().evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        animationName: styles.animationName,
        filter: styles.filter,
      };
    });
    expect(normalMotion.animationName).toBe('sxAccentGlowPulse');
    expect(normalMotion.filter).not.toBe('none');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    const reducedMotion = await page
      .locator('a.sx-accent-glow')
      .first()
      .evaluate((element) => {
        const styles = getComputedStyle(element);
        return {
          animationName: styles.animationName,
          animationDuration: styles.animationDuration,
          filter: styles.filter,
        };
      });
    expect(reducedMotion.animationName).toBe('none');
    expect(reducedMotion.animationDuration).toBe('0s');
    expect(reducedMotion.filter).toBe('none');
  });

  test('AI Consultant renders streamed responses as they arrive', async ({ page }) => {
    await page.route('**/api/ai/chat/stream', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'text/event-stream',
        body: [
          'data: {"text":"Fast "}\n\n',
          'data: {"text":"response"}\n\n',
          'data: {"done":true,"reply":"Fast response"}\n\n',
        ].join(''),
      })
    );

    await page.goto('/');
    await page.getByRole('button', { name: /Open INSYRAA AI Consultant/i }).click();
    await page.getByLabel(/Message INSYRAA AI Consultant/i).fill('What services do you offer?');
    await page.getByRole('button', { name: /Send message/i }).click();

    await expect(page.getByText('Fast response')).toBeVisible();
  });

  test('AI Consultant handles keys, failures, retry, context and a new conversation', async ({
    page,
  }) => {
    const bodies: Array<{ message: string; history: Array<{ role: string; text: string }> }> = [];
    let mode: 'offline' | 'fail' | 'ok' | 'cut' = 'offline';
    await page.route('**/api/ai/chat/stream', (route) => {
      bodies.push(route.request().postDataJSON());
      if (mode === 'offline') return route.abort('internetdisconnected');
      if (mode === 'fail') {
        return route.fulfill({ status: 404, contentType: 'text/plain', body: 'Not found' });
      }
      return route.fulfill({
        status: 200,
        contentType: 'text/event-stream',
        body:
          mode === 'cut'
            ? 'data: {"text":"Half a"}\n\n'
            : 'data: {"done":true,"reply":"See **our work** at /work."}\n\n',
      });
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.getByRole('button', { name: /Open INSYRAA AI Consultant/i }).click();
    const box = page.getByLabel(/Message INSYRAA AI Consultant/i);
    const log = page.getByRole('log', { name: 'Conversation' });

    await box.press('Enter');
    await box.fill('line one');
    await box.press('Shift+Enter');
    await box.pressSequentially('line two');
    expect(bodies).toHaveLength(0);

    await box.press('Enter');
    await expect(log).toContainText('Connection failed');
    expect(bodies[0].message).toBe('line one\nline two');

    mode = 'fail';
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(log).toContainText('cannot be reached');

    mode = 'cut';
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(log).toContainText('cut off');

    mode = 'ok';
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(log.getByRole('link', { name: '/work' })).toBeVisible();
    await expect(log.locator('strong')).toHaveText('our work');
    expect(bodies.at(-1)!.history).toHaveLength(0);

    await box.fill('x'.repeat(2000));
    await expect(box).toHaveValue('x'.repeat(1500));
    await box.press('Enter');
    await expect.poll(() => bodies.length).toBe(5);
    expect(bodies[4].history.map((turn) => turn.role)).toEqual(['user', 'model']);

    await page.getByRole('button', { name: 'Start a new conversation' }).click();
    await expect(log).not.toContainText('line one');
    await page.getByRole('button', { name: /Minimize AI Consultant/i }).click();
    await expect(log).toBeHidden();
  });

  test('Global Search supports Ctrl+K, searches services and projects, and navigates cleanly', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/about');
    await expect(page.locator('h1')).toBeVisible();
    await page.locator('main').click();

    await page.keyboard.press('Control+KeyK');
    const searchInput = page.getByLabel(/Search quick navigation commands and technical topics/i);
    await expect(searchInput).toBeVisible();
    await expect(searchInput).toBeFocused();

    await searchInput.fill('AI Automation');
    await expect(page.getByText('MOD-02 — Grounded conversational assistants')).toBeVisible();
    await page.getByRole('button', { name: /AI Automation & Assistants/i }).click();

    await expect(page).toHaveURL(/\/services\/ai-automation$/);
    await expect(page.locator('h1')).toContainText('AI Automation & Assistants');

    // Re-open via search icon button and navigate to a replaced INSYRAA project case study
    await page.getByRole('button', { name: /Open quick navigation command palette/i }).click();
    await page
      .getByLabel(/Search quick navigation commands and technical topics/i)
      .fill('Discovery Brief Engine');
    await page.getByRole('button', { name: /INSYRAA AI Discovery & Brief Engine/i }).click();
    await expect(page).toHaveURL(/\/work\/ai-discovery-brief-engine$/);
    await expect(page.getByText('03 System Architecture')).toBeVisible();
  });

  test('Tools page renders three browser tools and exports QR codes as PNG and SVG', async ({
    page,
  }) => {
    await page.goto('/tools');
    await expect(
      page.getByRole('heading', { name: 'INSYRAA Browser Tools.', exact: true })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'INSYRAA QR Code Generator.', exact: true })
    ).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'QR Code Generator', exact: true })).toHaveCount(
      1
    );
    await expect(page.locator('h2.tools-section-heading')).toHaveCount(3);
    await expect(page.getByRole('tab', { name: /Password Checker/i })).toHaveCount(0);
    await expect(page.getByRole('tab', { name: /JSON Formatter/i })).toHaveCount(0);
    await expect(page.getByRole('tab', { name: /SEO HTML Audit/i })).toHaveCount(0);

    await expect(page.getByAltText('Generated QR code preview')).toBeVisible();

    const pngDownloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: /Download PNG/i }).click();
    const pngDownload = await pngDownloadPromise;
    expect(pngDownload.suggestedFilename()).toBe('insyraa-qr.png');

    const svgDownloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: /Download SVG/i }).click();
    const svgDownload = await svgDownloadPromise;
    expect(svgDownload.suggestedFilename()).toBe('insyraa-qr.svg');

    // Empty payload shows inline validation feedback
    await page.getByLabel(/Target URL or Text/i).fill('   ');
    await expect(
      page.getByText('Enter a URL or text payload to generate a QR code.')
    ).toBeVisible();
  });

  test('Sticky controls clear content at desktop and mobile sizes', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    const chatButton = page.getByRole('button', { name: /Open INSYRAA AI Consultant/i });
    const mobileNav = page.getByRole('navigation', { name: 'Mobile quick navigation' });
    await expect(chatButton).toBeVisible({ timeout: 5000 });
    await expect(mobileNav).toBeVisible();
    const mobileLayout = await page.evaluate(() => {
      const chat = document.querySelector<HTMLButtonElement>(
        'button[aria-label="Open INSYRAA AI Consultant"]'
      );
      const nav = document.querySelector<HTMLElement>('nav[aria-label="Mobile quick navigation"]');
      const chatRect = chat?.getBoundingClientRect();
      const navRect = nav?.getBoundingClientRect();
      return {
        chatBottom: chatRect?.bottom ?? 0,
        navTop: navRect?.top ?? 0,
      };
    });
    expect(mobileLayout.chatBottom).toBeLessThan(mobileLayout.navTop);

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.locator('#studio').evaluate((element) => element.scrollIntoView());
    await page.waitForTimeout(250);
    const desktopLayout = await page.evaluate(() => {
      const header = document.querySelector<HTMLElement>('header');
      const studio = document.querySelector<HTMLElement>('#studio');
      const headerRect = header?.getBoundingClientRect();
      const studioRect = studio?.getBoundingClientRect();
      return {
        headerBottom: headerRect?.bottom ?? 0,
        studioTop: studioRect?.top ?? 0,
      };
    });
    expect(desktopLayout.studioTop).toBeGreaterThanOrEqual(desktopLayout.headerBottom);
  });

  test('Image converter processes a local image and exposes download stats', async ({ page }) => {
    await page.goto('/tools');

    await page.locator('input[type="file"]#image-file').setInputFiles({
      name: 'sample.png',
      mimeType: 'image/png',
      buffer: Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
        'base64'
      ),
    });

    await expect(page.getByText('Image ready for conversion')).toBeVisible();
    await expect(page.getByText(/Original size/i)).toBeVisible();
    await expect(page.getByText(/Converted size/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /Download Image/i })).toBeEnabled();
  });

  test('Document converter converts a local text document to PDF', async ({ page }) => {
    await page.goto('/tools');

    await page.locator('input[type="file"]#document-file').setInputFiles({
      name: 'project-notes.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('A private browser-local document conversion test.'),
    });

    await expect(page.getByText('Document ready for conversion')).toBeVisible();
    await expect(
      page.locator('h2.tools-section-heading').filter({ hasText: 'PDF & Document Converter' })
    ).toBeVisible();
    await page.getByLabel(/Document output format/i).selectOption('pdf');
    await expect(page.getByRole('button', { name: /Download Document/i })).toBeEnabled();

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: /Download Document/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('project-notes-converted.pdf');
  });

  test('Contact form validates inline errors, handles failure, and succeeds independently without estimate data', async ({
    page,
  }) => {
    await page.goto('/contact');

    await page.getByRole('button', { name: /Submit Project Enquiry/i }).click();
    await expect(page.getByText('Full name must be at least 2 characters')).toBeVisible();

    await page.getByLabel(/Full Name/i).fill('Ananya Dev');
    await page.getByLabel(/Email Address/i).fill('ananya@example.com');
    await page.getByLabel(/^Service/i).selectOption('Web & Mobile Development');
    await page.getByLabel(/Indicative Budget Band/i).selectOption('₹25,000 – ₹75,000 / $300–$900');
    await page.getByLabel(/Target Timeline/i).selectOption('1 – 2 months');
    await page
      .getByLabel(/Project Description/i)
      .fill('Building a full-stack operations portal with automated scheduling and reporting.');

    await page.route('**/api/enquiries', (route) =>
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Simulated server outage' }),
      })
    );
    await page.getByRole('button', { name: /Submit Project Enquiry/i }).click();
    await expect(page.getByText('Simulated server outage')).toBeVisible();

    await page.unroute('**/api/enquiries');
    await page.getByRole('button', { name: /Submit Project Enquiry/i }).click();
    await expect(page.getByText('Enquiry Received')).toBeVisible();
    await expect(page.getByText(/SYN-\d{8}-[A-F0-9]{6}/)).toBeVisible();
  });

  test('Guided Scope Wizard and mocked AI Consultant save enquiries cleanly', async ({ page }) => {
    await page.route('**/api/ai/chat/stream', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          mode: 'gemini',
          reply: 'Here is your structured project brief. Confirm below to save it.',
          brief: {
            name: 'Vikram Rao',
            email: 'vikram@example.com',
            businessType: 'EdTech Product Team',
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
    await page.getByRole('button', { name: /Open INSYRAA AI Consultant/i }).click();
    await page.getByLabel(/Message INSYRAA AI Consultant/i).fill('Help me scope an EdTech MVP');
    await page.getByRole('button', { name: /Send message/i }).click();

    await expect(page.getByText('Project Brief Ready for Review')).toBeVisible();
    await page.getByRole('button', { name: /Confirm & Save as Enquiry/i }).click();
    await expect(page.getByText(/Saved as enquiry SYN-\d{8}-[A-F0-9]{6}/)).toBeVisible();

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

  test('Admin login, Admin Dashboard (without Estimator Pricing tab), and Portal Login remain intact', async ({
    page,
  }) => {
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
    await expect(page.getByRole('button', { name: 'Pricing Config' })).toHaveCount(0);

    await page
      .getByRole('button', { name: /Rohan Mehta/i })
      .first()
      .click();
    await page.getByLabel('Status', { exact: true }).selectOption('quoted');
    await expect(page.getByLabel('Status', { exact: true })).toHaveValue('quoted');
    await page.getByRole('button', { name: /Dismiss details drawer/i }).click();
    await page.getByLabel(/Search enquiries/i).fill('Rohan');
    await expect(page.getByText(/Rohan Mehta/).first()).toBeVisible();

    await page.goto('/portal/login');
    await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible();
    await expect(page.getByRole('navigation')).toHaveCount(0);

    const email = page.getByLabel(/Client Email/i);
    const password = page
      .getByRole('textbox', { name: /Password/i })
      .or(page.locator('#portal-password'));
    const submit = page.getByRole('button', { name: 'Sign In to Portal' });

    await submit.click();
    await expect(page.getByText('Valid email is required')).toBeVisible();
    await expect(email).toBeFocused();

    await email.fill('admin@synergyx.test');
    await password.fill('wrong-password-value');
    await page.getByRole('button', { name: 'Show password' }).click();
    await expect(password).toHaveAttribute('type', 'text');
    await submit.click();
    await expect(page.getByRole('alert')).toContainText('Invalid email or password.');
    await expect(page).toHaveURL(/\/portal\/login$/);

    await password.fill('SynergyXTestPass!2026');
    await submit.click();
    await expect(page).toHaveURL(/\/portal$/);
    await expect(page.getByRole('heading', { name: 'Client Project Workspace' })).toBeVisible();
  });

  test('Dual-theme toggle switches between Light Editorial and Engineered Dark cleanly', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.addInitScript(() => {
      if (!window.sessionStorage.getItem('__theme-test-initialized')) {
        window.localStorage.removeItem('insyraa-theme');
        window.localStorage.removeItem('synergyx-theme');
        window.sessionStorage.setItem('__theme-test-initialized', 'true');
      }
    });
    await page.goto('/');

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('.skip-link')).toHaveAttribute('href', '#main-content');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#f8f5ee');

    await page.getByRole('button', { name: /Switch to engineered dark theme/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#171813');
    await expect(page.evaluate(() => window.localStorage.getItem('insyraa-theme'))).resolves.toBe(
      'dark'
    );

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.evaluate(() => window.localStorage.removeItem('insyraa-theme'));
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    const defaultBg = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--color-bg').trim()
    );
    expect(defaultBg.toLowerCase()).toBe('#f8f5ee');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('Homepage featured work, project pages, FAQ accordion, services, and reduced-motion mode work cleanly', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    await page.waitForFunction(() => !document.querySelector('[data-prerender]'));
    await expect(page.locator('#hero-story-stage')).toBeVisible();
    await expect(page.locator('#studio')).toHaveCount(1);

    // Featured work opens a project; the rest stay listed by trade
    const work = page.locator('#work');
    await expect(work.getByRole('heading', { name: /Celebration energy/ })).toBeVisible();
    await expect(work.getByRole('link', { name: /Photography/ })).toHaveAttribute(
      'href',
      '/work/avis-studio'
    );

    // FAQ accordion expands second item cleanly
    const faqTrigger = page.getByRole('button', {
      name: /How does project scoping and proposal review work\?/i,
    });
    await expect(faqTrigger).toHaveAttribute('aria-expanded', 'false');
    await faqTrigger.click();
    await expect(faqTrigger).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByText(/Guided 4-Step Scope Wizard on \/contact/i)).toBeVisible();

    // All nine projects load their screenshots and link to the live site
    await page.goto('/work');
    await expect(page.locator('main article')).toHaveCount(9);
    await expect(page.locator('main article a[target="_blank"]')).toHaveCount(9);
    await page.getByRole('button', { name: 'Food & hospitality' }).click();
    await expect(page.locator('main article')).toHaveCount(2);
    await page.getByRole('link', { name: 'View the Brew Bliss case study' }).click();
    await expect(page).toHaveURL(/\/work\/brew-bliss$/);
    await expect(page.getByText(/demo build/i).first()).toBeVisible();
    await expect
      .poll(() =>
        page
          .locator('main img[src^="/work/brew-bliss"]')
          .first()
          .evaluate((img: HTMLImageElement) => img.naturalWidth)
      )
      .toBeGreaterThan(0);
    await page.getByRole('link', { name: 'Discuss your website' }).click();
    await expect(page.locator('#contact-projectDescription')).toHaveValue(
      "I'd like a website like Brew Bliss. "
    );

    // Verify reduced-motion mode keeps content accessible and interactive
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    await expect(page.locator('h1')).toBeVisible();

    // Every service explains itself and leads to an enquiry
    await page.goto('/services');
    await expect(page.locator('main section[id] h2')).toHaveCount(8);
    await page.locator('#ai-automation').getByRole('link', { name: 'Discuss this' }).click();
    await expect(page).toHaveURL(/\/contact\?service=/);

    await page.goto('/about');
    await expect(page.getByRole('heading', { name: /Why INSYRAA Exists/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Core Areas of Focus/i })).toBeVisible();
    await expect(page.getByText('Founder Profile')).toHaveCount(0);
  });
});
