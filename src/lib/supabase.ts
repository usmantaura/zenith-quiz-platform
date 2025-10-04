import { createClient } from '@supabase/supabase-js'
import { Database } from '@/types/database'

// Check if Supabase is properly configured
const isSupabaseConfigured = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  return url && key && url !== 'https://placeholder.supabase.co' && key !== 'placeholder-anon-key'
}

// Client-side Supabase client
export const createSupabaseClient = () => {
  if (!isSupabaseConfigured()) {
    console.warn('Supabase not configured, using localStorage fallback')
    return null
  }

  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

// Server-side Supabase client for API routes
export const createSupabaseServerClient = () => {
  if (!isSupabaseConfigured()) {
    return null
  }

  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

// Browser-safe client for components
export const createBrowserSupabaseClient = () => {
  if (typeof window === 'undefined') {
    return null
  }

  if (!isSupabaseConfigured()) {
    console.warn('Supabase not configured, using localStorage fallback')
    return null
  }

  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

// Legacy exports for compatibility
export const createSupabaseComponentClient = createSupabaseClient
export const createSupabaseServerComponentClient = createSupabaseServerClient
