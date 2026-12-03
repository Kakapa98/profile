import type { MetadataRoute } from 'next'
import { profile } from '@/data/profile'
import { getAllPosts } from '@/lib/supabase-blog'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { data } = await getAllPosts(false)
  return [
    { url: profile.url },
    { url: `${profile.url}/blog` },
    ...(data ?? []).map((p) => ({ url: `${profile.url}/blog/${p.slug}`, lastModified: p.date })),
  ]
}
