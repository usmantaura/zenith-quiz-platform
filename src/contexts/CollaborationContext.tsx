'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { collaborationService, CollaboratorPresence, QuizChange, QuizComment } from '@/lib/collaboration'
import { useAuth } from './AuthContext'

interface CollaborationContextType {
  // State
  isCollaborationEnabled: boolean
  collaborators: CollaboratorPresence[]
  comments: QuizComment[]
  changes: QuizChange[]
  isConnected: boolean

  // Actions
  initializeQuizCollaboration: (quizId: string) => Promise<boolean>
  updateCursor: (x: number, y: number, questionId?: string) => void
  updateActiveElement: (type: 'question' | 'option' | 'settings', id: string) => void
  addComment: (content: string, questionId?: string, position?: { x: number; y: number }) => Promise<boolean>
  resolveComment: (commentId: string) => Promise<boolean>
  broadcastChange: (
    changeType: 'create' | 'update' | 'delete',
    targetType: 'quiz' | 'question' | 'option' | 'settings',
    targetId: string,
    oldValue?: any,
    newValue?: any
  ) => Promise<void>
  cleanup: () => Promise<void>
}

const CollaborationContext = createContext<CollaborationContextType | undefined>(undefined)

export function CollaborationProvider({ children }: { children: ReactNode }) {
  const { user, profile } = useAuth()
  const [isCollaborationEnabled, setIsCollaborationEnabled] = useState(false)
  const [collaborators, setCollaborators] = useState<CollaboratorPresence[]>([])
  const [comments, setComments] = useState<QuizComment[]>([])
  const [changes, setChanges] = useState<QuizChange[]>([])
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    // Set up collaboration service callbacks
    collaborationService.onPresenceUpdate((newCollaborators) => {
      setCollaborators(newCollaborators)
    })

    collaborationService.onQuizChange((change) => {
      setChanges(prev => [...prev.slice(-49), change]) // Keep last 50 changes
    })

    collaborationService.onCommentAdded((comment) => {
      setComments(prev => [...prev, comment])
    })

    collaborationService.onCommentResolved((commentId) => {
      setComments(prev => prev.map(comment =>
        comment.id === commentId
          ? { ...comment, resolved: true }
          : comment
      ))
    })

    // Set collaboration availability
    setIsCollaborationEnabled(collaborationService.isCollaborationAvailable())

    return () => {
      collaborationService.cleanup()
    }
  }, [])

  const initializeQuizCollaboration = async (quizId: string): Promise<boolean> => {
    if (!user && !profile) {
      console.warn('No user available for collaboration')
      return false
    }

    const currentUser = user ? {
      id: user.id,
      name: profile?.name || 'Creator',
      email: user.email || profile?.email || 'creator@example.com'
    } : {
      id: profile!.id,
      name: profile!.name,
      email: profile!.email
    }

    try {
      const success = await collaborationService.initializeCollaboration(quizId, currentUser)
      setIsConnected(success)
      return success
    } catch (error) {
      console.error('Failed to initialize collaboration:', error)
      setIsConnected(false)
      return false
    }
  }

  const updateCursor = (x: number, y: number, questionId?: string) => {
    if (isConnected) {
      collaborationService.updateCursor(x, y, questionId)
    }
  }

  const updateActiveElement = (type: 'question' | 'option' | 'settings', id: string) => {
    if (isConnected) {
      collaborationService.updateActiveElement(type, id)
    }
  }

  const addComment = async (
    content: string,
    questionId?: string,
    position?: { x: number; y: number }
  ): Promise<boolean> => {
    if (!isConnected) return false
    return await collaborationService.addComment(content, questionId, position)
  }

  const resolveComment = async (commentId: string): Promise<boolean> => {
    if (!isConnected) return false
    return await collaborationService.resolveComment(commentId)
  }

  const broadcastChange = async (
    changeType: 'create' | 'update' | 'delete',
    targetType: 'quiz' | 'question' | 'option' | 'settings',
    targetId: string,
    oldValue?: any,
    newValue?: any
  ) => {
    if (isConnected) {
      await collaborationService.broadcastChange(
        changeType,
        targetType,
        targetId,
        oldValue,
        newValue
      )
    }
  }

  const cleanup = async () => {
    await collaborationService.cleanup()
    setIsConnected(false)
    setCollaborators([])
    setComments([])
    setChanges([])
  }

  const value = {
    isCollaborationEnabled,
    collaborators,
    comments,
    changes,
    isConnected,
    initializeQuizCollaboration,
    updateCursor,
    updateActiveElement,
    addComment,
    resolveComment,
    broadcastChange,
    cleanup
  }

  return (
    <CollaborationContext.Provider value={value}>
      {children}
    </CollaborationContext.Provider>
  )
}

export function useCollaboration() {
  const context = useContext(CollaborationContext)
  if (context === undefined) {
    throw new Error('useCollaboration must be used within a CollaborationProvider')
  }
  return context
}

// Hook for tracking mouse movement
export function useMouseTracking() {
  const { updateCursor, isConnected } = useCollaboration()

  useEffect(() => {
    if (!isConnected) return

    const handleMouseMove = (e: MouseEvent) => {
      updateCursor(e.clientX, e.clientY)
    }

    document.addEventListener('mousemove', handleMouseMove)
    return () => document.removeEventListener('mousemove', handleMouseMove)
  }, [updateCursor, isConnected])
}

// Hook for tracking active element focus
export function useElementTracking() {
  const { updateActiveElement, isConnected } = useCollaboration()

  const trackElement = (type: 'question' | 'option' | 'settings', id: string) => {
    if (isConnected) {
      updateActiveElement(type, id)
    }
  }

  return { trackElement }
}
