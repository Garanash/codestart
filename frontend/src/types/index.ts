// User types
export interface User {
  id: number;
  username: string;
  email: string;
  full_name?: string;
  bio?: string;
  is_active: boolean;
  is_verified: boolean;
  role: 'user' | 'admin' | 'moderator';
  avatar_url?: string;
  created_at: string;
}

export interface UserProfile extends User {
  solved_problems_count: number;
  achievements_count: number;
  total_submissions: number;
}

// Auth types
export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  full_name?: string;
}

export interface Token {
  access_token: string;
  token_type: string;
}

// Problem types
export interface Problem {
  id: number;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  time_limit: number;
  memory_limit: number;
  is_active: boolean;
  created_at: string;
  tags: Tag[];
  solved_count: number;
}

export interface ProblemDetail extends Problem {
  test_cases: TestCase[];
  submissions: Submission[];
}

export interface TestCase {
  id: number;
  problem_id: number;
  input_data: string;
  expected_output: string;
  is_hidden: boolean;
  order_index: number;
}

export interface Submission {
  id: number;
  user_id: number;
  problem_id: number;
  code: string;
  language: string;
  status: 'pending' | 'accepted' | 'wrong_answer' | 'time_limit_exceeded' | 'runtime_error' | 'compilation_error';
  execution_time?: number;
  memory_used?: number;
  created_at: string;
}

export interface SubmissionCreate {
  problem_id: number;
  code: string;
  language: string;
}

// Tag types
export interface Tag {
  id: number;
  name: string;
  description?: string;
  color: string;
}

// Course types
export interface Course {
  id: number;
  title: string;
  description?: string;
  language: string;
  difficulty_level: 'easy' | 'medium' | 'hard';
  is_active: boolean;
  created_at: string;
  lessons_count: number;
  enrolled_count: number;
}

export interface CourseDetail extends Course {
  lessons: Lesson[];
}

export interface Lesson {
  id: number;
  course_id: number;
  title: string;
  content: string;
  order_index: number;
  is_active: boolean;
  created_at: string;
}

// Achievement types
export interface Achievement {
  id: number;
  name: string;
  description?: string;
  icon_url?: string;
  points: number;
  condition_type: string;
  condition_value: number;
}

// API Response types
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

// Filter types
export interface ProblemFilters {
  difficulty?: string;
  tag_ids?: number[];
  search?: string;
  page?: number;
  limit?: number;
}

export interface CourseFilters {
  language?: string;
  difficulty?: string;
  page?: number;
  limit?: number;
}
