// All homepage content lives here. Edit this file to update the site.

export const profile = {
  name: 'Mpho Alphios Mofokeng',
  shortName: 'Mpho Mofokeng',
  nickname: 'Kahuna',
  role: 'Software Engineer & QA Elective Lead',
  location: 'Johannesburg, South Africa',
  availability: 'Open to software development, QA and freelance work',
  url: 'https://profile-seven-delta-33.vercel.app',
  email: 'alphios988@gmail.com',
  workEmail: 'mphomofokeng@wethinkcode.co.za',
  github: 'https://github.com/Kakapa98',
  linkedin: 'https://linkedin.com/in/mpho-mofokeng-9b3346237',
  summary:
    'I’m a software developer who builds web applications and APIs with Python, Java, C#, TypeScript and React, and tests them properly. At WeThinkCode_ I manage student performance and lead the Quality Assurance elective.',
}

export const highlights = [
  { value: 'Full stack', label: 'Python, Java, C#, TypeScript and React' },
  { value: 'QA Lead', label: 'Quality Assurance elective at WeThinkCode_' },
  { value: '2nd place', label: 'Energy Hackathon, Empire Partner Foundation, 2022' },
  { value: 'Since 2018', label: 'Tutoring and mentoring new programmers' },
]

export interface Project {
  name: string
  kind: string
  summary: string
  points: string[]
  stack: string[]
  live?: string
  code?: string
}

export const projects: Project[] = [
  {
    name: 'ScenSpark',
    kind: 'AI + Quality Assurance',
    summary: 'A test scenario management platform that uses the OpenAI API to draft scenarios for developers and testers.',
    points: ['AI-generated test scenarios', 'Role-based access', 'Advanced search'],
    stack: ['React', 'TypeScript', 'Node.js', 'Prisma', 'OpenAI API', 'JWT'],
    live: 'https://scenspark.netlify.app/',
  },
  {
    name: 'Petstore API Automation',
    kind: 'Test automation',
    summary: 'A behaviour-driven API test suite for the Swagger Petstore, written so that non-developers can read what is being verified.',
    points: ['Create, read, update and delete lifecycle', 'Positive and negative scenarios', 'Tagged runs, such as smoke and negative'],
    stack: ['Java', 'Cucumber', 'Rest Assured', 'JUnit 5', 'Maven'],
    code: 'https://github.com/Kakapa98/petstore-api-automation',
  },
  {
    name: 'Blocksole',
    kind: 'Blockchain',
    summary: 'A decentralised sneaker marketplace on Celo, designed to tackle counterfeits and cut out middleman fees.',
    points: ['Buy, sell and trade through smart contracts', 'Built with the Africa Blockchain Club community'],
    stack: ['Celo', 'Solidity', 'React', 'Web3.js', 'IPFS'],
    live: 'https://blocksole-react-app.vercel.app/',
  },
  {
    name: 'Garden of Kindness',
    kind: 'Full stack + security',
    summary: 'People plant kindness messages as flowers in a shared garden. The flower is public, the message is private.',
    points: ['Messages encrypted at rest with pgcrypto', 'Access tokens stored only as hashes', 'Rate limiting enforced in the database'],
    stack: ['React', 'TypeScript', 'Vite', 'Supabase', 'PostgreSQL'],
    code: 'https://github.com/Kakapa98/garden-of-kindness',
  },
  {
    name: 'Raven Vision Group',
    kind: 'Freelance client site',
    summary: 'A responsive website presenting a creative services business, with smooth motion and a focus on performance.',
    points: ['Delivered as a freelance project', 'Responsive across phone and desktop'],
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
    live: 'https://raven-vision-group.vercel.app/',
  },
  {
    name: 'Library System ORM',
    kind: 'Software design',
    summary: 'A custom object-relational mapper that runs library operations on top of SQLite.',
    points: ['Hand-built persistence layer', 'Data modelling and architecture practice'],
    stack: ['Python', 'SQLite', 'ORM'],
  },
]

export const services = [
  {
    title: 'Software development',
    body: 'Web applications and APIs from database to interface, written to be testable and maintainable.',
  },
  {
    title: 'Quality engineering',
    body: 'Test strategy, manual and automated testing, API validation and CI pipelines that catch problems before your users do.',
  },
  {
    title: 'Training and mentorship',
    body: 'Workshops, curriculum design, project reviews and one-to-one coaching for junior developers and testers.',
  },
  {
    title: 'Blockchain prototypes',
    body: 'Smart contract and DApp prototypes, plus plain-language sessions that help teams understand Web3.',
  },
]

export const experience = [
  {
    period: 'Now',
    title: 'Student Performance Manager & QA Elective Lead',
    org: 'WeThinkCode_',
    points: [
      'Oversee student progress across cohorts',
      'Design and lead the Quality Assurance elective',
      'Mentor on manual testing, automation and API validation',
    ],
  },
  {
    period: 'WeThinkCode_',
    title: 'Performance Team Administrator',
    org: 'WeThinkCode_',
    points: [
      'Built automation tools to generate reports',
      'Contributed to the development and maintenance of the learning management system',
      'Supported students through the ticketing system and team mailbox',
    ],
  },
  {
    period: '2022',
    title: 'Trainer and Mentor',
    org: 'WeThinkCode_',
    points: ['Ran Python workshops', 'Facilitated bootcamp exams', 'Mentored projects and reviewed presentations'],
  },
  {
    period: '2018 – 2020',
    title: 'Tutor',
    org: 'Maluti TVET College and Lere-La-Tshepe',
    points: ['Tutored mathematics', 'Tutored programming and system development in VB.NET'],
  },
]

export const education = [
  { period: '2021 – 2022', title: 'Software Engineering', org: 'WeThinkCode_' },
  { period: '2018 – 2020', title: 'IT and Computer Science', org: 'Maluti TVET College' },
]

export const awards = [
  { date: 'Dec 2022', title: 'MTN Business App of the Year', note: 'MTN Business App Academy' },
  { date: 'Oct 2022', title: 'MEDITECH Health Tech Hackathon', note: 'Participant, MEDITECH South Africa' },
  { date: 'Apr 2022', title: '2nd place, Energy Hackathon', note: 'Empire Partner Foundation' },
]

// From https://github.com/Kakapa98?tab=achievements
export const githubBadges = [
  { slug: 'pull-shark', name: 'Pull Shark', tier: 'x2', note: 'Opened pull requests that were merged' },
  { slug: 'pair-extraordinaire', name: 'Pair Extraordinaire', tier: '', note: 'Co-authored merged pull requests' },
  { slug: 'yolo', name: 'YOLO', tier: '', note: 'Merged a pull request without a review' },
]

export const toolbox = [
  { group: 'Testing', items: ['Playwright', 'Selenium', 'Pytest', 'JUnit', 'NUnit', 'Cucumber', 'Rest Assured', 'RestSharp', 'Postman'] },
  { group: 'Languages', items: ['Python', 'TypeScript', 'JavaScript', 'Java', 'C#', 'SQL', 'Solidity'] },
  { group: 'Web and APIs', items: ['React', 'Next.js', 'Node.js', 'Express', 'Flask', 'Spring Boot', '.NET', 'Tailwind CSS', 'Flutter'] },
  { group: 'Data and delivery', items: ['PostgreSQL', 'MySQL', 'SQLite', 'Prisma', 'Docker', 'GitHub Actions', 'Jenkins', 'AWS'] },
  { group: 'AI and Web3', items: ['OpenAI API', 'AI-assisted testing', 'Celo', 'Ethereum', 'Web3.js'] },
  { group: 'People', items: ['Leadership', 'Mentorship', 'Agile practices', 'Curriculum design', 'Community building'] },
]
