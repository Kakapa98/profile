import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPostBySlug } from '@/lib/supabase-blog'
import BlogPostClient from './BlogPostClient'

interface BlogPostPageProps {
  params: Promise<{ slug: string }>
}

export const revalidate = 300

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params
  const { data: post } = await getPostBySlug(slug)
  return post ? { title: post.title, description: post.excerpt } : { title: 'Post not found' }
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params
  const { data: post, error } = await getPostBySlug(slug)

  if (error || !post) notFound()

  return <BlogPostClient post={post} />
}
