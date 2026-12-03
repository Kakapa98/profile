import { expect, test, type Page } from '@playwright/test'
import { githubBadges, profile, projects } from '../src/data/profile'
import { cvs } from '../src/data/cv'

// Supabase is simulated in the browser, so tests never read or write real data or accounts.

const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }
const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')

const samplePosts = [
  {
    id: '1', title: 'Regression testing that developers actually run in continuous integration', slug: 'regression',
    excerpt: 'Keeping a suite fast and trusted.', content: 'Text', author: 'Mpho', date: '2026-02-01', read_time: '3 min read',
    category: 'Quality Assurance', tags: ['testing'], published: true,
  },
  {
    id: '2', title: 'Smart contracts in plain language', slug: 'contracts', excerpt: 'What they do.', content: 'Text',
    author: 'Mpho', date: '2026-01-01', read_time: '2 min read', category: 'Blockchain', tags: ['web3'], published: true,
  },
]

const sampleMessage = {
  id: 'm1', name: 'Ann Recruiter', email: 'averyveryverylongaddress@extremelylongcompanyname.example.com', company: 'Example',
  topic: 'A job opportunity', message: `Role details: https://example.com/${'long-path-'.repeat(15)}`, created_at: '2026-03-01', is_read: false,
}

interface Options { posts?: object[]; postsStatus?: number; messages?: object[] }

async function mockSupabase(page: Page, { posts = [], postsStatus = 200, messages = [] }: Options = {}) {
  const calls: { method: string; url: string }[] = []
  const exp = Math.floor(Date.now() / 1000) + 3600
  const user = { id: 'u1', aud: 'authenticated', email: 'admin@example.com' }
  const session = (method: string) => ({
    access_token: `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ sub: 'u1', aal: 'aal1', exp, amr: [{ method, timestamp: exp - 3600 }] })}.c2ln`,
    refresh_token: 'r', token_type: 'bearer', expires_in: 3600, expires_at: exp, user,
  })

  await page.route(/\/(auth|rest)\/v1\//, async (route) => {
    const request = route.request()
    const url = request.url()
    calls.push({ method: request.method(), url })
    const reply = (json: unknown, status = 200) => route.fulfill({ status, headers: cors, json })

    if (url.includes('/blog_posts')) return reply(postsStatus === 200 ? posts : { message: 'down' }, postsStatus)
    if (url.includes('/contact_messages')) return reply(request.method() === 'GET' ? messages : [], request.method() === 'POST' ? 201 : 200)
    if (url.includes('/token')) {
      if (request.postDataJSON().password === 'wrong-password') return reply({ error: 'invalid_grant' }, 400)
      return reply(session('password'))
    }
    if (url.includes('/user')) return reply(user)
    return reply({})
  })
  return calls
}

async function submitLogin(page: Page, password = 'a-test-password') {
  await page.goto('/admin')
  await page.getByLabel('Email').fill('admin@example.com')
  await page.locator('#password').fill(password)
  await page.getByRole('button', { name: 'Login' }).click()
}

async function signIn(page: Page) {
  await submitLogin(page)
  await expect(page).toHaveURL(/\/admin\/dashboard/)
}

const sidewaysOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

async function expectFits(page: Page) {
  await expect.poll(() => sidewaysOverflow(page), { message: `${page.url()} scrolls sideways` }).toBeLessThanOrEqual(0)
}

const isPhone = (page: Page) => page.viewportSize()!.width < 768

test.beforeEach(async ({ page }) => {
  await mockSupabase(page)
})

test.describe('responsive layout', () => {
  for (const path of ['/', '/blog', '/admin', '/admin/forgot-password', '/admin/reset-password']) {
    test(`${path} fits the screen`, async ({ page }) => {
      await page.goto(path)
      await expect(page.getByRole('heading').first()).toBeVisible()
      await expectFits(page)
    })
  }

  test('blog with long titles fits the screen', async ({ page }) => {
    await mockSupabase(page, { posts: samplePosts })
    await page.goto('/blog')
    await expect(page.getByText('Showing 2 posts')).toBeVisible()
    await expectFits(page)
  })

  test('admin dashboard and inbox fit the screen', async ({ page }) => {
    await mockSupabase(page, { posts: samplePosts, messages: [sampleMessage] })
    await signIn(page)
    await expect(page.getByRole('heading', { name: 'Dashboard', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Logout' })).toBeInViewport()
    await expectFits(page)

    await page.getByRole('link', { name: 'Messages', exact: true }).click()
    await page.getByRole('button', { name: /Ann Recruiter/ }).click()
    await expect(page.getByRole('article', { name: 'Open message' })).toBeVisible()
    await expectFits(page)
  })

  // Extremes beyond the configured devices
  for (const [width, height] of [[280, 653], [844, 390], [1024, 768], [2560, 1440]]) {
    test(`home page fits at ${width}x${height}`, async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop', 'sets its own size, so once is enough')
      await page.setViewportSize({ width, height })
      await page.goto('/')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await expectFits(page)
    })
  }

  test('form fields are large enough to avoid zooming on phones', async ({ page }) => {
    test.skip(!isPhone(page), 'phones only')
    for (const path of ['/', '/blog', '/admin', '/admin/forgot-password']) {
      await page.goto(path)
      const fields = page.locator('input:visible, select:visible, textarea:visible')
      await expect(fields.first()).toBeVisible()
      const sizes = await fields.evaluateAll((els) => els.map((el) => parseFloat(getComputedStyle(el).fontSize)))
      expect(Math.min(...sizes), path).toBeGreaterThanOrEqual(16)
    }
  })

  test('the CV chooser stays inside the screen', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Download CV' }).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('button', { name: /^Software Development/ }).click()
    const box = (await dialog.boundingBox())!
    const screen = page.viewportSize()!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(screen.width)
    expect(box.height).toBeLessThanOrEqual(screen.height)
    await dialog.getByRole('link', { name: 'Download PDF' }).scrollIntoViewIfNeeded()
    await expect(dialog.getByRole('link', { name: 'Download PDF' })).toBeInViewport()
  })
})

test.describe('home page', () => {
  test('the on-page checks all pass in both themes', async ({ page }) => {
    await page.goto('/')
    const runner = page.getByTestId('test-runner')
    await expect(runner.getByRole('status')).toContainText('8 passed', { timeout: 15_000 })
    await expect(runner.locator('[data-status="fail"]')).toHaveCount(0)

    await page.getByRole('button', { name: 'Switch to light theme' }).click()
    await runner.getByRole('button', { name: 'Run again' }).click()
    await expect(runner.getByRole('status')).toContainText('8 passed', { timeout: 15_000 })
  })

  test('introduces a software developer who is open to work', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('I build software')
    await expect(page.getByText(profile.availability)).toBeVisible()
  })

  test('loads without browser errors', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto('/')
    await expect(page.getByTestId('test-runner').getByRole('status')).toContainText('passed')
    expect(errors).toEqual([])
  })

  test('shows every project with safe external links', async ({ page }) => {
    await page.goto('/')
    const work = page.locator('#work')
    await expect(work.locator('article')).toHaveCount(projects.length)
    for (const project of projects) await expect(work.getByRole('heading', { name: project.name })).toBeVisible()
    for (const link of await work.getByRole('link').all()) {
      await expect(link).toHaveAttribute('target', '_blank')
      await expect(link).toHaveAttribute('rel', /noopener/)
    }
  })

  test('every image loads', async ({ page }) => {
    await page.goto('/')
    for (const image of await page.locator('img:visible').all()) {
      await image.scrollIntoViewIfNeeded()
      await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0)
    }
  })

  test('GitHub achievements are shown', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#github').getByRole('link')).toHaveCount(githubBadges.length)
  })

  test('the chosen theme survives a reload', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Switch to light theme' }).click()
    await page.reload()
    await expect(page.locator('html')).not.toHaveClass(/dark/)
    await expect(page.getByRole('button', { name: 'Switch to dark theme' })).toBeVisible()
  })

  test('navigation reaches the work section', async ({ page }) => {
    await page.goto('/')
    if (isPhone(page)) {
      await page.getByRole('button', { name: 'Open menu' }).click()
      const menu = page.getByRole('navigation', { name: 'Mobile' })
      await menu.getByRole('link', { name: 'Work' }).click()
      await expect(menu).toBeHidden()
    } else {
      await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Work' }).click()
    }
    await expect(page).toHaveURL(/#work$/)
    await expect(page.locator('#work h2')).toBeInViewport()
  })
})

test.describe('CVs', () => {
  for (const cv of Object.values(cvs)) {
    test(`a visitor can choose and download the ${cv.label} CV`, async ({ page }) => {
      await page.goto('/')
      await page.getByRole('button', { name: 'Download CV' }).click()
      const dialog = page.getByRole('dialog')
      await expect(dialog).toContainText('Which role are you hiring for?')
      await dialog.getByRole('button', { name: new RegExp(`^${cv.label}`) }).click()
      await expect(dialog.getByRole('heading', { name: `${cv.label} CV` })).toBeVisible()
      for (const name of cv.projects) await expect(dialog.getByText(name, { exact: true })).toBeVisible()
      const download = page.waitForEvent('download')
      await dialog.getByRole('link', { name: 'Download PDF' }).click()
      expect((await download).suggestedFilename()).toBe(cv.file.slice(1))
    })

    test(`the ${cv.label} CV is a real PDF`, async ({ request }) => {
      const response = await request.get(cv.file)
      expect(response.headers()['content-type']).toContain('application/pdf')
      expect((await response.body()).subarray(0, 4).toString()).toBe('%PDF')
    })
  }

  test('the chooser can go back, and closes with Escape or the close button', async ({ page }) => {
    await page.goto('/')
    const open = page.getByRole('button', { name: 'Download CV' })
    const dialog = page.getByRole('dialog')
    await open.click()
    await dialog.getByRole('button', { name: /^Quality Assurance/ }).click()
    await dialog.getByRole('button', { name: 'Other role' }).click()
    await expect(dialog).toContainText('Which role are you hiring for?')
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await open.click()
    await dialog.getByRole('button', { name: 'Close' }).click()
    await expect(dialog).toBeHidden()
  })
})

test.describe('contact form', () => {
  const fill = async (page: Page, email = 'test@example.com') => {
    await page.getByLabel('Name', { exact: true }).fill('Test Person')
    await page.getByLabel('Email', { exact: true }).fill(email)
    await page.getByLabel('Message', { exact: true }).fill('We have a role you may like.')
  }
  const send = (page: Page) => page.getByRole('button', { name: 'Send message' }).click()
  const posted = (calls: { method: string; url: string }[]) => calls.filter((c) => c.method === 'POST' && c.url.includes('contact_messages'))

  test('saves the message', async ({ page }) => {
    await page.goto('/')
    await fill(page)
    await page.getByLabel('What is it about?').selectOption('A freelance project')
    const request = page.waitForRequest((r) => r.method() === 'POST' && r.url().includes('contact_messages'))
    await send(page)
    expect((await request).postDataJSON()).toMatchObject({ name: 'Test Person', email: 'test@example.com', topic: 'A freelance project' })
    await expect(page.getByText('Message sent.')).toBeVisible()
    await page.getByRole('button', { name: 'Send another' }).click()
    await expect(page.getByLabel('Message', { exact: true })).toBeEmpty()
  })

  test('offers email when it cannot save, and keeps what was typed', async ({ page }) => {
    await page.route('**/rest/v1/contact_messages*', (route) => route.fulfill({ status: 500, headers: cors, json: { message: 'down' } }))
    await page.goto('/')
    await fill(page)
    await send(page)
    await expect(page.getByRole('link', { name: 'Send it by email instead' })).toHaveAttribute('href', /^mailto:.*body=/)
    await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Test Person')
  })

  for (const [label, email] of [['an empty form', ''], ['a bad email address', 'not-an-email']]) {
    test(`does not send ${label}`, async ({ page }) => {
      const calls = await mockSupabase(page)
      await page.goto('/')
      if (email) await fill(page, email)
      await send(page)
      await expect(page.getByText('Message sent.')).toBeHidden()
      expect(posted(calls)).toHaveLength(0)
    })
  }

  test('silently drops bot submissions', async ({ page }) => {
    const calls = await mockSupabase(page)
    await page.goto('/')
    await fill(page)
    await page.locator('input[name="website"]').evaluate((el: HTMLInputElement) => { el.value = 'spam' })
    await send(page)
    await expect(page.getByText('Message sent.')).toBeVisible()
    expect(posted(calls)).toHaveLength(0)
  })
})

test.describe('blog', () => {
  test('search and category filters narrow the posts', async ({ page }) => {
    await mockSupabase(page, { posts: samplePosts })
    await page.goto('/blog')
    await expect(page.getByText('Showing 2 posts')).toBeVisible()
    await page.getByPlaceholder('Search posts...').fill('smart')
    await expect(page.getByText('Showing 1 post')).toBeVisible()
    await page.getByPlaceholder('Search posts...').fill('')
    await page.getByRole('button', { name: 'Quality Assurance' }).click()
    await expect(page.getByRole('heading', { name: samplePosts[0].title })).toBeVisible()
    await expect(page.getByRole('heading', { name: samplePosts[1].title })).toBeHidden()
    await page.getByRole('button', { name: 'Education' }).click()
    await page.getByRole('button', { name: 'Clear Filters' }).click()
    await expect(page.getByText('Showing 2 posts')).toBeVisible()
  })

  test('says so when there are no posts yet', async ({ page }) => {
    await page.goto('/blog')
    await expect(page.getByText('No posts yet')).toBeVisible()
  })

  test('says so when the database is down', async ({ page }) => {
    await mockSupabase(page, { postsStatus: 500 })
    await page.goto('/blog')
    await expect(page.getByText('temporarily unavailable')).toBeVisible()
  })
})

test.describe('admin security', () => {
  for (const path of ['/admin/dashboard', '/admin/messages']) {
    test(`${path} sends signed-out visitors to the login`, async ({ page }) => {
      await page.goto(path)
      await expect(page).toHaveURL(/\/admin$/)
    })
  }

  test('a wrong password is rejected', async ({ page }) => {
    await submitLogin(page, 'wrong-password')
    await expect(page.getByText('Incorrect email or password')).toBeVisible()
    await expect(page).toHaveURL(/\/admin$/)
  })

  test('email and password open the dashboard, and the password is not kept in the browser', async ({ page }) => {
    await signIn(page)
    const stored = await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie]))
    expect(stored).not.toContain('a-test-password')
  })

  test('logging out locks the dashboard again', async ({ page }) => {
    await signIn(page)
    await page.getByRole('button', { name: 'Logout' }).click()
    await expect(page).toHaveURL(/\/admin$/)
    await page.goto('/admin/dashboard')
    await expect(page).toHaveURL(/\/admin$/)
  })

  test('a password reset can be requested', async ({ page }) => {
    await page.goto('/admin')
    await page.getByRole('link', { name: 'Forgot password?' }).click()
    // The login page has an Email field too, so wait until it has been replaced.
    await expect(page.getByRole('heading', { name: 'Forgot password' })).toBeVisible()
    await page.getByLabel('Email').fill('admin@example.com')
    const request = page.waitForRequest((r) => r.method() === 'POST' && r.url().includes('/recover'))
    await page.getByRole('button', { name: 'Send reset link' }).click()
    expect(new URL((await request).url()).searchParams.get('redirect_to')).toMatch(/\/admin\/reset-password$/)
    await expect(page.getByRole('status')).toContainText('reset link is on its way')
  })

  test('an invalid reset link is rejected', async ({ page }) => {
    await page.goto('/admin/reset-password')
    await expect(page.getByRole('main').getByRole('alert')).toContainText('invalid or has expired')
  })

  test('the old unprotected API routes are gone', async ({ request }) => {
    for (const path of ['/api/blog', '/api/test-supabase']) expect((await request.get(path)).status()).toBe(404)
  })
})

test.describe('admin inbox', () => {
  const older = { ...sampleMessage, id: 'm2', name: 'Ben Client', email: 'ben@example.com', topic: 'A freelance project', message: 'We need a website next month.', is_read: true }
  const open = (page: Page) => page.getByRole('article', { name: 'Open message' })
  const row = (page: Page, name: string) => page.getByRole('region', { name: 'Inbox' }).getByRole('button', { name: new RegExp(name) })

  async function openInbox(page: Page, messages: object[] = [sampleMessage, older]) {
    const calls = await mockSupabase(page, { messages })
    await signIn(page)
    await page.goto('/admin/messages')
    return calls
  }

  test('the dashboard shows new messages, and clicking one opens it', async ({ page }) => {
    await mockSupabase(page, { messages: [sampleMessage, older] })
    await signIn(page)
    const summary = page.getByRole('region', { name: 'Inbox' })
    await expect(summary).toContainText('1 new')
    await summary.getByRole('link', { name: /Ben Client/ }).click()
    await expect(open(page)).toContainText('We need a website next month.')
  })

  test('opening a message shows it in full and marks it read', async ({ page }) => {
    await openInbox(page)
    await expect(page.getByText('2 received, 1 unread')).toBeVisible()
    const update = page.waitForRequest((r) => r.method() === 'PATCH' && r.url().includes('contact_messages'))
    await row(page, 'Ann Recruiter').click()
    expect((await update).postDataJSON()).toEqual({ is_read: true })
    await expect(open(page)).toContainText(sampleMessage.email)
    await expect(open(page)).toContainText(sampleMessage.message)
    await expect(open(page).getByRole('link', { name: 'Reply' })).toHaveAttribute('href', /^mailto:.*subject=/)
    await expect(page.getByText('2 received, 0 unread')).toBeVisible()
    await open(page).getByRole('button', { name: 'Mark unread' }).click()
    await expect(page.getByText('2 received, 1 unread')).toBeVisible()
  })

  test('messages can be searched and filtered to unread', async ({ page }) => {
    await openInbox(page)
    await page.getByLabel('Search messages').fill('website')
    await expect(row(page, 'Ben Client')).toBeVisible()
    await expect(row(page, 'Ann Recruiter')).toBeHidden()
    await page.getByLabel('Search messages').fill('')
    await page.getByRole('button', { name: /^Unread \(/ }).click()
    await expect(row(page, 'Ann Recruiter')).toBeVisible()
    await expect(row(page, 'Ben Client')).toBeHidden()
  })

  test('a message can be deleted', async ({ page }) => {
    await openInbox(page, [sampleMessage])
    await row(page, 'Ann Recruiter').click()
    page.on('dialog', (dialog) => dialog.accept())
    await open(page).getByRole('button', { name: 'Delete' }).click()
    await expect(page.getByText('No messages yet.')).toBeVisible()
  })

  test('says so when messages cannot be loaded', async ({ page }) => {
    await page.route('**/rest/v1/contact_messages*', (route) => route.fulfill({ status: 404, headers: cors, json: { message: 'missing' } }))
    await signIn(page)
    await expect(page.getByRole('region', { name: 'Inbox' })).toContainText('could not be loaded')
  })
})

test.describe('search and sharing', () => {
  test('has a title, description and structured data', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(new RegExp(profile.shortName))
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', profile.summary)
    const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)
    expect(data).toMatchObject({ '@type': 'Person', name: profile.name })
  })

  for (const [path, type] of [['/sitemap.xml', 'xml'], ['/robots.txt', 'text/plain'], ['/manifest.json', 'json'], ['/opengraph-image', 'image/png'], ['/icon.svg', 'image/svg']]) {
    test(`serves ${path}`, async ({ request }) => {
      const response = await request.get(path)
      expect(response.status()).toBe(200)
      expect(response.headers()['content-type']).toContain(type)
    })
  }

  test('sends security headers', async ({ request }) => {
    const headers = (await request.get('/')).headers()
    expect(headers['x-frame-options']).toBe('DENY')
    expect(headers['x-content-type-options']).toBe('nosniff')
  })

  test('unknown pages return 404', async ({ request }) => {
    expect((await request.get('/this-page-does-not-exist')).status()).toBe(404)
  })
})
