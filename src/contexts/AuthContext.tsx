'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { createSupabaseComponentClient, createBrowserSupabaseClient } from '@/lib/supabase'
import { User, Session } from '@supabase/supabase-js'
import { Database } from '@/types/database'

type UserProfile = Database['public']['Tables']['users']['Row']

interface AuthContextType {
  user: User | null
  profile: UserProfile | null
  session: Session | null
  isLoading: boolean
  signUp: (email: string, password: string, userData: Partial<UserProfile>) => Promise<{ error: string | null }>
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  updateProfile: (updates: Partial<UserProfile>) => Promise<{ error: string | null }>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Initialize Supabase client
  const supabase = typeof window !== 'undefined' ? createBrowserSupabaseClient() : null

  useEffect(() => {
    if (!supabase) {
      setIsLoading(false)
      return
    }

    // Get initial session
    const getInitialSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()

        if (error) {
          console.error('Error getting session:', error)
        } else {
          setSession(session)
          setUser(session?.user ?? null)

          if (session?.user) {
            await fetchUserProfile(session.user.id)
          } else {
            // Check for localStorage fallback (for migration)
            checkLocalStorageAuth()
          }
        }
      } catch (error) {
        console.error('Error in getInitialSession:', error)
        checkLocalStorageAuth()
      }

      setIsLoading(false)
    }

    getInitialSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session)
        setUser(session?.user ?? null)

        if (session?.user) {
          await fetchUserProfile(session.user.id)
        } else {
          setProfile(null)
        }

        setIsLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [supabase])

  // Fallback to localStorage for migration purposes
  const checkLocalStorageAuth = () => {
    const savedCreator = localStorage.getItem('zenith-current-creator')
    if (savedCreator) {
      try {
        const creator = JSON.parse(savedCreator)
        // Convert localStorage format to profile format
        setProfile({
          id: creator.id,
          email: creator.email,
          name: creator.name,
          institution: creator.institution || '',
          department: creator.department || '',
          title: creator.title || '',
          bio: creator.bio || null,
          avatar_url: null,
          email_verified: false,
          created_at: creator.createdAt || new Date().toISOString(),
          updated_at: new Date().toISOString(),
          last_active: new Date().toISOString(),
          quizzes_created: creator.quizzesCreated || 0,
          role: 'creator'
        })
      } catch (error) {
        console.error('Error loading localStorage creator:', error)
      }
    }
  }

  const fetchUserProfile = async (userId: string) => {
    if (!supabase) return

    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        console.error('Error fetching user profile:', error)
        return
      }

      setProfile(data)
    } catch (error) {
      console.error('Error fetching user profile:', error)
    }
  }

  const signUp = async (email: string, password: string, userData: Partial<UserProfile>) => {
    if (!supabase) {
      return { error: 'Authentication not available' }
    }

    try {
      setIsLoading(true)

      // First create the auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/creator-login?verified=true`
        }
      })

      if (authError) {
        return { error: authError.message }
      }

      if (!authData.user) {
        return { error: 'Failed to create user account' }
      }

      // Then create the user profile
      const { error: profileError } = await supabase
        .from('users')
        .insert({
          id: authData.user.id,
          email,
          name: userData.name || '',
          institution: userData.institution || '',
          department: userData.department || '',
          title: userData.title || '',
          bio: userData.bio || null,
          quizzes_created: 0,
          role: 'creator'
        })

      if (profileError) {
        console.error('Error creating user profile:', profileError)
        return { error: 'Failed to create user profile' }
      }

      return { error: null }
    } catch (error) {
      console.error('Signup error:', error)
      return { error: 'An unexpected error occurred' }
    } finally {
      setIsLoading(false)
    }
  }

  const signIn = async (email: string, password: string) => {
    if (!supabase) {
      return { error: 'Authentication not available' }
    }

    try {
      setIsLoading(true)

      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        return { error: error.message }
      }

      return { error: null }
    } catch (error) {
      console.error('Signin error:', error)
      return { error: 'An unexpected error occurred' }
    } finally {
      setIsLoading(false)
    }
  }

  const signOut = async () => {
    try {
      setIsLoading(true)

      if (supabase) {
        await supabase.auth.signOut()
      }

      // Also clear localStorage
      localStorage.removeItem('zenith-current-creator')

      setUser(null)
      setProfile(null)
      setSession(null)
    } catch (error) {
      console.error('Signout error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user || !supabase) {
      return { error: 'No user logged in or authentication not available' }
    }

    try {
      const { error } = await supabase
        .from('users')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)

      if (error) {
        return { error: error.message }
      }

      // Refresh the profile
      await fetchUserProfile(user.id)

      return { error: null }
    } catch (error) {
      console.error('Profile update error:', error)
      return { error: 'An unexpected error occurred' }
    }
  }

  const refreshProfile = async () => {
    if (user && supabase) {
      await fetchUserProfile(user.id)
    }
  }

  const value = {
    user,
    profile,
    session,
    isLoading,
    signUp,
    signIn,
    signOut,
    updateProfile,
    refreshProfile,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export function useRequireAuth() {
  const { user, profile, isLoading } = useAuth()

  useEffect(() => {
    if (!isLoading && !user && !profile) {
      // Redirect to login page
      window.location.href = '/creator-login'
    }
  }, [user, profile, isLoading])

  return { user: user || (profile ? { id: profile.id } : null), isLoading }
}
