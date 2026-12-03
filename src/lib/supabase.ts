import { createClient } from '@supabase/supabase-js'
import { BlogPost } from '@/types/blog'

// Supabase configuration
// The placeholders keep builds working (for example in CI) when no credentials are set.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'http://localhost:54321'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'missing-anon-key'

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export type Database = {
  public: {
    Tables: {
      blog_posts: {
        Row: BlogPost
        Insert: Omit<BlogPost, 'id'>
        Update: Partial<Omit<BlogPost, 'id'>>
      }
    }
  }
}

