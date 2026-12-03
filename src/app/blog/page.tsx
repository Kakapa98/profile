'use client'

import { motion } from 'framer-motion'
import { BookOpen, Search, Filter } from 'lucide-react'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import BlogCard from '@/components/BlogCard'
import SiteHeader from '@/components/SiteHeader'
import { blogCategories } from '@/data/blog-posts'
import { BlogPost } from '@/types/blog'
import { getAllPosts } from '@/lib/supabase-blog'

export default function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    // Load posts from Supabase
    const loadPosts = async () => {
      const { data, error } = await getAllPosts(false) // Only published posts
      if (error) {
        setStatus('error')
        return
      }
      if (data) {
        setPosts(data)
        setStatus('ready')
      }
    }
    loadPosts()
  }, [])

  const filteredPosts = posts.filter(post => {
    const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesCategory && matchesSearch && post.published
  })

  return (
    <main className="relative min-h-screen">
      <SiteHeader />
      {/* Header */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 border-b border-line">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <div className="flex items-center justify-center gap-3 mb-6">
              <BookOpen className="w-12 h-12 text-muted" />
              <h1 className="text-5xl md:text-6xl font-bold text-ink">
                Blog
              </h1>
            </div>
            <p className="text-xl text-muted max-w-3xl mx-auto mb-8">
              Thoughts on quality assurance, blockchain technology, mentorship, and software development
            </p>
            
            {/* Back to Home */}
            <Link
              href="/"
              className="inline-flex items-center text-accent hover:underline transition-colors"
            >
              ← Back to Home
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Filters and Search */}
      <section className="relative py-8 px-4 sm:px-6 lg:px-8 bg-bg border-b border-line">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
            {/* Search */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="relative w-full md:w-96"
            >
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted" />
              <input
                type="text"
                placeholder="Search posts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-surface border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-accent text-ink"
              />
            </motion.div>

            {/* Category Filter */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="flex items-center gap-3 flex-wrap justify-center"
            >
              <Filter className="w-5 h-5 text-muted" />
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  selectedCategory === 'all'
                    ? 'bg-accent text-accent-ink'
                    : 'bg-surface text-muted hover:bg-line/50'
                }`}
              >
                All
              </button>
              {blogCategories.map((category) => (
                <button
                  key={category.slug}
                  onClick={() => setSelectedCategory(category.name)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    selectedCategory === category.name
                      ? 'bg-accent text-accent-ink'
                      : 'bg-surface text-muted hover:bg-line/50'
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Blog Posts Grid */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {status !== 'ready' ? (
            <p role="status" className="py-20 text-center text-muted">
              {status === 'loading' ? 'Loading posts…' : 'Posts are temporarily unavailable. Please check back soon.'}
            </p>
          ) : posts.length === 0 ? (
            <p className="py-20 text-center text-muted">No posts yet. The first one is on its way.</p>
          ) : filteredPosts.length > 0 ? (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="mb-8"
              >
                <p className="text-muted">
                  Showing {filteredPosts.length} {filteredPosts.length === 1 ? 'post' : 'posts'}
                </p>
              </motion.div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredPosts.map((post, index) => (
                  <BlogCard key={post.id} post={post} index={index} />
                ))}
              </div>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center py-20"
            >
              <BookOpen className="w-16 h-16 text-muted mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-ink mb-2">
                No posts found
              </h3>
              <p className="text-muted mb-6">
                Try adjusting your search or filter criteria
              </p>
              <button
                onClick={() => {
                  setSearchQuery('')
                  setSelectedCategory('all')
                }}
                className="px-6 py-3 bg-accent text-accent-ink rounded-lg hover:opacity-90 transition-colors"
              >
                Clear Filters
              </button>
            </motion.div>
          )}
        </div>
      </section>
    </main>
  )
}

