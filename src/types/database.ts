export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string
          institution: string
          department: string
          title: string
          bio: string | null
          avatar_url: string | null
          email_verified: boolean
          created_at: string
          updated_at: string
          last_active: string
          quizzes_created: number
          role: 'creator' | 'admin'
        }
        Insert: {
          id?: string
          email: string
          name: string
          institution: string
          department: string
          title: string
          bio?: string | null
          avatar_url?: string | null
          email_verified?: boolean
          created_at?: string
          updated_at?: string
          last_active?: string
          quizzes_created?: number
          role?: 'creator' | 'admin'
        }
        Update: {
          id?: string
          email?: string
          name?: string
          institution?: string
          department?: string
          title?: string
          bio?: string | null
          avatar_url?: string | null
          email_verified?: boolean
          created_at?: string
          updated_at?: string
          last_active?: string
          quizzes_created?: number
          role?: 'creator' | 'admin'
        }
      }
      students: {
        Row: {
          id: string
          name: string
          student_id: string
          email: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
          last_active: string
          quizzes_taken: number
        }
        Insert: {
          id?: string
          name: string
          student_id: string
          email?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
          last_active?: string
          quizzes_taken?: number
        }
        Update: {
          id?: string
          name?: string
          student_id?: string
          email?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
          last_active?: string
          quizzes_taken?: number
        }
      }
      quizzes: {
        Row: {
          id: string
          title: string
          description: string
          creator_id: string
          status: 'draft' | 'published' | 'archived'
          settings: {
            timeLimit: number
            shuffleQuestions: boolean
            shuffleAnswers: boolean
            showResults: 'immediate' | 'after-submission' | 'manual'
            allowRetakes: boolean
            requiredToPass: number
          }
          created_at: string
          updated_at: string
          published_at: string | null
          total_questions: number
          total_points: number
          responses_count: number
          average_score: number | null
          pass_rate: number | null
          is_public: boolean
          tags: string[]
          category: string | null
        }
        Insert: {
          id?: string
          title: string
          description: string
          creator_id: string
          status?: 'draft' | 'published' | 'archived'
          settings: {
            timeLimit: number
            shuffleQuestions: boolean
            shuffleAnswers: boolean
            showResults: 'immediate' | 'after-submission' | 'manual'
            allowRetakes: boolean
            requiredToPass: number
          }
          created_at?: string
          updated_at?: string
          published_at?: string | null
          total_questions?: number
          total_points?: number
          responses_count?: number
          average_score?: number | null
          pass_rate?: number | null
          is_public?: boolean
          tags?: string[]
          category?: string | null
        }
        Update: {
          id?: string
          title?: string
          description?: string
          creator_id?: string
          status?: 'draft' | 'published' | 'archived'
          settings?: {
            timeLimit: number
            shuffleQuestions: boolean
            shuffleAnswers: boolean
            showResults: 'immediate' | 'after-submission' | 'manual'
            allowRetakes: boolean
            requiredToPass: number
          }
          created_at?: string
          updated_at?: string
          published_at?: string | null
          total_questions?: number
          total_points?: number
          responses_count?: number
          average_score?: number | null
          pass_rate?: number | null
          is_public?: boolean
          tags?: string[]
          category?: string | null
        }
      }
      questions: {
        Row: {
          id: string
          quiz_id: string
          type: 'multiple-choice' | 'true-false' | 'fill-blank' | 'short-answer'
          question_text: string
          options: string[] | null
          correct_answer: string | number | boolean
          points: number
          order_index: number
          explanation: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          quiz_id: string
          type: 'multiple-choice' | 'true-false' | 'fill-blank' | 'short-answer'
          question_text: string
          options?: string[] | null
          correct_answer: string | number | boolean
          points: number
          order_index: number
          explanation?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          quiz_id?: string
          type?: 'multiple-choice' | 'true-false' | 'fill-blank' | 'short-answer'
          question_text?: string
          options?: string[] | null
          correct_answer?: string | number | boolean
          points?: number
          order_index?: number
          explanation?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      quiz_responses: {
        Row: {
          id: string
          quiz_id: string
          student_id: string
          student_name: string
          student_identifier: string
          answers: Record<string, any>
          score: number
          percentage: number
          time_spent: number
          completed_at: string
          created_at: string
          is_graded: boolean
          graded_by: string | null
          graded_at: string | null
          feedback: string | null
        }
        Insert: {
          id?: string
          quiz_id: string
          student_id: string
          student_name: string
          student_identifier: string
          answers: Record<string, any>
          score: number
          percentage: number
          time_spent: number
          completed_at: string
          created_at?: string
          is_graded?: boolean
          graded_by?: string | null
          graded_at?: string | null
          feedback?: string | null
        }
        Update: {
          id?: string
          quiz_id?: string
          student_id?: string
          student_name?: string
          student_identifier?: string
          answers?: Record<string, any>
          score?: number
          percentage?: number
          time_spent?: number
          completed_at?: string
          created_at?: string
          is_graded?: boolean
          graded_by?: string | null
          graded_at?: string | null
          feedback?: string | null
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          type: 'quiz_completion' | 'performance_alert' | 'system_update' | 'collaboration' | 'reminder'
          title: string
          message: string
          data: Record<string, any> | null
          is_read: boolean
          priority: 'low' | 'medium' | 'high'
          created_at: string
          read_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          type: 'quiz_completion' | 'performance_alert' | 'system_update' | 'collaboration' | 'reminder'
          title: string
          message: string
          data?: Record<string, any> | null
          is_read?: boolean
          priority?: 'low' | 'medium' | 'high'
          created_at?: string
          read_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          type?: 'quiz_completion' | 'performance_alert' | 'system_update' | 'collaboration' | 'reminder'
          title?: string
          message?: string
          data?: Record<string, any> | null
          is_read?: boolean
          priority?: 'low' | 'medium' | 'high'
          created_at?: string
          read_at?: string | null
        }
      }
      user_settings: {
        Row: {
          id: string
          user_id: string
          dashboard_theme: 'light' | 'dark' | 'auto'
          primary_color: string
          accent_color: string
          show_welcome_message: boolean
          welcome_message: string | null
          show_institution_logo: boolean
          institution_logo_url: string | null
          dashboard_layout: 'grid' | 'list' | 'compact'
          email_notifications: boolean
          notification_frequency: 'daily' | 'weekly' | 'monthly'
          alert_threshold: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          dashboard_theme?: 'light' | 'dark' | 'auto'
          primary_color?: string
          accent_color?: string
          show_welcome_message?: boolean
          welcome_message?: string | null
          show_institution_logo?: boolean
          institution_logo_url?: string | null
          dashboard_layout?: 'grid' | 'list' | 'compact'
          email_notifications?: boolean
          notification_frequency?: 'daily' | 'weekly' | 'monthly'
          alert_threshold?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          dashboard_theme?: 'light' | 'dark' | 'auto'
          primary_color?: string
          accent_color?: string
          show_welcome_message?: boolean
          welcome_message?: string | null
          show_institution_logo?: boolean
          institution_logo_url?: string | null
          dashboard_layout?: 'grid' | 'list' | 'compact'
          email_notifications?: boolean
          notification_frequency?: 'daily' | 'weekly' | 'monthly'
          alert_threshold?: number
          created_at?: string
          updated_at?: string
        }
      }
      quiz_shares: {
        Row: {
          id: string
          quiz_id: string
          shared_by: string
          shared_with: string
          message: string | null
          created_at: string
          accessed_at: string | null
        }
        Insert: {
          id?: string
          quiz_id: string
          shared_by: string
          shared_with: string
          message?: string | null
          created_at?: string
          accessed_at?: string | null
        }
        Update: {
          id?: string
          quiz_id?: string
          shared_by?: string
          shared_with?: string
          message?: string | null
          created_at?: string
          accessed_at?: string | null
        }
      }
      analytics: {
        Row: {
          id: string
          quiz_id: string
          question_id: string | null
          metric_type: 'completion_rate' | 'average_score' | 'time_spent' | 'difficulty' | 'discrimination'
          value: number
          calculated_at: string
          period: 'daily' | 'weekly' | 'monthly' | 'all_time'
        }
        Insert: {
          id?: string
          quiz_id: string
          question_id?: string | null
          metric_type: 'completion_rate' | 'average_score' | 'time_spent' | 'difficulty' | 'discrimination'
          value: number
          calculated_at?: string
          period?: 'daily' | 'weekly' | 'monthly' | 'all_time'
        }
        Update: {
          id?: string
          quiz_id?: string
          question_id?: string | null
          metric_type?: 'completion_rate' | 'average_score' | 'time_spent' | 'difficulty' | 'discrimination'
          value?: number
          calculated_at?: string
          period?: 'daily' | 'weekly' | 'monthly' | 'all_time'
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: 'creator' | 'admin'
      quiz_status: 'draft' | 'published' | 'archived'
      question_type: 'multiple-choice' | 'true-false' | 'fill-blank' | 'short-answer'
      notification_type: 'quiz_completion' | 'performance_alert' | 'system_update' | 'collaboration' | 'reminder'
      notification_priority: 'low' | 'medium' | 'high'
      show_results_type: 'immediate' | 'after-submission' | 'manual'
      theme_type: 'light' | 'dark' | 'auto'
      layout_type: 'grid' | 'list' | 'compact'
      notification_frequency: 'daily' | 'weekly' | 'monthly'
      metric_type: 'completion_rate' | 'average_score' | 'time_spent' | 'difficulty' | 'discrimination'
      period_type: 'daily' | 'weekly' | 'monthly' | 'all_time'
    }
  }
}
