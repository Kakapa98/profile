'use client'

import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { BlogPost } from '@/types/blog'
import Reveal from './home/Reveal'

export const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Johannesburg' })

export default function BlogCard({ post, index = 0 }: { post: BlogPost; index?: number }) {
  return (
    <Reveal delay={(index % 3) * 0.1} className="h-full">
      <Link href={`/blog/${post.slug}`} className="card group flex h-full flex-col p-6 transition hover:-translate-y-1 hover:border-accent">
        <div className="mb-4 flex items-center justify-between">
          <span className="eyebrow">{post.category}</span>
          <ArrowUpRight className="h-4 w-4 text-muted group-hover:text-accent" />
        </div>
        <h3 className="mb-3 line-clamp-2 font-display text-xl font-bold">{post.title}</h3>
        <p className="mb-5 line-clamp-3 text-muted">{post.excerpt}</p>
        <p className="mt-auto font-mono text-xs text-muted">{formatDate(post.date)} · {post.read_time}</p>
      </Link>
    </Reveal>
  )
}
