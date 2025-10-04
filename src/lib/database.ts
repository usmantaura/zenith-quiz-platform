import { createBrowserSupabaseClient } from './supabase'
import { Database } from '@/types/database'

type Quiz = Database['public']['Tables']['quizzes']['Row']
type QuizInsert = Database['public']['Tables']['quizzes']['Insert']
type QuizUpdate = Database['public']['Tables']['quizzes']['Update']
type Question = Database['public']['Tables']['questions']['Row']
type QuestionInsert = Database['public']['Tables']['questions']['Insert']
type QuizResponse = Database['public']['Tables']['quiz_responses']['Row']
type QuizResponseInsert = Database['public']['Tables']['quiz_responses']['Insert']

export class DatabaseService {
  private supabase = createBrowserSupabaseClient()

  // Quiz Operations
  async createQuiz(quizData: QuizInsert, questions: Omit<QuestionInsert, 'quiz_id'>[]): Promise<{ data: Quiz | null; error: string | null }> {
    try {
      // Insert quiz
      const { data: quiz, error: quizError } = await this.supabase
        .from('quizzes')
        .insert(quizData)
        .select()
        .single()

      if (quizError || !quiz) {
        return { data: null, error: quizError?.message || 'Failed to create quiz' }
      }

      // Insert questions
      if (questions.length > 0) {
        const questionsToInsert = questions.map((question, index) => ({
          ...question,
          quiz_id: quiz.id,
          order_index: index
        }))

        const { error: questionsError } = await this.supabase
          .from('questions')
          .insert(questionsToInsert)

        if (questionsError) {
          // Rollback quiz creation if questions fail
          await this.supabase.from('quizzes').delete().eq('id', quiz.id)
          return { data: null, error: 'Failed to create quiz questions' }
        }
      }

      return { data: quiz, error: null }
    } catch (error) {
      console.error('Error creating quiz:', error)
      return { data: null, error: 'An unexpected error occurred' }
    }
  }

  async getQuizzesByCreator(creatorId: string): Promise<{ data: Quiz[] | null; error: string | null }> {
    try {
      const { data, error } = await this.supabase
        .from('quizzes')
        .select('*')
        .eq('creator_id', creatorId)
        .order('created_at', { ascending: false })

      return { data, error: error?.message || null }
    } catch (error) {
      console.error('Error fetching creator quizzes:', error)
      return { data: null, error: 'An unexpected error occurred' }
    }
  }

  async getQuizById(quizId: string, includeQuestions = true): Promise<{ data: Quiz & { questions?: Question[] } | null; error: string | null }> {
    try {
      const { data: quiz, error: quizError } = await this.supabase
        .from('quizzes')
        .select('*')
        .eq('id', quizId)
        .single()

      if (quizError || !quiz) {
        return { data: null, error: quizError?.message || 'Quiz not found' }
      }

      if (includeQuestions) {
        const { data: questions, error: questionsError } = await this.supabase
          .from('questions')
          .select('*')
          .eq('quiz_id', quizId)
          .order('order_index', { ascending: true })

        if (questionsError) {
          return { data: quiz, error: null } // Return quiz without questions
        }

        return { data: { ...quiz, questions }, error: null }
      }

      return { data: quiz, error: null }
    } catch (error) {
      console.error('Error fetching quiz:', error)
      return { data: null, error: 'An unexpected error occurred' }
    }
  }

  async updateQuiz(quizId: string, updates: QuizUpdate, questions?: Omit<QuestionInsert, 'quiz_id'>[]): Promise<{ data: Quiz | null; error: string | null }> {
    try {
      // Update quiz
      const { data: quiz, error: quizError } = await this.supabase
        .from('quizzes')
        .update(updates)
        .eq('id', quizId)
        .select()
        .single()

      if (quizError || !quiz) {
        return { data: null, error: quizError?.message || 'Failed to update quiz' }
      }

      // Update questions if provided
      if (questions) {
        // Delete existing questions
        await this.supabase
          .from('questions')
          .delete()
          .eq('quiz_id', quizId)

        // Insert new questions
        if (questions.length > 0) {
          const questionsToInsert = questions.map((question, index) => ({
            ...question,
            quiz_id: quizId,
            order_index: index
          }))

          const { error: questionsError } = await this.supabase
            .from('questions')
            .insert(questionsToInsert)

          if (questionsError) {
            console.error('Error updating quiz questions:', questionsError)
            return { data: quiz, error: 'Quiz updated but questions failed to update' }
          }
        }
      }

      return { data: quiz, error: null }
    } catch (error) {
      console.error('Error updating quiz:', error)
      return { data: null, error: 'An unexpected error occurred' }
    }
  }

  async deleteQuiz(quizId: string): Promise<{ error: string | null }> {
    try {
      // Delete quiz (questions will be deleted due to cascade)
      const { error } = await this.supabase
        .from('quizzes')
        .delete()
        .eq('id', quizId)

      return { error: error?.message || null }
    } catch (error) {
      console.error('Error deleting quiz:', error)
      return { error: 'An unexpected error occurred' }
    }
  }

  async bulkUpdateQuizStatus(quizIds: string[], status: 'draft' | 'published' | 'archived'): Promise<{ error: string | null }> {
    try {
      const { error } = await this.supabase
        .from('quizzes')
        .update({
          status,
          updated_at: new Date().toISOString(),
          published_at: status === 'published' ? new Date().toISOString() : undefined
        })
        .in('id', quizIds)

      return { error: error?.message || null }
    } catch (error) {
      console.error('Error bulk updating quiz status:', error)
      return { error: 'An unexpected error occurred' }
    }
  }

  async duplicateQuiz(originalQuizId: string, creatorId: string): Promise<{ data: Quiz | null; error: string | null }> {
    try {
      // Get original quiz with questions
      const { data: originalQuiz, error: fetchError } = await this.getQuizById(originalQuizId, true)

      if (fetchError || !originalQuiz) {
        return { data: null, error: 'Failed to fetch original quiz' }
      }

      // Create new quiz data
      const newQuizId = crypto.randomUUID()
      const newQuizData: QuizInsert = {
        id: newQuizId,
        title: `${originalQuiz.title} (Copy)`,
        description: originalQuiz.description,
        creator_id: creatorId,
        status: 'draft',
        settings: originalQuiz.settings,
        total_questions: originalQuiz.total_questions,
        total_points: originalQuiz.total_points,
        is_public: false
      }

      // Create new questions data
      const newQuestions = originalQuiz.questions?.map(question => ({
        id: crypto.randomUUID(),
        type: question.type,
        question_text: question.question_text,
        options: question.options,
        correct_answer: question.correct_answer,
        points: question.points,
        explanation: question.explanation
      })) || []

      return await this.createQuiz(newQuizData, newQuestions)
    } catch (error) {
      console.error('Error duplicating quiz:', error)
      return { data: null, error: 'An unexpected error occurred' }
    }
  }

  // Quiz Response Operations
  async submitQuizResponse(responseData: QuizResponseInsert): Promise<{ data: QuizResponse | null; error: string | null }> {
    try {
      const { data, error } = await this.supabase
        .from('quiz_responses')
        .insert(responseData)
        .select()
        .single()

      return { data, error: error?.message || null }
    } catch (error) {
      console.error('Error submitting quiz response:', error)
      return { data: null, error: 'An unexpected error occurred' }
    }
  }

  async getQuizResponses(quizId: string): Promise<{ data: QuizResponse[] | null; error: string | null }> {
    try {
      const { data, error } = await this.supabase
        .from('quiz_responses')
        .select('*')
        .eq('quiz_id', quizId)
        .order('completed_at', { ascending: false })

      return { data, error: error?.message || null }
    } catch (error) {
      console.error('Error fetching quiz responses:', error)
      return { data: null, error: 'An unexpected error occurred' }
    }
  }

  async getQuizAnalytics(quizId: string): Promise<{
    totalResponses: number;
    averageScore: number;
    passRate: number;
    completionRate: number;
    questionAnalytics: Array<{
      questionId: string;
      correctPercentage: number;
      averageTime: number;
    }>;
    error: string | null;
  }> {
    try {
      const { data: responses, error } = await this.getQuizResponses(quizId)

      if (error || !responses) {
        return {
          totalResponses: 0,
          averageScore: 0,
          passRate: 0,
          completionRate: 0,
          questionAnalytics: [],
          error
        }
      }

      const totalResponses = responses.length
      const averageScore = totalResponses > 0 ?
        responses.reduce((sum, r) => sum + r.percentage, 0) / totalResponses : 0

      // Get quiz to check pass threshold
      const { data: quiz } = await this.getQuizById(quizId, false)
      const passThreshold = quiz?.settings?.requiredToPass || 70

      const passedResponses = responses.filter(r => r.percentage >= passThreshold).length
      const passRate = totalResponses > 0 ? (passedResponses / totalResponses) * 100 : 0

      return {
        totalResponses,
        averageScore,
        passRate,
        completionRate: 100, // All responses are complete by definition
        questionAnalytics: [], // TODO: Implement detailed question analytics
        error: null
      }
    } catch (error) {
      console.error('Error calculating quiz analytics:', error)
      return {
        totalResponses: 0,
        averageScore: 0,
        passRate: 0,
        completionRate: 0,
        questionAnalytics: [],
        error: 'An unexpected error occurred'
      }
    }
  }

  // Student Operations
  async createOrUpdateStudent(studentData: { name: string; student_id: string; email?: string }): Promise<{ data: any | null; error: string | null }> {
    try {
      const { data, error } = await this.supabase
        .from('students')
        .upsert({
          student_id: studentData.student_id,
          name: studentData.name,
          email: studentData.email || null,
          last_active: new Date().toISOString()
        }, {
          onConflict: 'student_id'
        })
        .select()
        .single()

      return { data, error: error?.message || null }
    } catch (error) {
      console.error('Error creating/updating student:', error)
      return { data: null, error: 'An unexpected error occurred' }
    }
  }

  // Real-time subscriptions
  subscribeToQuizUpdates(creatorId: string, callback: (quiz: Quiz) => void) {
    return this.supabase
      .channel('quiz-updates')
      .on('postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'quizzes',
          filter: `creator_id=eq.${creatorId}`
        },
        (payload) => {
          if (payload.new) {
            callback(payload.new as Quiz)
          }
        }
      )
      .subscribe()
  }

  subscribeToQuizResponses(quizId: string, callback: (response: QuizResponse) => void) {
    return this.supabase
      .channel('quiz-responses')
      .on('postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'quiz_responses',
          filter: `quiz_id=eq.${quizId}`
        },
        (payload) => {
          if (payload.new) {
            callback(payload.new as QuizResponse)
          }
        }
      )
      .subscribe()
  }
}

// Singleton instance
export const databaseService = new DatabaseService()
