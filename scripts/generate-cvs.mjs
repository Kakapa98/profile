// Builds the CV PDFs in public/ from src/data. Run with: npm run cv (Node 23.6+).
import { chromium } from '@playwright/test'
import { profile, projects } from '../src/data/profile.ts'
import { cvs, cvShared } from '../src/data/cv.ts'

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const link = (url) => `<a href="${url}">${esc(url.replace(/^https:\/\/|\/$/g, ''))}</a>`
const list = (items) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`
const section = (title, body) => `<section><h2>${title}</h2>${body}</section>`

function render(cv) {
  const chosen = cv.projects.map((name) => {
    const project = projects.find((p) => p.name === name)
    if (!project) throw new Error(`Unknown project in CV: ${name}`)
    return project
  })

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(`${profile.name} - ${cv.label} CV`)}</title><style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font: 9.6pt/1.45 Arial, Helvetica, sans-serif; color: #1d2b28; }
    a { color: #28443f; text-decoration: none; }
    h1 { font-size: 22pt; color: #28443f; line-height: 1.15; }
    .headline { font-size: 11.5pt; font-weight: bold; margin-top: 2px; }
    .contact { margin-top: 5px; color: #4a5e59; }
    h2 { font-size: 9.5pt; text-transform: uppercase; letter-spacing: 1.2px; color: #28443f; border-bottom: 1.5px solid #28443f; padding-bottom: 2px; margin: 13px 0 7px; }
    h3 { font-size: 10pt; }
    ul { padding-left: 15px; }
    .item { margin-bottom: 7px; break-inside: avoid; }
    .row { display: flex; justify-content: space-between; gap: 12px; }
    .muted { color: #4a5e59; }
    h2, h3 { break-after: avoid; }
  </style></head><body>
    <h1>${esc(profile.name)}</h1>
    <p class="headline">${esc(cv.headline)}</p>
    <p class="contact">${esc(profile.location)} · ${esc(cvShared.phone)} · <a href="mailto:${profile.email}">${profile.email}</a></p>
    <p class="contact">${link(profile.github)} · ${link(profile.linkedin)} · ${link(profile.url)}</p>
    ${section('Profile', `<p>${esc(cv.summary)}</p>`)}
    ${section('Skills', cv.skills.map((s) => `<p><strong>${esc(s.group)}:</strong> ${esc(s.items.join(', '))}</p>`).join(''))}
    ${section('Experience', cv.experience.map((job) => `<div class="item"><div class="row"><h3>${esc(job.title)}</h3><span class="muted">${esc(job.period ?? '')}</span></div><p class="muted">${esc(job.org)}</p>${list(job.points)}</div>`).join(''))}
    ${section('Selected projects', chosen.map((p) => `<div class="item"><h3>${esc(p.name)}</h3><p>${esc(p.summary)}</p><p class="muted">${esc(p.stack.join(', '))}${p.live || p.code ? ` · ${link(p.live ?? p.code)}` : ''}</p></div>`).join(''))}
    ${section('Education', cvShared.education.map((e) => `<div class="row"><p><strong>${esc(e.title)}</strong>, ${esc(e.org)}</p><span class="muted">${esc(e.period)}</span></div>`).join(''))}
    ${section('Awards and events', list(cvShared.awards))}
    ${section('Certificates', `<p>${esc(cvShared.certificates.join(' · '))}</p>`)}
    ${section('Languages', `<p>${esc(cvShared.languages.join(' · '))}</p>`)}
  </body></html>`
}

const browser = await chromium.launch()
const page = await browser.newPage()
for (const cv of Object.values(cvs)) {
  await page.setContent(render(cv))
  await page.pdf({ path: `public${cv.file}`, format: 'A4', margin: { top: '14mm', bottom: '14mm', left: '15mm', right: '15mm' } })
  console.log(`wrote public${cv.file}`)
}
await browser.close()
