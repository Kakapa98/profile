'use client'

import { motion } from 'framer-motion'
import { Calendar, Clock, Tag, ArrowLeft, Share2 } from 'lucide-react'
import Link from 'next/link'
import { BlogPost } from '@/types/blog'
import SiteHeader from '@/components/SiteHeader'

interface BlogPostClientProps {
  post: BlogPost
}

export default function BlogPostClient({ post }: BlogPostClientProps) {
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: post.title,
          text: post.excerpt,
          url: window.location.href,
        })
      } catch (err) {
        console.log('Error sharing:', err)
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href)
      alert('Link copied to clipboard!')
    }
  }

  return (
    <main className="relative min-h-screen">
      <SiteHeader />
      {/* Header */}
      <article className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Back Button */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-accent hover:underline transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Blog
            </Link>
          </motion.div>

          {/* Category Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mb-6"
          >
            <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium border border-line text-accent">
              <Tag className="w-4 h-4 mr-2" />
              {post.category}
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-ink mb-6"
          >
            {post.title}
          </motion.h1>

          {/* Meta Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-wrap items-center gap-6 text-muted mb-8 pb-8 border-b border-line"
          >
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center text-accent-ink font-bold">
                {post.author.charAt(0)}
              </div>
              <span className="font-medium">{post.author}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <time dateTime={post.date}>
                {new Date(post.date).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </time>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>{post.read_time}</span>
            </div>
            <button
              onClick={handleShare}
              className="ml-auto flex items-center gap-2 px-4 py-2 bg-surface hover:bg-line/50 rounded-lg transition-colors"
            >
              <Share2 className="w-4 h-4" />
              Share
            </button>
          </motion.div>

          {/* Tags */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-wrap gap-2 mb-12"
          >
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 bg-surface text-muted rounded-full text-sm"
              >
                #{tag}
              </span>
            ))}
          </motion.div>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="article"
          >
            {post.content.split('\n').map((paragraph, index) => {
              // Handle headings
              if (paragraph.startsWith('# ')) {
                return <h1 key={index}>{paragraph.substring(2)}</h1>
              }
              if (paragraph.startsWith('## ')) {
                return <h2 key={index}>{paragraph.substring(3)}</h2>
              }
              if (paragraph.startsWith('### ')) {
                return <h3 key={index}>{paragraph.substring(4)}</h3>
              }
              // Handle lists
              if (paragraph.startsWith('- ')) {
                return <li key={index}>{paragraph.substring(2)}</li>
              }
              if (paragraph.match(/^\d+\. /)) {
                return <li key={index}>{paragraph.substring(paragraph.indexOf(' ') + 1)}</li>
              }
              // Handle code blocks
              if (paragraph.startsWith('```')) {
                return null // Skip code fence markers for now
              }
              // Handle horizontal rules
              if (paragraph === '---') {
                return <hr key={index} />
              }
              // Handle bold text
              if (paragraph.startsWith('**') && paragraph.endsWith('**')) {
                return <p key={index}><strong>{paragraph.slice(2, -2)}</strong></p>
              }
              // Handle italic text
              if (paragraph.startsWith('*') && paragraph.endsWith('*') && !paragraph.startsWith('**')) {
                return <p key={index}><em>{paragraph.slice(1, -1)}</em></p>
              }
              // Regular paragraphs
              if (paragraph.trim()) {
                return <p key={index}>{paragraph}</p>
              }
              return null
            })}
          </motion.div>

          {/* Share Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="mt-12 pt-8 border-t border-line"
          >
            <div className="flex items-center justify-between flex-wrap gap-4">
              <p className="text-muted">
                Found this helpful? Share it with others!
              </p>
              <button
                onClick={handleShare}
                className="px-6 py-3 bg-accent text-accent-ink rounded-lg hover:shadow-lg transition-all duration-300 flex items-center gap-2"
              >
                <Share2 className="w-4 h-4" />
                Share Post
              </button>
            </div>
          </motion.div>

          {/* Back to Blog */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.7 }}
            className="mt-12 text-center"
          >
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 px-6 py-3 bg-surface hover:bg-line/50 text-ink rounded-lg transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to All Posts
            </Link>
          </motion.div>
        </div>
      </article>
    </main>
  )
}

