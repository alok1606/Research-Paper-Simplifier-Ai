export interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Paper {
  id: number;
  title: string;
  filename: string;
  upload_date: string;
  has_analysis: boolean;
}

export interface PaperDetail extends Paper {
  extracted_text_preview: string;
}

export interface Analysis {
  id: number;
  paper_id: number;
  summary: string;
  easy_explanation: string;
  key_concepts: string[];
  important_findings: string[];
  methodology: string;
  limitations: string[];
  future_scope: string[];
  study_notes: string[];
  created_at: string;
}

export interface Flashcard {
  id: number;
  question: string;
  answer: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: "A" | "B" | "C" | "D";
}

export interface AnalyzeResponse {
  analysis: Analysis;
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
}

export interface DashboardStats {
  total_papers: number;
  total_analyses: number;
  total_flashcards: number;
  total_quizzes: number;
  recent_papers: Paper[];
}

export interface ApiErrorBody {
  detail?: string | { msg: string }[];
}
