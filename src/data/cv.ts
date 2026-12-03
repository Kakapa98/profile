// Content for the two role-specific CVs. After editing, run: npm run cv

export type CvRole = 'qa' | 'dev'

export interface CvVariant {
  label: string
  pitch: string
  file: string
  headline: string
  summary: string
  strengths: string[]
  skills: { group: string; items: string[] }[]
  experience: { title: string; org: string; period?: string; points: string[] }[]
  projects: string[] // names from `projects` in profile.ts, in display order
}

export const cvShared = {
  phone: '+27 70 373 2188',
  education: [
    { title: 'Software Engineering', org: 'WeThinkCode_', period: '2021 – 2022' },
    { title: 'IT and Computer Science', org: 'Maluti TVET College', period: '2018 – 2020' },
    { title: 'Matric', org: 'Nthabiseng Secondary School', period: '2013 – 2015' },
  ],
  awards: [
    'MTN Business App of the Year, MTN Business App Academy (Dec 2022)',
    'MEDITECH Health Tech Hackathon, participant (Oct 2022)',
    '2nd place, Energy Hackathon, Empire Partner Foundation (Apr 2022)',
  ],
  certificates: ['Java (Sololearn)', 'Python (HackerRank)', 'SQL (Sololearn)', 'Introduction to Flutter (Simplilearn)'],
  languages: ['English', 'South Sotho', 'isiZulu'],
}

export const cvs: Record<CvRole, CvVariant> = {
  qa: {
    label: 'Quality Assurance',
    pitch: 'Testing, automation and QA leadership',
    file: '/Mpho-Mofokeng-QA-CV.pdf',
    headline: 'QA Elective Lead | Quality Assurance & Test Automation',
    summary:
      'Quality-focused technologist with a software engineering background, leading the Quality Assurance elective at WeThinkCode_. Mentors people in manual testing, automation and API validation, and builds software as well as testing it.',
    strengths: ['Manual and automated testing', 'API testing and validation', 'Behaviour-driven test design', 'QA curriculum and mentorship'],
    skills: [
      { group: 'Test automation', items: ['Playwright', 'Selenium', 'Cucumber', 'Rest Assured', 'RestSharp', 'Pytest', 'JUnit', 'NUnit'] },
      { group: 'API and process', items: ['Postman', 'REST APIs', 'SDLC', 'Agile practices', 'CI/CD'] },
      { group: 'Languages', items: ['Java', 'C#', 'Python', 'TypeScript', 'JavaScript', 'SQL'] },
      { group: 'Delivery', items: ['Git', 'GitHub Actions', 'Jenkins', 'Docker'] },
    ],
    experience: [
      {
        title: 'Student Performance Manager & QA Elective Lead', org: 'WeThinkCode_, Johannesburg', period: 'Current',
        points: ['Design and lead the Quality Assurance elective', 'Mentor on manual testing, automation and API validation', 'Advocate for scalable testing systems and modern QA pipelines', 'Oversee student progress across cohorts'],
      },
      {
        title: 'Performance Team Administrator', org: 'WeThinkCode_, Johannesburg',
        points: ['Built automation tools to generate reports', 'Supported students through the ticketing system and team mailbox', 'Contributed to the development and maintenance of the learning management system'],
      },
      {
        title: 'Trainer and Mentor', org: 'WeThinkCode_, Johannesburg', period: '2022',
        points: ['Facilitated bootcamp exams', 'Mentored projects and reviewed presentations', 'Ran Python workshops'],
      },
      {
        title: 'Tutor', org: 'Maluti TVET College and Lere-La-Tshepe', period: '2018 – 2020',
        points: ['Tutored mathematics, programming and system development in VB.NET'],
      },
    ],
    projects: ['Petstore API Automation', 'ScenSpark', 'Garden of Kindness'],
  },
  dev: {
    label: 'Software Development',
    pitch: 'Full-stack applications, APIs and blockchain',
    file: '/Mpho-Mofokeng-Software-Developer-CV.pdf',
    headline: 'Software Engineer | Full-Stack Development',
    summary:
      'Software engineer with hands-on experience in Java, Python, C#, React and Flutter, across backend and frontend. Brings a quality assurance mindset from leading the QA elective at WeThinkCode_.',
    strengths: ['Web applications and REST APIs', 'Backend and frontend development', 'Database design', 'Testable, maintainable code'],
    skills: [
      { group: 'Languages', items: ['Java', 'Python', 'C#', 'TypeScript', 'JavaScript', 'SQL', 'Solidity'] },
      { group: 'Frameworks', items: ['React', 'Next.js', 'Node.js', 'Express', 'Spring Boot', 'Flask', '.NET', 'Flutter', 'Tailwind CSS'] },
      { group: 'Data', items: ['PostgreSQL', 'MySQL', 'SQLite', 'Prisma', 'Supabase'] },
      { group: 'Delivery and testing', items: ['Git', 'Docker', 'CI/CD', 'GitHub Actions', 'Playwright', 'JUnit', 'Pytest'] },
    ],
    experience: [
      {
        title: 'Student Performance Manager & QA Elective Lead', org: 'WeThinkCode_, Johannesburg', period: 'Current',
        points: ['Oversee student progress across cohorts', 'Design and lead the Quality Assurance elective', 'Mentor on automation and API validation'],
      },
      {
        title: 'Performance Team Administrator', org: 'WeThinkCode_, Johannesburg',
        points: ['Contributed to the development and maintenance of the learning management system', 'Built automation tools to generate reports', 'Helped students with GitLab, GitHub and project submissions'],
      },
      {
        title: 'Trainer and Mentor', org: 'WeThinkCode_, Johannesburg', period: '2022',
        points: ['Ran Python workshops', 'Mentored projects and reviewed presentations'],
      },
      {
        title: 'Tutor', org: 'Maluti TVET College and Lere-La-Tshepe', period: '2018 – 2020',
        points: ['Tutored programming and system development in VB.NET, and mathematics'],
      },
    ],
    projects: ['ScenSpark', 'Blocksole', 'Garden of Kindness', 'Raven Vision Group', 'Library System ORM'],
  },
}
