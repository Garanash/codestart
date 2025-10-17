import axios, { AxiosInstance, AxiosResponse } from 'axios';
import {
  User,
  UserProfile,
  LoginRequest,
  RegisterRequest,
  Token,
  Problem,
  ProblemDetail,
  ProblemFilters,
  Submission,
  SubmissionCreate,
  Tag,
  Course,
  CourseDetail,
  CourseFilters,
} from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: 'http://localhost:8000/api/v1', // В продакшене заменить на реальный URL
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor для добавления токена
    this.api.interceptors.request.use(
      (config) => {
        // Токен будет добавлен через AsyncStorage в AuthContext
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor для обработки ошибок
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Токен истек или недействителен
          console.log('Unauthorized access');
        }
        
        return Promise.reject(error);
      }
    );
  }

  // Метод для установки токена
  setAuthToken(token: string) {
    this.api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  // Метод для удаления токена
  removeAuthToken() {
    delete this.api.defaults.headers.common['Authorization'];
  }

  // Auth methods
  async login(credentials: LoginRequest): Promise<Token> {
    const response: AxiosResponse<Token> = await this.api.post('/auth/login', credentials);
    return response.data;
  }

  async register(userData: RegisterRequest): Promise<User> {
    const response: AxiosResponse<User> = await this.api.post('/users/register', userData);
    return response.data;
  }

  async logout(): Promise<void> {
    await this.api.post('/auth/logout');
  }

  async getCurrentUser(): Promise<User> {
    const response: AxiosResponse<User> = await this.api.get('/auth/me');
    return response.data;
  }

  // User methods
  async getUserProfile(userId: number): Promise<UserProfile> {
    const response: AxiosResponse<UserProfile> = await this.api.get(`/users/${userId}`);
    return response.data;
  }

  async updateUserProfile(userData: Partial<User>): Promise<User> {
    const response: AxiosResponse<User> = await this.api.put('/users/me', userData);
    return response.data;
  }

  // Problem methods
  async getProblems(filters: ProblemFilters = {}): Promise<Problem[]> {
    const params = new URLSearchParams();
    
    if (filters.difficulty) params.append('difficulty', filters.difficulty);
    if (filters.tag_ids?.length) params.append('tag_ids', filters.tag_ids.join(','));
    if (filters.search) params.append('search', filters.search);
    if (filters.page) params.append('skip', String((filters.page - 1) * (filters.limit || 20)));
    if (filters.limit) params.append('limit', String(filters.limit));

    const response: AxiosResponse<Problem[]> = await this.api.get(`/problems?${params}`);
    return response.data;
  }

  async getProblem(problemId: number): Promise<ProblemDetail> {
    const response: AxiosResponse<ProblemDetail> = await this.api.get(`/problems/${problemId}`);
    return response.data;
  }

  async submitSolution(submission: SubmissionCreate): Promise<Submission> {
    const response: AxiosResponse<Submission> = await this.api.post(
      `/problems/${submission.problem_id}/submit`,
      submission
    );
    return response.data;
  }

  async getProblemSubmissions(problemId: number): Promise<Submission[]> {
    const response: AxiosResponse<Submission[]> = await this.api.get(`/problems/${problemId}/submissions`);
    return response.data;
  }

  // Tag methods
  async getTags(): Promise<Tag[]> {
    const response: AxiosResponse<Tag[]> = await this.api.get('/problems/tags/');
    return response.data;
  }

  // Course methods
  async getCourses(filters: CourseFilters = {}): Promise<Course[]> {
    const params = new URLSearchParams();
    
    if (filters.language) params.append('language', filters.language);
    if (filters.difficulty) params.append('difficulty', filters.difficulty);
    if (filters.page) params.append('skip', String((filters.page - 1) * (filters.limit || 20)));
    if (filters.limit) params.append('limit', String(filters.limit));

    const response: AxiosResponse<Course[]> = await this.api.get(`/courses?${params}`);
    return response.data;
  }

  async getCourse(courseId: number): Promise<CourseDetail> {
    const response: AxiosResponse<CourseDetail> = await this.api.get(`/courses/${courseId}`);
    return response.data;
  }

  async enrollInCourse(courseId: number): Promise<void> {
    await this.api.post(`/courses/${courseId}/enroll`);
  }

  async completeLesson(lessonId: number): Promise<void> {
    await this.api.post(`/lessons/${lessonId}/complete`);
  }
}

export const apiService = new ApiService();

// Specific API services for better organization
export const authAPI = {
  login: (credentials: LoginRequest) => apiService.login(credentials),
  register: (userData: RegisterRequest) => apiService.register(userData),
  logout: () => apiService.logout(),
  getCurrentUser: () => apiService.getCurrentUser(),
};

export const problemsAPI = {
  getProblems: (filters?: ProblemFilters) => apiService.getProblems(filters),
  getProblem: (problemId: number) => apiService.getProblem(problemId),
  submitSolution: (submission: SubmissionCreate) => apiService.submitSolution(submission),
  getProblemSubmissions: (problemId: number) => apiService.getProblemSubmissions(problemId),
  getTags: () => apiService.getTags(),
};

export const coursesAPI = {
  getCourses: (filters?: CourseFilters) => apiService.getCourses(filters),
  getCourse: (courseId: number) => apiService.getCourse(courseId),
  enrollInCourse: (courseId: number) => apiService.enrollInCourse(courseId),
  completeLesson: (lessonId: number) => apiService.completeLesson(lessonId),
};
