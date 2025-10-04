import { createBrowserSupabaseClient } from './supabase'
import { Database } from '@/types/database'

export interface CollaboratorPresence {
  userId: string
  userName: string
  userEmail: string
  avatar?: string
  lastSeen: string
  currentPage: string
  cursor?: {
    x: number
    y: number
    questionId?: string
  }
  activeElement?: {
    type: 'question' | 'option' | 'settings'
    id: string
  }
}

export interface QuizComment {
  id: string
  quizId: string
  questionId?: string
  userId: string
  userName: string
  content: string
  createdAt: string
  resolved: boolean
  position?: {
    x: number
    y: number
  }
}

export interface QuizChange {
  id: string
  quizId: string
  userId: string
  userName: string
  changeType: 'create' | 'update' | 'delete'
  targetType: 'quiz' | 'question' | 'option' | 'settings'
  targetId: string
  oldValue?: any
  newValue?: any
  timestamp: string
}

export class CollaborationService {
  private supabase = createBrowserSupabaseClient()
  private currentUser: { id: string; name: string; email: string } | null = null
  private presenceChannel: any = null
  private quizChannel: any = null
  private currentQuizId: string | null = null
  private presenceUpdateInterval: NodeJS.Timeout | null = null

  // Callbacks for real-time updates
  private onPresenceUpdateCallback?: (collaborators: CollaboratorPresence[]) => void
  private onQuizChangeCallback?: (change: QuizChange) => void
  private onCommentAddedCallback?: (comment: QuizComment) => void
  private onCommentResolvedCallback?: (commentId: string) => void

  constructor() {
    this.setupPresenceUpdater()
  }

  // Initialize collaboration for a quiz
  async initializeCollaboration(
    quizId: string,
    user: { id: string; name: string; email: string }
  ): Promise<boolean> {
    if (!this.supabase) {
      console.warn('Supabase not available, collaboration disabled')
      return false
    }

    this.currentUser = user
    this.currentQuizId = quizId

    try {
      // Set up presence channel for real-time user tracking
      this.presenceChannel = this.supabase
        .channel(`quiz-presence-${quizId}`)
        .on('presence', { event: 'sync' }, () => {
          this.handlePresenceSync()
        })
        .on('presence', { event: 'join' }, ({ key, newPresences }) => {
          this.handlePresenceJoin(newPresences)
        })
        .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
          this.handlePresenceLeave(leftPresences)
        })
        .subscribe(async (status) => {
          if (status === 'SUBSCRIBED') {
            await this.trackPresence()
          }
        })

      // Set up quiz change channel for live editing
      this.quizChannel = this.supabase
        .channel(`quiz-changes-${quizId}`)
        .on('postgres_changes', {
          event: 'UPDATE',
          schema: 'public',
          table: 'quizzes',
          filter: `id=eq.${quizId}`
        }, (payload) => {
          this.handleQuizChange(payload)
        })
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'questions',
          filter: `quiz_id=eq.${quizId}`
        }, (payload) => {
          this.handleQuestionChange(payload)
        })
        .subscribe()

      return true
    } catch (error) {
      console.error('Failed to initialize collaboration:', error)
      return false
    }
  }

  // Clean up collaboration
  async cleanup() {
    if (this.presenceChannel) {
      await this.presenceChannel.unsubscribe()
      this.presenceChannel = null
    }

    if (this.quizChannel) {
      await this.quizChannel.unsubscribe()
      this.quizChannel = null
    }

    if (this.presenceUpdateInterval) {
      clearInterval(this.presenceUpdateInterval)
      this.presenceUpdateInterval = null
    }

    this.currentQuizId = null
    this.currentUser = null
  }

  // Track user presence
  private async trackPresence() {
    if (!this.presenceChannel || !this.currentUser) return

    const presence: CollaboratorPresence = {
      userId: this.currentUser.id,
      userName: this.currentUser.name,
      userEmail: this.currentUser.email,
      lastSeen: new Date().toISOString(),
      currentPage: window.location.pathname,
      cursor: { x: 0, y: 0 }
    }

    await this.presenceChannel.track(presence)
  }

  // Update cursor position
  updateCursor(x: number, y: number, questionId?: string) {
    if (!this.presenceChannel || !this.currentUser) return

    this.presenceChannel.track({
      userId: this.currentUser.id,
      userName: this.currentUser.name,
      userEmail: this.currentUser.email,
      lastSeen: new Date().toISOString(),
      currentPage: window.location.pathname,
      cursor: { x, y, questionId }
    })
  }

  // Update active element (what user is currently editing)
  updateActiveElement(type: 'question' | 'option' | 'settings', id: string) {
    if (!this.presenceChannel || !this.currentUser) return

    this.presenceChannel.track({
      userId: this.currentUser.id,
      userName: this.currentUser.name,
      userEmail: this.currentUser.email,
      lastSeen: new Date().toISOString(),
      currentPage: window.location.pathname,
      activeElement: { type, id }
    })
  }

  // Add comment to quiz or question
  async addComment(
    content: string,
    questionId?: string,
    position?: { x: number; y: number }
  ): Promise<boolean> {
    if (!this.supabase || !this.currentUser || !this.currentQuizId) return false

    try {
      const comment: Omit<QuizComment, 'id'> = {
        quizId: this.currentQuizId,
        questionId: questionId || null,
        userId: this.currentUser.id,
        userName: this.currentUser.name,
        content,
        createdAt: new Date().toISOString(),
        resolved: false,
        position
      }

      // Store comment in database (you would need to create a comments table)
      // For now, broadcast via real-time channel
      await this.quizChannel?.send({
        type: 'comment_added',
        payload: { ...comment, id: Date.now().toString() }
      })

      return true
    } catch (error) {
      console.error('Failed to add comment:', error)
      return false
    }
  }

  // Resolve comment
  async resolveComment(commentId: string): Promise<boolean> {
    if (!this.supabase || !this.currentUser) return false

    try {
      await this.quizChannel?.send({
        type: 'comment_resolved',
        payload: { commentId, userId: this.currentUser.id }
      })
      return true
    } catch (error) {
      console.error('Failed to resolve comment:', error)
      return false
    }
  }

  // Broadcast quiz change
  async broadcastChange(
    changeType: 'create' | 'update' | 'delete',
    targetType: 'quiz' | 'question' | 'option' | 'settings',
    targetId: string,
    oldValue?: any,
    newValue?: any
  ) {
    if (!this.quizChannel || !this.currentUser || !this.currentQuizId) return

    const change: QuizChange = {
      id: Date.now().toString(),
      quizId: this.currentQuizId,
      userId: this.currentUser.id,
      userName: this.currentUser.name,
      changeType,
      targetType,
      targetId,
      oldValue,
      newValue,
      timestamp: new Date().toISOString()
    }

    await this.quizChannel.send({
      type: 'quiz_change',
      payload: change
    })
  }

  // Set up periodic presence updates
  private setupPresenceUpdater() {
    this.presenceUpdateInterval = setInterval(() => {
      if (this.presenceChannel && this.currentUser) {
        this.presenceChannel.track({
          userId: this.currentUser.id,
          userName: this.currentUser.name,
          userEmail: this.currentUser.email,
          lastSeen: new Date().toISOString(),
          currentPage: window.location.pathname
        })
      }
    }, 30000) // Update every 30 seconds
  }

  // Handle presence synchronization
  private handlePresenceSync() {
    if (!this.presenceChannel) return

    const presenceState = this.presenceChannel.presenceState()
    const collaborators: CollaboratorPresence[] = []

    Object.values(presenceState).forEach((presences: any[]) => {
      presences.forEach((presence) => {
        if (presence.userId !== this.currentUser?.id) {
          collaborators.push(presence)
        }
      })
    })

    this.onPresenceUpdateCallback?.(collaborators)
  }

  // Handle user joining
  private handlePresenceJoin(newPresences: CollaboratorPresence[]) {
    console.log('Users joined:', newPresences)
    this.handlePresenceSync()
  }

  // Handle user leaving
  private handlePresenceLeave(leftPresences: CollaboratorPresence[]) {
    console.log('Users left:', leftPresences)
    this.handlePresenceSync()
  }

  // Handle quiz changes
  private handleQuizChange(payload: any) {
    const change: QuizChange = {
      id: Date.now().toString(),
      quizId: payload.new.id,
      userId: 'system',
      userName: 'System',
      changeType: 'update',
      targetType: 'quiz',
      targetId: payload.new.id,
      oldValue: payload.old,
      newValue: payload.new,
      timestamp: new Date().toISOString()
    }

    this.onQuizChangeCallback?.(change)
  }

  // Handle question changes
  private handleQuestionChange(payload: any) {
    const change: QuizChange = {
      id: Date.now().toString(),
      quizId: payload.new?.quiz_id || payload.old?.quiz_id,
      userId: 'system',
      userName: 'System',
      changeType: payload.eventType as 'create' | 'update' | 'delete',
      targetType: 'question',
      targetId: payload.new?.id || payload.old?.id,
      oldValue: payload.old,
      newValue: payload.new,
      timestamp: new Date().toISOString()
    }

    this.onQuizChangeCallback?.(change)
  }

  // Set callback functions
  onPresenceUpdate(callback: (collaborators: CollaboratorPresence[]) => void) {
    this.onPresenceUpdateCallback = callback
  }

  onQuizChange(callback: (change: QuizChange) => void) {
    this.onQuizChangeCallback = callback
  }

  onCommentAdded(callback: (comment: QuizComment) => void) {
    this.onCommentAddedCallback = callback
  }

  onCommentResolved(callback: (commentId: string) => void) {
    this.onCommentResolvedCallback = callback
  }

  // Get current collaborators
  getCurrentCollaborators(): CollaboratorPresence[] {
    if (!this.presenceChannel) return []

    const presenceState = this.presenceChannel.presenceState()
    const collaborators: CollaboratorPresence[] = []

    Object.values(presenceState).forEach((presences: any[]) => {
      presences.forEach((presence) => {
        if (presence.userId !== this.currentUser?.id) {
          collaborators.push(presence)
        }
      })
    })

    return collaborators
  }

  // Check if collaboration is available
  isCollaborationAvailable(): boolean {
    return !!this.supabase && !!this.currentUser
  }
}

// Singleton instance
export const collaborationService = new CollaborationService()
