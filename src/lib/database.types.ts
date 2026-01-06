export interface Database {
  public: {
    Tables: {
      teachers: {
        Row: {
          id: string;
          email: string;
          password_hash: string;
          full_name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          password_hash: string;
          full_name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          password_hash?: string;
          full_name?: string;
          created_at?: string;
        };
      };
      diploma_levels: {
        Row: {
          id: string;
          name_ar: string;
          name_en: string;
          display_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name_ar: string;
          name_en: string;
          display_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name_ar?: string;
          name_en?: string;
          display_order?: number;
          created_at?: string;
        };
      };
      subjects: {
        Row: {
          id: string;
          name_ar: string;
          name_en: string;
          display_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          name_ar: string;
          name_en: string;
          display_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          name_ar?: string;
          name_en?: string;
          display_order?: number;
          created_at?: string;
        };
      };
      quizzes: {
        Row: {
          id: string;
          teacher_id: string | null;
          title_ar: string;
          title_en: string | null;
          description_ar: string | null;
          description_en: string | null;
          diploma_level_id: string | null;
          subject_id: string | null;
          time_limit_minutes: number | null;
          total_marks: number;
          is_active: boolean;
          randomize_questions: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          teacher_id?: string | null;
          title_ar: string;
          title_en?: string | null;
          description_ar?: string | null;
          description_en?: string | null;
          diploma_level_id?: string | null;
          subject_id?: string | null;
          time_limit_minutes?: number | null;
          total_marks?: number;
          is_active?: boolean;
          randomize_questions?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          teacher_id?: string | null;
          title_ar?: string;
          title_en?: string | null;
          description_ar?: string | null;
          description_en?: string | null;
          diploma_level_id?: string | null;
          subject_id?: string | null;
          time_limit_minutes?: number | null;
          total_marks?: number;
          is_active?: boolean;
          randomize_questions?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      questions: {
        Row: {
          id: string;
          quiz_id: string;
          question_text_ar: string;
          question_text_en: string | null;
          question_type: 'mcq' | 'short_answer';
          options: any | null;
          correct_answer: string;
          marks: number;
          order_number: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          quiz_id: string;
          question_text_ar: string;
          question_text_en?: string | null;
          question_type: 'mcq' | 'short_answer';
          options?: any | null;
          correct_answer: string;
          marks?: number;
          order_number?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          quiz_id?: string;
          question_text_ar?: string;
          question_text_en?: string | null;
          question_type?: 'mcq' | 'short_answer';
          options?: any | null;
          correct_answer?: string;
          marks?: number;
          order_number?: number;
          created_at?: string;
        };
      };
      quiz_submissions: {
        Row: {
          id: string;
          quiz_id: string;
          student_name: string;
          diploma_level_id: string | null;
          subject_id: string | null;
          score: number;
          total_marks: number;
          percentage: number;
          answers: any | null;
          submitted_at: string;
          time_taken_minutes: number | null;
        };
        Insert: {
          id?: string;
          quiz_id: string;
          student_name: string;
          diploma_level_id?: string | null;
          subject_id?: string | null;
          score?: number;
          total_marks?: number;
          percentage?: number;
          answers?: any | null;
          submitted_at?: string;
          time_taken_minutes?: number | null;
        };
        Update: {
          id?: string;
          quiz_id?: string;
          student_name?: string;
          diploma_level_id?: string | null;
          subject_id?: string | null;
          score?: number;
          total_marks?: number;
          percentage?: number;
          answers?: any | null;
          submitted_at?: string;
          time_taken_minutes?: number | null;
        };
      };
      submission_answers: {
        Row: {
          id: string;
          submission_id: string;
          question_id: string;
          student_answer: string | null;
          correct_answer: string;
          is_correct: boolean;
          marks_earned: number;
          marks_possible: number;
        };
        Insert: {
          id?: string;
          submission_id: string;
          question_id: string;
          student_answer?: string | null;
          correct_answer: string;
          is_correct?: boolean;
          marks_earned?: number;
          marks_possible?: number;
        };
        Update: {
          id?: string;
          submission_id?: string;
          question_id?: string;
          student_answer?: string | null;
          correct_answer?: string;
          is_correct?: boolean;
          marks_earned?: number;
          marks_possible?: number;
        };
      };
    };
  };
}
