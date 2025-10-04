import { createBrowserSupabaseClient } from './supabase'
import { Database } from '@/types/database'

interface LocalStorageQuiz {
  id: string
  title: string
  description: string
  questions: Array<{
    id: string
    type: string
    question: string
    options?: string[]
    correctAnswer: any
    points: number
  }>
  settings: {
    timeLimit: number
    shuffleQuestions: boolean
    shuffleAnswers: boolean
    showResults: string
    allowRetakes: boolean
    requiredToPass: number
  }
  status: string
  creatorId: string
  creatorName: string
  creatorInstitution: string
  createdAt: string
  lastModified: string
  responses?: number
  avgScore?: number
}

interface LocalStorageCreator {
  id: string
  name: string
  email: string
  institution: string
  department: string
  title: string
  bio?: string
  createdAt: string
  quizzesCreated: number
}

export class DataMigrationService {
  private supabase = createBrowserSupabaseClient()

  async migrateLocalStorageData(userId: string): Promise<{ success: boolean; message: string }> {
    try {
      // Check if user has localStorage data to migrate
      const localQuizzes = localStorage.getItem('zenith-quizzes')
      const localCreator = localStorage.getItem('zenith-current-creator')

      if (!localQuizzes && !localCreator) {
        return { success: true, message: 'No local data to migrate' }
      }

      let migratedQuizzes = 0
      let migratedQuestions = 0

      // Migrate quizzes if they exist
      if (localQuizzes) {
        const quizzes: LocalStorageQuiz[] = JSON.parse(localQuizzes)
        const userQuizzes = quizzes.filter(quiz => quiz.creatorId === userId)

        for (const localQuiz of userQuizzes) {
          // Check if quiz already exists in database
          const { data: existingQuiz } = await this.supabase
            .from('quizzes')
            .select('id')
            .eq('id', localQuiz.id)
            .single()

          if (existingQuiz) {
            continue // Skip if already migrated
          }

          // Insert quiz
          const { error: quizError } = await this.supabase
            .from('quizzes')
            .insert({
              id: localQuiz.id,
              title: localQuiz.title,
              description: localQuiz.description,
              creator_id: userId,
              status: localQuiz.status as 'draft' | 'published' | 'archived',
              settings: localQuiz.settings,
              created_at: localQuiz.createdAt,
              updated_at: localQuiz.lastModified || localQuiz.createdAt,
              published_at: localQuiz.status === 'published' ? localQuiz.createdAt : null,
              total_questions: localQuiz.questions?.length || 0,
              total_points: localQuiz.questions?.reduce((sum, q) => sum + (q.points || 1), 0) || 0,
              responses_count: localQuiz.responses || 0,
              average_score: localQuiz.avgScore || null,
              is_public: localQuiz.status === 'published'
            })

          if (quizError) {
            console.error('Error migrating quiz:', localQuiz.id, quizError)
            continue
          }

          migratedQuizzes++

          // Insert questions for this quiz
          if (localQuiz.questions && localQuiz.questions.length > 0) {
            const questionsToInsert = localQuiz.questions.map((question, index) => ({
              id: question.id,
              quiz_id: localQuiz.id,
              type: question.type as 'multiple-choice' | 'true-false' | 'fill-blank' | 'short-answer',
              question_text: question.question,
              options: question.options || null,
              correct_answer: question.correctAnswer,
              points: question.points || 1,
              order_index: index,
              created_at: localQuiz.createdAt,
              updated_at: localQuiz.lastModified || localQuiz.createdAt
            }))

            const { error: questionsError } = await this.supabase
              .from('questions')
              .insert(questionsToInsert)

            if (questionsError) {
              console.error('Error migrating questions for quiz:', localQuiz.id, questionsError)
            } else {
              migratedQuestions += questionsToInsert.length
            }
          }
        }
      }

      // Update user quiz count
      if (migratedQuizzes > 0) {
        await this.supabase
          .from('users')
          .update({ quizzes_created: migratedQuizzes })
          .eq('id', userId)
      }

      return {
        success: true,
        message: `Successfully migrated ${migratedQuizzes} quizzes and ${migratedQuestions} questions`
      }

    } catch (error) {
      console.error('Migration error:', error)
      return {
        success: false,
        message: 'Failed to migrate data. Please try again.'
      }
    }
  }

  async checkMigrationStatus(userId: string): Promise<{ needsMigration: boolean; localQuizCount: number; dbQuizCount: number }> {
    try {
      // Check localStorage
      const localQuizzes = localStorage.getItem('zenith-quizzes')
      const localQuizCount = localQuizzes ? JSON.parse(localQuizzes).filter((q: any) => q.creatorId === userId).length : 0

      // Check database
      const { data: dbQuizzes, error } = await this.supabase
        .from('quizzes')
        .select('id')
        .eq('creator_id', userId)

      if (error) {
        console.error('Error checking database quizzes:', error)
        return { needsMigration: localQuizCount > 0, localQuizCount, dbQuizCount: 0 }
      }

      const dbQuizCount = dbQuizzes?.length || 0

      return {
        needsMigration: localQuizCount > dbQuizCount,
        localQuizCount,
        dbQuizCount
      }
    } catch (error) {
      console.error('Error checking migration status:', error)
      return { needsMigration: false, localQuizCount: 0, dbQuizCount: 0 }
    }
  }

  async clearLocalStorageAfterMigration(): Promise<void> {
    try {
      localStorage.removeItem('zenith-quizzes')
      localStorage.removeItem('zenith-quiz-responses')
      // Keep current creator for session but clear other data
    } catch (error) {
      console.error('Error clearing localStorage:', error)
    }
  }
}
