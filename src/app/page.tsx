import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Github, Linkedin, MapPin } from 'lucide-react'
import SiteHeader from '@/components/SiteHeader'
import BlogCard from '@/components/BlogCard'
import CvPicker from '@/components/home/CvPicker'
import ContactForm from '@/components/home/ContactForm'
import Reveal from '@/components/home/Reveal'
import TestRunner from '@/components/home/TestRunner'
import { awards, education, experience, githubBadges, highlights, profile, projects, services, toolbox } from '@/data/profile'
import { getAllPosts } from '@/lib/supabase-blog'

export const revalidate = 300

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <Reveal className="mb-12 max-w-2xl">
      <p className="eyebrow mb-3">{eyebrow}</p>
      <h2 className="heading">{title}</h2>
    </Reveal>
  )
}

const external = { target: '_blank', rel: 'noopener noreferrer' }

export default async function Home() {
  const { data } = await getAllPosts(false)
  const posts = (data ?? []).slice(0, 3)

  return (
    <>
      <SiteHeader />
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden pb-20 pt-28 sm:pt-36">
          <div aria-hidden className="grid-bg pointer-events-none absolute inset-0" />
          <div className="wrap relative grid items-center gap-12 lg:grid-cols-[1.25fr_1fr]">
            <div className="rise">
              <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-xs sm:text-sm">
                <span className="h-2 w-2 shrink-0 rounded-full bg-accent" />
                {profile.availability}
              </p>
              <h1 className="font-display text-[2.6rem] font-bold leading-[1.05] tracking-tight text-balance min-[400px]:text-5xl sm:text-7xl lg:text-6xl xl:text-7xl">
                I build software, then <span className="text-accent">prove</span> it works.
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
                Hi, <strong className="text-ink">{profile.name}</strong> ({profile.nickname}) here. {profile.summary}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#work" className="btn-primary">See my work <ArrowRight className="h-4 w-4" /></a>
                <CvPicker className="btn-ghost" />
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-5 text-sm text-muted">
                <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4" /> {profile.location}</span>
                <a href={profile.github} {...external} className="inline-flex items-center gap-2 hover:text-ink"><Github className="h-4 w-4" /> GitHub</a>
                <a href={profile.linkedin} {...external} className="inline-flex items-center gap-2 hover:text-ink"><Linkedin className="h-4 w-4" /> LinkedIn</a>
              </div>
            </div>

            <div className="rise relative mx-auto w-full max-w-sm lg:max-w-none" style={{ animationDelay: '150ms' }}>
              <div aria-hidden className="absolute -inset-3 -rotate-3 rounded-[2rem] bg-accent" />
              <Image
                src="/images/hero.jpg"
                alt={`Portrait of ${profile.name}`}
                width={1200}
                height={1798}
                priority
                sizes="(min-width: 1024px) 440px, 384px"
                className="relative aspect-[4/5] w-full rounded-3xl object-cover object-top"
              />
            </div>
          </div>
        </section>

        {/* Highlights */}
        <section aria-label="Highlights" className="border-y border-line bg-surface">
          <dl className="wrap grid grid-cols-2 gap-8 py-10 lg:grid-cols-4">
            {highlights.map((h) => (
              <div key={h.value} className="flex flex-col">
                <dt className="order-2 mt-1 text-sm text-muted">{h.label}</dt>
                <dd className="font-display text-2xl font-bold text-accent sm:text-3xl">{h.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Live tests */}
        <section id="proof" className="wrap grid grid-cols-1 items-center gap-12 py-24 lg:grid-cols-2 [&>*]:min-w-0">
          <Reveal>
            <p className="eyebrow mb-3">Don&apos;t take my word for it</p>
            <h2 className="heading">This portfolio tests itself.</h2>
            <p className="mt-5 max-w-md leading-8 text-muted">
              Quality is my job, so this page holds itself to it. These checks run for real, right now, on your
              device. If one fails, you will see it fail.
            </p>
          </Reveal>
          <Reveal delay={0.1}><TestRunner /></Reveal>
        </section>

        {/* Work */}
        <section id="work" className="wrap py-24">
          <SectionTitle eyebrow="Selected work" title="Things I've built and broken on purpose." />
          <div className="grid gap-6 md:grid-cols-2">
            {projects.map((p, i) => (
              <Reveal key={p.name} delay={(i % 2) * 0.1} className="h-full">
                <article className="card flex h-full flex-col p-7 transition hover:-translate-y-1 hover:border-accent">
                  <p className="eyebrow mb-4">{p.kind}</p>
                  <h3 className="font-display text-2xl font-bold">{p.name}</h3>
                  <p className="mt-3 leading-7 text-muted">{p.summary}</p>
                  <ul className="mt-4 space-y-1.5 text-sm">
                    {p.points.map((point) => (
                      <li key={point} className="flex gap-3"><span aria-hidden className="text-accent">→</span>{point}</li>
                    ))}
                  </ul>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {p.stack.map((s) => <li key={s} className="chip">{s}</li>)}
                  </ul>
                  {(p.live || p.code) && (
                    <div className="mt-auto flex gap-6 pt-6 text-sm font-semibold">
                      {p.live && <a href={p.live} {...external} aria-label={`${p.name} live site`} className="inline-flex items-center gap-1 text-accent hover:underline">Live site <ArrowUpRight className="h-4 w-4" /></a>}
                      {p.code && <a href={p.code} {...external} aria-label={`${p.name} source code`} className="inline-flex items-center gap-1 text-accent hover:underline">Source code <Github className="h-4 w-4" /></a>}
                    </div>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Services */}
        <section id="services" className="border-y border-line bg-surface py-24">
          <div className="wrap">
            <SectionTitle eyebrow="How I can help" title="Hire me for any of these." />
            <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
              {services.map((s, i) => (
                <div key={s.title} className="bg-bg p-8">
                  <p className="font-mono text-sm text-accent">0{i + 1}</p>
                  <h3 className="mt-3 font-display text-xl font-bold">{s.title}</h3>
                  <p className="mt-3 leading-7 text-muted">{s.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Experience */}
        <section id="experience" className="wrap grid gap-16 py-24 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <SectionTitle eyebrow="Experience" title="Where I've done it." />
            <ol className="space-y-10 border-l border-line pl-7">
              {experience.map((job) => (
                <li key={job.title} className="relative">
                  <span aria-hidden className="absolute -left-[33.5px] top-1.5 h-3 w-3 rounded-full bg-accent" />
                  <p className="font-mono text-xs text-muted">{job.period}</p>
                  <h3 className="mt-1 font-display text-xl font-bold">{job.title}</h3>
                  <p className="text-sm text-accent">{job.org}</p>
                  <ul className="mt-3 space-y-1 text-muted">
                    {job.points.map((point) => <li key={point}>{point}</li>)}
                  </ul>
                </li>
              ))}
            </ol>
          </div>

          <div className="mx-auto w-full max-w-md space-y-6 lg:max-w-none">
            <Image src="/images/about.jpg" alt={`${profile.shortName} seated in a studio`} width={1200} height={1798} sizes="(min-width: 1024px) 420px, 100vw" className="aspect-[4/5] w-full rounded-3xl object-cover" />
            <div className="card p-6">
              <h3 className="eyebrow mb-4">Education</h3>
              <ul className="space-y-3">
                {education.map((e) => (
                  <li key={e.title}><p className="font-semibold">{e.title}</p><p className="text-sm text-muted">{e.org}, {e.period}</p></li>
                ))}
              </ul>
            </div>
            <div className="card p-6">
              <h3 className="eyebrow mb-4">Awards and events</h3>
              <ul className="space-y-3">
                {awards.map((a) => (
                  <li key={a.title}><p className="font-semibold">{a.title}</p><p className="text-sm text-muted">{a.note}, {a.date}</p></li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Toolbox */}
        <section id="toolbox" className="wrap pb-24">
          <SectionTitle eyebrow="Toolbox" title="What I work with." />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {toolbox.map((t) => (
              <div key={t.group} className="card p-6">
                <h3 className="mb-4 font-display text-lg font-bold">{t.group}</h3>
                <ul className="flex flex-wrap gap-2">
                  {t.items.map((item) => <li key={item} className="chip">{item}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* GitHub achievements */}
        <section id="github" className="wrap pb-24">
          <SectionTitle eyebrow="On GitHub" title="Achievements." />
          <ul className="grid gap-6 sm:grid-cols-3">
            {githubBadges.map((badge) => (
              <li key={badge.slug}>
                <a href={`${profile.github}?achievement=${badge.slug}&tab=achievements`} {...external} className="card flex h-full flex-col items-center p-6 text-center transition hover:-translate-y-1 hover:border-accent">
                  <Image src={`/badges/${badge.slug}.png`} alt="" width={96} height={96} />
                  <span className="mt-4 font-display text-lg font-bold">
                    {badge.name}{badge.tier && <span className="ml-2 text-sm text-accent">{badge.tier}</span>}
                  </span>
                  <span className="mt-1 text-sm text-muted">{badge.note}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* Writing */}
        {posts.length > 0 && (
          <section id="writing" className="wrap pb-24">
            <SectionTitle eyebrow="Writing" title="Latest notes." />
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post, index) => <BlogCard key={post.id} post={post} index={index} />)}
            </div>
            <Link href="/blog" className="btn-ghost mt-8">All posts <ArrowRight className="h-4 w-4" /></Link>
          </section>
        )}

        {/* Contact */}
        <section id="contact" className="wrap pb-24">
          <div className="grid overflow-hidden rounded-3xl bg-accent text-accent-ink lg:grid-cols-[1.7fr_1fr]">
            <div className="p-5 sm:p-12">
              <h2 className="heading">Need someone who cares if it actually works?</h2>
              <p className="mb-8 mt-5 max-w-lg leading-8">
                Tell me about the role or project and I&apos;ll get back to you.
              </p>
              <ContactForm />
            </div>
            <div className="relative hidden min-h-[360px] lg:block">
              <Image src="/images/contact.jpg" alt={`${profile.shortName} smiling`} fill sizes="400px" className="object-cover object-top" />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line py-8">
        <div className="wrap flex flex-wrap justify-between gap-4 text-sm text-muted">
          <p>© {new Date().getFullYear()} {profile.name}</p>
          <div className="flex gap-6">
            <a href={profile.github} {...external} className="hover:text-ink">GitHub</a>
            <a href={profile.linkedin} {...external} className="hover:text-ink">LinkedIn</a>
            <a href={`mailto:${profile.workEmail}`} className="hover:text-ink">Work email</a>
          </div>
        </div>
      </footer>
    </>
  )
}
