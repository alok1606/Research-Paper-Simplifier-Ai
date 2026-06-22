import type {
  AuthResponse,
  Paper,
  PaperDetail,
  Analysis,
  Flashcard,
  QuizQuestion,
  AnalyzeResponse,
  DashboardStats,
  ApiErrorBody,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const TOKEN_KEY = "rps_token";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  authenticated = true
): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  };

  const isFormData = options.body instanceof FormData;
  if (!isFormData && options.body) {
    headers["Content-Type"] = "application/json";
  }

  if (authenticated) {
    const token = getToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers });
  } catch {
    throw new ApiError(
      "Could not reach the server. Is the backend running?",
      0
    );
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const body: ApiErrorBody = await response.json();
      if (typeof body.detail === "string") {
        message = body.detail;
      } else if (Array.isArray(body.detail) && body.detail.length > 0) {
        message = body.detail.map((d) => d.msg).join(", ");
      }
    } catch {
      // response had no JSON body
    }
    if (response.status === 401) {
      clearToken();
    }
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

// ---------- Auth ----------

export function registerUser(name: string, email: string, password: string) {
  return request<AuthResponse>(
    "/register",
    { method: "POST", body: JSON.stringify({ name, email, password }) },
    false
  );
}

export function loginUser(email: string, password: string) {
  return request<AuthResponse>(
    "/login",
    { method: "POST", body: JSON.stringify({ email, password }) },
    false
  );
}

// ---------- Papers ----------

export function uploadPaper(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  return request<Paper>("/upload", { method: "POST", body: formData });
}

export function listPapers() {
  return request<Paper[]>("/papers");
}

export function getPaper(paperId: number) {
  return request<PaperDetail>(`/papers/${paperId}`);
}

// ---------- Analysis ----------

export function analyzePaper(paperId: number) {
  return request<AnalyzeResponse>(`/analyze/${paperId}`, { method: "POST" });
}

export function getAnalysis(paperId: number) {
  return request<Analysis>(`/analysis/${paperId}`);
}

// ---------- Flashcards & Quiz ----------

export function getFlashcards(paperId: number) {
  return request<Flashcard[]>(`/flashcards/${paperId}`);
}

export function getQuiz(paperId: number) {
  return request<QuizQuestion[]>(`/quiz/${paperId}`);
}

// ---------- Dashboard ----------

export function getDashboard() {
  return request<DashboardStats>("/dashboard");
}
